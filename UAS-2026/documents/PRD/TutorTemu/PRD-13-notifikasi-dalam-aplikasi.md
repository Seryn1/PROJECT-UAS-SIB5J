# PRD-13 · Notifikasi dalam aplikasi

TutorTemu · MVP · Versi 1.0 · 30 Desember 2026 · Draf untuk ditinjau

**Pengguna** Siswa dan wali  
**Halaman** /student, /parent  
**BPMN** 04, 05, 07  
**Dependensi** PRD-08, PRD-10

## Tujuan

Wali perlu mengetahui pengajuan baru dan siswa perlu mengetahui keputusan wali tanpa membuka setiap pesanan.

## Alur pengguna

Buka dasbor → Baca pemberitahuan terbaru → Periksa status pesanan terkait

## Kebutuhan dan aturan bisnis

**PRD-13-FR-01** Batasi hasil menurut penerima. Tampilkan maksimal 12 pemberitahuan untuk wali dan 8 untuk siswa, terbaru lebih dahulu.

**PRD-13-FR-02** Jika permintaan anak masih WAITING tanpa catatan notifikasi, tampilkan pemberitahuan pengganti pada dasbor wali tanpa menggandakan catatan yang sudah ada.

## Kriteria penerimaan

**PRD-13-AC-01** Pengajuan baru → wali tertaut mendapat pemberitahuan dan wali lain tidak.

**PRD-13-AC-02** Wali meminta jadwal baru → siswa menerima pemberitahuan yang berbeda dari penolakan biasa.

**PRD-13-AC-03** Ada sembilan pemberitahuan siswa → hanya delapan terbaru yang tampil.

## Batasan dan catatan revisi

Pengingat mulai dan selesai sesi, email serta notifikasi eksternal tidak termasuk.

## Data dan acuan kode

notifications, bookings, guardian_links

getParentNotifications, getStudentNotifications
