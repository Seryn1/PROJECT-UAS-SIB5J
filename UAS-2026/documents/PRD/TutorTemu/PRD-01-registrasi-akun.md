# PRD-01 · Registrasi akun

TutorTemu · MVP · Versi 1.0 · 30 Desember 2026 · Draf untuk ditinjau

**Pengguna** Siswa, tutor dan wali  
**Halaman** /register  
**BPMN** 01  
**Dependensi** Mandiri

## Tujuan

Pengguna baru perlu masuk ke dasbor yang sesuai tanpa meminta admin membuatkan akun.

## Alur pengguna

Pilih peran dan isi identitas → Kirim data serta konfirmasi sandi → Sistem membuat akun dan membuka dasbor

## Kebutuhan dan aturan bisnis

**PRD-01-FR-01** Nama minimal dua karakter, email valid dan unik tanpa membedakan kapital. Sandi minimal delapan karakter dan harus sama dengan konfirmasi.

**PRD-01-FR-02** Simpan hash sandi. Buat profil awal untuk siswa atau tutor dalam transaksi yang sama. Pendaftaran admin tidak tersedia.

## Kriteria penerimaan

**PRD-01-AC-01** Daftar sebagai tutor dengan data baru → satu akun, satu profil tutor dan sesi aktif terbentuk.

**PRD-01-AC-02** Gunakan kapital berbeda pada email yang sudah terdaftar → pendaftaran ditolak tanpa profil tambahan.

**PRD-01-AC-03** Kirim peran ADMIN atau sandi berbeda dari konfirmasi → akun tidak dibuat.

## Batasan dan catatan revisi

Pembuatan admin dilakukan di luar formulir publik.

## Data dan acuan kode

users, sessions, student_profiles, tutor_profiles

registerAction
