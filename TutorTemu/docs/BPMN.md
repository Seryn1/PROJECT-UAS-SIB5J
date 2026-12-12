# BPMN TutorTemu — proses booking sesi

Diagram swimlane berikut memisahkan peserta, aplikasi, dan database. Task, event, serta gateway XOR menunjukkan jalur berhasil dan gagal.

## Permintaan sampai sesi selesai

~~~mermaid
flowchart LR
  subgraph Siswa[Pool: Siswa]
    S0((Mulai)) --> S1[Daftar atau login]
    S1 --> S2[Cari tutor dan pilih profil]
    S2 --> S3[Pilih mata pelajaran dan slot]
    S3 --> S4[Kirim permintaan]
    S5[Terima hasil / pilih slot lain] --> S2
    S6[Lihat status di riwayat]
  end
  subgraph Tutor[Pool: Tutor]
    T1[Tinjau permintaan yang disetujui wali]
    T2[Terima atau tolak]
    T3[Tandai sesi selesai]
  end
  subgraph Guardian[Pool: Orang tua tertaut]
    P1[Lihat permintaan siswa]
    P2{Setujui?}
  end
  subgraph App[Pool: TutorTemu]
    A1{Sesi valid?}
    A2{Peran siswa?}
    A3{Tutor, subject, slot aktif dan cocok?}
    A4{Slot masa depan dan belum dipesan aktif?}
    A5[Simpan PENDING dan snapshot tarif dalam transaksi]
    A6[Tampilkan alasan gagal; jangan simpan]
    A7{Pemilik dan status PENDING?}
    A8{Terima atau tolak?}
    A9[Set ACCEPTED]
    A10[Set REJECTED; slot lepas]
    A11[Set CANCELLED; slot lepas]
    A12{Tutor pemilik, ACCEPTED, sesi berakhir?}
    A13[Set COMPLETED]
    A14{guardian_status WAITING?}
    A15[Set guardian_status APPROVED]
    A16[Set guardian_status DECLINED dan booking CANCELLED]
    A17{Siswa sudah menautkan orang tua?}
  end
  subgraph DB[Pool: SQLite]
    D1[(users dan sesi)]
    D2[(profil, subject, slot)]
    D3[(booking)]
  end
  S4 --> A1
  A1 -->|Tidak| A6
  A1 -->|Ya| D1 --> A2
  A2 -->|Tidak| A6
  A2 -->|Ya| A17
  A17 -->|Tidak| A6
  A17 -->|Ya| A3
  A3 -->|Tidak| A6
  A3 -->|Ya| A4
  A4 -->|Tidak| A6
  A4 -->|Ya| A5 --> D3 --> A14
  A14 -->|Tidak| T1
  A14 -->|Ya| P1 --> P2
  P2 -->|Ya| A15 --> D3 --> T1
  P2 -->|Tidak| A16 --> D3 --> S6
  A6 --> S5
  T1 --> A7
  A7 -->|Tidak| A6
  A7 -->|Ya, tutor| T2 --> A8
  A8 -->|Terima| A9 --> D3 --> S6
  A8 -->|Tolak| A10 --> D3 --> S6
  S6 -->|Siswa membatalkan| A7
  A7 -->|Ya, siswa| A11 --> D3 --> S6
  S6 -->|Waktu sesi berlalu| T3 --> A12
  A12 -->|Belum berakhir / bukan pemilik| A6
  A12 -->|Ya| A13 --> D3 --> E((Selesai))
~~~

## Identitas (prasyarat)

~~~mermaid
flowchart TD
  I0((Mulai)) --> I1{Daftar atau login?}
  I1 -->|Daftar| I2[Isi nama, email, sandi, konfirmasi, role]
  I2 --> I3{Valid, email unik, konfirmasi cocok?}
  I3 -->|Tidak| I4[Tampilkan error; akun tidak dibuat] --> I2
  I3 -->|Ya| I5[Hash sandi, simpan user; profil kosong jika tutor]
  I1 -->|Login| I6[Isi email dan sandi]
  I6 --> I7{Kredensial cocok dan akun aktif?}
  I7 -->|Tidak| I8[Pesan umum: email atau sandi salah] --> I6
  I7 -->|Ya| I9[Terbitkan cookie sesi HttpOnly]
  I5 --> I9
  I9 --> I10{Role tersimpan di database}
  I10 -->|STUDENT| I11[Dashboard siswa]
  I10 -->|TUTOR| I12[Dashboard tutor]
  I11 --> I13[Logout: hapus sesi] --> I14((Selesai))
  I12 --> I13
~~~

## Kontrak proses

