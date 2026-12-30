# FE Library TutorTemu

**UAS 2026 · Tahap 09 · Panduan pengembang frontend**

Gunakan komponen di folder ini untuk membangun halaman Next.js TutorTemu. Mulai dari [galeri interaktif](../app/fe-library/page.tsx) untuk melihat pencarian, validasi formulir, kartu tutor dan status pesanan bekerja bersama. Galeri menyimpan data contoh di memori browser. Memuat ulang halaman mengembalikan data awal.

[Pratinjau desktop](preview.png) · [Pratinjau ponsel](mobile.png) · [PRD per fitur](../../documents/PRD/TutorTemu/README.md) · [ERD](../../documents/ERD/README.md)

## 1. Menjalankan galeri

Dari direktori UAS-2026, jalankan perintah berikut di PowerShell.

~~~powershell
Set-Location frontend
npm.cmd ci
npm.cmd run dev
~~~

Gunakan npm ci saat menyiapkan salinan proyek baru. Jika dependensi sudah terpasang, cukup jalankan npm.cmd run dev dari frontend. Buka [galeri lokal](http://localhost:3000/fe-library) atau tambahkan /fe-library pada alamat yang dicetak terminal jika port berbeda. Di VS Code, tekan Ctrl + Shift + V untuk melihat pratinjau Markdown.

| Berkas | Kegunaan |
|---|---|
| [ui.tsx](ui.tsx) | Sembilan komponen UI dan fungsi cn untuk menggabungkan kelas |
| [model.ts](model.ts) | Skema, tipe, format rupiah, label pesanan dan klien HTTP |
| [globals.css](../app/globals.css) | Warna Tailwind, tipografi dan indikator fokus keyboard |
| [package.json](../package.json) dan [package-lock.json](../package-lock.json) | Dependensi proyek dan versi hasil instalasi |

## 2. Zod dan React Hook Form

**Contoh untuk PRD-04.** React Hook Form mengelola nilai dan kesalahan input. zodResolver dari @hookform/resolvers menghubungkan formulir dengan tutorSchema. Zod memeriksa data sebelum fungsi simpan dipanggil. Tipe Tutor diturunkan dari skema tersebut.

| Kolom demo | Aturan | Contoh valid |
|---|---|---|
| name | Minimal dua karakter setelah spasi di tepi dibuang | Dinda Laras |
| subject | Satu nama pelajaran yang tidak kosong | Matematika |
| price | Bilangan bulat positif dalam rupiah per sesi | 75000 |
| duration | Bilangan bulat 15–240 menit | 90 |

Contoh ini memeriksa durasi saja. Gunakan valueAsNumber agar nilai dari input angka menjadi number. Hubungkan pesan kesalahan Field dengan input melalui aria-describedby.

~~~tsx
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { tutorSchema, type Tutor } from "@/fe-library/model";
import { Button, Field, Input } from "@/fe-library/ui";

const schema = tutorSchema.pick({ duration: true });

export function DurasiSesi() {
  const { register, handleSubmit, formState: { errors }, reset } =
    useForm<Pick<Tutor, "duration">>({ resolver: zodResolver(schema) });
  const error = errors.duration?.message;
  return (
    <form noValidate onSubmit={handleSubmit(data => reset(data))}>
      <Field id="duration" label="Durasi (menit)" error={error}>
        <Input id="duration" type="number" aria-invalid={!!error}
          aria-describedby={error ? "duration-error" : undefined}
          {...register("duration", { valueAsNumber: true })} />
      </Field>
      <Button type="submit">Periksa durasi</Button>
    </form>
  );
}
~~~

Formulir profil lengkap perlu mendukung beberapa mata pelajaran, area dan pengalaman. Saat integrasi, sesuaikan bentuk data dengan kontrak NestJS. Server tetap memeriksa nilai, identitas, peran dan kepemilikan.

## 3. Axios dan integrasi NestJS

Gunakan api dari model.ts untuk permintaan HTTP. Batas waktu permintaan adalah 10 detik. Tanpa NEXT_PUBLIC_API_URL, klien memakai /api pada origin frontend. Jika NestJS berjalan di alamat lain, isi frontend/.env.local dengan alamat publik backend lalu mulai ulang server pengembangan.

~~~dotenv
# Contoh konfigurasi saja. Sesuaikan port dan awalan rute dengan backend.
NEXT_PUBLIC_API_URL=http://localhost:3001/api
~~~

Jangan menyimpan rahasia dalam NEXT_PUBLIC_API_URL. Contoh berikut menerima rute dari pemanggil karena kontrak endpoint belum ditetapkan. Gunakan hanya jika respons berupa array yang sesuai dengan tipe Tutor demo.

~~~ts
import { api, tutorSchema } from "@/fe-library/model";

export async function cariTutor(path: string, q: string, signal: AbortSignal) {
  const response = await api.get<unknown>(path, { params: { q }, signal });
  return tutorSchema.array().parse(response.data);
}
~~~

Saat menghubungkan halaman, tampilkan indikator proses, bedakan hasil kosong dari kegagalan jaringan, dan batalkan permintaan lama ketika kata kunci berubah. Galeri saat ini tidak mengirim permintaan ke NestJS.

## 4. useDebounce untuk pencarian

**PRD-06.** Tampilkan ketikan pengguna seketika. Gunakan nilai tertunda untuk menyaring hasil setelah pengguna berhenti mengetik selama 300 milidetik. Contoh lokal berikut dapat dipakai tanpa backend.

~~~tsx
"use client";

import { useState } from "react";
import { useDebounce } from "use-debounce";
import type { Tutor } from "@/fe-library/model";
import { EmptyState, Input, TutorCard } from "@/fe-library/ui";

export function Pencarian({ tutors }: { tutors: (Tutor & { id: string })[] }) {
  const [query, setQuery] = useState("");
  const [filter] = useDebounce(query, 300);
  const hasil = tutors.filter(t =>
    (t.name + " " + t.subject).toLowerCase().includes(filter.trim().toLowerCase())
  );
  return (
    <section>
      <Input type="search" aria-label="Cari tutor" value={query}
        onChange={event => setQuery(event.target.value)} />
      {hasil.map(t => <TutorCard key={t.id} tutor={t} />)}
      {!hasil.length && <EmptyState>Tutor tidak ditemukan.</EmptyState>}
    </section>
  );
}
~~~

## 5. Template, warna dan pola shadcn/ui

TutorTemu menggunakan komponen lokal dengan Tailwind CSS. Pola variannya memakai class-variance-authority (CVA). Fungsi cn menyusun kelas bersyarat dengan clsx dan menyelesaikan konflik kelas Tailwind dengan tailwind-merge. Proyek belum memasang preset resmi shadcn/ui. Gunakan komponen lokal di bawah sebagai acuan tampilan saat ini.

| Token | Warna | Pemakaian |
|---|---|---|
| ink | #18312D | Judul dan teks utama |
| pine | #176C56 | Aksi utama |
| mint | #E8F4EE | Latar informasi positif |
| paper | #F7F9F6 | Latar halaman |
| muted | #526B63 | Keterangan tambahan |
| line | #DCE6E0 | Garis pemisah |

Gunakan satu kolom di ponsel. Galeri beralih ke dua kolom pada breakpoint lg. Pertahankan indikator fokus saat navigasi keyboard. Sampaikan arti status melalui teks agar tetap terbaca tanpa warna.

| Komponen | Cara pakai |
|---|---|
| Button | tone menerima primary, secondary atau danger. Default type adalah button. Gunakan submit untuk mengirim formulir. |
| Card | Wadah section dengan judul di dalamnya. className dapat menyesuaikan tampilan. |
| Field | Berikan id, label, error opsional dan kontrol anak dengan id yang sama. |
| Input | Mendukung atribut input HTML dan register dari React Hook Form. |
| Select | Gunakan option bernilai kosong untuk pilihan awal. |
| Notice | Pesan informasi melalui role=status. |
| EmptyState | Penjelasan hasil kosong dengan opsi tindakan pemulihan. |
| TutorCard | Berikan tutor dan action opsional. Tarif diformat dengan rupiah.format. |
| BookingBadge | Berikan status, guardian dan reschedule sesuai kondisi pesanan. |

## 6. Ikon dan ilustrasi Tabler

Impor ikon berdasarkan nama dari @tabler/icons-react. Gunakan IconSchool untuk identitas, IconSearch untuk pencarian, IconPlus untuk menambah dan IconRestore untuk reset. Ikon dekoratif diberi aria-hidden. Tombol yang hanya berisi ikon perlu aria-label.

Galeri menggunakan IconBooks berukuran besar sebagai ilustrasi header dan IconZoomCancel pada EmptyState. Keduanya berasal dari paket ikon yang sama. Belum ada paket ilustrasi Tabler terpisah. Pastikan ilustrasi tidak menutup teks pada layar kecil.

~~~tsx
import { IconBooks } from "@tabler/icons-react";
import { BookingBadge, Card } from "@/fe-library/ui";

export function RingkasanPesanan() {
  return (
    <Card>
      <IconBooks aria-hidden size={40} className="text-pine" />
      <h2>Matematika</h2>
      <BookingBadge status="PENDING" guardian="WAITING" />
    </Card>
  );
}
~~~

## 7. Status pesanan TutorTemu

**PRD-08 hingga PRD-12.** Gunakan bookingLabel atau BookingBadge agar tampilan siswa, wali dan tutor konsisten. Saat memetakan data, ubah guardian_status menjadi guardian dan reschedule_requested menjadi boolean dengan membandingkan nilainya terhadap 1 jika API mengirim angka.

| Status pesanan | Status wali | Jadwal ulang | Label |
|---|---|---|---|
| PENDING | WAITING | Tidak | Menunggu wali |
| PENDING | APPROVED | Tidak | Menunggu tutor |
| ACCEPTED | APPROVED | Tidak | Diterima |
| REJECTED | APPROVED | Tidak | Ditolak tutor |
| CANCELLED | WAITING atau APPROVED | Tidak | Dibatalkan |
| CANCELLED | DECLINED | Tidak | Ditolak wali |
| CANCELLED | DECLINED | Ya | Perlu jadwal baru |
| COMPLETED | APPROVED | Tidak | Selesai |

NOT_REQUIRED hanya untuk kompatibilitas data lama. Tombol keputusan tutor harus tetap tidak tersedia selama WAITING. Badge hanya menampilkan status. Otorisasi dilakukan di server.

## 8. Pemeriksaan sebelum menggabungkan kode

Jalankan npm.cmd run lint dan npm.cmd run build dari frontend. Kemudian uji galeri di desktop dan ponsel.

| Langkah | Hasil yang diharapkan |
|---|---|
| Cari Fisika pada data awal | Satu tutor muncul setelah jeda pencarian |
| Cari teks yang tidak cocok lalu hapus pencarian | EmptyState tampil, kemudian tiga tutor kembali |
| Kirim formulir kosong | Empat pesan validasi terlihat |
| Isi durasi 14 lalu ubah menjadi 15 menit dengan kolom lain valid | Nilai 14 ditolak dan 15 diterima |
| Tambah tutor lalu pilih Reset demo | Katalog kembali ke tiga tutor awal |
| Navigasi memakai Tab | Fokus terlihat dan kontrol dapat dijangkau |
| Bandingkan status wali dan tutor | Menunggu wali dan Menunggu tutor tampil sebagai dua label berbeda |
