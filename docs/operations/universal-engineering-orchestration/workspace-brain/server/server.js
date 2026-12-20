const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const ROOT = path.resolve(__dirname, '../../../../..');

app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/docs', (req, res) => {
  const docPath = req.query.path;
  if (!docPath) return res.status(400).json({ error: 'path required' });
  const full = path.resolve(ROOT, docPath);
  if (!full.startsWith(ROOT)) return res.status(403).json({ error: 'forbidden' });
  fs.readFile(full, 'utf8', (err, data) => {
    if (err) return res.status(404).json({ error: err.message });
    res.type('text/plain').send(data);
  });
});

app.get('/api/list', (req, res) => {
  const dir = req.query.dir || 'docs';
  const full = path.resolve(ROOT, dir);
  if (!full.startsWith(ROOT)) return res.status(403).json({ error: 'forbidden' });
  fs.readdir(full, { withFileTypes: true }, (err, entries) => {
    if (err) return res.status(404).json({ error: err.message });
    res.json(entries.map(e => ({ name: e.name, dir: e.isDirectory() })));
  });
});

app.listen(3000, () => console.log('Workspace Brain web running on http://localhost:3000'));
