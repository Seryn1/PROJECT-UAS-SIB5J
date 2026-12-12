# Rancangan kelas inti PBO

Objek domain menjaga invariant dan transisi. Service mengorkestrasi kasus penggunaan/transaksi. Repository hanya memetakan data dan query SQL. UI bukan sumber kebenaran aturan.

## Diagram kelas

~~~mermaid
classDiagram
  class User {
    +id: string
    +name: string
    +email: string
    +role: Role
    +isActive: boolean
    +canLogin(): boolean
  }
  class Student {
    +requestBooking(slot, subject, note): Booking
    +cancelBooking(booking): void
  }
  class Tutor {
    +profile: TutorProfile
    +acceptBooking(booking): void
    +rejectBooking(booking): void
    +completeBooking(booking, now): void
  }
  class Admin {
    +manageAccounts(): User[]
    +setAccountActive(userId, active): void
  }
  class TutorProfile {
    +bio: string
    +pricePerSession: number
    +durationMinutes: number
    +isActive: boolean
    +education: string
    +experienceYears: number
    +skills: string
    +certifications: string
    +city: string
    +area: string
    +whatsapp: string
  }
  class Subject {
    +id: string
    +name: string
    +isActive: boolean
    +mode: OFFLINE|ONLINE
  }
  class AvailabilitySlot {
    +id: string
    +startsAt: Date
    +endsAt: Date
    +isActive: boolean
    +assertBookable(now): void
    +overlaps(other): boolean
  }
  class Booking {
    +id: string
    +status: BookingStatus
    +priceAtBooking: number
    +sessionPin: string
    +checkedInAt: Date
    +checkedOutAt: Date
    +note: string
    +accept(): void
    +reject(): void
    +cancel(): void
    +complete(now, endsAt): void
  }
  class Parent {
    +viewLinkedStudent(studentId): Booking[]
    +approve(booking): void
    +decline(booking): void
    +requestReschedule(booking): void
  }
  class GuardianLink {
    +parentId: string
    +studentId: string
    +canView(studentId): boolean
  }
  class GuardianApproval {
    +bookingId: string
    +status: WAITING|APPROVED|DECLINED
    +approve(): void
    +decline(): void
  }
  class SessionHandshake {
    +mode: OFFLINE|ONLINE
    +checkIn(pin, now): void
    +checkOut(now): void
  }
  class Review {
    +rating: integer[1..5]
    +comment: string
  }
  class TutorWishlist {
    +studentId: string
    +tutorId: string
  }
  class Notification {
    +userId: string
    +bookingId: string
    +message: string
    +createdAt: Date
  }
  User <|-- Student
  User <|-- Tutor
  User <|-- Parent
  User <|-- Admin
  Tutor "1" *-- "1" TutorProfile
  Tutor "1" -- "many" AvailabilitySlot
  Tutor "many" -- "many" Subject
  Student "1" -- "many" Booking
  Tutor "1" -- "many" Booking
  Booking "many" --> "1" AvailabilitySlot
  Booking "many" --> "1" Subject
  Parent "1" -- "many" GuardianLink
  Student "1" -- "0..1" GuardianLink
  Booking "1" *-- "1" GuardianApproval
  Booking "1" *-- "1" SessionHandshake
  Booking "1" o-- "0..1" Review
  Student "1" -- "many" TutorWishlist
  Tutor "1" -- "many" TutorWishlist
  User "1" -- "many" Notification
~~~

## Tanggung jawab dan batasan kelas

