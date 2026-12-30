"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useDebounce } from "use-debounce";
import { IconSchool, IconSearch, IconPlus, IconRestore, IconBooks } from "@tabler/icons-react";
import { BookingBadge, Button, Card, EmptyState, Field, Input, Notice, Select, TutorCard } from "@/fe-library/ui";
import { tutorSchema, type Tutor, type Booking } from "@/fe-library/model";

const samples: Tutor[] = [
  {name:"Dinda Laras", subject:"Matematika", price:75000, duration:90},
  {name:"Raka Putra", subject:"Fisika", price:85000, duration:60},
  {name:"Amelia Nur", subject:"Bahasa Inggris", price:90000, duration:75},
];
const states: Booking[] = [
  {status:"PENDING",guardian:"WAITING"}, {status:"PENDING",guardian:"APPROVED"},
  {status:"ACCEPTED",guardian:"APPROVED"}, {status:"COMPLETED",guardian:"APPROVED"},
  {status:"REJECTED",guardian:"APPROVED"}, {status:"CANCELLED",guardian:"DECLINED"},
  {status:"CANCELLED",guardian:"WAITING"}, {status:"CANCELLED",guardian:"DECLINED",reschedule:true},
];

export default function Library() {
  const [tutors,setTutors] = useState(samples);
  const [query,setQuery] = useState("");
  const [filter] = useDebounce(query,300);
  const results = tutors.filter(t => (t.name+" "+t.subject).toLowerCase().includes(filter.trim().toLowerCase()));
  const {register,handleSubmit,reset,formState:{errors}} = useForm<Tutor>({resolver:zodResolver(tutorSchema)});
  function add(tutor:Tutor) {
    setTutors([tutor,...tutors]);
    setQuery("");
    reset();
  }
  function attrs(id:keyof Tutor) {
    return {id,"aria-invalid":!!errors[id],"aria-describedby":errors[id]?id+"-error":undefined};
  }
  return <main className="mx-auto max-w-6xl px-4 pb-14 sm:px-8">
    <header className="flex items-center justify-between gap-2 py-6">
      <div className="flex items-center gap-2 text-xl font-bold tracking-tight text-pine"><IconSchool size={32}/>TutorTemu</div>
      <Button tone="secondary" onClick={()=>{setTutors(samples);setQuery("");reset()}}><IconRestore size={18}/>Reset demo</Button>
    </header>
    <div className="relative overflow-hidden rounded-3xl bg-ink px-6 py-8 text-white sm:p-10">
      <p className="mb-3 text-xs font-bold tracking-[.2em] text-emerald-200">FE LIBRARY &nbsp; / &nbsp; 01</p>
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Galeri komponen</h1>
      <p className="mt-3 max-w-md text-mint">Coba pencarian dan formulir dengan data contoh. Perubahan hanya berlaku di halaman ini.</p>
      <IconBooks aria-hidden className="absolute -bottom-7 right-12 hidden -rotate-12 text-emerald-200 lg:block" size={220} stroke={1.2}/>
    </div>
    <div className="my-5 grid gap-5 lg:grid-cols-2">
      <Card>
        <h2 className="mb-5 text-xl font-bold">Katalog tutor</h2>
        <div className="relative"><IconSearch className="absolute top-3.5 left-3 text-muted" size={21}/>
          <Input type="search" aria-label="Cari tutor" placeholder="Cari nama atau pelajaran" className="pl-11" value={query} onChange={e=>setQuery(e.target.value)}/>
        </div>
        <p aria-live="polite" className="mt-4 text-sm text-muted">{results.length} tutor ditemukan</p>
        {results.map((t,i)=><TutorCard key={i} tutor={t}/>)}
        {!results.length && <EmptyState>Tutor tidak ditemukan.<Button tone="secondary" onClick={()=>setQuery("")}>Hapus pencarian</Button></EmptyState>}
      </Card>
      <Card>
        <h2 className="mb-5 text-xl font-bold">Tambah tutor contoh</h2>
        <form noValidate className="space-y-4" onSubmit={handleSubmit(add)}>
          <Field id="name" label="Nama tutor" error={errors.name?.message}><Input {...attrs("name")} {...register("name")} placeholder="Nama lengkap"/></Field>
          <Field id="subject" label="Mata pelajaran" error={errors.subject?.message}>
            <Select {...attrs("subject")} {...register("subject")}><option value="">Pilih pelajaran</option>{samples.map(t=><option key={t.subject}>{t.subject}</option>)}</Select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field id="price" label="Tarif sesi (Rp)" error={errors.price?.message}><Input {...attrs("price")} type="number" placeholder="75000" {...register("price",{valueAsNumber:true})}/></Field>
            <Field id="duration" label="Durasi (menit)" error={errors.duration?.message}><Input {...attrs("duration")} type="number" placeholder="60" {...register("duration",{valueAsNumber:true})}/></Field>
          </div>
          <Button type="submit" className="w-full"><IconPlus size={18}/>Tambah ke katalog</Button>
          {tutors.length>samples.length && <Notice>{tutors[0].name} ditambahkan ke katalog demo.</Notice>}
        </form>
      </Card>
    </div>
    <Card><h2 className="mb-4 text-xl font-bold">Status pesanan</h2>
      <div className="flex flex-wrap gap-2">{states.map(s=><BookingBadge key={JSON.stringify(s)} {...s}/>)}</div>
    </Card>
  </main>;
}

