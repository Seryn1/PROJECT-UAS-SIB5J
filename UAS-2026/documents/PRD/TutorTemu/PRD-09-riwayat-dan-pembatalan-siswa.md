# PRD-09 · Riwayat dan pembatalan siswa

TutorTemu · MVP · Versi 1.0 · 30 Desember 2026 · Draf untuk ditinjau

**Pengguna** Siswa  
**Halaman** /student  
**BPMN** 05, 06  
**Dependensi** PRD-08

## Tujuan

Siswa perlu mengetahui perkembangan permintaan dan membatalkan pesanan yang belum diterima tutor.

## Alur pengguna

Buka riwayat terbaru → Periksa status wali dan tutor → Pilih batal jika masih menunggu → Periksa hasil

## Kebutuhan dan aturan bisnis

**PRD-09-FR-01** Batasi riwayat pada akun yang masuk. Tampilkan pelajaran, tutor, jadwal dan status. Pembatalan hanya untuk pemilik selama PENDING.

**PRD-09-FR-02** Ubah status menjadi CANCELLED tanpa menghapus riwayat. Slot kembali dapat dipilih bila masih aktif dan mendatang.

## Kriteria penerimaan

**PRD-09-AC-01** Batalkan saat WAITING → pesanan menjadi CANCELLED.

**PRD-09-AC-02** Batalkan setelah APPROVED tetapi sebelum tutor menerima → pembatalan berhasil.

**PRD-09-AC-03** Batalkan pesanan ACCEPTED atau milik siswa lain → tidak ada perubahan.

## Batasan dan catatan revisi

Pembatalan oleh siswa setelah tutor menerima berada di luar cakupan.

## Data dan acuan kode

bookings, users, subjects, availability_slots, tutor_profiles

getStudentBookings, cancelBookingAction
