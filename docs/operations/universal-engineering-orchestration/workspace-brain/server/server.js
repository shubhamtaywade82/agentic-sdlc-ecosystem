const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const ROOT = path.resolve(__dirname, '../../../../..');

const EXCLUDED = new Set(['node_modules', '.git', '.next', 'dist', 'build', '.cache', 'coverage', '.turbo']);

app.use(express.static(path.join(__dirname, 'public'), {
  maxAge: '1h',
  etag: true,
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.html')) {
      res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    }
  }
}));

function resolveSafe(rel) {
  if (rel === undefined || rel === null) return ROOT;
  if (rel === '' || rel === '.') return ROOT;
  const full = path.resolve(ROOT, rel);
  if (full === ROOT) return full;
  if (!full.startsWith(ROOT + path.sep)) return null;
  return full;
}

function isMarkdown(name) { return /\.(md|markdown)$/i.test(name); }
function isImage(name) { return /\.(png|jpe?g|gif|svg|webp|ico|bmp)$/i.test(name); }
function isCode(name) { return /\.(js|ts|jsx|tsx|css|scss|less|html|xml|json|yaml|yml|toml|sh|bash|py|rb|go|rs|java|c|cpp|h|hpp|cs|php|sql|graphql|gql|vue|svelte|astro|mdx)$/i.test(name); }

const MIME = {
  '.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.gif':'image/gif',
  '.svg':'image/svg+xml','.webp':'image/webp','.ico':'image/x-icon','.bmp':'image/bmp',
  '.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8',
  '.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8',
  '.md':'text/plain; charset=utf-8','.txt':'text/plain; charset=utf-8',
  '.xml':'application/xml; charset=utf-8','.yaml':'text/yaml; charset=utf-8',
  '.yml':'text/yaml; charset=utf-8'
};

app.get('/api/list', (req, res) => {
  const dir = req.query.dir || '.';
  const full = resolveSafe(dir);
  if (!full) return res.status(403).json({ error: 'forbidden' });
  fs.readdir(full, { withFileTypes: true }, (err, entries) => {
    if (err) return res.status(404).json({ error: err.message });
    const out = entries
      .filter((e) => !e.name.startsWith('.') && !EXCLUDED.has(e.name))
      .map((e) => {
        const rel = (dir === '.' || dir === '') ? e.name : path.join(dir, e.name).replace(/\\/g, '/');
        let size = null, mtime = null;
        try { const st = fs.statSync(path.join(full, e.name)); size = st.size; mtime = st.mtimeMs; } catch (_) {}
        return { name: e.name, dir: e.isDirectory(), path: rel, size, mtime };
      })
      .sort((a, b) => {
        if (a.dir !== b.dir) return a.dir ? -1 : 1;
        return a.name.localeCompare(b.name);
      });
    res.set('Cache-Control', 'no-cache');
    res.json(out);
  });
});

app.get('/api/docs', (req, res) => {
  const docPath = req.query.path;
  const full = resolveSafe(docPath);
  if (!full) return res.status(403).json({ error: 'forbidden' });
  fs.stat(full, (err, st) => {
    if (err) return res.status(404).json({ error: err.message });
    if (st.isDirectory()) return res.status(400).json({ error: 'path is a directory' });
    fs.readFile(full, 'utf8', (err2, data) => {
      if (err2) return res.status(404).json({ error: err2.message });
      res.set('Cache-Control', 'no-cache');
      res.type('text/plain; charset=utf-8');
      res.send(data);
    });
  });
});

app.get('/api/raw', (req, res) => {
  const p = req.query.path;
  const full = resolveSafe(p);
  if (!full) return res.status(403).json({ error: 'forbidden' });
  fs.stat(full, (err, st) => {
    if (err) return res.status(404).json({ error: err.message });
    if (st.isDirectory()) return res.status(400).json({ error: 'path is a directory' });
    const ext = path.extname(full).toLowerCase();
    res.set('Content-Type', MIME[ext] || 'application/octet-stream');
    res.set('Cache-Control', 'public, max-age=3600');
    fs.createReadStream(full).pipe(res);
  });
});

app.get('/api/meta', (req, res) => {
  const p = req.query.path;
  const full = resolveSafe(p);
  if (!full) return res.status(403).json({ error: 'forbidden' });
  fs.stat(full, (err, st) => {
    if (err) return res.status(404).json({ error: err.message });
    res.json({ path: p, size: st.size, mtime: st.mtimeMs, isDir: st.isDirectory() });
  });
});

app.get('/api/search', (req, res) => {
  const q = (req.query.q || '').trim().toLowerCase();
  const root = req.query.root || '.';
  const fullRoot = resolveSafe(root);
  if (!q || !fullRoot) return res.json({ results: [] });
  const results = [];
  const MAX = 60;
  function walk(dir, rel) {
    if (results.length >= MAX) return;
    let entries;
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
    for (const e of entries) {
      if (e.name.startsWith('.') || EXCLUDED.has(e.name)) continue;
      const full = path.join(dir, e.name);
      const r = (rel === '.' || rel === '') ? e.name : path.join(rel, e.name).replace(/\\/g, '/');
      if (e.isDirectory()) { walk(full, r); }
      else if (/\.(md|markdown|txt|json|js|ts|css|html|yaml|yml|toml|py|go|rs|java)$/i.test(e.name)) {
        try {
          const content = fs.readFileSync(full, 'utf8');
          const idx = content.toLowerCase().indexOf(q);
          if (idx !== -1) {
            const start = Math.max(0, idx - 60);
            const snippet = content.slice(start, idx + q.length + 60).replace(/\s+/g, ' ');
            results.push({ path: r, snippet });
            if (results.length >= MAX) return;
          }
        } catch (_) {}
      }
      if (results.length >= MAX) return;
    }
  }
  walk(fullRoot, root === '.' ? '.' : root);
  res.set('Cache-Control', 'no-cache');
  res.json({ query: q, results });
});

app.get('/api/health', (req, res) => res.json({ ok: true, root: ROOT }));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(3000, () => console.log('Workspace Brain web running on http://localhost:3000'));