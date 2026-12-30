# PRD-07 · Penautan siswa dengan wali

TutorTemu · MVP · Versi 1.0 · 30 Desember 2026 · Draf untuk ditinjau

**Pengguna** Siswa dan wali  
**Halaman** /student, /parent  
**BPMN** 03  
**Dependensi** PRD-02

## Tujuan

Wali perlu mengawasi permintaan anak yang benar tanpa mendapat akses ke akun siswa lain.

## Alur pengguna

Siswa membuat kode → Bagikan kode secara privat → Wali memasukkan kode → Sistem menautkan kedua akun

## Kebutuhan dan aturan bisnis

**PRD-07-FR-01** Simpan hash kode terbaru selama 24 jam. Normalisasi huruf, spasi dan tanda hubung sebelum verifikasi. Hapus kode setelah berhasil.

**PRD-07-FR-02** Hanya satu wali per siswa. Wali dapat menaungi beberapa siswa. Penautan tidak otomatis membuat pesanan.

## Kriteria penerimaan

**PRD-07-AC-01** Masukkan kode valid dengan variasi kapital atau spasi → siswa muncul di dasbor wali.

**PRD-07-AC-02** Gunakan kembali kode atau kirim kode saat masa berlaku habis → tautan baru tidak terbentuk.

**PRD-07-AC-03** Coba tautkan siswa yang sama ke wali lain → tautan awal tetap berlaku.

## Batasan dan catatan revisi

Pemindahan wali dan pemutusan tautan membutuhkan kebijakan terpisah.

## Data dan acuan kode

users, guardian_codes, guardian_links

issueGuardianCode, redeemGuardianCode
