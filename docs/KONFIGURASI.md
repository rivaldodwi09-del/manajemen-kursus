# Dokumentasi Konfigurasi
| Parameter | Development | Testing | Production |
|---|---|---|---|
| Port | 3000 | 0 (acak) | `PORT` env (default 8080) |
| Penyimpanan | `data/dev.json` | memori | `DB_FILE` env |
| Log | debug | silent | error |
| Data demo | ya | tidak | tidak |
| Rahasia | tidak ada | tidak ada | `ADMIN_TOKEN` dari environment variable |

Pilih lingkungan lewat `NODE_ENV`. Nilai rahasia tidak disimpan di repo (lihat `.env.example` dan `.gitignore`).

## Riwayat Perubahan Konfigurasi
- 2026-12-11: konfigurasi diuji per lingkungan; folder data dibuat otomatis (fix db.js); skrip npm disesuaikan untuk Windows.
