# PRD-11 · Keputusan tutor

TutorTemu · MVP · Versi 1.0 · 30 Desember 2026 · Draf untuk ditinjau

**Pengguna** Tutor pemilik pesanan  
**Halaman** /tutor  
**BPMN** 06  
**Dependensi** PRD-10

## Tujuan

Tutor perlu membedakan permintaan yang masih menunggu wali dari permintaan yang sudah dapat diputuskan.

## Alur pengguna

Buka daftar pesanan → Periksa persetujuan wali → Terima atau tolak → Tinjau status terbaru

## Kebutuhan dan aturan bisnis

**PRD-11-FR-01** Pesanan WAITING terlihat dengan penjelasan dan tanpa tombol keputusan. Pengajuan baru hanya dapat diputuskan dalam PENDING / APPROVED.

**PRD-11-FR-02** Menerima menyimpan ACCEPTED dan tetap menahan slot. Menolak menyimpan REJECTED dan melepas slot. Periksa ulang kepemilikan dan status saat menyimpan.

## Kriteria penerimaan

**PRD-11-AC-01** Buka pesanan WAITING → permintaan terlihat tetapi tindakan ditolak di server.

**PRD-11-AC-02** Terima pesanan yang disetujui → ACCEPTED dan slot tidak muncul di pencarian.

**PRD-11-AC-03** Tolak permintaan yang sudah dibatalkan siswa → status tetap CANCELLED.

## Batasan dan catatan revisi

NOT_REQUIRED hanya untuk kompatibilitas data lama. Kebijakan keputusan tutor sesudah jam mulai masih terbuka.

## Data dan acuan kode

users, bookings, availability_slots, subjects

getTutorBookings, tutorBookingAction
