# Rancangan UI TutorTemu

## Arah visual

- Tujuan UI: membantu siswa membandingkan tutor dengan cepat dan membuat proses persetujuan orang tua mudah dipahami.
- Warna utama mengikuti CSS proyek: hijau gelap untuk aksi utama, hijau muda untuk penanda positif, latar terang untuk area baca, dan teks gelap untuk kontras.
- Komponen dasar: topbar, tombol primer/sekunder, kartu, label status, field form, chip mata pelajaran, banner feedback, dan empty state.
- Tata letak responsif: kartu dan panel berdampingan pada desktop, menjadi satu kolom pada layar kecil. Filter katalog dan dashboard harus tetap dapat digunakan di ponsel.
- Setiap halaman privat menampilkan navigasi/peran yang jelas. Admin tidak dapat didaftarkan dari halaman registrasi umum.

## Peta halaman dan kebutuhan UI

| Route | Pengguna | Tujuan dan konten utama | Aksi utama |
|---|---|---|---|
| / | Publik; filter hanya untuk siswa | Hero dan kartu tutor; filter nama/pelajaran, area, hari, waktu, serta pilihan rentang tarif yang sederhana hanya terlihat pada siswa | Siswa mencari dan membuka profil |
| /register | Siswa, tutor, orang tua | Nama, email, kata sandi, konfirmasi, pilihan role yang diizinkan | Buat akun |
| /login dan /login/[role] | Semua role | Email, kata sandi, informasi peran | Masuk ke dashboard sesuai role |
| /tutors/[id] | Publik, siswa | Biodata, pendidikan/pengalaman, keahlian, sertifikat/lisensi, mata pelajaran, nomor WhatsApp, area dan slot | Ajukan sesi; kontak WhatsApp setelah tutor menerima |
| /student | Siswa | Sesi dan status booking, notifikasi, area belajar privat, nomor WhatsApp, tautan orang tua | Batalkan permintaan menunggu, buat kode wali, hubungi tutor melalui WhatsApp setelah booking diterima |
| /tutor | Tutor | Permintaan sesi, status persetujuan wali, jadwal, nomor WhatsApp siswa setelah booking diterima | Terima/tolak, tandai selesai setelah slot berakhir, koordinasi pertemuan lewat WhatsApp |
| /tutor/profile | Tutor | Bio, tarif, pendidikan, pengalaman, prestasi, skill, sertifikat opsional, gaya mengajar, area, kontak, pelajaran | Simpan biodata |
| /tutor/schedule | Tutor | Daftar slot, mata pelajaran, waktu, mode online/offline | Tambah atau nonaktifkan slot |
| /parent | Orang tua | Akun siswa tertaut, permintaan persetujuan, status booking, notifikasi, kontak WhatsApp | Tautkan siswa, setujui, tolak, minta jadwal baru, koordinasikan pertemuan |
| /admin | Admin | Statistik ringkas dan tabel seluruh akun, role, booking, relasi siswa | Aktif/nonaktif akun non-admin |

## Detail alur UI utama

### 1. Daftar dan masuk

1. Pengguna memilih role siswa, tutor, atau orang tua saat mendaftar.
2. Form menampilkan validasi nama, format email, panjang kata sandi, konfirmasi, dan role.
3. Login gagal menggunakan pesan umum agar tidak membocorkan apakah email terdaftar.
4. Setelah login, dashboard ditentukan dari role di database, bukan nilai yang dikirim browser.
5. Admin demo masuk melalui halaman login admin; registrasi admin tidak tersedia.

### 2. Siswa mencari dan memesan tutor

1. Siswa menggunakan filter di katalog; filter yang aktif tetap terlihat di form.
2. Kartu tutor menampilkan nama, area, mata pelajaran, ringkasan bio, dan tarif per jam.
3. Profil detail memisahkan pengalaman, keahlian, sertifikasi, nomor WhatsApp, dan slot agar informasi mudah dipindai.
4. Sertifikasi/lisensi adalah klaim yang diisi tutor; tampilkan keterangan bahwa informasi belum diverifikasi.
5. Tombol slot membuka permintaan sesi. Jika belum login sebagai siswa, arahkan ke login siswa.
6. Setelah pengiriman, tampilkan konfirmasi atau alasan validasi tanpa menghilangkan pilihan filter secara membingungkan.

### 3. Persetujuan orang tua

1. Dashboard siswa menyediakan tombol untuk membuat kode sekali pakai.
2. Kode ditampilkan di dashboard setelah dibuat, bukan di query string URL. Tampilkan masa berlaku dan petunjuk membagikannya kepada orang tua.
3. Dashboard orang tua menyediakan satu field kode; spasi dan tanda hubung boleh diabaikan.
4. Setelah tautan berhasil, orang tua hanya melihat siswa yang terkait dengan akun tersebut.
5. Permintaan siswa tertaut memiliki status persetujuan terpisah. Jelaskan bahwa tutor belum dapat bertindak sebelum persetujuan orang tua.

### 4. Tutor mengelola dan menjalankan sesi

1. Tutor melengkapi biodata dan memilih mata pelajaran sebelum menambah jadwal.
2. Form jadwal meminta mata pelajaran, waktu mulai/selesai, dan mode online/offline.
3. Booking yang menunggu persetujuan wali tidak menyediakan tombol terima/tolak.
4. Setelah tutor menerima booking, siswa melihat tautan WhatsApp tutor untuk mengoordinasikan lokasi dan waktu pertemuan.
5. Tutor menandai booking selesai setelah waktu slot berakhir; detail pertemuan disepakati melalui WhatsApp.

## Keadaan UI dan umpan balik

| Keadaan | Perilaku yang diharapkan |
|---|---|
| Memuat/mengirim | Tombol aksi menjadi nonaktif atau menunjukkan proses agar tidak terkirim berkali-kali |
| Data kosong | Jelaskan kenapa kosong dan berikan aksi berikutnya, misalnya cari tutor atau tambah jadwal |
| Validasi gagal | Tampilkan alasan dekat bagian atas form; pertahankan isian yang tidak sensitif |
| Aksi berhasil | Tampilkan konfirmasi singkat dan status terbaru |
| Tidak berizin | Arahkan ke login yang sesuai atau dashboard role pemilik |
| Data privat | Jangan tampilkan alamat lengkap siswa pada profil publik atau kepada tutor |
| Kredensial tutor | Label sebagai informasi dari tutor dan belum diverifikasi |

## Aksesibilitas dan konsistensi

- Semua input mempunyai label yang terhubung ke field.
- Tombol memakai kata kerja yang menjelaskan akibatnya, misalnya “Ajukan sesi”, “Setujui”, dan “Tandai sesi selesai”.
- Status tidak hanya dibedakan dengan warna; sertakan teks status.
- Gunakan elemen semantik: heading berurutan, form, label, button, table, dan landmark main.
- Teks feedback dapat dibaca pembaca layar; hasil pembuatan kode wali memakai status live.
- Konfirmasi tindakan destruktif atau sulit dibatalkan. Penghapusan data tidak menjadi aksi rutin dalam MVP.