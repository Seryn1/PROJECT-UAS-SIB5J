# TutorTemu | PRD per fitur

Versi 1.0 · 30 Desember 2026 · Draf untuk ditinjau

Tujuan MVP adalah membantu siswa menemukan tutor, memperoleh persetujuan wali dan menyelesaikan sesi dengan jadwal yang jelas. Keberhasilan demo dinilai dari alur lengkap tanpa pesanan ganda atau tindakan lintas akun.

[Buka PDF gabungan](PRD-TutorTemu.pdf)

| Dokumen | Pengguna | BPMN |
|---|---|---|
| [PRD-01 · Registrasi akun](PRD-01-registrasi-akun.md) | Siswa, tutor dan wali | 01 |
| [PRD-02 · Login, sesi dan logout](PRD-02-login-sesi-dan-logout.md) | Semua peran | 01 |
| [PRD-03 · Profil dan area belajar siswa](PRD-03-profil-dan-area-belajar-siswa.md) | Siswa | 04 |
| [PRD-04 · Profil tutor dan mata pelajaran](PRD-04-profil-tutor-dan-mata-pelajaran.md) | Tutor | 02 |
| [PRD-05 · Pengelolaan slot mengajar](PRD-05-pengelolaan-slot-mengajar.md) | Tutor | 02 |
| [PRD-06 · Pencarian dan detail tutor](PRD-06-pencarian-dan-detail-tutor.md) | Pengunjung dan siswa | 04 |
| [PRD-07 · Penautan siswa dengan wali](PRD-07-penautan-siswa-dengan-wali.md) | Siswa dan wali | 03 |
| [PRD-08 · Pengajuan sesi belajar](PRD-08-pengajuan-sesi-belajar.md) | Siswa | 04 |
| [PRD-09 · Riwayat dan pembatalan siswa](PRD-09-riwayat-dan-pembatalan-siswa.md) | Siswa | 05, 06 |
| [PRD-10 · Persetujuan dan jadwal ulang wali](PRD-10-persetujuan-dan-jadwal-ulang-wali.md) | Wali tertaut | 05, 07 |
| [PRD-11 · Keputusan tutor](PRD-11-keputusan-tutor.md) | Tutor pemilik pesanan | 06 |
| [PRD-12 · Koordinasi dan penyelesaian sesi](PRD-12-koordinasi-dan-penyelesaian-sesi.md) | Siswa, tutor dan wali | 07 |
| [PRD-13 · Notifikasi dalam aplikasi](PRD-13-notifikasi-dalam-aplikasi.md) | Siswa dan wali | 04, 05, 07 |
| [PRD-14 · Pengawasan dan status akun](PRD-14-pengawasan-dan-status-akun.md) | Admin | 08 |

Acuan utama adalah PRD TutorTemu awal, BPMN revisi 2, ERD instalasi baru dan kode aplikasi. Jika catatan lama bertentangan, perilaku aplikasi dijadikan acuan. Permintaan WAITING terlihat oleh tutor tanpa hak memutuskan.

Semua aksi terlindungi harus memeriksa sesi, peran dan kepemilikan di server. Kegagalan validasi harus memberi umpan balik tanpa perubahan parsial. Data pribadi tidak boleh tampil di katalog publik.

Pembayaran, chat internal dan video call di luar MVP. Ulasan, tutor favorit, PIN dan absensi hanya ditemukan pada skema lokal dan belum ditetapkan sebagai fitur aktif.

Dependensi menunjukkan hubungan antarfitur. Kriteria penerimaan adalah skenario uji yang diusulkan, bukan laporan hasil pengujian.

## Rujukan proyek

- [BPMN revisi 2](../../BPMN/Revisi-2/TutorTemu.pdf)
- [ERD instalasi baru](../../ERD/ERD-TutorTemu.pdf)
- Kode di proyek TutorTemu dalam lib/actions.ts, lib/auth.ts, lib/queries.ts, lib/domain.ts, lib/guardian-codes.ts dan lib/db.ts.

## Urutan demo

Daftar dan masuk → lengkapi profil tutor → buat slot → tautkan wali → cari tutor → ajukan sesi → minta persetujuan wali → terima sebagai tutor → selesaikan setelah akhir slot. Ulangi dengan penolakan, pembatalan dan jadwal ulang.
