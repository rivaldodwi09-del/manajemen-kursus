const http = require('http'), fs = require('fs'), path = require('path');
const config = require('../config'); const { createDb } = require('./db');
const { tambahPeserta } = require('./peserta'); const { tambahJadwal, ubahJadwal, daftarkan } = require('./jadwal');
const { catatAbsensi } = require('./absensi');
function createServer(db) {
  return http.createServer((req, res) => {
    const send = (c, o) => { res.writeHead(c, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
    const url = req.url.split('?')[0];
    if (req.method === 'GET' && !url.startsWith('/api')) {
      res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end(fs.readFileSync(path.join(__dirname, '../public/index.html')));
    }
    let body = ''; req.on('data', c => body += c);
    req.on('end', () => {
      try {
        const b = body ? JSON.parse(body) : {}; const m = req.method; let r;
        if (m === 'GET' && url === '/api/peserta') r = db.data.peserta;
        else if (m === 'POST' && url === '/api/peserta') return send(201, tambahPeserta(db, b));
        else if (m === 'GET' && url === '/api/jadwal') r = db.data.jadwal;
        else if (m === 'POST' && url === '/api/jadwal') return send(201, tambahJadwal(db, b));
        else if (m === 'PUT' && /^\/api\/jadwal\/\d+$/.test(url)) r = ubahJadwal(db, +url.split('/')[3], b);
        else if (m === 'POST' && /^\/api\/jadwal\/\d+\/daftar$/.test(url)) return send(201, daftarkan(db, +url.split('/')[3], b.pesertaId));
        else if (m === 'GET' && url === '/api/absensi') r = db.data.absensi;
        else if (m === 'POST' && url === '/api/absensi') return send(201, catatAbsensi(db, b));
        else return send(404, { error: 'Not found' });
        send(200, r);
      } catch (e) { send(e.status || 500, { error: e.message }); }
    });
  });
}
module.exports = { createServer };
if (require.main === module) {
  const db = createDb(config.dbFile);
  createServer(db).listen(config.port, () => config.logLevel !== 'silent' && console.log(`[${config.env}] http://localhost:${config.port}`));
}
