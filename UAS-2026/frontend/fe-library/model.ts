import axios from "axios";
import { z } from "zod";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "/api",
  timeout: 10000,
});

export const tutorSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter."),
  subject: z.string().trim().min(1, "Pilih mata pelajaran."),
  price: z.number("Isi tarif per sesi.").int().positive("Tarif harus lebih dari nol."),
  duration: z.number("Isi durasi sesi.").int().min(15, "Minimal 15 menit.").max(240, "Maksimal 240 menit."),
});
export type Tutor = z.infer<typeof tutorSchema>;
export const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency", currency: "IDR", maximumFractionDigits: 0,
});

export const bookingLabels = {
  PENDING: "Menunggu tutor", ACCEPTED: "Diterima", REJECTED: "Ditolak tutor",
  CANCELLED: "Dibatalkan", COMPLETED: "Selesai",
};
export type Booking = {
  status: keyof typeof bookingLabels;
  guardian: "WAITING" | "APPROVED" | "DECLINED" | "NOT_REQUIRED";
  reschedule?: boolean;
};
export function bookingLabel({status, guardian, reschedule}: Booking) {
  if (status === "PENDING" && guardian === "WAITING") return "Menunggu wali";
  if (status === "CANCELLED" && reschedule) return "Perlu jadwal baru";
  if (status === "CANCELLED" && guardian === "DECLINED") return "Ditolak wali";
  return bookingLabels[status];
}
