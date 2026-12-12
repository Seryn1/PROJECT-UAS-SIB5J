"use client";
import {useState} from "react";
const MAX=500000,STEP=10000;
export function PriceRange({initialMin=50000,initialMax=200000}:{initialMin?:number;initialMax?:number}){
 const [min,setMin]=useState(Math.min(initialMin,MAX-STEP)),[max,setMax]=useState(Math.min(Math.max(initialMax,initialMin+STEP),MAX));
 return <div className="range-field"><div className="range-label"><strong>Tarif per jam</strong><span>Rp {min.toLocaleString("id-ID")} – Rp {max.toLocaleString("id-ID")}</span></div><div className="range-sliders"><input aria-label="Harga minimum per jam" type="range" name="minPrice" min="0" max={MAX} step={STEP} value={min} onChange={e=>setMin(Math.min(Number(e.target.value),max-STEP))}/><input aria-label="Harga maksimum per jam" type="range" name="maxPrice" min="0" max={MAX} step={STEP} value={max} onChange={e=>setMax(Math.max(Number(e.target.value),min+STEP))}/></div></div>;
}
