const { fail } = require('./db');
const waktu = j => ({ s: new Date(`${j.tanggal}T${j.mulai}`).getTime(), e: new Date(`${j.tanggal}T${j.selesai}`).getTime() });
// Dua sesi bentrok jika rentang waktunya beririsan (sesi berurutan tidak dianggap bentrok)
function bentrok(a, b) { const x = waktu(a), y = waktu(b); return x.s < y.e && y.s < x.e; }
function validasi({ judul, tanggal, mulai, selesai }) {
  if (!judul || !tanggal || !mulai || !selesai) fail(400, 'Judul, tanggal, mulai, selesai wajib diisi');
  if (waktu({ tanggal, mulai, selesai }).s >= waktu({ tanggal, mulai, selesai }).e) fail(400, 'Waktu selesai tidak boleh sama dengan atau sebelum waktu mulai');
}
function tambahJadwal(db, input) {
  validasi(input);
  const j = { id: db.nextId(), judul: input.judul, tanggal: input.tanggal, mulai: input.mulai, selesai: input.selesai };
  db.data.jadwal.push(j); db.save(); return j;
}
function cariBentrok(db, pesertaId, jadwal, abaikanId) {
  return db.data.pendaftaran.filter(d => d.pesertaId === pesertaId && d.jadwalId !== abaikanId)
    .map(d => db.data.jadwal.find(j => j.id === d.jadwalId)).find(j => j && bentrok(j, jadwal));
}
function daftarkan(db, jadwalId, pesertaId) {
  const j = db.data.jadwal.find(x => x.id === jadwalId); const p = db.data.peserta.find(x => x.id === pesertaId);
  if (!j || !p) fail(404, 'Jadwal atau peserta tidak ditemukan');
  if (db.data.pendaftaran.some(d => d.jadwalId === jadwalId && d.pesertaId === pesertaId)) fail(409, 'Peserta sudah terdaftar di sesi ini');
  const b = cariBentrok(db, pesertaId, j);
  if (b) fail(409, `Bentrok dengan sesi "${b.judul}" (${b.mulai}-${b.selesai})`);
  db.data.pendaftaran.push({ jadwalId, pesertaId }); db.save(); return { jadwalId, pesertaId };
}
function ubahJadwal(db, id, input) {
  const j = db.data.jadwal.find(x => x.id === id); if (!j) fail(404, 'Jadwal tidak ditemukan');
  const baru = { ...j, ...input, id }; validasi(baru);
  for (const d of db.data.pendaftaran.filter(d => d.jadwalId === id)) {
    const b = cariBentrok(db, d.pesertaId, baru, id);
    if (b) fail(409, `Perubahan ditolak: peserta #${d.pesertaId} bentrok dengan "${b.judul}"`);
  }
  Object.assign(j, baru); db.save(); return j;
}
module.exports = { tambahJadwal, ubahJadwal, daftarkan, bentrok };
