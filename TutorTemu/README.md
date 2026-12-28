# TutorTemu — UAS Semester 5

Aplikasi Next.js + TypeScript untuk mencari tutor, mengajukan sesi, dan melibatkan orang tua sebagai pendamping/pemberi persetujuan. Proyek ini berdiri sendiri dan memakai SQLite bawaan Node.js 24; tidak membutuhkan layanan cloud.

## Menjalankan dari CMD

Pastikan Node.js 24 dan npm tersedia. Dari CMD:

~~~bat
cd C:\Users\nabil\Proyek-UAS\TutorTemu
npm install
npm run db:seed
npm run db:check
npm run dev
~~~

Buka http://localhost:3000. Database dibuat otomatis di data/tutortemu.sqlite dan diabaikan Git. Jalankan pengujian aturan domain dengan npm test, cek tipe dengan npx tsc --noEmit, dan build dengan npm run build.

## Akun demo

Semua akun demo memakai sandi Demo1234!.

| Peran | Email | Fungsi demo |
|---|---|---|
| Admin | admin@tutortemu.test | Melihat dan mengaktifkan/menonaktifkan seluruh akun |
| Tutor | tutor@tutortemu.test | Profil, jadwal, menerima/menolak/menyelesaikan sesi |
| Siswa tertaut | siswa@tutortemu.test | Memesan sesi yang harus disetujui orang tua |
| Siswa demo tambahan | siswa2@tutortemu.test | Menguji alur booking tertaut |
| Siswa belum tertaut | siswa3@tutortemu.test | Membuat kode undangan sebelum dapat memesan sesi |
| Orang tua | orangtua@tutortemu.test | Memantau siswa tertaut dan menyetujui/menolak booking |

Akun siswa tertaut sudah dipasangkan dengan akun demo orang tua. Untuk uji persetujuan: masuk di /login/student sebagai siswa tertaut, pesan sesi, setujui dari /login/parent, lalu lihat permintaan tersedia di /login/tutor. Booking baru wajib memiliki orang tua tertaut sebelum dikirim. Untuk menguji kode tautan, masuk sebagai siswa3, buat kode undangan, lalu tebus menggunakan akun orang tua demo. Setelah tutor menerima booking, siswa dan tutor menggunakan tombol WhatsApp di dashboard/profil untuk menyepakati lokasi dan waktu pertemuan. Tutor menandai booking selesai setelah waktu slot berakhir. Admin masuk di /login/admin.

## Dokumen rancangan

- docs/PRD.md: kebutuhan produk, lingkup modul, kriteria penerimaan, dan batas fitur.
- docs/BPMN.md: penjelasan alur proses.
- docs/TutorTemu-Booking.bpmn: model BPMN 2.0 editable, dapat diimpor ke BPMN.io atau Camunda Modeler. Di editor, gunakan Open/Import diagram lalu pilih file ini.
- docs/ERD.md: entitas database SQLite, atribut, relasi, dan constraint.
- docs/CLASS-MODEL.md: kelas inti PBO dan tanggung jawab objek, service, dan repository.
- docs/UI-DESIGN.md: rancangan navigasi, halaman, komponen, serta keadaan UI.

## Struktur kode

- app/: pencarian dan detail tutor, portal masuk per role, dashboard siswa/tutor/orang tua/admin.
- lib/domain.ts: kelas User, Student, Tutor, Parent, Admin, TutorProfile, Subject, AvailabilitySlot, Booking, GuardianLink, GuardianApproval.
- lib/actions.ts: kasus penggunaan server-side, validasi input, kepemilikan, dan transisi booking.
- lib/auth.ts: hash scrypt, sesi cookie HttpOnly, resolusi role.
- lib/guardian-codes.ts: penerbitan dan penebusan kode undangan sekali pakai.
- lib/db.ts: skema SQLite, migrasi kompatibel, foreign key, unique index booking aktif, transaksi.
- lib/queries.ts: query baca yang membatasi data privat dan nomor WhatsApp berdasarkan role serta status booking.
- scripts/seed.ts: akun, subject, dan jadwal demo.

## Batasan MVP

TutorTemu mencakup pencarian tarif per jam, filter hari/jam dan area kota/kecamatan yang hanya tampil untuk siswa, biodata tutor lengkap, nomor WhatsApp tutor dan siswa, persetujuan/reschedule orang tua wajib sebelum booking diteruskan, notifikasi in-app untuk permintaan, serta koordinasi pertemuan lewat WhatsApp setelah tutor menerima. Tutor menandai sesi selesai setelah akhir slot. Admin dapat melihat seluruh akun dan mengaktifkan/menonaktifkan akun non-admin. Lokasi memakai pencocokan area teks, bukan perhitungan jarak GPS. TutorTemu tidak mengirim pesan otomatis melalui WhatsApp atau email; pembayaran, chat internal, dan video call di luar lingkup. SQLite melalui node:sqlite membutuhkan Node.js 24; jalankan pada server Node dengan npm run dev atau npm start, bukan serverless.