| Kelas | Tanggung jawab / invariant |
|---|---|
| User | Identitas, email, role, status aktif; hash sandi tidak pernah dikirim ke UI. Akun nonaktif tak dapat login. |
| Student : User | Meminta sesi; hanya dapat membatalkan booking miliknya saat PENDING. |
| Tutor : User | Mengelola profil/slot miliknya; hanya dapat memutuskan booking yang tutorId-nya sendiri. |
| TutorProfile | Tarif dan durasi harus positif; profil nonaktif tidak tampil pada pencarian. |
| Subject | Mata pelajaran berstatus aktif/nonaktif; hubungan pengajar disimpan terpisah. |
| AvailabilitySlot | Waktu valid dan masa depan; tidak overlap dengan slot aktif tutor lain miliknya. |
| Booking | Menjaga transisi status sah dan snapshot tarif immutable; status tampilan sesi aktif diturunkan dari check-in/out. |
| SessionHandshake | Memvalidasi PIN 4 digit pada sesi offline dan memastikan check-out setelah sesi dimulai/berakhir. |
| Review | Satu rating 1–5 per booking COMPLETED; agregasi dipisah menurut subject. |
| TutorWishlist | Menyimpan tutor pilihan per siswa untuk dibandingkan dengan orang tua tertaut. |
| Notification | Pemberitahuan in-app untuk approval, check-in, dan check-out. |
| Admin | Membaca semua akun/aktivitas dan mengaktifkan/menonaktifkan akun non-admin. |
| Parent | Hanya melihat siswa tertaut; menyetujui, menolak, atau meminta jadwal ulang. |
| GuardianLink | Relasi parent-student dari kode sekali pakai; satu parent dapat tertaut ke banyak siswa, satu siswa satu parent di MVP. |
| GuardianApproval | Gerbang terpisah dari status booking; tutor hanya melihat permintaan yang disetujui. |
| Review | Satu rating 1–5 per booking selesai; agregasi ditampilkan berdasarkan subject yang diajarkan.

## Service dan repository

- AuthService: validasi registrasi/login, hash sandi, sesi, logout.
- TutorService: profil, mata pelajaran, jadwal dan pemeriksaan kepemilikan.
- BookingService: pemeriksaan aktor/status serta transaksi pembuatan dan keputusan booking.
- GuardianService: membuat/menggunakan kode tautan, membatasi visibilitas siswa, dan memproses persetujuan dalam transaksi.
- AdminService: daftar akun lintas role dan aktivasi/nonaktifasi dengan pemeriksaan admin server-side.
- ReviewService/WishlistService: ownership siswa, ulasan satu kali per sesi selesai, dan simpan/hapus tutor pilihan.
- UserRepository, TutorRepository, SlotRepository, BookingRepository: akses SQLite terparameterisasi tanpa aturan tampilan.

## ERD ringkas

~~~mermaid
erDiagram
  USERS ||--o| TUTOR_PROFILES : has
  USERS ||--o{ AVAILABILITY_SLOTS : offers
  USERS ||--o{ BOOKINGS : student
  USERS ||--o{ BOOKINGS : tutor
  USERS ||--o{ STUDENT_PROFILES : location
  USERS ||--o{ TUTOR_WISHLIST : saves
  USERS ||--o{ REVIEWS : writes
  USERS ||--o{ NOTIFICATIONS : receives
  USERS ||--o{ GUARDIAN_LINKS : parent
  USERS ||--o| GUARDIAN_LINKS : student
  USERS ||--o| GUARDIAN_CODES : owns
  TUTOR_PROFILES ||--o{ TUTOR_SUBJECTS : teaches
  SUBJECTS ||--o{ TUTOR_SUBJECTS : taught
  SUBJECTS ||--o{ AVAILABILITY_SLOTS : for
  SUBJECTS ||--o{ BOOKINGS : selected
  AVAILABILITY_SLOTS ||--o{ BOOKINGS : chosen
  TUTOR_PROFILES { integer price_per_session integer duration_minutes text education integer experience_years text skills text achievements text certifications text city text area text whatsapp }
  AVAILABILITY_SLOTS { text mode text starts_at text ends_at }
  STUDENT_PROFILES { text city text area text private_address }
  GUARDIAN_LINKS { text parent_id FK text student_id FK text linked_at }
  GUARDIAN_CODES { text student_id PK text code_hash text expires_at }
  BOOKINGS { text status text guardian_status text price_at_booking text session_pin text checked_in_at text checked_out_at boolean reschedule_requested text created_at text updated_at }
  TUTOR_WISHLIST { text student_id FK text tutor_id FK text created_at }
  REVIEWS { text booking_id UK text tutor_id FK text subject_id FK integer rating text comment }
  NOTIFICATIONS { text user_id FK text booking_id FK text message text created_at text read_at }
~~~

Booking unik aktif per slot ditegakkan oleh partial unique index untuk status PENDING/ACCEPTED bersama transaksi. Foreign key SQLite selalu aktif.
