import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { logoutAction } from "@/lib/actions";
import "./globals.css";
import "./enhancements.css";
export const metadata:Metadata={title:"TutorTemu | Temukan tutor yang tepat",description:"Cari tutor, ajukan sesi belajar, dan pantau prosesnya bersama orang tua."};
export default async function RootLayout({children}:{children:React.ReactNode}) {
 const user=await getCurrentUser(); const home=user?.role==="STUDENT"?"/student":user?.role==="TUTOR"?"/tutor":user?.role==="PARENT"?"/parent":user?.role==="ADMIN"?"/admin":"/";
 return <html lang="id"><body><header className="topbar"><Link className="brand" href={home}><span className="brand-mark">T</span>TutorTemu</Link><nav><Link href="/">Cari tutor</Link>{user?<><Link href={home}>Dashboard</Link><span className="nav-user">{user.name}</span><form action={logoutAction}><button className="button button-small button-ghost">Keluar</button></form></>:<><Link href="/login">Masuk</Link><Link className="button button-small" href="/register">Daftar</Link></>}</nav></header>{children}<footer className="footer">TutorTemu <span>Belajar lebih terarah, bersama orang yang mendukungmu.</span></footer></body></html>;
}
