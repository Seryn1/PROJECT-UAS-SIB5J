import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { findTutors, getStudentProfile, getSubjects } from "@/lib/queries";
import { Feedback } from "@/components/Feedback";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; subject?: string; location?: string; price?: string; day?: string; time?: string; error?: string }>;
}) {
  const params = await searchParams;
  const user = await getCurrentUser();
  const isStudent = user?.role === "STUDENT";
  const profile = isStudent ? getStudentProfile(user.id) : undefined;
  const q = isStudent ? params.q || "" : "";
  const subject = isStudent ? params.subject || "" : "";
  const location = isStudent ? params.location ?? [profile?.area, profile?.city].filter(Boolean).join(", ") : "";
  const price = isStudent ? params.price || "" : "";
  const day = isStudent ? params.day || "" : "";
  const time = isStudent ? params.time || "" : "";
  const tutors = findTutors(q, subject, location, price, day, time);
  const subjects = getSubjects();

  return (
    <>
      <section className="hero">
        <div className="eyebrow">Ruang belajar yang lebih suportif</div>
        <h1>Temukan tutor yang <em>tepat</em> untukmu.</h1>
        <p>Bandingkan tutor berdasarkan pelajaran, area, tarif, dan waktu yang cocok. Orang tua bisa ikut mendampingi pilihanmu.</p>
        {isStudent ? (
          <form className="searchbox">
            <input aria-label="Cari tutor atau mata pelajaran" name="q" defaultValue={q} placeholder="Cari nama tutor atau mata pelajaran..." />
            <select aria-label="Mata pelajaran" name="subject" defaultValue={subject}>
              <option value="">Semua mata pelajaran</option>
              {subjects.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
            <input aria-label="Kota atau kecamatan" name="location" defaultValue={location} placeholder="Kota atau kecamatan" />
            <select aria-label="Hari tersedia" name="day" defaultValue={day}>
              <option value="">Semua hari</option>
              <option value="WEEKDAYS">Senin–Jumat</option>
              <option value="WEEKENDS">Akhir pekan</option>
            </select>
            <select aria-label="Waktu tersedia" name="time" defaultValue={time}>
              <option value="">Semua jam</option>
              <option value="MORNING">Pagi</option>
              <option value="AFTERNOON">Siang</option>
              <option value="EVENING">Sore/malam</option>
            </select>
            <select aria-label="Rentang tarif per jam" name="price" defaultValue={price}>
              <option value="">Semua tarif</option>
              <option value="UNDER_50000">Di bawah Rp50.000/jam</option>
              <option value="FROM_50000_TO_100000">Rp50.000–Rp100.000/jam</option>
              <option value="FROM_100000_TO_200000">Rp100.000–Rp200.000/jam</option>
              <option value="OVER_200000">Di atas Rp200.000/jam</option>
            </select>
            <button className="button">Terapkan filter</button>
          </form>
        ) : (
          <p className="student-search-hint">Filter tutor tersedia untuk siswa. <Link href="/login/student">Masuk sebagai siswa</Link> atau <Link href="/register?role=STUDENT">buat akun siswa</Link>.</p>
        )}
      </section>
      <main className="container">
        <Feedback error={isStudent ? params.error : undefined} />
        <div className="section-head">
          <div>
            <h2>{q || subject || location || price || day || time ? "Hasil pencarian" : "Tutor pilihan"}</h2>
            <p>{tutors.length} tutor tersedia untuk membantu perjalanan belajarmu.</p>
          </div>
        </div>
        {tutors.length ? (
          <div className="cards">
            {tutors.map((tutor) => (
              <article className="card tutor-card" key={tutor.id}>
                <div className="tutor-title">
                  <div className="avatar">{tutor.name.slice(0, 1).toUpperCase()}</div>
                  <div><h3>{tutor.name}</h3><div className="muted">{[tutor.area, tutor.city].filter(Boolean).join(", ") || "Lokasi belum diisi"}</div></div>
                </div>
                <div className="subject-tags">{(tutor.subjects || "").split(",").filter(Boolean).map((item) => <span className="tag" key={item}>{item}</span>)}</div>
                <p className="bio">{tutor.bio || "Tutor siap mendampingi sesi belajarmu."}</p>
                <div className="card-bottom">
                  <div className="price">Rp {Math.round(tutor.price_per_session * 60 / tutor.duration_minutes).toLocaleString("id-ID")} <small>/ jam</small></div>
                  <Link className="link" href={"/tutors/" + tutor.id}>Lihat profil →</Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty"><strong>Belum ada tutor yang cocok</strong>Coba perluas area, tarif, mata pelajaran, atau rentang waktumu.</div>
        )}
      </main>
    </>
  );
}
