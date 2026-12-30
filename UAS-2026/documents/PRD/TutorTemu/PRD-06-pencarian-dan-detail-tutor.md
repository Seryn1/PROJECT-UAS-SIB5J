# PRD-06 · Pencarian dan detail tutor

TutorTemu · MVP · Versi 1.0 · 30 Desember 2026 · Draf untuk ditinjau

**Pengguna** Pengunjung dan siswa  
**Halaman** /, /tutors/[id]  
**BPMN** 04  
**Dependensi** PRD-03, PRD-04, PRD-05

## Tujuan

Siswa perlu menemukan tutor yang sesuai pelajaran, area, biaya dan waktu sebelum mengajukan sesi.

## Alur pengguna

Buka katalog → Gunakan filter siswa → Buka profil tutor → Tinjau slot tersedia

## Kebutuhan dan aturan bisnis

**PRD-06-FR-01** Katalog memuat tutor dan profil aktif dengan pelajaran aktif. Siswa dapat mencari nama, bio atau pelajaran serta menyaring kota, kecamatan, tarif, hari dan waktu.

**PRD-06-FR-02** Tarif per jam = tarif sesi × 60 / durasi menit. Filter waktu memakai jam mulai lokal. Detail hanya menawarkan slot aktif mendatang yang bebas dari PENDING dan ACCEPTED.

## Kriteria penerimaan

**PRD-06-AC-01** Cari tutor bertarif Rp75.000 per 90 menit → masuk rentang Rp50.000–100.000 per jam.

**PRD-06-AC-02** Buka detail setelah slot dipesan → slot tersebut tidak tersedia lagi.

**PRD-06-AC-03** Cari kata yang tidak cocok → tampil keadaan kosong dan pengguna dapat mengubah filter.

## Batasan dan catatan revisi

Dua rentang tarif mencakup Rp100.000. Filter hari dan pelajaran saat ini dapat cocok pada slot berbeda. Putuskan batas dan aturan kombinasi sebelum revisi pencarian.

## Data dan acuan kode

users, tutor_profiles, tutor_subjects, subjects, availability_slots, bookings, student_profiles

findTutors, getTutor, getTutorSlots
