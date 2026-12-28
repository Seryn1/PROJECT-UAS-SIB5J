# PRD TutorTemu — MVP UAS Semester 5

## Tujuan dan batas waktu

TutorTemu membantu siswa menemukan tutor dan mengajukan sesi belajar. Targetnya aplikasi Next.js yang dapat didemokan dalam satu minggu. Prioritasnya alur booking dari akun sampai sesi selesai; bukan marketplace lengkap.

## Pengguna

- **Siswa**: mendaftar, masuk, mencari tutor, meminta sesi, membatalkan permintaan yang masih menunggu, dan melihat riwayat.
- **Tutor**: mendaftar, mengelola profil/mata pelajaran/jadwal, menerima atau menolak permintaan, dan menandai sesi diterima sebagai selesai setelah waktunya lewat.
- **Admin**: masuk melalui portal khusus, memantau seluruh akun dan booking, serta mengaktifkan/menonaktifkan akun non-admin.

## Batas modul dan tanggung jawab

| Modul | Memiliki tanggung jawab | Tidak mengerjakan | Keluaran/aturan penting |
|---|---|---|---|
| Identity & Access | Registrasi, login/logout, hash kata sandi, sesi, pemeriksaan peran | Profil tutor, keputusan booking | Peran tepercaya dari database; halaman dan aksi server memeriksa sesi |
| Tutor Profile & Subjects | Bio, tarif, durasi, status aktif, hubungan tutor–mata pelajaran | Slot waktu dan booking | Tarif positif; hanya pemilik profil yang dapat mengubahnya |
| Availability | Tambah/nonaktifkan slot tutor | Menerima permintaan booking | Slot masa depan, akhir > mulai, tidak overlap dengan slot aktif milik tutor |
| Tutor Discovery | Daftar, pencarian nama/mata pelajaran, detail publik tutor aktif | Mengubah data tutor | Hanya profil aktif; halaman kosong bila tak ada hasil |
| Booking | Membuat, membatalkan, menerima, menolak, menyelesaikan booking | Mengelola profil atau mengirim notifikasi eksternal | Validasi otorisasi, status, jadwal, bentrok; snapshot tarif; transisi status eksplisit |
| Student/Tutor Dashboard | Ringkasan data milik pengguna dan form aksi sesuai peran | Menjadi sumber aturan bisnis | Query selalu dibatasi identitas dari sesi; aksi divalidasi ulang server-side |

**Batas fitur:** tidak ada pembayaran, chat, video call, notifikasi email/WhatsApp, unggah foto, atau pemesanan diri sendiri. Admin dan notifikasi in-app termasuk MVP hasil perluasan.

## Alur bisnis yang wajib didemokan

1. Siswa, tutor, atau orang tua mendaftar dan login ke portal sesuai role. Admin dibuat oleh pengelola, bukan dari formulir umum.
2. Siswa menautkan akun orang tua dengan kode sebelum dapat mengajukan booking.
3. Tutor melengkapi profil, memilih mata pelajaran, mengisi nomor WhatsApp, dan menambahkan slot yang akan datang.
4. Siswa mencari tutor aktif dengan filter area, jadwal, dan rentang tarif; pilih slot lalu kirim permintaan.
5. Server memvalidasi slot dan menyimpan booking berstatus `PENDING` beserta guardian_status `WAITING` dan snapshot `price_at_booking`.
6. Orang tua menyetujui untuk meneruskan permintaan ke tutor, menolak, atau meminta jadwal baru. Persetujuan wali bukan status booking.
7. Tutor pemilik booking menerima (`ACCEPTED`) atau menolak (`REJECTED`). Siswa/tutor/orang tua mengoordinasikan pertemuan melalui WhatsApp setelah tutor menerima.
8. Siswa dapat membatalkan hanya booking `PENDING` (`CANCELLED`). Orang tua dapat menjadwalkan ulang booking belum selesai.
9. Tutor menandai booking `ACCEPTED` sebagai `COMPLETED` setelah waktu slot berakhir.

## Status dan aturan transisi

