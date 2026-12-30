# PRD-12 · Koordinasi dan penyelesaian sesi

TutorTemu · MVP · Versi 1.0 · 30 Desember 2026 · Draf untuk ditinjau

**Pengguna** Siswa, tutor dan wali  
**Halaman** /student, /tutor, /parent  
**BPMN** 07  
**Dependensi** PRD-11

## Tujuan

Peserta perlu berkoordinasi setelah sesi diterima dan mencatat penyelesaian pada waktu yang benar.

## Alur pengguna

Buka sesi diterima → Gunakan kontak jika tersedia → Jalankan sesi → Tutor menandai selesai

## Kebutuhan dan aturan bisnis

**PRD-12-FR-01** Untuk pesanan baru, kontak pihak terkait tersedia pada ACCEPTED / APPROVED. Koordinasi WhatsApp dilakukan pengguna sendiri.

**PRD-12-FR-02** Hanya tutor pemilik dapat menyelesaikan pesanan ACCEPTED saat waktu server mencapai atau melewati ends_at. Simpan COMPLETED tanpa menghapus riwayat.

## Kriteria penerimaan

**PRD-12-AC-01** Saat PENDING → kontak lawan transaksi tidak muncul pada riwayat.

**PRD-12-AC-02** Tutor menekan selesai sebelum ends_at → ditolak dan status tetap ACCEPTED.

**PRD-12-AC-03** Tutor pemilik menyelesaikan tepat saat ends_at → status COMPLETED. Pengulangan tidak mengubah hasil.

## Batasan dan catatan revisi

Tidak ada pelacakan kehadiran, PIN sesi atau pesan WhatsApp otomatis dalam cakupan ini.

## Data dan acuan kode

bookings, availability_slots, guardian_links, student_profiles, tutor_profiles

tutorBookingAction, Booking.complete
