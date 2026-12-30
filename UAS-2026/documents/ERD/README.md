# ERD TutorTemu | Tahap 6

Buka [diagram dan kamus data](ERD-TutorTemu.pdf) untuk presentasi. [Sumber Mermaid](TutorTemu.mmd) memuat seluruh atribut. Diagram fisik mengacu pada hasil menjalankan TutorTemu/lib/db.ts di direktori kosong. Tidak ada isi tabel pengguna yang disertakan.

## Cara menjelaskan diagram

Mulai dari bookings. Misalnya seorang siswa mengajukan sesi matematika. student_id dan tutor_id menunjuk dua akun berbeda dalam users. subject_id menunjuk mata pelajaran, sedangkan slot_id menunjuk waktu yang dipilih. price_at_booking menyimpan harga saat transaksi sehingga riwayat tidak ikut berubah ketika tutor mengganti tarif.

| BPMN | Tabel | Alasan desain |
|---|---|---|
| 01, 08 | users, sessions | Empat peran memakai identitas yang sama. Admin merupakan nilai role. Satu akun dapat memiliki beberapa sesi login. |
| 01, 02 | tutor_profiles, student_profiles | Kunci user_id sekaligus PK dan FK membatasi satu profil sejenis per akun. Aplikasi memilih profil sesuai peran. |
| 02, 04 | subjects, tutor_subjects, availability_slots | PK gabungan mencegah pengulangan pasangan tutor dan pelajaran. Setiap slot menunjuk satu tutor dan satu pelajaran. |
| 03 | guardian_codes, guardian_links | student_id membatasi satu kode terkini dan satu wali per siswa. Wali bisa tertaut ke banyak siswa. Masa berlaku dan konsumsi kode dikelola aplikasi. |
| 04–07 | bookings, notifications | Satu pesanan dapat memicu beberapa notifikasi. Setiap notifikasi memiliki satu penerima dan satu pesanan. |

## Pemeriksaan

Skema baru berisi 11 tabel, 66 kolom dan 16 FK. Seluruh FK terwakili dalam diagram. PRAGMA integrity_check dan foreign_key_check lulus pada skema baru dan database lokal. Pengujian dengan data sintetis dalam memori memastikan hal berikut.

- Satu wali dapat memiliki dua siswa. Tautan wali kedua untuk siswa yang sama ditolak.
- Duplikasi pasangan tutor dan pelajaran serta sesi login dengan akun yang tidak ada ditolak.
- Indeks one_active_booking_per_slot menolak pesanan aktif kedua ketika pesanan pertama PENDING maupun ACCEPTED. Sesudah CANCELLED, slot dapat dipesan ulang dan kedua riwayat tersimpan.

## Perbedaan database dan batasan

[Skema lokal](SQLite-lokal.mmd) berisi 13 tabel, 80 kolom dan 22 FK. Ada tambahan reviews, tutor_wishlist serta bookings.session_pin, checked_in_at dan checked_out_at. Kode inisialisasi saat ini tidak membuat tambahan tersebut. Konfirmasi ruang lingkup sebelum memasukkannya ke PRD. Tidak ada tabel atau kolom yang dihapus.

Skema lokal juga tidak memiliki CHECK untuk rentang mode slot dan batas bawah experience_years yang ada di skema baru. Pertimbangkan penyelarasan melalui migrasi teruji setelah memeriksa data lama.

FK terpisah pada bookings menjamin keberadaan akun, slot dan pelajaran. Kesesuaian tutor dan pelajaran dengan slot bergantung pada aplikasi. Saat mendesain tabel, pertimbangkan FK gabungan ke kombinasi unik slot, tutor dan pelajaran bila ada jalur penulisan lain. Pemeriksaan peran tetap diperlukan. NOT_REQUIRED tetap ada dalam skema untuk kompatibilitas, sedangkan pengajuan baru menggunakan WAITING.
