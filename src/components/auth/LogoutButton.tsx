"use client";
import {useRouter} from "next/navigation";
import {useState} from "react";
export default function LogoutButton(){const router=useRouter();const [error,setError]=useState("");return <><button className="rounded bg-indigo-600 px-4 py-2 text-white" onClick={async()=>{try{const res=await fetch("/api/auth",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"logout"})});if(!res.ok)throw new Error();router.replace("/login");router.refresh();}catch{setError("Logout failed. Please retry.");}}}>Logout</button>{error&&<p role="alert">{error}</p>}</>;}
