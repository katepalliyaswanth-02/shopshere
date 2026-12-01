import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import Header from "@/components/layout/Header";
import LogoutButton from "@/components/auth/LogoutButton";
async function Account(){await connection();const user=await currentUser();if(!user)redirect("/login");return <main className="mx-auto max-w-xl space-y-4 p-8"><h1 className="text-2xl font-bold">My account</h1><p>Name: {user.name}</p><p>Email: {user.email}</p><LogoutButton/></main>;}
export default function Page(){return <><Header/><Suspense fallback={<p>Loading account...</p>}><Account/></Suspense></>;}
