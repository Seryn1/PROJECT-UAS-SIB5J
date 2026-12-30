# PRD-05 · Pengelolaan slot mengajar

TutorTemu · MVP · Versi 1.0 · 30 Desember 2026 · Draf untuk ditinjau

**Pengguna** Tutor  
**Halaman** /tutor/schedule  
**BPMN** 02  
**Dependensi** PRD-04

## Tujuan

Tutor perlu menyediakan waktu mengajar yang tidak bertabrakan dan melindungi jadwal yang sudah dipesan.

## Alur pengguna

Pilih pelajaran dan mode → Tentukan waktu mulai serta selesai → Simpan slot → Kelola status aktif

## Kebutuhan dan aturan bisnis

**PRD-05-FR-01** Slot baru harus dimulai pada masa depan, berakhir setelah mulai dan terkait pelajaran tutor. Mode ONLINE atau OFFLINE.

**PRD-05-FR-02** Tolak bentrok dengan slot aktif milik tutor yang sama. Hanya pemilik boleh mengubah status dan slot dengan pesanan aktif tidak dapat dinonaktifkan.

## Kriteria penerimaan

**PRD-05-AC-01** Tambahkan slot 09.00–10.00 pada hari mendatang → slot tersedia.

**PRD-05-AC-02** Tambahkan 09.30–10.30 pada hari yang sama → ditolak. Slot 10.00–11.00 boleh bersebelahan.

**PRD-05-AC-03** Nonaktifkan slot dengan pesanan PENDING atau ACCEPTED → status slot tetap.

## Batasan dan catatan revisi

Celah implementasi: aktivasi ulang belum memeriksa ulang bentrok waktu. Terapkan pemeriksaan yang sama seperti saat membuat slot.

## Data dan acuan kode

users, tutor_subjects, availability_slots, bookings

createSlotAction, toggleSlotAction
