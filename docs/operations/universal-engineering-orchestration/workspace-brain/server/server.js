const express = require('express');
const fs = require('fs');
const path = require('path');
const http = require('http');
const { execFile } = require('child_process');

const DEFAULT_ROOT = path.resolve(__dirname, '../../../../..');
const EXCLUDED = new Set([
  'node_modules',
  '.git',
  '.next',
  'dist',
  'build',
  '.cache',
  'coverage',
  '.turbo',
  '__pycache__'
]);

const TEXT_EXT_RE = /\.(md|markdown|mdx|txt|json|jsonc|js|mjs|cjs|ts|tsx|jsx|css|scss|less|html|htm|xml|svg|yaml|yml|toml|ini|env|sh|bash|zsh|ps1|py|rb|go|rs|java|c|cpp|h|hpp|cs|php|sql|graphql|gql|csv|tsv|vue|svelte|astro|gitignore|gitattributes)$/i;
const MAX_SEARCH_BYTES = 2 * 1024 * 1024;

const MIME = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.bmp': 'image/bmp',
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.yaml': 'text/yaml; charset=utf-8',
  '.yml': 'text/yaml; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.tsv': 'text/tab-separated-values; charset=utf-8'
};

function execGit(rootDir, args, timeoutMs = 3000, procRegistry = null) {
  return new Promise((resolve) => {
    const child = execFile(
      'git',
      args,
      { cwd: rootDir, timeout: timeoutMs, maxBuffer: 2 * 1024 * 1024, windowsHide: true },
      (err, stdout, stderr) => {
        if (procRegistry) procRegistry.delete(child);
        if (err) {
          resolve({ ok: false, error: stderr || err.message, stdout: stdout || '' });
          return;
        }
        resolve({ ok: true, stdout });
      }
    );
    if (procRegistry) procRegistry.add(child);
  });
}

function toPosix(relPath) {
  return relPath.split(path.sep).join('/');
}