| Status | Transisi yang sah | Pelaku |
|---|---|---|
| `PENDING` | `ACCEPTED`, `REJECTED` | Tutor pemilik, setelah guardian_status APPROVED |
| `PENDING` | `CANCELLED` | Siswa pemilik atau orang tua tertaut yang menolak/minta jadwal baru |
| `ACCEPTED` | `COMPLETED` | Tutor pemilik, setelah `ends_at` |
| `ACCEPTED` | `CANCELLED` | Orang tua tertaut yang meminta jadwal baru sebelum selesai |
| `REJECTED`, `CANCELLED`, `COMPLETED` | Tidak ada | — |

Slot dengan booking `PENDING` atau `ACCEPTED` tidak dapat diminta ulang. Penolakan/pembatalan melepas slot. Pemeriksaan ketersediaan dan insert dilakukan dalam transaksi database; unique partial index menjadi perlindungan tambahan terhadap double booking.

## Data dan persistensi

SQLite lokal: `users`, `tutor_profiles`, `subjects`, `tutor_subjects`, `availability_slots`, `bookings`. Foreign key aktif. Kata sandi disimpan sebagai hash scrypt, bukan teks biasa. Tarif booking disalin saat permintaan dibuat. Waktu disimpan sebagai ISO-8601 UTC. Data demo dibuat lewat seed idempoten dan hanya akun demo yang diketahui dokumentasinya.

Fitur perbandingan dan ulasan tutor di luar ruang lingkup aktif.

## Halaman MVP

- `/` katalog dan pencarian tutor; `/tutors/[id]` detail dan slot.
- `/register`, `/login`.
- `/student` riwayat siswa dan pembatalan permintaan menunggu.
- `/tutor` permintaan tutor dan keputusan/penyelesaian.
- `/tutor/profile`, `/tutor/schedule` pengelolaan profil dan slot.

Setiap form menampilkan validasi yang bisa dipahami. Halaman katalog memiliki kondisi kosong; data dashboard dibatasi pemilik.

## Kriteria penerimaan MVP

1. Registrasi valid membuat akun; email unik, konfirmasi sandi, dan login salah ditangani tanpa membocorkan keberadaan email.
2. Logout menghapus sesi; halaman/action terlindungi menolak sesi kosong atau peran salah.
3. Tutor dapat mengelola hanya profil dan slot miliknya; input tarif/waktu tidak valid ditolak server.
4. Siswa dapat mencari tutor aktif dan membuat booking pada slot serta subject yang benar. Harga booking tidak berubah ketika harga profil berubah.
5. Dua booking aktif tidak menggunakan slot yang sama; slot invalid/terlewat/bentrok ditolak.
6. Aksi booking memeriksa pemilik, status saat ini, peran, dan waktu sesi di server.
7. Data tetap ada setelah server dimulai ulang; skema dan seed dapat dijalankan lewat perintah CMD yang didokumentasikan.

## Rencana satu minggu

| Hari | Hasil terukur |
|---|---|
| 1 | PRD, BPMN, model kelas, ERD, scaffold dan database |
| 2 | Registrasi, login/logout, role dan akun demo |
| 3 | Profil tutor, subject, slot, validasi kepemilikan |
| 4 | Katalog, pencarian dan detail tutor |
| 5 | Booking, riwayat, keputusan dan transisi status |
| 6 | Uji aturan akses/konflik, UX error/loading, perbaikan |
| 7 | Uji demo ujung-ke-ujung, README dan latihan skenario demo |

## Di luar definisi selesai

Pembayaran, chat/video real-time, notifikasi email/WhatsApp, deployment produksi, moderation, unggah foto, dan kalender berulang.

## Perubahan ruang lingkup: Orang Tua (berlaku untuk seluruh bagian di atas)

Orang tua adalah role MVP ketiga, PARENT, bukan fitur opsional. Orang tua membuat akun, memasukkan kode undangan yang dibuat siswa, lalu dapat melihat hanya siswa tertaut. Satu siswa boleh terhubung ke satu orang tua; satu orang tua dapat mengawasi lebih dari satu siswa. Kode berlaku 24 jam, disimpan sebagai hash, sekali pakai, dan tidak mengungkap identitas anak sebelum berhasil ditebus. Kode ditampilkan langsung di dashboard siswa, tidak dimasukkan ke URL.

