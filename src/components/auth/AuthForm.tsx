"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
export default function AuthForm({register=false}:{register?:boolean}) {
 const router=useRouter(); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
 async function submit(e:FormEvent<HTMLFormElement>) {
  e.preventDefault(); setBusy(true); setError(""); const data=new FormData(e.currentTarget);
  try {const res=await fetch("/api/auth",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:register?"register":"login",email:data.get("email"),password:data.get("password"),...(register?{name:data.get("name")}:{})})}); const result=await res.json(); if(!res.ok) throw new Error(result.message); router.replace("/account");router.refresh();} catch(e){setError(e instanceof Error?e.message:"Request failed");} finally{setBusy(false);}
 }
 return <form onSubmit={submit} className="mx-auto my-12 max-w-md space-y-4 rounded-xl border bg-white p-6 shadow-sm"><h1 className="text-2xl font-bold">{register?"Create account":"Sign in"}</h1>{register&&<label className="block">Name<input className="block w-full rounded border p-3" name="name" required minLength={2} maxLength={100} autoComplete="name"/></label>}<label className="block">Email<input className="block w-full rounded border p-3" name="email" type="email" required autoComplete="email"/></label><label className="block">Password<input className="block w-full rounded border p-3" name="password" type="password" required minLength={8} maxLength={128} autoComplete={register?"new-password":"current-password"}/></label>{error&&<p role="alert" className="text-red-700">{error}</p>}<button disabled={busy} className="w-full rounded bg-indigo-600 p-3 font-semibold text-white disabled:opacity-50">{busy?"Please wait...":register?"Register":"Login"}</button><Link className="text-indigo-600" href={register?"/login":"/register"}>{register?"Already registered? Sign in":"Create an account"}</Link></form>;
}
