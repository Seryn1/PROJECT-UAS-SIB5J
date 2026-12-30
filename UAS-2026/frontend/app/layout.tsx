import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "TutorTemu | FE Library", description: "Galeri komponen TutorTemu" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="id"><body>{children}</body></html>;
}