Setiap siswa wajib menautkan akun orang tua sebelum dapat membuat booking. Semua booking awal menunggu persetujuan wali dan tidak dapat dilihat sebagai permintaan aktif oleh tutor sebelum disetujui. Persetujuan disimpan terpisah dari status booking agar daftar status inti tetap konsisten. Penolakan wali membatalkan booking dan melepas slot. Orang tua dapat meminta jadwal baru, yang membatalkan permintaan lama dan meminta siswa memilih slot baru. Orang tua tidak mengubah tutor, tarif, atau keputusan sesi.

Tambahan kriteria penerimaan: kode tautan valid menautkan akun; kode salah/kedaluwarsa/terpakai ditolak; orang tua hanya membaca siswa tertaut; tutor tidak melihat booking sebelum wali menyetujui; wali dapat menyetujui atau menolak tepat satu kali; semua pemeriksaan dilakukan server-side. Parent dashboard dan jalur tautkan/persetujuan termasuk demo inti.

## Perluasan MVP: pencarian, profil, pendampingan, dan admin

Perluasan berikut berada dalam lingkup implementasi versi ini. Semua siswa wajib menautkan orang tua sebelum booking; aturan NOT_REQUIRED hanya data kompatibilitas lama dan bukan jalur baru. Pembayaran, chat langsung, video call, unggah foto, dan integrasi notifikasi eksternal tetap dikecualikan.

| Area | Ruang lingkup dan batas tanggung jawab |
|---|---|
| Portal per role | Halaman masuk terpisah untuk siswa, tutor, orang tua, admin. Role divalidasi terhadap akun database; admin tidak bisa mendaftar sendiri. |
| Admin pusat | Satu dashboard admin melihat semua akun/role, jumlah booking dan relasi anak; dapat mengaktifkan/menonaktifkan akun non-admin. Semua pendaftaran dan booking otomatis tercatat melalui tabel bersama. |
| Pencarian | Pilihan rentang tarif per jam, mata pelajaran, area kota/kecamatan, hari kerja/akhir pekan, dan pagi/siang/sore. Harga per sesi dinormalisasi dengan durasi. Filter lokasi adalah pencocokan teks area, bukan jarak GPS. Filter lanjutan hanya tampil untuk role siswa. |
| Profil tutor | Bio, pendidikan/lulusan, pengalaman tahun dan riwayat kerja, prestasi, skill, sertifikat opsional, gaya mengajar, tarif, durasi, area mengajar, nomor WhatsApp, mata pelajaran. Alamat rumah lengkap tutor tidak ditampilkan. |
| Area siswa dan kontak | Siswa menyimpan kota, kecamatan, alamat privat, dan nomor WhatsApp opsional. Pencarian memakai kota/kecamatan; kontak dibagikan hanya kepada orang tua tertaut dan tutor setelah booking diterima. |
| Filter tarif | Siswa memilih salah satu rentang tarif per jam yang jelas; perhitungan mengonversi tarif sesi berdasarkan durasinya. |
| Reschedule orang tua | Orang tua dapat menyetujui, menolak, atau meminta jadwal baru. Permintaan jadwal baru membatalkan booking lama, melepas slot, memberi pemberitahuan in-app kepada siswa, dan meminta siswa mengajukan slot lain. |
| Koordinasi pertemuan | Setelah tutor menerima booking, siswa/tutor/orang tua memakai nomor WhatsApp yang tersimpan untuk menyepakati lokasi dan waktu pertemuan. Tutor menandai booking Selesai secara manual setelah slot berakhir. |
| Pemberitahuan | Permintaan baru, keputusan orang tua, dan reschedule tampil sebagai pemberitahuan in-app. Detail pertemuan dikoordinasikan langsung melalui tautan WhatsApp; aplikasi tidak mengirim pesan otomatis. |

Status booking tetap lima status inti. Booking dengan guardian_status WAITING tampak di dashboard tutor, tetapi tombol terima/tolak belum tersedia. Jika siswa belum menautkan orang tua, server menolak booking. Pengajuan baru dan keputusan wali tampil sebagai notifikasi in-app. Setelah booking diterima, nomor WhatsApp siswa dan tutor tersedia bagi pihak yang terkait untuk mengatur pertemuan. Tutor menandai booking COMPLETED secara manual setelah waktu slot berakhir; sistem tidak melacak kehadiran atau mengirim notifikasi mulai/selesai sesi.
