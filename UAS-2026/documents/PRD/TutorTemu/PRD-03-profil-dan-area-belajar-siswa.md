# PRD-03 · Profil dan area belajar siswa

TutorTemu · MVP · Versi 1.0 · 30 Desember 2026 · Draf untuk ditinjau

**Pengguna** Siswa  
**Halaman** /student  
**BPMN** 04  
**Dependensi** PRD-02

## Tujuan

Siswa perlu menyimpan area pencarian tanpa memublikasikan alamat rumah.

## Alur pengguna

Buka profil di dasbor → Isi kota, kecamatan, alamat dan kontak → Simpan lalu buka pencarian

## Kebutuhan dan aturan bisnis

**PRD-03-FR-01** Ambil ID siswa dari sesi. Simpan satu profil per akun. Kota dan kecamatan maksimal 80 karakter masing-masing, alamat maksimal 240 karakter.

**PRD-03-FR-02** Nomor WhatsApp opsional. Jika diisi, gunakan format yang didukung formulir. Alamat lengkap tidak tampil di katalog.

## Kriteria penerimaan

**PRD-03-AC-01** Simpan area lalu buka katalog tanpa parameter lokasi → area profil menjadi nilai awal.

**PRD-03-AC-02** Ubah kecamatan dan simpan dua kali → tetap hanya ada satu profil dengan nilai terbaru.

**PRD-03-AC-03** Masukkan huruf pada nomor WhatsApp → tampil pesan kesalahan dan profil lama tetap tersimpan.

## Batasan dan catatan revisi

Pencarian memakai teks area. Aplikasi tidak menentukan jarak GPS.

## Data dan acuan kode

users, student_profiles

saveStudentProfileAction, getStudentProfile
