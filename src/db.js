const fs = require('fs');
const path = require('path');
function createDb(file) {
  let data = { peserta: [], jadwal: [], pendaftaran: [], absensi: [], seq: 0 };
  if (file && fs.existsSync(file)) data = JSON.parse(fs.readFileSync(file, 'utf8'));
  return { data, nextId: () => ++data.seq,
    save() {
      if (!file) return;
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, JSON.stringify(data, null, 2));
    } };
}
function fail(status, message) { const e = new Error(message); e.status = status; throw e; }
module.exports = { createDb, fail };