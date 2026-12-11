const test = require('node:test'); const assert = require('node:assert');
const { createDb } = require('../src/db'); const { tambahPeserta } = require('../src/peserta');
const { tambahJadwal, ubahJadwal, daftarkan } = require('../src/jadwal'); const { catatAbsensi } = require('../src/absensi');
const setup = () => { const db = createDb(null); const p = tambahPeserta(db, { nama: 'Budi', email: 'budi@mail.com' });
  const mk = (judul, mulai, selesai) => tambahJadwal(db, { judul, tanggal: '2026-12-15', mulai, selesai }); return { db, p, mk }; };

test('TC1: peserta tidak boleh didaftarkan ke dua sesi pada waktu yang sama', () => {
  const { db, p, mk } = setup(); const a = mk('Excel', '09:00', '11:00'), b = mk('Word', '10:00', '12:00');
  daftarkan(db, a.id, p.id);
  assert.throws(() => daftarkan(db, b.id, p.id), /Bentrok/);
  assert.strictEqual(db.data.pendaftaran.length, 1);
});
test('TC2: sesi berurutan (11:00 selesai, 11:00 mulai) tidak dianggap bentrok', () => {
  const { db, p, mk } = setup(); const a = mk('Excel', '09:00', '11:00'), b = mk('Word', '11:00', '13:00');
  daftarkan(db, a.id, p.id); assert.doesNotThrow(() => daftarkan(db, b.id, p.id));
});
test('TC3: perubahan jadwal yang menimbulkan bentrok ditolak', () => {
  const { db, p, mk } = setup(); const a = mk('Excel', '09:00', '11:00'), b = mk('Word', '13:00', '15:00');
  daftarkan(db, a.id, p.id); daftarkan(db, b.id, p.id);
  assert.throws(() => ubahJadwal(db, b.id, { mulai: '10:00', selesai: '12:00' }), /ditolak/);
  assert.strictEqual(db.data.jadwal.find(j => j.id === b.id).mulai, '13:00');
});
test('TC4: absensi hanya untuk peserta terdaftar dan tidak boleh ganda', () => {
  const { db, p, mk } = setup(); const a = mk('Excel', '09:00', '11:00');
  assert.throws(() => catatAbsensi(db, { jadwalId: a.id, pesertaId: p.id, status: 'hadir' }), /tidak terdaftar/);
  daftarkan(db, a.id, p.id); catatAbsensi(db, { jadwalId: a.id, pesertaId: p.id, status: 'hadir' });
  assert.throws(() => catatAbsensi(db, { jadwalId: a.id, pesertaId: p.id, status: 'hadir' }), /sudah tercatat/);
});
test('TC5: email peserta duplikat/tidak valid ditolak', () => {
  const { db } = setup();
  assert.throws(() => tambahPeserta(db, { nama: 'X', email: 'budi@mail.com' }), /sudah terdaftar/);
  assert.throws(() => tambahPeserta(db, { nama: 'X', email: 'salah' }), /tidak valid/);
});
