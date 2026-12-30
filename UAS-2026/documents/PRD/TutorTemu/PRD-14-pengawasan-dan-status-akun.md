# PRD-14 · Pengawasan dan status akun

TutorTemu · MVP · Versi 1.0 · 30 Desember 2026 · Draf untuk ditinjau

**Pengguna** Admin  
**Halaman** /admin  
**BPMN** 08  
**Dependensi** PRD-02

## Tujuan

Admin perlu memantau aktivitas dan membatasi akses akun bermasalah tanpa menghapus riwayat.

## Alur pengguna

Masuk melalui portal admin → Periksa ringkasan dan daftar akun → Pilih akun non-admin → Ubah status

## Kebutuhan dan aturan bisnis

**PRD-14-FR-01** Tampilkan jumlah pengguna, siswa, tutor, wali dan pesanan. Sertakan peran, jumlah pesanan terkait dan anak tertaut bila ada.

**PRD-14-FR-02** Hanya admin dapat mengubah status akun non-admin. Selaraskan status profil tutor. Akun nonaktif gagal pada pemeriksaan sesi berikutnya.

## Kriteria penerimaan

**PRD-14-AC-01** Nonaktifkan tutor → profil keluar dari katalog dan akses terlindungi ditolak.

**PRD-14-AC-02** Aktifkan kembali akun → pengguna dapat masuk dengan kredensial valid.

**PRD-14-AC-03** Coba ubah akun admin atau kirim aksi sebagai siswa → status target tidak berubah.

## Batasan dan catatan revisi

Penonaktifan tidak otomatis menyelesaikan atau membatalkan pesanan yang masih berjalan.

## Data dan acuan kode

users, bookings, guardian_links, tutor_profiles

getAdminUsers, getAdminSummary, setAccountActiveAction
