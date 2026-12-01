"use client";
import { useCart } from "@/hooks/useCart";
import { useState, useRef, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
export default function CheckoutForm({name}:{name:string}) {
 const {items,isCartLoaded,summary,clearCart}=useCart();
 const [error,setError]=useState("");const [busy,setBusy]=useState(false);const lock=useRef(false);const router=useRouter();
 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();if(lock.current||!items.length)return;lock.current=true;setBusy(true);setError("");const data=Object.fromEntries(new FormData(e.currentTarget));try{const r=await fetch("/api/orders",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...data,items})});const result=await r.json();if(!r.ok)throw new Error(result.error||"Order failed");clearCart();router.replace("/orders");}catch(e){setError(e instanceof Error?e.message:"Order failed");lock.current=false;setBusy(false);}}
 if(!isCartLoaded)return <p>Loading cart...</p>;
 if(!items.length)return <main className="p-8">Cart is empty. <Link href="/">Continue shopping</Link></main>;
 return <main className="mx-auto max-w-xl p-6"><h1 className="mb-6 text-3xl font-bold">Checkout</h1><form onSubmit={submit} className="space-y-4 rounded-xl border p-6">{[{key:"customerName",label:"Full name",value:name},{key:"phone",label:"Phone (10 digits)"},{key:"address",label:"Delivery address"},{key:"city",label:"City"},{key:"postalCode",label:"PIN code (6 digits)"}].map(f=><label key={f.key} className="block">{f.label}<input name={f.key} defaultValue={f.value} required className="mt-1 block w-full rounded border p-3"/></label>)}<p>Cash on Delivery Â· Free delivery</p><p>Estimated total: INR {summary.subtotal.toFixed(2)} (final price verified by server)</p>{error&&<p role="alert" className="text-red-700">{error}</p>}<button disabled={busy} className="w-full rounded bg-indigo-700 p-3 text-white disabled:opacity-50">{busy?"Placing order...":"Place COD order"}</button></form></main>;
}