- Slot terpakai bila memiliki booking berstatus PENDING atau ACCEPTED. Pengecekan dan perubahan dilakukan dalam transaksi database.
- Identitas siswa berasal dari sesi. Tutor, subject, slot, dan tarif diverifikasi/diambil ulang dari database, bukan dipercaya dari form.
- Terima/tolak hanya tutor pemilik booking PENDING; batal hanya siswa pemilik PENDING; selesai hanya tutor pemilik ACCEPTED setelah ends_at.
- Semua penolakan validasi tidak membuat perubahan parsial. Semua server action memeriksa sesi dan otorisasi.

## Proses tautan wali dan persetujuan

~~~mermaid
flowchart LR
  subgraph Student[Pool: Siswa]
    S1[Generate kode tautan sekali pakai]
    S2[Buat permintaan booking]
  end
  subgraph Parent[Pool: Orang Tua]
    P1[Masukkan kode saat tautkan akun]
    P2[Lihat permintaan anak]
    P3{Setujui?}
  end
  subgraph System[Pool: TutorTemu]
    T1{Kode berlaku dan akun parent?}
    T2[Simpan tautan parent-student]
    T3{Ada parent tertaut?}
    T4[guardian_status WAITING; tutor belum melihat]
    T5[Setujui: guardian_status APPROVED; tampilkan ke tutor]
    T6[Tolak: booking CANCELLED; lepas slot]
    T7[Tanpa parent: hentikan booking dan minta penautan]
  end
  S1 --> P1 --> T1
  T1 -->|Tidak| P1
  T1 -->|Ya| T2
  S2 --> T3
  T3 -->|Ya| T4 --> P2 --> P3
  P3 -->|Ya| T5
  P3 -->|Tidak| T6
  T3 -->|Tidak| T7
~~~

Kode tautan berlaku 24 jam dan sekali pakai. Satu siswa hanya tertaut ke satu orang tua; satu orang tua dapat mengawasi banyak siswa. Persetujuan wali adalah gerbang terpisah dari status booking: status tetap PENDING sampai tutor menerima atau menolak.

## Persetujuan, penjadwalan ulang, dan handshake sesi offline

~~~mermaid
flowchart LR
  subgraph Siswa[Pool: Siswa]
    S1[Buat permintaan sesi]
    S2[Lihat PIN 4 digit saat jadwal dimulai]
    S3[Beri rating 1–5 setelah COMPLETED]
    S4[Pilih slot baru jika wali meminta reschedule]
  end
  subgraph Wali[Pool: Orang tua tertaut]
    P1[Terima notifikasi in-app permintaan anak]
    P2{Keputusan wali}
    P3[Bandingkan wishlist tutor anak]
    P4[Terima notifikasi mulai / selesai sesi]
  end
  subgraph Tutor[Pool: Tutor pemilik booking]
    T1[Terima atau tolak setelah persetujuan wali]
    T2[Masukkan PIN untuk les offline]
    T3[Check-out setelah sesi berakhir]
  end
  subgraph App[Pool: TutorTemu]
    A1{Ada wali tertaut?}
    A2[Set WAITING; tampilkan notifikasi wali]
    A3[Setujui; guardian_status APPROVED]
    A4[Tolak; CANCELLED dan lepaskan slot]
    A5[Reschedule: CANCELLED, tandai perlu slot baru, lepaskan slot]
    A6[Validasi PIN dan set checked_in_at]
    A7[Set status tampilan SEDANG MENGAJAR]
    A8[Set COMPLETED dan checked_out_at]
    A9[Simpan notifikasi in-app parent]
    A10[Simpan review terikat ke booking dan subject]
  end
  S1 --> A1
  A1 -->|Ya| A2 --> P1 --> P2
  A1 -->|Tidak| T1
  P2 -->|Setujui| A3 --> T1
  P2 -->|Tolak| A4
  P2 -->|Jadwalkan ulang| A5 --> S4
  T1 -->|Terima offline| S2
  S2 --> T2 --> A6 --> A7 --> A9 --> P4
  T1 -->|Terima online| A7
  A7 --> T3 --> A8 --> A9 --> P4 --> S3 --> A10
~~~

## Pengelolaan akun oleh admin

~~~mermaid
flowchart TD
  U1[Pengguna mendaftar sebagai siswa, tutor, atau orang tua] --> U2[Simpan di tabel users bersama role dari server]
  U2 --> U3[Admin dashboard membaca semua akun dan aktivitas booking]
  U3 --> U4{Akun aktif?}
  U4 -->|Ya| U5[Admin dapat nonaktifkan akun non-admin]
  U4 -->|Tidak| U6[Admin dapat aktifkan kembali]
  U5 --> U7[Sesi akun ditolak pada request berikutnya]
  U6 --> U8[Pengguna dapat login lagi]
~~~
