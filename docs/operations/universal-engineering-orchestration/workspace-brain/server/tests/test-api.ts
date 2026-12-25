import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { createWorkspaceServer, WorkspaceServerInstance } from '../src/server';

const REPO_ROOT = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');

interface TestApp {
  baseUrl: string;
  close: () => Promise<void>;
}

interface SSEConnection {
  events: Array<{ event: string; data: unknown }>;
  close: () => void;
}

async function startTestServer(rootDir: string): Promise<TestApp> {
  const srv = createWorkspaceServer({ rootDir, port: 0, watch: true });
  await srv.ready;
  const addr = srv.server.address();
  if (!addr || typeof addr === 'string') throw new Error('unexpected server address');
  return {
    baseUrl: `http://127.0.0.1:${addr.port}`,
    close: () => srv.close()
  };
}

function connectSSE(url: string): Promise<SSEConnection> {
  return new Promise((resolve, reject) => {
    const events: SSEConnection['events'] = [];
    const req = http.get(url, (res) => {
      if (res.statusCode !== 200) {
        reject(new Error(`SSE unexpected status ${res.statusCode}`));
        return;
      }
      let buf = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => {
        buf += chunk;
        let idx: number;
        while ((idx = buf.indexOf('\n\n')) !== -1) {
          const frame = buf.slice(0, idx);
          buf = buf.slice(idx + 2);
          if (!frame || frame.startsWith(':')) continue;
          let eventName = 'message';
          const dataLines: string[] = [];
          for (const line of frame.split('\n')) {
            if (line.startsWith('event:')) eventName = line.slice(6).trim();
            else if (line.startsWith('data:')) dataLines.push(line.slice(5).trim());
          }
          let data: unknown = dataLines.join('\n');
          try {
            data = JSON.parse(data as string);
          } catch {
            /* keep raw */
          }
          events.push({ event: eventName, data });
        }
      });
      resolve({
        events,
        close: () => {
          req.destroy();
          res.destroy();
        }
      });
    });
    req.on('error', reject);
  });
}

async function waitForEvent(
  events: SSEConnection['events'],
  predicate: (e: SSEConnection['events'][number]) => boolean,
  timeoutMs = 4000
): Promise<SSEConnection['events'][number]> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const found = events.find(predicate);
    if (found) return found;
    await new Promise((r) => setTimeout(r, 30));
  }
  throw new Error(`Timed out waiting for SSE event. Saw: ${JSON.stringify(events)}`);
}

