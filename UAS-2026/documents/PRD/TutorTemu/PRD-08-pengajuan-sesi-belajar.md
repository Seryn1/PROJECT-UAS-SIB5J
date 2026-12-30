# PRD-08 · Pengajuan sesi belajar

TutorTemu · MVP · Versi 1.0 · 30 Desember 2026 · Draf untuk ditinjau

**Pengguna** Siswa  
**Halaman** /tutors/[id], /student  
**BPMN** 04  
**Dependensi** PRD-06, PRD-07

## Tujuan

Siswa perlu memesan waktu yang tersedia dengan harga yang dapat ditelusuri dan persetujuan wali.

## Alur pengguna

Pilih slot dan isi catatan → Kirim pengajuan → Sistem memeriksa ulang data → Wali menerima pemberitahuan

## Kebutuhan dan aturan bisnis

**PRD-08-FR-01** Ambil siswa dari sesi serta tutor, pelajaran dan tarif dari data slot dan profil. Pastikan akun dan profil tutor aktif, jadwal valid, pelajaran cocok dan wali tertaut.

**PRD-08-FR-02** Dalam satu transaksi periksa pesanan aktif, simpan harga saat pemesanan dan PENDING / WAITING, lalu catat notifikasi wali. Indeks unik menjaga satu pesanan aktif per slot.

## Kriteria penerimaan

**PRD-08-AC-01** Ajukan tanpa wali → tidak ada pesanan dan siswa diarahkan untuk menautkan akun.

**PRD-08-AC-02** Ajukan slot yang sama dari dua akun → maksimum satu pesanan aktif tersimpan.

**PRD-08-AC-03** Ubah tarif setelah pengajuan → price_at_booking pesanan lama tidak berubah.

## Batasan dan catatan revisi

Batas waktu otomatis untuk permintaan yang belum dijawab belum ditentukan.

## Data dan acuan kode

users, tutor_profiles, tutor_subjects, availability_slots, guardian_links, bookings, notifications

createBookingAction
