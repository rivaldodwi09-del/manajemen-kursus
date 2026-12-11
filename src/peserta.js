const { fail } = require('./db');
function tambahPeserta(db, { nama, email }) {
  if (!nama || !email) fail(400, 'Nama dan email wajib diisi');
  if (!/^\S+@\S+\.\S+$/.test(email)) fail(400, 'Format email tidak valid');
  if (db.data.peserta.some(p => p.email === email)) fail(409, 'Email sudah terdaftar');
  const p = { id: db.nextId(), nama, email }; db.data.peserta.push(p); db.save(); return p;
}
module.exports = { tambahPeserta };
