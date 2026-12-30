# Validasi TutorTemu | Revisi 2

**Kesimpulan** — Model dapat dipakai untuk mulai merancang ERD. Diagram 00 memperlihatkan skenario berhasil. Diagram 01–08 menjelaskan satu upaya per proses. Nomor pada akhir proses merujuk ke diagram berikutnya. Satu pool mewakili proses layanan TutorTemu, dengan lane untuk pihak yang berperan dalam tiap tahap.

Biru menunjukkan aktivitas pengguna, hijau aktivitas otomatis, ungu kegiatan manual dan belah ketupat kuning pilihan eksklusif. Pada 05–07, pilihan aktor mewakili tindakan sah yang diterima lebih dahulu. Diagram bersifat deskriptif dan tidak menjalankan transaksi.

| Diagram | Simpul | Jalur akhir | Hal yang diperiksa |
|---|---:|---:|---|
| 00 Perjalanan siswa | 13 | 1 | Persetujuan wali mendahului penerimaan tutor |
| 01 Registrasi dan login | 15 | 4 | Data unik, akun aktif dan peran portal |
| 02 Profil dan jadwal | 13 | 3 | Tarif, durasi, pelajaran, waktu dan bentrok |
| 03 Penautan | 13 | 2 | Kode terbaru berlaku 24 jam dan dihapus setelah dipakai |
| 04 Pengajuan | 14 | 4 | Slot valid, tautan wali, pemeriksaan transaksi, tarif dan notifikasi |
| 05 Wali | 17 | 4 | Siswa batal, wali menolak, menyetujui atau meminta jadwal baru |
| 06 Tutor | 14 | 3 | Siswa batal, tutor menerima atau menolak |
| 07 Penyelesaian | 14 | 3 | Jadwal ulang, terlalu awal atau selesai |
| 08 Admin | 11 | 3 | Target tidak sah, tutor atau pengguna non-admin lain |

## Hasil pemeriksaan ulang

- Seluruh 9 XML lulus BPMN20.xsd dari bpmn-moddle dengan lxml. Pemeriksaan graf menjangkau 124 simpul dan 27 jalur lokal dari awal ke akhir. Jumlah ini mencakup peta utama yang merangkum diagram lain.
- bpmn-js Modeler 18.33.1 di Chrome mengimpor, mengekspor lalu mengimpor kembali tiap diagram tanpa peringatan. Tidak ada panah urutan yang melewati simpul lain. PDF A3 lanskap dihasilkan dari SVG editor dan diperiksa secara visual.
- Tujuh tes aplikasi lulus melalui npm.cmd --prefix ../TutorTemu test. Aturan diperiksa terhadap lib/actions.ts, lib/domain.ts, lib/auth.ts dan lib/guardian-codes.ts. Belum ada simulasi antarmuka lintas akun atau uji permintaan serentak.
- Skenario utama menggunakan pesanan baru. Status kompatibilitas NOT_REQUIRED untuk data lama tidak dimodelkan. Perubahan status slot yang sudah dibuat, logout dan penyuntingan profil siswa tidak dirinci sebagai proses terpisah.

## Acuan untuk ERD

| Diagram | Data yang perlu dihubungkan | Aturan yang harus dipertahankan |
|---|---|---|
| 01, 08 | users, sessions, student_profiles, tutor_profiles | Email unik. Profil mengacu pada pemilik akun |
| 02 | subjects, tutor_subjects, availability_slots | Tutor dapat mengajar banyak pelajaran. Slot terikat pada tutor dan pelajaran |
| 03 | guardian_codes, guardian_links | Satu siswa memiliki paling banyak satu wali. Wali dapat terhubung ke banyak siswa |
| 04–07 | bookings, availability_slots, notifications | Simpan price_at_booking. Satu slot dapat memiliki riwayat pesanan, maksimum satu PENDING atau ACCEPTED |
| 05–07 | status, guardian_status, reschedule_requested pada bookings | Persetujuan wali mempertahankan PENDING. Jadwal ulang mencatat CANCELLED dan DECLINED dengan penanda aktif. Pengajuan berikutnya membuat pesanan baru |

Dua keputusan produk tetap terbuka. Belum ada batas waktu otomatis bagi pesanan PENDING atau aturan khusus untuk keputusan tutor setelah jam mulai. Jangan menganggap keduanya sudah diterapkan. Gunakan PRD TutorTemu di folder induk sebagai acuan produk. PDF CakraERP di documents/PRD membahas proyek lain.
