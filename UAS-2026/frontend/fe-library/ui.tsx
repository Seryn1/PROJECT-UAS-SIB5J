import type { ComponentProps, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { IconBook2, IconInfoCircle, IconZoomCancel } from "@tabler/icons-react";
import { bookingLabel, rupiah, type Booking, type Tutor } from "./model";

export const cn = (...values: ClassValue[]) => twMerge(clsx(values));
const variants = cva("inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors disabled:opacity-50", {
  variants: { tone: {
    primary: "bg-pine text-white hover:bg-ink",
    secondary: "bg-mint text-pine hover:bg-emerald-100",
    danger: "bg-red-50 text-red-800 hover:bg-red-100",
  }}, defaultVariants: { tone: "primary" },
});
export function Button({tone,className,type="button",...props}: ComponentProps<"button"> & VariantProps<typeof variants>) {
  return <button type={type} className={cn(variants({tone}),className)} {...props}/>;
}
export function Card({className,...props}: ComponentProps<"section">) {
  return <section className={cn("rounded-3xl border border-line bg-white p-5 sm:p-7",className)} {...props}/>;
}
const field = "w-full min-w-0 rounded-xl border border-[#b7cac1] bg-white px-3 py-3 text-base aria-invalid:border-red-600";
export function Input({className,...props}: ComponentProps<"input">) {
  return <input className={cn(field,className)} {...props}/>;
}
export function Select({className,...props}: ComponentProps<"select">) {
  return <select className={cn(field,className)} {...props}/>;
}
export function Field({label,id,error,children}: {label:string;id:string;error?:string;children:ReactNode}) {
  return <div className="min-w-0 space-y-2 text-sm">
    <label className="block font-semibold" htmlFor={id}>{label}</label>{children}
    {error && <p role="alert" id={id+"-error"} className="text-red-800">{error}</p>}
  </div>;
}
export function Notice({children}: {children:ReactNode}) {
  return <div role="status" className="flex items-start gap-2 rounded-xl bg-mint p-4 text-sm text-pine"><IconInfoCircle aria-hidden size={20} className="shrink-0"/>{children}</div>;
}
export function EmptyState({children}: {children:ReactNode}) {
  return <div role="status" className="grid justify-items-center gap-3 py-8 text-center text-muted"><IconZoomCancel aria-hidden size={44}/>{children}</div>;
}
export function BookingBadge(props:Booking) {
  const color = props.status === "PENDING" || (props.status === "CANCELLED" && props.reschedule)
    ? "bg-amber-100 text-amber-900" : ["CANCELLED","REJECTED"].includes(props.status)
    ? "bg-red-50 text-red-800" : "bg-mint text-pine";
  return <span className={cn("inline-flex rounded-full px-3 py-1.5 text-sm font-semibold",color)}>{bookingLabel(props)}</span>;
}
export function TutorCard({tutor,action}:{tutor:Tutor;action?:ReactNode}) {
  return <article className="flex flex-wrap items-center gap-3 border-b border-line py-5 last:border-0">
    <span className="rounded-2xl bg-mint p-3 text-pine"><IconBook2 aria-hidden size={25}/></span>
    <div className="min-w-0 flex-1 break-words"><h3 className="font-bold">{tutor.name}</h3><p className="text-sm text-muted">{tutor.subject}</p></div>
    <div className="text-right text-sm"><strong>{rupiah.format(tutor.price)}</strong><p className="text-muted">{tutor.duration} menit</p></div>{action}
  </article>;
}
