// Tiny static server for the Level Line prototype: node serve.js → http://localhost:5173
const http = require('http'), fs = require('fs'), path = require('path');
const root = __dirname, port = process.env.PORT || 5173;
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.ttf': 'font/ttf' };
http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, { Allow: 'GET, HEAD' }); return res.end(); }
  let p;
  try { p = decodeURIComponent(req.url.split('?')[0]); }
  catch { res.writeHead(400); return res.end(); }
  if (p === '/') p = '/index.html';
  const file = path.resolve(root, `.${p.replaceAll('\\', '/')}`);
  const relative = path.relative(root, file);
  if (!relative || relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative) || relative.split(path.sep).some(segment => segment.startsWith('.'))) { res.writeHead(403); return res.end(); }
  fs.stat(file, (err, stat) => {
    if (err || !stat.isFile()) { res.writeHead(404); return res.end('Not found'); }
    const size = stat.size;
    const headers = { 'Content-Type': types[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes', 'Content-Length': size };
    let status = 200, start = 0, end = size - 1;
    if (req.headers.range) {
      const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
      if (range && range[1]) { start = Number(range[1]); if (range[2]) end = Math.min(end, Number(range[2])); }
      else if (range && range[2]) { start = Math.max(0, size - Number(range[2])); }
      if (!range || (!range[1] && !range[2]) || start > end || start >= size) {
        res.writeHead(416, { 'Content-Range': `bytes */${size}` }); return res.end();
      }
      status = 206;
      headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
      headers['Content-Length'] = end - start + 1;
    }
    if (req.method === 'HEAD' || !size) { res.writeHead(status, headers); return res.end(); }
    const stream = fs.createReadStream(file, { start, end });
    stream.once('open', () => { res.writeHead(status, headers); stream.pipe(res); });
    stream.once('error', () => { if (res.headersSent) res.destroy(); else { res.writeHead(404); res.end('Not found'); } });
    res.once('close', () => stream.destroy());
  });
}).listen(port, '127.0.0.1', () => console.log(`Level Line prototype: http://localhost:${port}`));
