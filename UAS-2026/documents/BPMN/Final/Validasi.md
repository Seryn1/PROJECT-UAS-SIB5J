# TutorTemu | Validasi BPMN, tugas 5

## Hasil tinjauan
PDF revisi lama sudah membedakan keputusan wali dan tutor. Namun jadwal ulang setelah ACCEPTED hanya tercantum dalam catatan. Model lama di TutorTemu/docs juga belum menyediakan cabang pembatalan siswa. Versi ini memisahkan tiga tahap dan menulis pelaku pada aktivitas. Setiap akhir yang menunjuk nomor proses berarti pengguna memulai upaya berikutnya secara terpisah.

## Pemeriksaan terhadap implementasi
| Proses | Kondisi | Hasil yang diharapkan berdasarkan kode |
|---|---|---|
| 01 | Tutor atau profil nonaktif, slot nonaktif atau sudah mulai, pelajaran tidak cocok | Tolak tanpa membuat pesanan |
| 01 | Belum tertaut, kode salah, terpakai atau kedaluwarsa | Tidak ada pesanan. Kode valid menautkan akun, lalu siswa perlu mengajukan ulang |
| 01 | Slot memiliki PENDING atau ACCEPTED | Tolak dalam transaksi |
| 01 | Pengajuan valid | Simpan tarif saat pengajuan, PENDING / WAITING dan notifikasi wali |
| 02 | Siswa pemilik membatalkan sebelum atau sesudah persetujuan saat PENDING | CANCELLED, slot lepas |
| 02 | Wali tertaut menolak saat WAITING | CANCELLED / DECLINED, reschedule_requested = 0 |
| 02 | Wali menyetujui | PENDING / APPROVED. Tutor baru dapat memutuskan. Siswa masih dapat batal |
| 02 | Tutor pemilik menolak atau menerima | REJECTED melepas slot. ACCEPTED menahan slot |
| 02 dan 03 | Wali meminta jadwal ulang saat PENDING / WAITING atau ACCEPTED / APPROVED | CANCELLED / DECLINED, reschedule_requested = 1, beri tahu siswa. PENDING / APPROVED tidak memenuhi syarat |
| 03 | Tutor pemilik menyelesaikan sesi ACCEPTED | Sebelum ends_at ditolak. Saat atau setelah ends_at menjadi COMPLETED |

Acuan utama adalah fungsi pengajuan, pembatalan, keputusan wali dan tindakan tutor di lib/actions.ts serta Booking.complete di lib/domain.ts. Model mencakup pesanan baru. Jalur kompatibilitas NOT_REQUIRED pada aksi tutor tidak dihasilkan oleh pengajuan baru.

## Bukti cek ulang
Jalankan python documents/BPMN/Final/validate.py dari folder UAS-2026. Skrip memeriksa XML, ID unik, referensi masuk dan keluar, elemen diagram, cabang eksklusif berlabel, keterjangkauan dan akhir yang diharapkan. Pada pemeriksaan pertama, simpul pemeriksaan waktu terbaca sebagai endEvent. Setelah dikoreksi menjadi exclusiveGateway, ketiga berkas lulus.

| Berkas | Simpul | Panah | Jalur ke akhir |
|---|---:|---:|---:|
| 01.bpmn | 20 | 19 | 5 |
| 02.bpmn | 20 | 19 | 6 |
| 03.bpmn | 12 | 11 | 3 |

PDF tiga halaman diperiksa secara visual. Tujuh tes proyek lulus dengan npm.cmd --prefix ../TutorTemu test. Tes mencakup transisi, waktu selesai, slot, batas akses wali dan kode undangan. Matriks di atas adalah peninjauan kode. Belum ada pengujian antarmuka lintas akun, validasi XSD atau uji impor editor. Skenario demo tersedia di [brainstorming](../../../brainstorming/TutorTemu.md).

## Catatan sebelum tahap 6
PDF PRD di documents/PRD berisi CakraERP. Gunakan PRD TutorTemu dari folder induk untuk pekerjaan selanjutnya. Pertahankan pemisahan status pesanan, keputusan wali dan penanda jadwal ulang saat meninjau ERD.
