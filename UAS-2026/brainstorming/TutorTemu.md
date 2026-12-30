# TutorTemu | Brainstorming tugas 3

## Masalah pengguna
Siswa perlu mencari tutor yang mengajar mata pelajaran di area mereka pada waktu yang cocok. Wali perlu menilai tarif dan jadwal sebelum tutor menyanggupi sesi. Bila dua siswa memilih slot yang sama, hanya satu permintaan aktif boleh tersimpan.

## Pilihan desain
| Pertanyaan | Alternatif | Keputusan dan alasan |
|---|---|---|
| Kapan melibatkan wali? | Sesudah tutor menerima atau sebelum tutor memutuskan | Sebelum keputusan tutor agar wali dapat menolak tanpa membatalkan komitmen tutor. |
| Kapan menahan slot? | Saat diterima atau saat pengajuan | Sejak PENDING agar slot tidak dijanjikan dua kali. Risikonya, wali yang tidak merespons menahan slot. |
| Bagaimana mengubah jadwal? | Timpa slot lama atau ajukan ulang | Batalkan pesanan lama dan simpan penanda jadwal ulang. Riwayat terjaga dan slot baru diperiksa kembali. |
| Bagaimana berkoordinasi? | Chat internal atau WhatsApp | WhatsApp setelah diterima. Aplikasi mencatat status, tanpa membangun layanan pesan. |

## Skenario demo
1. Tutor mengaktifkan profil, memilih mata pelajaran dan membuat dua slot mendatang. Siswa mencari berdasarkan area dan pelajaran, lalu memilih slot A.
2. Bila belum tertaut, siswa membuat kode. Wali memasukkan kode sekali pakai dalam 24 jam. Siswa mengajukan ulang. Periksa tarif tersimpan dan notifikasi wali.
3. Coba pesan A dari akun siswa lain yang tertaut. Sistem harus menolak. Wali pertama menyetujui. Status masih PENDING sampai tutor menerima.
4. Setelah tutor menerima, wali meminta jadwal ulang. Periksa riwayat lama, notifikasi siswa dan pelepasan A. Siswa memilih B dan mengulangi persetujuan.
5. Tutor menerima B. Coba selesaikan sebelum dan setelah akhir slot. Hanya percobaan kedua yang boleh berhasil.

Admin mengawasi akun dan aktivitas melalui dashboard terpisah. Diagram utama mengikuti satu siklus pemesanan. Registrasi, profil tutor dan administrasi dibahas pada diagram detail. Pembayaran dan komunikasi di luar aplikasi tidak dirinci.

## Pertanyaan untuk pembahasan
Berapa lama slot boleh ditahan jika wali atau tutor tidak merespons? Apakah keputusan setelah jam mulai perlu diblokir? Kedua kebijakan ini belum ditambahkan. Tinjau sebelum menetapkan persyaratan berikutnya.

Acuan lokal meliputi PRD TutorTemu.docx di folder induk, TutorTemu/docs/PRD.md, lib/actions.ts, lib/domain.ts, lib/guardian-codes.ts dan app/parent/page.tsx dalam proyek TutorTemu. Lihat [diagram](../documents/BPMN/Revisi-2/TutorTemu.pdf) dan [validasi](../documents/BPMN/Revisi-2/Validasi.md).
## Cakupan revisi kedua

Gunakan [peta dan diagram detail](../documents/BPMN/Revisi-2/TutorTemu.pdf) serta [hasil validasi](../documents/BPMN/Revisi-2/Validasi.md) sebagai acuan terbaru.

| Peran | Tujuan | Bukti keberhasilan | Diagram |
|---|---|---|---|
| Siswa | Mencari tutor sesuai area dan mengajukan satu sesi | Tarif tercatat dan slot tidak dapat dipesan dua kali | 03–05 |
| Wali | Mengawasi permintaan anak tertaut | Keputusan tersimpan dan siswa menerima pemberitahuan | 03, 05, 07 |
| Tutor | Menawarkan jadwal dan memutuskan permintaan | Slot tidak bertabrakan saat dibuat dan penyelesaian sesuai waktu | 02, 06, 07 |
| Admin | Mengelola akses | Status akun non-admin dan profil tutor tetap selaras | 08 |

Skenario tambahan untuk demo adalah pendaftaran dengan email ganda, login melalui portal yang salah, slot bertabrakan dan percobaan menonaktifkan sesama admin. Semua harus ditolak tanpa menghasilkan perubahan data yang diminta.
