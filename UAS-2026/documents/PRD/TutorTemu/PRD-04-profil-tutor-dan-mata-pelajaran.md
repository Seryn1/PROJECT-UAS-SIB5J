# PRD-04 · Profil tutor dan mata pelajaran

TutorTemu · MVP · Versi 1.0 · 30 Desember 2026 · Draf untuk ditinjau

**Pengguna** Tutor  
**Halaman** /tutor/profile  
**BPMN** 02  
**Dependensi** PRD-02

## Tujuan

Tutor perlu menjelaskan kompetensi, area layanan dan biaya agar siswa dapat membandingkan pilihan.

## Alur pengguna

Lengkapi profil dan pengalaman → Pilih pelajaran aktif → Isi tarif, durasi dan area → Simpan

## Kebutuhan dan aturan bisnis

**PRD-04-FR-01** Tarif per sesi berupa bilangan bulat positif. Durasi 15–240 menit dan pengalaman 0–60 tahun. Nomor WhatsApp opsional.

**PRD-04-FR-02** Simpan profil dan penggantian daftar pelajaran secara atomik. Sertakan pendidikan, riwayat, keterampilan, prestasi, sertifikasi dan gaya mengajar bila tersedia.

## Kriteria penerimaan

**PRD-04-AC-01** Simpan dua pelajaran aktif → kedua relasi muncul setelah halaman dimuat ulang.

**PRD-04-AC-02** Masukkan tarif nol atau durasi 14 menit → perubahan ditolak.

**PRD-04-AC-03** Ganti pilihan pelajaran → relasi lama yang dilepas tidak lagi tercantum di profil.

## Batasan dan catatan revisi

Jika pelajaran dilepas, perlu keputusan apakah slot lama untuk pelajaran itu otomatis dinonaktifkan.

## Data dan acuan kode

users, tutor_profiles, tutor_subjects, subjects

saveProfileAction, getTutorProfile
