const { fail } = require('./db');
const STATUS = ['hadir', 'izin', 'sakit', 'alpa'];
function catatAbsensi(db, { jadwalId, pesertaId, status }) {
  if (!STATUS.includes(status)) fail(400, 'Status harus: ' + STATUS.join(', '));
  if (!db.data.pendaftaran.some(d => d.jadwalId === jadwalId && d.pesertaId === pesertaId))
    fail(403, 'Peserta tidak terdaftar pada sesi ini');
  if (db.data.absensi.some(a => a.jadwalId === jadwalId && a.pesertaId === pesertaId)) fail(409, 'Absensi sudah tercatat');
  const a = { jadwalId, pesertaId, status }; db.data.absensi.push(a); db.save(); return a;
}
module.exports = { catatAbsensi };
