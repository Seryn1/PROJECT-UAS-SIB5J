# ERD TutorTemu

Dokumen ini menggambarkan skema SQLite yang digunakan aplikasi. Relasi pada ERD mengikuti foreign key di lib/db.ts; kata sandi, token sesi, dan kode undangan disimpan dalam bentuk hash.

~~~mermaid
erDiagram
  USERS {
    TEXT id PK
    TEXT name
    TEXT email UK
    TEXT password_hash
    TEXT role
    INTEGER is_active
    TEXT created_at
  }
  SESSIONS {
    TEXT token_hash PK
    TEXT user_id FK
    TEXT expires_at
  }
  TUTOR_PROFILES {
    TEXT user_id PK_FK
    TEXT bio
    INTEGER price_per_session
    INTEGER duration_minutes
    INTEGER is_active
    TEXT education
    INTEGER experience_years
    TEXT experience_details
    TEXT skills
    TEXT achievements
    TEXT certifications
    TEXT teaching_style
    TEXT city
    TEXT area
    TEXT whatsapp
  }
  STUDENT_PROFILES {
    TEXT user_id PK_FK
    TEXT city
    TEXT area
    TEXT address
  }
  SUBJECTS {
    TEXT id PK
    TEXT name UK
    INTEGER is_active
  }
  TUTOR_SUBJECTS {
    TEXT tutor_id PK_FK
    TEXT subject_id PK_FK
  }
  AVAILABILITY_SLOTS {
    TEXT id PK
    TEXT tutor_id FK
    TEXT subject_id FK
    TEXT starts_at
    TEXT ends_at
    TEXT mode
    INTEGER is_active
  }
  BOOKINGS {
    TEXT id PK
    TEXT student_id FK
    TEXT tutor_id FK
    TEXT subject_id FK
    TEXT slot_id FK
    INTEGER price_at_booking
    TEXT note
    TEXT status
    TEXT guardian_status
    TEXT session_pin
    TEXT checked_in_at
    TEXT checked_out_at
    INTEGER reschedule_requested
    TEXT created_at
    TEXT updated_at
  }
  GUARDIAN_LINKS {
    TEXT parent_id PK_FK
    TEXT student_id UK_FK
    TEXT linked_at
  }
  GUARDIAN_CODES {
    TEXT student_id PK_FK
    TEXT code_hash UK
    TEXT expires_at
  }
  TUTOR_WISHLIST {
    TEXT student_id PK_FK
    TEXT tutor_id PK_FK
    TEXT created_at
  }
  REVIEWS {
    TEXT id PK
    TEXT booking_id UK_FK
    TEXT student_id FK
    TEXT tutor_id FK
    TEXT subject_id FK
    INTEGER rating
    TEXT comment
    TEXT created_at
  }
  NOTIFICATIONS {
    TEXT id PK
    TEXT user_id FK
    TEXT booking_id FK
    TEXT message
    TEXT created_at
    TEXT read_at
  }

  USERS ||--o| TUTOR_PROFILES : has
  USERS ||--o| STUDENT_PROFILES : has
  USERS ||--o{ SESSIONS : authenticates
  USERS ||--o{ AVAILABILITY_SLOTS : offers
  SUBJECTS ||--o{ AVAILABILITY_SLOTS : describes
  USERS ||--o{ TUTOR_SUBJECTS : teaches
  SUBJECTS ||--o{ TUTOR_SUBJECTS : includes
  USERS ||--o{ BOOKINGS : requests
  USERS ||--o{ BOOKINGS : receives
  SUBJECTS ||--o{ BOOKINGS : covers
  AVAILABILITY_SLOTS ||--o{ BOOKINGS : scheduled_for
  USERS ||--o{ GUARDIAN_LINKS : parent
  USERS ||--o| GUARDIAN_LINKS : student
  USERS ||--o| GUARDIAN_CODES : owns
  USERS ||--o{ TUTOR_WISHLIST : saves
  USERS ||--o{ TUTOR_WISHLIST : is_saved_by
  BOOKINGS ||--o| REVIEWS : may_receive
  USERS ||--o{ REVIEWS : writes
  SUBJECTS ||--o{ REVIEWS : rates_for
  USERS ||--o{ NOTIFICATIONS : receives
  BOOKINGS ||--o{ NOTIFICATIONS : relates_to
~~~

## Aturan data penting

- users.email unik tanpa membedakan kapitalisasi. Role dibatasi ke STUDENT, TUTOR, PARENT, ADMIN.
- tutor_profiles.user_id dan student_profiles.user_id adalah primary key sekaligus foreign key ke users.
- tutor_subjects mencegah pasangan tutor–mata pelajaran duplikat melalui primary key gabungan.
- Satu siswa hanya dapat tertaut ke satu orang tua; satu orang tua dapat tertaut ke banyak siswa.
- Kode undangan aktif disimpan sebagai hash, berlaku 24 jam, dan terhapus saat berhasil ditebus.
- Satu slot tidak dapat memiliki lebih dari satu booking aktif berstatus PENDING atau ACCEPTED; indeks unik parsial melindungi aturan ini.
- Booking menyimpan price_at_booking agar perubahan tarif profil tutor tidak mengubah transaksi lama.
- Satu booking hanya dapat memiliki satu ulasan; rating dibatasi pada 1–5.
- Foreign key SQLite diaktifkan saat database dibuka. Perubahan skema lama dilakukan lewat ensureColumn tanpa menghapus akun atau booking.
- Waktu booking dan jadwal disimpan sebagai ISO-8601 UTC. Tampilan waktu mengikuti zona waktu perangkat/server aplikasi.

## Status dan keterkaitan

Status booking: PENDING, ACCEPTED, REJECTED, CANCELLED, COMPLETED. Status persetujuan wali disimpan terpisah: WAITING, APPROVED, DECLINED, NOT_REQUIRED. Status sesi berlangsung berasal dari checked_in_at dan checked_out_at, bukan status booking tambahan.