function createWorkspaceServer(options = {}) {
  const ROOT = path.resolve(options.rootDir || process.env.WORKSPACE_BRAIN_ROOT || DEFAULT_ROOT);
  let realRoot = ROOT;
  try {
    realRoot = fs.realpathSync(ROOT);
  } catch (_) {}

  const port = options.port !== undefined ? Number(options.port) : Number(process.env.PORT || 3000);
  const enableWatch = options.watch !== false;
  const startedAt = Date.now();

  const app = express();
  app.disable('x-powered-by');

  app.use(
    express.static(path.join(__dirname, 'public'), {
      maxAge: '1h',
      etag: true,
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('.html')) {
          res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
        }
      }
    })
  );

  function hasExcludedSegment(relPosix) {
    if (!relPosix || relPosix === '.') return false;
    return relPosix.split('/').some((seg) => EXCLUDED.has(seg));
  }

  function isHiddenRel(relPosix) {
    if (!relPosix || relPosix === '.') return false;
    return relPosix.split('/').some((seg) => seg.startsWith('.') && seg !== '.');
  }

  function resolveSafe(rel) {
    if (rel === undefined || rel === null || rel === '' || rel === '.') {
      return { full: ROOT, rel: '.' };
    }
    const raw = String(rel);
    if (raw.includes('\0')) return null;

    const full = path.resolve(ROOT, raw);
    if (full !== ROOT && !full.startsWith(ROOT + path.sep)) {
      return null;
    }

    const relPosix = full === ROOT ? '.' : toPosix(path.relative(ROOT, full));
    if (hasExcludedSegment(relPosix)) {
      return null;
    }

    // Verify symlink targets cannot escape ROOT
    let probe = full;
    while (!fs.existsSync(probe)) {
      const parent = path.dirname(probe);
      if (parent === probe) break;
      probe = parent;
    }
    try {
      const realProbe = fs.realpathSync(probe);
      if (realProbe !== realRoot && !realProbe.startsWith(realRoot + path.sep)) {
        return null;
      }
    } catch (_) {}

    return { full, rel: relPosix };
  }

  // ---------- Workspace Index & Live Watcher ----------
  const fileMap = new Map();
  let dirCount = 0;
  let totalBytes = 0;
  let indexVersion = 1;
  let watcher = null;
  let gitWatcher = null;
  let watcherActive = false;
  let nextClientId = 1;
  const sseClients = new Set();
  const pendingFsTimers = new Map();
  let gitBroadcastTimer = null;
  let lastGitSignature = '';
  let cachedGitStatus = null;
  let closed = false;
  const activeGitProcs = new Set();
  const graphCache = new Map();

  function buildIndex() {
    fileMap.clear();
    dirCount = 0;
    totalBytes = 0;

    function walk(dirFull, relBase) {
      let entries;
      try {
        entries = fs.readdirSync(dirFull, { withFileTypes: true });
      } catch (_) {
        return;
      }
      for (const entry of entries) {
        if (EXCLUDED.has(entry.name)) continue;
        const full = path.join(dirFull, entry.name);
        const rel = relBase === '.' ? entry.name : `${relBase}/${entry.name}`;
        let st;
        try {
          st = fs.lstatSync(full);
        } catch (_) {
          continue;
        }
        if (st.isSymbolicLink()) {
          try {
            const realTarget = fs.realpathSync(full);
            if (realTarget !== realRoot && !realTarget.startsWith(realRoot + path.sep)) continue;
            st = fs.statSync(full);
          } catch (_) {
            continue;
          }
        }
        const hidden = isHiddenRel(rel);
        if (st.isDirectory()) {
          dirCount++;
          fileMap.set(rel, {
            path: rel,
            name: entry.name,
            dir: true,
            size: 0,
            mtime: st.mtimeMs,
            ext: '',
            hidden
          });
          walk(full, rel);
        } else if (st.isFile()) {
          totalBytes += st.size;
          const ext = path.extname(entry.name).toLowerCase();
          fileMap.set(rel, {
            path: rel,
            name: entry.name,
            dir: false,
            size: st.size,
            mtime: st.mtimeMs,
            ext,
            hidden
          });
        }
      }
    }

    walk(ROOT, '.');
    indexVersion++;
  }

  function recomputeAggregates() {
    let dirs = 0;
    let bytes = 0;
    for (const item of fileMap.values()) {
      if (item.dir) dirs++;
      else bytes += item.size || 0;
    }
    dirCount = dirs;
    totalBytes = bytes;
  }

  function broadcastSSE(eventName, payload) {
    if (sseClients.size === 0) return;
    const msg = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
    for (const client of sseClients) {
      try {
        client.res.write(msg);
      } catch (_) {
        sseClients.delete(client);
      }
    }
  }

  async function computeGitStatus() {
    if (closed) return { available: false, reason: 'Server closing' };
    const statusRes = await execGit(ROOT, ['status', '--porcelain=v1', '-b', '-uall'], 3000, activeGitProcs);
    if (!statusRes.ok || closed) {
      return { available: false, reason: statusRes.error || 'Not a git repository' };
    }

    const lines = statusRes.stdout.split(/\r?\n/).filter(Boolean);
    let branch = 'HEAD';
    let upstream = null;
    let ahead = 0;
    let behind = 0;
    const changes = [];

    for (const line of lines) {
      if (line.startsWith('## ')) {
        const header = line.slice(3).trim();
        const trackingMatch = header.match(/^([^\s.]+)(?:\.\.\.([^\s\[]+))?(?:\s+\[(.*)\])?$/);
        if (header.startsWith('No commits yet on ')) {
          branch = header.replace('No commits yet on ', '').trim();
        } else if (header.startsWith('HEAD (no branch)')) {
          branch = 'HEAD (detached)';
        } else if (trackingMatch) {
          branch = trackingMatch[1];
          upstream = trackingMatch[2] || null;
          const meta = trackingMatch[3] || '';
          const a = meta.match(/ahead (\d+)/);
          const b = meta.match(/behind (\d+)/);
          if (a) ahead = Number(a[1]);
          if (b) behind = Number(b[1]);
        } else {
          branch = header;
        }
        continue;
      }

      if (line.length < 4) continue;
      const x = line[0];
      const y = line[1];
      let relPath = line.slice(3).trim();
      if (relPath.includes(' -> ')) {
        relPath = relPath.split(' -> ').pop().trim();
      }
      relPath = relPath.replace(/^"|"$/g, '');
      const statusCode = `${x}${y}`.trim() || '?';
      let label = 'modified';
      if (x === '?' && y === '?') label = 'untracked';
      else if (x === 'A') label = 'added';
      else if (x === 'D' || y === 'D') label = 'deleted';
      else if (x === 'R') label = 'renamed';
      else if (x !== ' ' && y === ' ') label = 'staged';

      changes.push({
        path: relPath,
        indexStatus: x,
        workTreeStatus: y,
        code: statusCode,
        label,
        staged: x !== ' ' && x !== '?'
      });
    }

    const headRes = await execGit(ROOT, ['rev-parse', 'HEAD'], 3000, activeGitProcs);
    const headSha = headRes.ok ? headRes.stdout.trim() : null;
    const headShort = headSha ? headSha.slice(0, 7) : null;

    const logRes = await execGit(ROOT, ['log', '-n', '12', '--format=%H%x1f%h%x1f%s%x1f%an%x1f%aI'], 3000, activeGitProcs);
    const commits = logRes.ok
      ? logRes.stdout
          .split(/\r?\n/)
          .filter(Boolean)
          .map((row) => {
            const [sha, shortSha, subject, author, date] = row.split('\x1f');
            return { sha, shortSha, subject, author, date };
          })
      : [];

    const stagedCount = changes.filter((c) => c.staged).length;
    const untrackedCount = changes.filter((c) => c.label === 'untracked').length;
    const modifiedCount = changes.filter((c) => !c.staged && c.label !== 'untracked').length;

    return {
      available: true,
      branch,
      upstream,
      ahead,
      behind,
      headSha,
      headShort,
      dirtyCount: changes.length,
      stagedCount,
      modifiedCount,
      untrackedCount,
      changes,
      commits
    };
  }

  function scheduleGitRefresh() {
    if (closed) return;
    if (gitBroadcastTimer) clearTimeout(gitBroadcastTimer);
    gitBroadcastTimer = setTimeout(async () => {
      gitBroadcastTimer = null;
      if (closed) return;
      const status = await computeGitStatus();
      if (closed) return;
      cachedGitStatus = status;
      const sig = JSON.stringify({
        available: status.available,
        branch: status.branch,
        headShort: status.headShort,
        changes: (status.changes || []).map((c) => `${c.path}:${c.code}`)
      });
      if (sig !== lastGitSignature) {
        lastGitSignature = sig;
        broadcastSSE('git-change', {
          available: status.available,
          branch: status.branch || null,
          headShort: status.headShort || null,
          dirtyCount: status.dirtyCount || 0,
          stagedCount: status.stagedCount || 0,
          modifiedCount: status.modifiedCount || 0,
          untrackedCount: status.untrackedCount || 0,
          timestamp: Date.now()
        });
      }
    }, 300);
  }

  function handleFsEvent(relRaw) {
    if (closed || !relRaw) return;
    const rel = toPosix(String(relRaw)).replace(/^\.\//, '');
    if (!rel || rel === '.') return;
    if (hasExcludedSegment(rel)) return;

    const existingTimer = pendingFsTimers.get(rel);
    if (existingTimer) clearTimeout(existingTimer);

    pendingFsTimers.set(
      rel,
      setTimeout(() => {
        pendingFsTimers.delete(rel);
        if (closed) return;
        const safe = resolveSafe(rel);
        if (!safe) return;

        const prev = fileMap.get(rel);
        let st = null;
        try {
          st = fs.statSync(safe.full);
        } catch (_) {}

        let kind = null;
        if (!st) {
          if (!prev) return;
          kind = 'delete';
          fileMap.delete(rel);
          if (prev.dir) {
            const prefix = `${rel}/`;
            for (const key of [...fileMap.keys()]) {
              if (key.startsWith(prefix)) fileMap.delete(key);
            }
          }
        } else {
          const isDir = st.isDirectory();
          const name = path.basename(rel);
          const ext = isDir ? '' : path.extname(name).toLowerCase();
          const hidden = isHiddenRel(rel);
          if (!prev) {
            kind = 'create';
          } else if (!isDir && (prev.mtime !== st.mtimeMs || prev.size !== st.size)) {
            kind = 'modify';
          } else if (isDir) {
            return;
          } else {
            kind = 'modify';
          }

          fileMap.set(rel, {
            path: rel,
            name,
            dir: isDir,
            size: isDir ? 0 : st.size,
            mtime: st.mtimeMs,
            ext,
            hidden
          });

          if (isDir && kind === 'create') {
            buildIndex();
          }
        }

        recomputeAggregates();
        indexVersion++;

        broadcastSSE('fs-change', {
          path: rel,
          kind,
          dir: st ? st.isDirectory() : Boolean(prev && prev.dir),
          exists: Boolean(st),
          size: st && !st.isDirectory() ? st.size : null,
          mtime: st ? st.mtimeMs : null,
          indexVersion,
          timestamp: Date.now()
        });

        scheduleGitRefresh();
      }, 90)
    );
  }

  function startWatchers() {
    if (!enableWatch) return;
    try {
      watcher = fs.watch(ROOT, { recursive: true }, (_eventType, filename) => {
        if (!filename) return;
        handleFsEvent(filename);
      });
      watcher.on('error', () => {
        watcherActive = false;
      });
      watcherActive = true;
    } catch (_) {
      watcherActive = false;
    }

    const gitDir = path.join(ROOT, '.git');
    if (fs.existsSync(gitDir)) {
      try {
        gitWatcher = fs.watch(gitDir, (_eventType, filename) => {
          if (!filename) return;
          const name = String(filename);
          if (name === 'index' || name === 'HEAD' || name.startsWith('refs')) {
            scheduleGitRefresh();
          }
        });
        gitWatcher.on('error', () => {});
      } catch (_) {}
    }
  }

  buildIndex();
  startWatchers();
  computeGitStatus().then((s) => {
    cachedGitStatus = s;
    lastGitSignature = JSON.stringify({
      available: s.available,
      branch: s.branch,
      headShort: s.headShort,
      changes: (s.changes || []).map((c) => `${c.path}:${c.code}`)
    });
  });

  const heartbeatInterval = setInterval(() => {
    if (sseClients.size === 0) return;
    for (const client of sseClients) {
      try {
        client.res.write(`: heartbeat ${Date.now()}\n\n`);
      } catch (_) {
        sseClients.delete(client);
      }
    }
  }, 20000);
  if (typeof heartbeatInterval.unref === 'function') heartbeatInterval.unref();

  // ---------- API Routes ----------

  app.get('/api/events', (req, res) => {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no'
    });
    if (typeof res.flushHeaders === 'function') res.flushHeaders();

    const clientId = nextClientId++;
    const client = { id: clientId, res };
    sseClients.add(client);

    const hello = {
      clientId,
      rootName: path.basename(ROOT),
      watcherActive,
      indexVersion,
      uptimeMs: Date.now() - startedAt,
      timestamp: Date.now()
    };
    res.write(`event: connected\ndata: ${JSON.stringify(hello)}\n\n`);

    req.on('close', () => {
      sseClients.delete(client);
    });
  });

  app.get('/api/list', (req, res) => {
    const dir = req.query.dir || '.';
    const showHidden = req.query.hidden === '1' || req.query.hidden === 'true';
    const sortBy = req.query.sort === 'recent' ? 'recent' : 'name';
    const safe = resolveSafe(dir);
    if (!safe) return res.status(403).json({ error: 'forbidden' });

    fs.readdir(safe.full, { withFileTypes: true }, (err, entries) => {
      if (err) return res.status(404).json({ error: err.message });
      const out = entries
        .filter((e) => {
          if (EXCLUDED.has(e.name)) return false;
          if (!showHidden && e.name.startsWith('.')) return false;
          return true;
        })
        .map((e) => {
          const rel = safe.rel === '.' ? e.name : `${safe.rel}/${e.name}`;
          let size = null;
          let mtime = null;
          let isDir = e.isDirectory();
          try {
            const st = fs.statSync(path.join(safe.full, e.name));
            size = st.size;
            mtime = st.mtimeMs;
            isDir = st.isDirectory();
          } catch (_) {}
          return {
            name: e.name,
            dir: isDir,
            path: rel,
            size,
            mtime,
            hidden: e.name.startsWith('.')
          };
        })
        .sort((a, b) => {
          if (a.dir !== b.dir) return a.dir ? -1 : 1;
          if (sortBy === 'recent' && !a.dir && !b.dir) {
            const diff = (b.mtime || 0) - (a.mtime || 0);
            if (diff !== 0) return diff;
          }
          return a.name.localeCompare(b.name);
        });
      res.set('Cache-Control', 'no-cache');
      res.json(out);
    });
  });

  app.get('/api/files', (req, res) => {
    const showHidden = req.query.hidden === '1' || req.query.hidden === 'true';
    const q = String(req.query.q || '').trim().toLowerCase();
    const limit = Math.min(Math.max(Number(req.query.limit || 2000), 1), 10000);

    let files = [];
    for (const item of fileMap.values()) {
      if (item.dir) continue;
      if (!showHidden && item.hidden) continue;
      if (q && !item.path.toLowerCase().includes(q)) continue;
      files.push({
        path: item.path,
        name: item.name,
        ext: item.ext,
        size: item.size,
        mtime: item.mtime,
        hidden: item.hidden
      });
    }
    files.sort((a, b) => a.path.localeCompare(b.path));
    const total = files.length;
    if (files.length > limit) files = files.slice(0, limit);

    res.set('Cache-Control', 'no-cache');
    res.json({ indexVersion, total, files });
  });

  app.get('/api/docs', (req, res) => {
    const docPath = req.query.path;
    if (!docPath) return res.status(400).json({ error: 'path query parameter required' });
    const safe = resolveSafe(docPath);
    if (!safe) return res.status(403).json({ error: 'forbidden' });

    fs.stat(safe.full, (err, st) => {
      if (err) return res.status(404).json({ error: err.message });
      if (st.isDirectory()) return res.status(400).json({ error: 'path is a directory' });
      fs.readFile(safe.full, 'utf8', (err2, data) => {
        if (err2) return res.status(404).json({ error: err2.message });
        res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.type('text/plain; charset=utf-8');
        res.send(data);
      });
    });
  });

  app.get('/api/raw', (req, res) => {
    const p = req.query.path;
    if (!p) return res.status(400).json({ error: 'path query parameter required' });
    const safe = resolveSafe(p);
    if (!safe) return res.status(403).json({ error: 'forbidden' });

    fs.stat(safe.full, (err, st) => {
      if (err) return res.status(404).json({ error: err.message });
      if (st.isDirectory()) return res.status(400).json({ error: 'path is a directory' });
      const ext = path.extname(safe.full).toLowerCase();
      res.set('Content-Type', MIME[ext] || 'application/octet-stream');
      res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
      fs.createReadStream(safe.full).pipe(res);
    });
  });

  app.get('/api/meta', (req, res) => {
    const p = req.query.path;
    if (!p) return res.status(400).json({ error: 'path query parameter required' });
    const safe = resolveSafe(p);
    if (!safe) return res.status(403).json({ error: 'forbidden' });

    fs.stat(safe.full, (err, st) => {
      if (err) return res.status(404).json({ error: err.message });
      let lines = null;
      let words = null;
      if (!st.isDirectory() && st.size <= MAX_SEARCH_BYTES && TEXT_EXT_RE.test(safe.full)) {
        try {
          const text = fs.readFileSync(safe.full, 'utf8');
          lines = text.length === 0 ? 0 : text.split(/\r?\n/).length;
          words = text.trim() ? text.trim().split(/\s+/).length : 0;
        } catch (_) {}
      }
      res.set('Cache-Control', 'no-cache');
      res.json({
        path: safe.rel,
        size: st.size,
        mtime: st.mtimeMs,
        isDir: st.isDirectory(),
        lines,
        words
      });
    });
  });

  app.get('/api/search', (req, res) => {
    const rawQ = String(req.query.q || '').trim();
    const root = req.query.root || '.';
    const useRegex = req.query.regex === '1' || req.query.regex === 'true';
    const caseSensitive = req.query.case === '1' || req.query.case === 'true';
    const showHidden = req.query.hidden === '1' || req.query.hidden === 'true';
    const extFilter = String(req.query.ext || '')
      .split(',')
      .map((x) => x.trim().toLowerCase().replace(/^\./, ''))
      .filter(Boolean);

    const safeRoot = resolveSafe(root);
    if (!rawQ) return res.json({ query: '', results: [] });
    if (!safeRoot) return res.status(403).json({ error: 'forbidden', results: [] });

    let matcher;
    if (useRegex) {
      try {
        matcher = new RegExp(rawQ, caseSensitive ? 'g' : 'gi');
      } catch (e) {
        return res.status(400).json({ error: 'Invalid regular expression: ' + e.message, results: [] });
      }
    }

    const qLower = rawQ.toLowerCase();
    const results = [];
    const MAX_FILES = 80;
    const prefix = safeRoot.rel === '.' ? '' : `${safeRoot.rel}/`;

    const candidates = [...fileMap.values()]
      .filter((item) => {
        if (item.dir) return false;
        if (!showHidden && item.hidden) return false;
        if (prefix && item.path !== safeRoot.rel && !item.path.startsWith(prefix)) return false;
        if (item.size > MAX_SEARCH_BYTES) return false;
        if (!TEXT_EXT_RE.test(item.name)) return false;
        if (extFilter.length > 0) {
          const itemExt = item.ext.replace(/^\./, '');
          if (!extFilter.includes(itemExt)) return false;
        }
        return true;
      })
      .sort((a, b) => a.path.localeCompare(b.path));

    for (const item of candidates) {
      if (results.length >= MAX_FILES) break;
      const full = path.join(ROOT, item.path);
      let content;
      try {
        content = fs.readFileSync(full, 'utf8');
      } catch (_) {
        continue;
      }

      if (!useRegex) {
        const hay = caseSensitive ? content : content.toLowerCase();
        const needle = caseSensitive ? rawQ : qLower;
        if (!hay.includes(needle)) continue;
      }

      const lines = content.split(/\r?\n/);
      const matches = [];
      let totalMatches = 0;

      for (let i = 0; i < lines.length; i++) {
        const lineText = lines[i];
        let matched = false;
        let col = 1;
        if (useRegex) {
          matcher.lastIndex = 0;
          const m = matcher.exec(lineText);
          if (m) {
            matched = true;
            col = m.index + 1;
            totalMatches++;
            while (matcher.exec(lineText) !== null) {
              totalMatches++;
              if (matcher.lastIndex === m.index) break;
            }
          }
        } else {
          const hay = caseSensitive ? lineText : lineText.toLowerCase();
          const needle = caseSensitive ? rawQ : qLower;
          let pos = hay.indexOf(needle);
          if (pos !== -1) {
            matched = true;
            col = pos + 1;
            while (pos !== -1) {
              totalMatches++;
              pos = hay.indexOf(needle, pos + Math.max(1, needle.length));
            }
          }
        }
        if (matched && matches.length < 5) {
          matches.push({
            line: i + 1,
            column: col,
            text: lineText.trim().slice(0, 220)
          });
        }
      }

      if (totalMatches > 0 && matches.length > 0) {
        results.push({
          path: item.path,
          line: matches[0].line,
          column: matches[0].column,
          matchCount: totalMatches,
          snippet: matches[0].text,
          matches
        });
      }
    }

    res.set('Cache-Control', 'no-cache');
    res.json({ query: rawQ, total: results.length, results });
  });

  app.get('/api/git/status', async (req, res) => {
    const status = await computeGitStatus();
    cachedGitStatus = status;
    res.set('Cache-Control', 'no-cache');
    res.json(status);
  });

  app.get('/api/git/diff', async (req, res) => {
    const p = req.query.path;
    if (!p) return res.status(400).json({ error: 'path query parameter required' });
    const safe = resolveSafe(p);
    if (!safe) return res.status(403).json({ error: 'forbidden' });

    const status = cachedGitStatus || (await computeGitStatus());
    if (!status.available) {
      return res.json({ path: safe.rel, available: false, hasDiff: false, status: 'unavailable', diff: '' });
    }

    const change = (status.changes || []).find((c) => c.path === safe.rel);
    if (change && change.label === 'untracked') {
      try {
        const st = fs.statSync(safe.full);
        if (st.isFile() && st.size <= 256 * 1024 && TEXT_EXT_RE.test(safe.full)) {
          const text = fs.readFileSync(safe.full, 'utf8');
          const lines = text.split(/\r?\n/);
          const header = [
            `diff --git a/${safe.rel} b/${safe.rel}`,
            'new file mode 100644',
            '--- /dev/null',
            `+++ b/${safe.rel}`,
            `@@ -0,0 +1,${lines.length} @@`
          ];
          const body = lines.slice(0, 600).map((l) => `+${l}`);
          const truncated = lines.length > 600;
          return res.json({
            path: safe.rel,
            available: true,
            hasDiff: true,
            status: 'untracked',
            truncated,
            diff: header.concat(body).join('\n')
          });
        }
      } catch (_) {}
    }

    const diffRes = await execGit(ROOT, ['diff', 'HEAD', '--', safe.rel], 3000, activeGitProcs);
    if (diffRes.ok && diffRes.stdout.trim()) {
      const maxLen = 256 * 1024;
      const truncated = diffRes.stdout.length > maxLen;
      return res.json({
        path: safe.rel,
        available: true,
        hasDiff: true,
        status: change ? change.label : 'modified',
        truncated,
        diff: truncated ? diffRes.stdout.slice(0, maxLen) : diffRes.stdout
      });
    }

    res.json({
      path: safe.rel,
      available: true,
      hasDiff: false,
      status: change ? change.label : 'clean',
      truncated: false,
      diff: ''
    });
  });

  function classifyGraphCluster(filePath) {
    if (
      filePath.startsWith('chat-export/msg-') ||
      filePath.startsWith('01_content/') ||
      filePath.startsWith('02_thinking/') ||
      filePath === 'ollama-export-parsed.json'
    ) {
      return 'archive';
    }
    if (filePath.startsWith('.agents/') || filePath.startsWith('.opencode/')) return 'skills';
    if (filePath.startsWith('docs/architecture/')) return 'architecture';
    if (filePath.startsWith('docs/operations/universal-engineering-orchestration/workspace-brain/')) return 'workspace-brain';
    if (filePath.startsWith('docs/operations/')) return 'operations';
    if (filePath.startsWith('docs/specs/')) return 'specs';
    if (filePath.startsWith('docs/agents/')) return 'agents';
    return 'root';
  }

  const CLUSTER_META = {
    root: { label: 'Root & Entry', color: '#38bdf8' },
    architecture: { label: 'UEO Architecture', color: '#818cf8' },
    operations: { label: 'Operations', color: '#34d399' },
    'workspace-brain': { label: 'Workspace Brain', color: '#f59e0b' },
    specs: { label: 'Specs', color: '#f472b6' },
    agents: { label: 'Agent Docs', color: '#2dd4bf' },
    skills: { label: 'Skills & Commands', color: '#a78bfa' },
    archive: { label: 'Chat Export', color: '#64748b' }
  };

  function resolveGraphTarget(sourcePath, rawRef, visibleSet, fileByBase) {
    if (!rawRef) return null;
    let cleaned = String(rawRef).trim().replace(/^["'`<]+|["'`>]+$/g, '');
    cleaned = cleaned.split('#')[0].split('?')[0].trim();
    if (!cleaned || /^(https?:|mailto:|data:|javascript:|#)/i.test(cleaned)) return null;

    // Special web console static route mapping
    if (cleaned === '/static/index.html') {
      const staticFile = 'docs/operations/universal-engineering-orchestration/workspace-brain/server/public/static/index.html';
      if (visibleSet.has(staticFile)) return staticFile;
    }

    const sourceDir = sourcePath.includes('/') ? sourcePath.split('/').slice(0, -1).join('/') : '';
    const normalizeRel = (base, rel) => {
      const parts = (base ? base.split('/') : []).concat(rel.split('/'));
      const out = [];
      for (const seg of parts) {
        if (!seg || seg === '.') continue;
        if (seg === '..') { out.pop(); continue; }
        out.push(seg);
      }
      return out.join('/');
    };

    const candidates = [];
    const relCandidate = normalizeRel(sourceDir, cleaned);
    if (relCandidate) {
      candidates.push(relCandidate);
      if (cleaned.endsWith('/') || !/\.[a-z0-9]+$/i.test(relCandidate)) {
        candidates.push(`${relCandidate.replace(/\/+$/, '')}/README.md`);
        candidates.push(`${relCandidate}.js`, `${relCandidate}.mjs`, `${relCandidate}.json`, `${relCandidate}.md`);
      }
    }
    const rootCandidate = cleaned.replace(/^\.\//, '').replace(/^\/+/, '');
    if (rootCandidate) {
      candidates.push(rootCandidate);
      if (cleaned.endsWith('/') || !/\.[a-z0-9]+$/i.test(rootCandidate)) {
        candidates.push(`${rootCandidate.replace(/\/+$/, '')}/README.md`);
      }
    }

    for (const c of candidates) {
      if (visibleSet.has(c) && c !== sourcePath) return c;
    }

    // Fallback: match scoped subpath or unique basename inside repo
    const suffix = '/' + rootCandidate;
    const suffixMatches = [];
    for (const p of visibleSet) {
      if (p !== sourcePath && p.endsWith(suffix)) suffixMatches.push(p);
    }
    if (suffixMatches.length === 1) return suffixMatches[0];

    if (!rootCandidate.includes('/')) {
      const byName = (fileByBase.get(rootCandidate) || []).filter((p) => p !== sourcePath);
      if (byName.length === 1) return byName[0];
      if (byName.length > 1 && sourceDir) {
        const sameBranch = byName.filter((p) => p.startsWith(sourceDir.split('/')[0] + '/'));
        if (sameBranch.length === 1) return sameBranch[0];
      }
    }
    return null;
  }

  function buildGraphData({ scope = 'core', showHidden = false, hierarchy = false } = {}) {
    const cacheKey = `${indexVersion}|${scope}|${showHidden ? 1 : 0}|${hierarchy ? 1 : 0}`;
    const cached = graphCache.get(cacheKey);
    if (cached) return cached;

    const included = [];
    for (const item of fileMap.values()) {
      if (item.dir) continue;
      if (!showHidden && item.hidden) continue;
      const cluster = classifyGraphCluster(item.path);
      if (scope !== 'all' && cluster === 'archive') continue;
      included.push({ ...item, cluster });
    }
    included.sort((a, b) => a.path.localeCompare(b.path));

    const visibleSet = new Set(included.map((i) => i.path));
    const fileByBase = new Map();
    for (const item of included) {
      if (!fileByBase.has(item.name)) fileByBase.set(item.name, []);
      fileByBase.get(item.name).push(item.path);
    }

    const edgeMap = new Map();
    const addEdge = (source, target, kind) => {
      if (!source || !target || source === target) return;
      if (!visibleSet.has(source) || !visibleSet.has(target)) return;
      const key = `${source}->${target}`;
      const existing = edgeMap.get(key);
      // Prefer link > import > ref > contains
      const rank = { link: 4, import: 3, ref: 2, contains: 1 };
      if (!existing || (rank[kind] || 0) > (rank[existing.kind] || 0)) {
        edgeMap.set(key, { source, target, kind });
      }
    };

    const GRAPH_EXT_RE = /\.(md|markdown|mdx|json|jsonc|js|mjs|cjs|ts|tsx|jsx|html|htm|yml|yaml)$/i;
    const MD_LINK_RE = /\[[^\]]*\]\(([^)\s]+)\)/g;
    const BACKTICK_PATH_RE = /`([A-Za-z0-9_.\-/]+\.(?:md|markdown|json|jsonc|js|mjs|cjs|ts|tsx|jsx|html|htm|yml|yaml)|[A-Za-z0-9_.\-/]+\/)`/g;
    const CODE_IMPORT_RE = /(?:require\(\s*['"]([^'"]+)['"]\s*\)|from\s+['"]([^'"]+)['"]|href\s*=\s*['"]([^'"]+)['"]|sendFile\([^)]*['"]([^'"]+)['"])/g;

    for (const item of included) {
      if (!GRAPH_EXT_RE.test(item.name) || item.size > 512 * 1024) continue;
      let text;
      try {
        text = fs.readFileSync(path.join(ROOT, item.path), 'utf8');
      } catch (_) {
        continue;
      }

      if (/\.(md|markdown|mdx)$/i.test(item.name)) {
        MD_LINK_RE.lastIndex = 0;
        let m;
        while ((m = MD_LINK_RE.exec(text)) !== null) {
          const t = resolveGraphTarget(item.path, m[1], visibleSet, fileByBase);
          if (t) addEdge(item.path, t, 'link');
        }
      }

      BACKTICK_PATH_RE.lastIndex = 0;
      let b;
      while ((b = BACKTICK_PATH_RE.exec(text)) !== null) {
        const t = resolveGraphTarget(item.path, b[1], visibleSet, fileByBase);
        if (t) addEdge(item.path, t, 'ref');
      }

      if (/\.(js|mjs|cjs|ts|tsx|jsx|html|htm|json)$/i.test(item.name)) {
        CODE_IMPORT_RE.lastIndex = 0;
        let c;
        while ((c = CODE_IMPORT_RE.exec(text)) !== null) {
          const raw = c[1] || c[2] || c[3] || c[4];
          const t = resolveGraphTarget(item.path, raw, visibleSet, fileByBase);
          if (t) addEdge(item.path, t, 'import');
        }
        if (item.path.endsWith('workspace-brain/server/server.js')) {
          const uiFile = 'docs/operations/universal-engineering-orchestration/workspace-brain/server/public/index.html';
          if (visibleSet.has(uiFile)) addEdge(item.path, uiFile, 'import');
        }
        if (item.path.endsWith('workspace-brain/server/package.json')) {
          for (const scriptTarget of [
            'docs/operations/universal-engineering-orchestration/workspace-brain/server/server.js',
            'docs/operations/universal-engineering-orchestration/workspace-brain/server/test-api.js',
            'docs/operations/universal-engineering-orchestration/workspace-brain/server/test-ui.js'
          ]) {
            if (visibleSet.has(scriptTarget)) addEdge(item.path, scriptTarget, 'ref');
          }
        }
      }
    }

    if (hierarchy) {
      // Connect folder README.md hubs to files inside the same folder
      for (const item of included) {
        if (item.name.toLowerCase() !== 'readme.md') continue;
        const dirPrefix = item.path.includes('/') ? item.path.split('/').slice(0, -1).join('/') + '/' : '';
        for (const peer of included) {
          if (peer.path === item.path) continue;
          if (!dirPrefix) {
            if (!peer.path.includes('/')) addEdge(item.path, peer.path, 'contains');
          } else if (peer.path.startsWith(dirPrefix)) {
            const rest = peer.path.slice(dirPrefix.length);
            if (!rest.includes('/')) addEdge(item.path, peer.path, 'contains');
          }
        }
      }
    }

    const edges = [...edgeMap.values()];
    const inDeg = new Map();
    const outDeg = new Map();
    for (const e of edges) {
      outDeg.set(e.source, (outDeg.get(e.source) || 0) + 1);
      inDeg.set(e.target, (inDeg.get(e.target) || 0) + 1);
    }

    const gitMap = new Map();
    if (cachedGitStatus && cachedGitStatus.available && Array.isArray(cachedGitStatus.changes)) {
      for (const ch of cachedGitStatus.changes) gitMap.set(ch.path, ch.label);
    }

    const clusterCounts = new Map();
    const nodes = included.map((item) => {
      clusterCounts.set(item.cluster, (clusterCounts.get(item.cluster) || 0) + 1);
      const inCount = inDeg.get(item.path) || 0;
      const outCount = outDeg.get(item.path) || 0;
      return {
        id: item.path,
        name: item.name,
        dir: item.path.includes('/') ? item.path.split('/').slice(0, -1).join('/') : '',
        cluster: item.cluster,
        ext: item.ext,
        size: item.size,
        mtime: item.mtime,
        inDegree: inCount,
        outDegree: outCount,
        degree: inCount + outCount,
        gitStatus: gitMap.get(item.path) || null
      };
    });

    const clusters = Object.keys(CLUSTER_META)
      .filter((id) => (clusterCounts.get(id) || 0) > 0)
      .map((id) => ({
        id,
        label: CLUSTER_META[id].label,
        color: CLUSTER_META[id].color,
        count: clusterCounts.get(id) || 0
      }));

    const isolatedCount = nodes.filter((n) => n.degree === 0).length;
    const result = {
      indexVersion,
      scope,
      hierarchy,
      generatedAt: Date.now(),
      stats: {
        nodeCount: nodes.length,
        edgeCount: edges.length,
        isolatedCount
      },
      clusters,
      nodes,
      edges
    };

    if (graphCache.size > 16) graphCache.clear();
    graphCache.set(cacheKey, result);
    return result;
  }

  app.get('/api/graph', async (req, res) => {
    if (!cachedGitStatus) cachedGitStatus = await computeGitStatus();
    const scope = req.query.scope === 'all' ? 'all' : 'core';
    const showHidden = req.query.hidden === '1' || req.query.hidden === 'true';
    const hierarchy = req.query.hierarchy === '1' || req.query.hierarchy === 'true';
    const data = buildGraphData({ scope, showHidden, hierarchy });
    res.set('Cache-Control', 'no-cache');
    res.json(data);
  });

  app.get('/api/overview', async (req, res) => {
    const extCounts = new Map();
    const visibleFiles = [];

    for (const item of fileMap.values()) {
      if (item.dir) continue;
      if (!item.hidden) visibleFiles.push(item);
      const ext = item.ext || '(no ext)';
      extCounts.set(ext, (extCounts.get(ext) || 0) + 1);
    }

    const recentFiles = visibleFiles
      .slice()
      .sort((a, b) => (b.mtime || 0) - (a.mtime || 0))
      .slice(0, 15)
      .map((f) => ({ path: f.path, name: f.name, size: f.size, mtime: f.mtime, ext: f.ext }));

    const topExtensions = [...extCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([ext, count]) => ({ ext, count }));

    const allPaths = [...fileMap.keys()];
    const countPrefix = (prefix, suffix = '.md') =>
      allPaths.filter((p) => p.startsWith(prefix) && (!suffix || p.endsWith(suffix))).length;

    const ueo = {
      architectureDocs: countPrefix('docs/architecture/universal-engineering-orchestration/', '.md'),
      workPackages: allPaths.filter(
        (p) =>
          p.startsWith('docs/operations/universal-engineering-orchestration/work-packages/') &&
          p.endsWith('.md') &&
          !p.endsWith('README.md') &&
          !p.endsWith('TEMPLATE.md')
      ).length,
      acceptanceRuns: allPaths.filter(
        (p) =>
          p.startsWith('docs/operations/universal-engineering-orchestration/acceptance/runs/') &&
          p.endsWith('.md') &&
          !p.endsWith('README.md')
      ).length,
      workspaceBrainSpecs: countPrefix('docs/specs/workspace-brain/', ''),
      skillsCount: new Set(
        allPaths
          .filter((p) => p.startsWith('.agents/skills/'))
          .map((p) => p.split('/')[2])
          .filter(Boolean)
      ).size,
      hasAgentsMd: fileMap.has('AGENTS.md'),
      hasGlossaryMd: fileMap.has('GLOSSARY.md'),
      hasReadmeMd: fileMap.has('README.md')
    };

    const git = cachedGitStatus || (await computeGitStatus());
    cachedGitStatus = git;

    res.set('Cache-Control', 'no-cache');
    res.json({
      rootName: path.basename(ROOT),
      stats: {
        totalFiles: visibleFiles.length,
        totalIncludingHidden: [...fileMap.values()].filter((i) => !i.dir).length,
        totalDirs: dirCount,
        totalSize: totalBytes,
        topExtensions
      },
      recentFiles,
      ueo,
      git: {
        available: git.available,
        branch: git.branch || null,
        headShort: git.headShort || null,
        dirtyCount: git.dirtyCount || 0
      },
      watcher: {
        active: watcherActive,
        clients: sseClients.size,
        indexVersion,
        uptimeMs: Date.now() - startedAt
      }
    });
  });

  app.get('/api/health', (req, res) => {
    const indexedFiles = [...fileMap.values()].filter((i) => !i.dir && !i.hidden).length;
    res.set('Cache-Control', 'no-cache');
    res.json({
      ok: true,
      root: ROOT,
      rootName: path.basename(ROOT),
      uptimeMs: Date.now() - startedAt,
      watcherActive,
      sseClients: sseClients.size,
      indexedFiles,
      indexVersion
    });
  });

  app.use('/api', (req, res) => {
    res.status(404).json({ error: `Unknown API endpoint: ${req.method} ${req.originalUrl}` });
  });

  app.get('*', (req, res) => {
    res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  });

  const server = http.createServer(app);
  const ready = new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, () => resolve(server));
  });

  function close() {
    closed = true;
    clearInterval(heartbeatInterval);
    if (gitBroadcastTimer) clearTimeout(gitBroadcastTimer);
    for (const timer of pendingFsTimers.values()) clearTimeout(timer);
    pendingFsTimers.clear();
    for (const proc of activeGitProcs) {
      try { proc.kill(); } catch (_) {}
    }
    activeGitProcs.clear();
    if (watcher) {
      try { watcher.close(); } catch (_) {}
      watcher = null;
    }
    if (gitWatcher) {
      try { gitWatcher.close(); } catch (_) {}
      gitWatcher = null;
    }
    for (const client of sseClients) {
      try { client.res.end(); } catch (_) {}
    }
    sseClients.clear();
    return new Promise((resolve) => server.close(() => resolve()));
  }

  return { app, server, ready, close };
}

if (require.main === module) {
  const instance = createWorkspaceServer();
  instance.ready
    .then((srv) => {
      const addr = srv.address();
      const port = addr && typeof addr === 'object' ? addr.port : 3000;
      console.log(`Workspace Brain web running on http://localhost:${port}`);
    })
    .catch((err) => {
      console.error('Failed to start Workspace Brain server:', err);
      process.exit(1);
    });
}

module.exports = { createWorkspaceServer };
