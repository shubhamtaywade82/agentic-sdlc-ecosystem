const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');

const { createWorkspaceServer } = require('./server');

const REPO_ROOT = path.resolve(__dirname, '../../../../..');

async function startTestServer(rootDir) {
  const srv = createWorkspaceServer({ rootDir, port: 0, watch: true });
  await srv.ready;
  const addr = srv.server.address();
  return {
    baseUrl: `http://127.0.0.1:${addr.port}`,
    close: () => srv.close()
  };
}

function connectSSE(url) {
  return new Promise((resolve, reject) => {
    const events = [];
    const req = http.get(url, (res) => {
      if (res.statusCode !== 200) {
        reject(new Error(`SSE unexpected status ${res.statusCode}`));
        return;
      }
      let buf = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => {
        buf += chunk;
        let idx;
        while ((idx = buf.indexOf('\n\n')) !== -1) {
          const frame = buf.slice(0, idx);
          buf = buf.slice(idx + 2);
          if (!frame || frame.startsWith(':')) continue;
          let eventName = 'message';
          const dataLines = [];
          for (const line of frame.split('\n')) {
            if (line.startsWith('event:')) eventName = line.slice(6).trim();
            else if (line.startsWith('data:')) dataLines.push(line.slice(5).trim());
          }
          let data = dataLines.join('\n');
          try { data = JSON.parse(data); } catch (_) {}
          events.push({ event: eventName, data });
        }
      });
      resolve({
        events,
        close: () => { req.destroy(); res.destroy(); }
      });
    });
    req.on('error', reject);
  });
}

async function waitForEvent(events, predicate, timeoutMs = 4000) {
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
    const health = await healthRes.json();
    assert.equal(health.ok, true);
    assert.equal(health.root, REPO_ROOT);
    assert.equal(typeof health.indexedFiles, 'number');
    assert.ok(health.indexedFiles > 50);

    const listRes = await fetch(`${app.baseUrl}/api/list?dir=.`);
    assert.equal(listRes.status, 200);
    const list = await listRes.json();
    assert.equal(list.length, 10);
    assert.equal(list[0].dir, true);

    const hiddenRes = await fetch(`${app.baseUrl}/api/list?dir=.&hidden=1`);
    assert.equal(hiddenRes.status, 200);
    const hiddenList = await hiddenRes.json();
    assert.ok(hiddenList.some((e) => e.name === '.agents' && e.dir));
    assert.ok(!hiddenList.some((e) => e.name === '.git'));

    const filesRes = await fetch(`${app.baseUrl}/api/files`);
    assert.equal(filesRes.status, 200);
    const filesPayload = await filesRes.json();
    assert.ok(Array.isArray(filesPayload.files));
    assert.ok(filesPayload.files.some((f) => f.path === 'docs/architecture/universal-engineering-orchestration/README.md'));

    const overviewRes = await fetch(`${app.baseUrl}/api/overview`);
    assert.equal(overviewRes.status, 200);
    const overview = await overviewRes.json();
    assert.ok(overview.stats.totalFiles >= 50);
    assert.ok(Array.isArray(overview.recentFiles) && overview.recentFiles.length > 0);
    assert.ok(overview.ueo.architectureDocs >= 13);

    const searchRes = await fetch(`${app.baseUrl}/api/search?q=universal`);
    assert.equal(searchRes.status, 200);
    const search = await searchRes.json();
    assert.ok(search.results.length > 0);
    assert.equal(typeof search.results[0].line, 'number');
    assert.ok(search.results[0].matchCount >= 1);

    const gitRes = await fetch(`${app.baseUrl}/api/git/status`);
    assert.equal(gitRes.status, 200);
    const git = await gitRes.json();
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
    const meta = await metaRes.json();
    assert.ok(meta.lines > 10 && meta.words > 20);

    const badRegexRes = await fetch(`${app.baseUrl}/api/search?q=(unclosed&regex=1`);
    assert.equal(badRegexRes.status, 400);

    const unknownApiRes = await fetch(`${app.baseUrl}/api/does-not-exist`);
    assert.equal(unknownApiRes.status, 404);
    const unknownApiJson = await unknownApiRes.json();
    assert.ok(unknownApiJson.error);

    const recentListRes = await fetch(`${app.baseUrl}/api/list?dir=.&sort=recent`);
    assert.equal(recentListRes.status, 200);
    const recentList = await recentListRes.json();
    const recentFiles = recentList.filter((x) => !x.dir);
    for (let i = 1; i < recentFiles.length; i++) {
      assert.ok((recentFiles[i - 1].mtime || 0) >= (recentFiles[i].mtime || 0), 'Files must be sorted by descending mtime when sort=recent');
    }

    const diffTravRes = await fetch(`${app.baseUrl}/api/git/diff?path=../../etc/passwd`);
    assert.equal(diffTravRes.status, 403);
  } finally {
    await app.close();
  }
});

test('sandbox live updates: SSE emits create, modify, delete events and degraded non-git status', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wb-live-test-'));
  fs.writeFileSync(path.join(tmpDir, 'README.md'), '# Initial\nLine 1\n', 'utf8');
  const app = await startTestServer(tmpDir);
  let sse = null;
  try {
    // Degraded non-git directory check
    const gitRes = await fetch(`${app.baseUrl}/api/git/status`);
    assert.equal(gitRes.status, 200);
    const git = await gitRes.json();
    assert.equal(git.available, false);

    sse = await connectSSE(`${app.baseUrl}/api/events`);
    await waitForEvent(sse.events, (e) => e.event === 'connected');

    // Create file
    const liveFile = path.join(tmpDir, 'live-note.md');
    fs.writeFileSync(liveFile, '# Live Note\nVersion 1\n', 'utf8');
    const createdEvt = await waitForEvent(
      sse.events,
      (e) => e.event === 'fs-change' && e.data && e.data.path === 'live-note.md' && e.data.kind === 'create'
    );
    assert.equal(createdEvt.data.exists, true);

    // Modify file
    await new Promise((r) => setTimeout(r, 180));
    fs.writeFileSync(liveFile, '# Live Note\nVersion 2\n', 'utf8');
    const modEvt = await waitForEvent(
      sse.events,
      (e) => e.event === 'fs-change' && e.data && e.data.path === 'live-note.md' && e.data.kind === 'modify'
    );
    assert.equal(modEvt.data.exists, true);

    // Delete file
    await new Promise((r) => setTimeout(r, 180));
    fs.unlinkSync(liveFile);
    const delEvt = await waitForEvent(
      sse.events,
      (e) => e.event === 'fs-change' && e.data && e.data.path === 'live-note.md' && e.data.kind === 'delete'
    );
    assert.equal(delEvt.data.exists, false);
  } finally {
    if (sse) sse.close();
    await app.close();
    await new Promise((r) => setTimeout(r, 80));
    fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 10, retryDelay: 60 });
  }
});
