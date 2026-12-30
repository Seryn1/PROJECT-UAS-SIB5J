# PRD-10 · Persetujuan dan jadwal ulang wali

TutorTemu · MVP · Versi 1.0 · 30 Desember 2026 · Draf untuk ditinjau

**Pengguna** Wali tertaut  
**Halaman** /parent  
**BPMN** 05, 07  
**Dependensi** PRD-07, PRD-08

## Tujuan

Wali perlu meninjau permintaan anak dan meminta waktu lain tanpa menimpa riwayat.

## Alur pengguna

Pilih permintaan anak → Tinjau tutor dan jadwal → Setujui, tolak atau minta jadwal ulang → Siswa menerima pemberitahuan

## Kebutuhan dan aturan bisnis

**PRD-10-FR-01** Saat PENDING / WAITING, setuju menghasilkan PENDING / APPROVED. Tolak menghasilkan CANCELLED / DECLINED dengan reschedule_requested = 0.

**PRD-10-FR-02** Jadwal ulang hanya dari PENDING / WAITING atau ACCEPTED / APPROVED. Simpan CANCELLED / DECLINED dengan penanda 1. Siswa mengajukan slot baru.

## Kriteria penerimaan

**PRD-10-AC-01** Setujui sekali → tutor boleh memutuskan. Keputusan kedua saat PENDING / APPROVED ditolak.

**PRD-10-AC-02** Minta jadwal ulang setelah diterima → pesanan lama batal dan siswa mendapat permintaan memilih slot baru.

**PRD-10-AC-03** Wali tanpa tautan mengirim keputusan → status dan notifikasi tidak berubah.

## Batasan dan catatan revisi

Wali tidak mengganti tarif, tutor atau slot secara langsung.

## Data dan acuan kode

guardian_links, bookings, notifications

guardianDecisionAction, getParentBookings
