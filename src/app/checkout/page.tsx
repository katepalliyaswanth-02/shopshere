import Header from "@/components/layout/Header";
import CheckoutForm from "@/components/checkout/CheckoutForm";
import { currentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Suspense } from "react";
async function Body(){const user=await currentUser();if(!user)redirect("/login");return <CheckoutForm name={user.name}/>;}
export default function Page(){return <><Header/><Suspense fallback={<p>Loading checkout...</p>}><Body/></Suspense></>;}