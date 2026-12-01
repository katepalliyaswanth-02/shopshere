import Header from "@/components/layout/Header";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Suspense } from "react";
async function Body(){const user=await currentUser();if(!user)redirect("/login");const orders=await prisma.order.findMany({where:{userId:user.id},include:{items:true},orderBy:{id:"desc"},take:100});return <main className="mx-auto max-w-4xl space-y-4 p-6"><h1 className="text-3xl font-bold">My orders</h1>{!orders.length&&<p>No orders yet.</p>}{orders.map(o=><article key={o.id} className="rounded-xl border p-5"><h2 className="font-bold">Order #{o.id} - {o.status}</h2><p>{o.createdAt.toLocaleDateString("en-IN")} | Cash on Delivery</p>{o.items.map(i=><p key={i.id}>{i.productName} x {i.quantity} - INR {i.price.mul(i.quantity).toFixed(2)}</p>)}<p className="font-bold">Total: INR {o.total.toFixed(2)}</p></article>)}</main>;}
export default function Page(){return <><Header/><Suspense fallback={<p>Loading orders...</p>}><Body/></Suspense></>;}