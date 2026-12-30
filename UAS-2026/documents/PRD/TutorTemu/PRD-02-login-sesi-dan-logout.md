# PRD-02 · Login, sesi dan logout

TutorTemu · MVP · Versi 1.0 · 30 Desember 2026 · Draf untuk ditinjau

**Pengguna** Semua peran  
**Halaman** /login, /login/[role]  
**BPMN** 01  
**Dependensi** Mandiri

## Tujuan

Pengguna perlu mengakses ruang kerja sesuai peran dan menutup akses saat memakai perangkat bersama.

## Alur pengguna

Pilih portal → Masukkan email dan sandi → Buka dasbor sesuai peran → Keluar dari akun

## Kebutuhan dan aturan bisnis

**PRD-02-FR-01** Periksa sandi, status aktif dan kecocokan peran portal di server. Gunakan pesan umum jika kredensial salah.

**PRD-02-FR-02** Periksa sesi dan peran pada halaman terlindungi serta setiap aksi. Logout menghapus sesi yang sedang dipakai.

## Kriteria penerimaan

**PRD-02-AC-01** Masuk sebagai siswa melalui portal siswa → dasbor siswa terbuka.

**PRD-02-AC-02** Gunakan akun siswa di portal admin → akses ditolak dan sesi admin tidak terbentuk.

**PRD-02-AC-03** Keluar lalu buka ulang halaman terlindungi → pengguna harus masuk kembali.

## Batasan dan catatan revisi

Pemulihan sandi dan login sosial belum termasuk cakupan.

## Data dan acuan kode

users, sessions

loginAction, logoutAction, requireUser