test('repo root API: health, list, files, overview, search, git, and security', async () => {
  const app = await startTestServer(REPO_ROOT);
  try {
    const healthRes = await fetch(`${app.baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = (await healthRes.json()) as { ok: boolean; rootName: string; indexedFiles: number };
    assert.equal(health.ok, true);
    assert.equal(health.rootName, path.basename(REPO_ROOT));
    assert.equal(typeof health.indexedFiles, 'number');
    assert.ok(health.indexedFiles > 50);

    const expectedTopCount = fs
      .readdirSync(REPO_ROOT, { withFileTypes: true })
      .filter((e) => !e.name.startsWith('.') && !['node_modules', '__pycache__'].includes(e.name)).length;

    const listRes = await fetch(`${app.baseUrl}/api/list?dir=.`);
    assert.equal(listRes.status, 200);
    const list = (await listRes.json()) as Array<{ name: string; dir: boolean }>;
    assert.equal(list.length, expectedTopCount);
    assert.equal(list[0].dir, true);

    const hiddenRes = await fetch(`${app.baseUrl}/api/list?dir=.&hidden=1`);
    assert.equal(hiddenRes.status, 200);
    const hiddenList = (await hiddenRes.json()) as Array<{ name: string; dir: boolean }>;
    assert.ok(hiddenList.some((e) => e.name === '.agents' && e.dir));
    assert.ok(!hiddenList.some((e) => e.name === '.git'));

    const filesRes = await fetch(`${app.baseUrl}/api/files`);
    assert.equal(filesRes.status, 200);
    const filesPayload = (await filesRes.json()) as { files: Array<{ path: string }> };
    assert.ok(Array.isArray(filesPayload.files));
    assert.ok(filesPayload.files.some((f) => f.path === 'docs/architecture/universal-engineering-orchestration/README.md'));

    const overviewRes = await fetch(`${app.baseUrl}/api/overview`);
    assert.equal(overviewRes.status, 200);
    const overview = (await overviewRes.json()) as {
      stats: { totalFiles: number };
      recentFiles: unknown[];
      ueo: { architectureDocs: number };
    };
    assert.ok(overview.stats.totalFiles >= 50);
    assert.ok(Array.isArray(overview.recentFiles) && overview.recentFiles.length > 0);
    assert.ok(overview.ueo.architectureDocs >= 13);

    const searchRes = await fetch(`${app.baseUrl}/api/search?q=universal`);
    assert.equal(searchRes.status, 200);
    const search = (await searchRes.json()) as {
      results: Array<{ line: number; matchCount: number }>;
    };
    assert.ok(search.results.length > 0);
    assert.equal(typeof search.results[0].line, 'number');
    assert.ok(search.results[0].matchCount >= 1);

    const gitRes = await fetch(`${app.baseUrl}/api/git/status`);
    assert.equal(gitRes.status, 200);
    const git = (await gitRes.json()) as {
      available: boolean;
      branch: string;
      commits: unknown[];
    };
    assert.equal(git.available, true);
    assert.ok(typeof git.branch === 'string' && git.branch.length > 0);
    assert.ok(Array.isArray(git.commits) && git.commits.length > 0);

    // Negative & security checks
    const travRes = await fetch(`${app.baseUrl}/api/docs?path=../../Windows/win.ini`);
    assert.equal(travRes.status, 403);

    const gitTravRes = await fetch(`${app.baseUrl}/api/docs?path=.git/HEAD`);
    assert.equal(gitTravRes.status, 403);

    const missingRes = await fetch(`${app.baseUrl}/api/docs?path=definitely-missing-file-12345.md`);
    assert.equal(missingRes.status, 404);

    const dirAsDocRes = await fetch(`${app.baseUrl}/api/docs?path=docs`);
    assert.equal(dirAsDocRes.status, 400);

    const metaRes = await fetch(`${app.baseUrl}/api/meta?path=README.md`);
    assert.equal(metaRes.status, 200);
    const meta = (await metaRes.json()) as { lines: number; words: number };
    assert.ok(meta.lines > 10 && meta.words > 20);

    const badRegexRes = await fetch(`${app.baseUrl}/api/search?q=(unclosed&regex=1`);
    assert.equal(badRegexRes.status, 400);

    const unknownApiRes = await fetch(`${app.baseUrl}/api/does-not-exist`);
    assert.equal(unknownApiRes.status, 404);
    const unknownApiJson = (await unknownApiRes.json()) as { error?: string };
    assert.ok(unknownApiJson.error);

    const recentListRes = await fetch(`${app.baseUrl}/api/list?dir=.&sort=recent`);
    assert.equal(recentListRes.status, 200);
    const recentList = (await recentListRes.json()) as Array<{ dir: boolean; mtime: number | null }>;
    const recentFiles = recentList.filter((x) => !x.dir);
    for (let i = 1; i < recentFiles.length; i++) {
      assert.ok(
        (recentFiles[i - 1].mtime || 0) >= (recentFiles[i].mtime || 0),
        'Files must be sorted by descending mtime when sort=recent'
      );
    }

    const diffTravRes = await fetch(`${app.baseUrl}/api/git/diff?path=../../etc/passwd`);
    assert.equal(diffTravRes.status, 403);

    // Relationship graph API checks
    const graphRes = await fetch(`${app.baseUrl}/api/graph`);
    assert.equal(graphRes.status, 200);
    const graph = (await graphRes.json()) as {
      scope: string;
      nodes: unknown[];
      edges: Array<{ source: string; target: string }>;
      clusters: unknown[];
    };
    assert.equal(graph.scope, 'core');
    assert.ok(Array.isArray(graph.nodes) && graph.nodes.length >= 25);
    assert.ok(Array.isArray(graph.edges) && graph.edges.length >= 15);
    assert.ok(Array.isArray(graph.clusters) && graph.clusters.length >= 3);
    assert.ok(
      graph.edges.some(
        (e) =>
          e.source === 'docs/architecture/universal-engineering-orchestration/README.md' &&
          e.target === 'docs/architecture/universal-engineering-orchestration/ECOSYSTEM_PRODUCT_VISION.md'
      ),
      'Expected architecture README to link to ECOSYSTEM_PRODUCT_VISION.md'
    );
    assert.ok(
      graph.edges.some((e) => e.source === 'CLAUDE.md' && e.target === 'AGENTS.md'),
      'Expected CLAUDE.md to reference AGENTS.md'
    );

    const allGraphRes = await fetch(`${app.baseUrl}/api/graph?scope=all&hidden=1`);
    assert.equal(allGraphRes.status, 200);
    const allGraph = (await allGraphRes.json()) as { nodes: unknown[] };
    assert.ok(allGraph.nodes.length > graph.nodes.length, 'scope=all&hidden=1 must include archive and hidden nodes');
  } finally {
    await app.close();
  }
});

test('sandbox live updates: SSE emits create, modify, delete events and degraded non-git status', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wb-live-test-'));
  fs.writeFileSync(path.join(tmpDir, 'README.md'), '# Initial\nLine 1\n', 'utf8');
  const app = await startTestServer(tmpDir);
  let sse: SSEConnection | null = null;
  try {
    // Degraded non-git directory check
    const gitRes = await fetch(`${app.baseUrl}/api/git/status`);
    assert.equal(gitRes.status, 200);
    const git = (await gitRes.json()) as { available: boolean };
    assert.equal(git.available, false);

    sse = await connectSSE(`${app.baseUrl}/api/events`);
    await waitForEvent(sse.events, (e) => e.event === 'connected');

    // Create file with cross-link -> graph reflects new node and edge
    const liveFile = path.join(tmpDir, 'live-note.md');
    fs.writeFileSync(liveFile, '# Live Note\nSee [Initial](README.md).\n', 'utf8');
    const createdEvt = await waitForEvent(
      sse.events,
      (e) =>
        e.event === 'fs-change' &&
        (e.data as { path?: string; kind?: string })?.path === 'live-note.md' &&
        (e.data as { kind?: string })?.kind === 'create'
    );
    assert.equal((createdEvt.data as { exists: boolean }).exists, true);

    const g1 = (await (await fetch(`${app.baseUrl}/api/graph`)).json()) as {
      edges: Array<{ source: string; target: string }>;
    };
    assert.ok(
      g1.edges.some((e) => e.source === 'live-note.md' && e.target === 'README.md'),
      'Expected /api/graph to include new live-note.md -> README.md edge'
    );

    // Modify file
    await new Promise((r) => setTimeout(r, 180));
    fs.writeFileSync(liveFile, '# Live Note\nVersion 2 (link removed)\n', 'utf8');
    const modEvt = await waitForEvent(
      sse.events,
      (e) =>
        e.event === 'fs-change' &&
        (e.data as { path?: string; kind?: string })?.path === 'live-note.md' &&
        (e.data as { kind?: string })?.kind === 'modify'
    );
    assert.equal((modEvt.data as { exists: boolean }).exists, true);

    const g2 = (await (await fetch(`${app.baseUrl}/api/graph`)).json()) as {
      edges: Array<{ source: string; target: string }>;
    };
    assert.equal(
      g2.edges.some((e) => e.source === 'live-note.md' && e.target === 'README.md'),
      false,
      'Expected removed link to disappear from /api/graph'
    );

    // Delete file
    await new Promise((r) => setTimeout(r, 180));
    fs.unlinkSync(liveFile);
    const delEvt = await waitForEvent(
      sse.events,
      (e) =>
        e.event === 'fs-change' &&
        (e.data as { path?: string; kind?: string })?.path === 'live-note.md' &&
        (e.data as { kind?: string })?.kind === 'delete'
    );
    assert.equal((delEvt.data as { exists: boolean }).exists, false);
  } finally {
    if (sse) sse.close();
    await app.close();
    await new Promise((r) => setTimeout(r, 80));
    fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 10, retryDelay: 60 });
  }
});

test('secrets and unsafe regex: dotenv/agent-state blocked, raw is sandboxed, long lines skipped', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wb-secrets-'));
  fs.writeFileSync(path.join(tmpDir, '.env'), 'TOKEN=abc\n');
  fs.mkdirSync(path.join(tmpDir, '.omc'));
  fs.writeFileSync(path.join(tmpDir, '.omc', 'notes.md'), 'private\n');
  fs.writeFileSync(path.join(tmpDir, 'page.html'), '<script>1</script>\n');
  fs.writeFileSync(path.join(tmpDir, 'long.txt'), 'a'.repeat(5000) + '!\n');
  fs.writeFileSync(path.join(tmpDir, 'words.txt'), 'aaaa\nbbb\n');
  fs.symlinkSync('.env', path.join(tmpDir, 'leak.txt'));
  fs.symlinkSync('.omc', path.join(tmpDir, 'leakdir'));
  const app = await startTestServer(tmpDir);
  try {
    for (const p of ['.env', '.omc/notes.md']) {
      for (const endpoint of ['docs', 'raw', 'meta']) {
        const res = await fetch(`${app.baseUrl}/api/${endpoint}?path=${encodeURIComponent(p)}`);
        assert.equal(res.status, 403, `${endpoint} must refuse ${p}`);
      }
    }

    const files = (await (await fetch(`${app.baseUrl}/api/files?hidden=1`)).json()) as { files: Array<{ path: string }> };
    assert.ok(!files.files.some((f) => f.path === '.env' || f.path.startsWith('.omc/')));

    for (const p of ['leak.txt', 'leakdir/notes.md']) {
      const res = await fetch(`${app.baseUrl}/api/raw?path=${encodeURIComponent(p)}`);
      assert.equal(res.status, 403, `symlink to a secret must be refused: ${p}`);
    }

    const raw = await fetch(`${app.baseUrl}/api/raw?path=page.html`);
    assert.equal(raw.status, 200);
    assert.equal(raw.headers.get('content-security-policy'), 'sandbox');

    const started = Date.now();
    const search = await fetch(`${app.baseUrl}/api/search?q=${encodeURIComponent('(a+)+$')}&regex=1`);
    assert.equal(search.status, 200);
    assert.ok(Date.now() - started < 3000, 'regex search must skip very long lines');

    const emptyMatch = await fetch(`${app.baseUrl}/api/search?q=${encodeURIComponent('a*')}&regex=1&ext=txt`, {
      signal: AbortSignal.timeout(5000)
    });
    assert.equal(emptyMatch.status, 200, 'a regex that matches the empty string must terminate');
  } finally {
    await app.close();
    fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 10, retryDelay: 60 });
  }
});

test('security hardening: symlink secrets, case variants, nested secrets, ReDoS line cap, docs nosniff', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wb-hardening-'));
  fs.writeFileSync(path.join(tmpDir, '.env'), 'TOKEN=abc\n');
  fs.writeFileSync(path.join(tmpDir, '.ENV'), 'TOKEN=abc\n');
  fs.writeFileSync(path.join(tmpDir, '.Env'), 'TOKEN=abc\n');
  fs.writeFileSync(path.join(tmpDir, '.npmrc'), '//registry\n');
  fs.mkdirSync(path.join(tmpDir, 'subdir'), { recursive: true });
  fs.writeFileSync(path.join(tmpDir, 'subdir', '.env'), 'nested\n');
  fs.mkdirSync(path.join(tmpDir, 'deep', 'nested'), { recursive: true });
  fs.writeFileSync(path.join(tmpDir, 'deep', 'nested', '.npmrc'), 'nested\n');
  fs.writeFileSync(path.join(tmpDir, 'safe.txt'), 'hello\n');
  fs.symlinkSync('.env', path.join(tmpDir, 'leak-link'));
  fs.writeFileSync(path.join(tmpDir, 'redos.txt'), 'a'.repeat(600) + '!\n');

  const app = await startTestServer(tmpDir);
  try {
    // Symlink to a secret must be refused even via /api/docs (resolveSafe realpath check).
    const docLink = await fetch(`${app.baseUrl}/api/docs?path=${encodeURIComponent('leak-link')}`);
    assert.equal(docLink.status, 403, 'symlink to secret via /api/docs must be refused');

    // Case-variant and nested secrets must be refused on docs/raw/meta.
    for (const p of ['.ENV', '.Env', '.npmrc', 'subdir/.env', 'deep/nested/.npmrc']) {
      for (const endpoint of ['docs', 'raw', 'meta']) {
        const res = await fetch(`${app.baseUrl}/api/${endpoint}?path=${encodeURIComponent(p)}`);
        assert.equal(res.status, 403, `${endpoint} must refuse ${p}`);
      }
    }

    // A normal file served by /api/docs must carry X-Content-Type-Options: nosniff.
    const docSafe = await fetch(`${app.baseUrl}/api/docs?path=safe.txt`);
    assert.equal(docSafe.status, 200);
    assert.equal(docSafe.headers.get('x-content-type-options'), 'nosniff');

    // A regex search over a file with a >500-char line must complete quickly
    // (long lines are skipped instead of catastrophically backtracked).
    const started = Date.now();
    const search = await fetch(`${app.baseUrl}/api/search?q=${encodeURIComponent('(a+)+$')}&regex=1`);
    assert.equal(search.status, 200);
    assert.ok(Date.now() - started < 3000, 'regex search must skip lines over 500 chars');
  } finally {
    await app.close();
    fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 10, retryDelay: 60 });
  }
});

test('REV-P0-04: webpages sandbox CSP, index CSP, CDN SRI integrity, and markdown sanitization', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wb-xss-'));
  fs.mkdirSync(path.join(tmpDir, 'webpages'), { recursive: true });
  fs.writeFileSync(path.join(tmpDir, 'webpages', 'demo.html'), '<h1>demo</h1>\n');
  const app = await startTestServer(tmpDir);
  try {
    // 1. /webpages/*.html must run sandboxed in an opaque origin (no allow-same-origin).
    const wpRes = await fetch(`${app.baseUrl}/webpages/demo.html`);
    assert.equal(wpRes.status, 200);
    const wpCsp = wpRes.headers.get('content-security-policy') || '';
    assert.match(wpCsp, /\bsandbox\b/, '/webpages must send CSP sandbox');
    assert.doesNotMatch(wpCsp, /allow-same-origin/, '/webpages CSP must not grant allow-same-origin');
    assert.equal(wpRes.headers.get('x-content-type-options'), 'nosniff');

    // 2. App index.html must send a CSP blocking inline scripts and object embeds.
    const indexRes = await fetch(`${app.baseUrl}/`);
    assert.equal(indexRes.status, 200);
    const appCsp = indexRes.headers.get('content-security-policy') || '';
    assert.match(appCsp, /script-src\s+'self'/, 'index.html must restrict script-src');
    assert.doesNotMatch(appCsp, /script-src[^;]*'unsafe-inline'/, 'script-src must disallow unsafe-inline');
    assert.match(appCsp, /object-src\s+'none'/, 'index.html must set object-src none');
    assert.equal(indexRes.headers.get('x-content-type-options'), 'nosniff');

    // 3. Every CDN <script> and stylesheet <link> in public/index.html must pin SRI + crossorigin.
    const indexHtml = await indexRes.text();
    const cdnTags = [...indexHtml.matchAll(/<(script|link)\b[^>]*?(?:cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com)[^>]*>/gi)]
      .map((m) => m[0])
      .filter((tag) => !/\brel="preconnect"/i.test(tag));
    assert.equal(cdnTags.length, 4, 'expected 3 CDN scripts and 1 hljs stylesheet');
    for (const tag of cdnTags) {
      assert.match(tag, /\bintegrity="sha384-[A-Za-z0-9+/=]+"/, `missing SHA-384 integrity on: ${tag}`);
      assert.match(tag, /\bcrossorigin="anonymous"/, `missing crossorigin="anonymous" on: ${tag}`);
    }

    // 4. app.ts and built public/app.js must sanitize markdown HTML via DOMParser instead of raw innerHTML.
    const appTs = fs.readFileSync(path.resolve(__dirname, '..', 'src', 'frontend', 'app.ts'), 'utf8');
    const appJs = fs.readFileSync(path.resolve(__dirname, '..', 'public', 'app.js'), 'utf8');
    assert.doesNotMatch(appTs, /wrap\.innerHTML\s*=\s*html\b/, 'raw marked HTML must not be assigned to wrap.innerHTML');
    assert.match(appTs, /DOMParser/, 'markdown sanitizer must parse via inert DOMParser');
    assert.match(appTs, /securityLevel:\s*'strict'/, 'mermaid must explicitly enforce strict securityLevel');
    assert.match(appTs, /hljsLink\.integrity\s*=/, 'theme switcher must update hljsTheme SRI integrity');
    assert.match(appJs, /DOMParser/, 'built public/app.js must include DOMParser sanitizer');
    assert.match(appJs, /securityLevel:"strict"/, 'built public/app.js must include mermaid strict securityLevel');
  } finally {
    await app.close();
    fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 10, retryDelay: 60 });
  }
});
