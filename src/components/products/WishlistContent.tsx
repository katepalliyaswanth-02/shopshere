"use client";
import { useSyncExternalStore } from "react";
import { getSavedWishlist, subscribeToWishlist, toggleWishlist } from "@/lib/wishlist";
import { useLiveCatalog } from "@/hooks/useLiveCatalog";
import ProductCard from "@/components/products/ProductCard";
const snapshot = () => JSON.stringify(getSavedWishlist());
const serverSnapshot = () => "[]";
export default function WishlistContent() {
  const ids: number[] = JSON.parse(useSyncExternalStore(subscribeToWishlist,snapshot,serverSnapshot));
  const {catalog,failed} = useLiveCatalog();
  return <main className="mx-auto w-full max-w-7xl p-6"><h1 className="mb-6 text-2xl font-bold">My Wishlist</h1>
    {failed ? <p role="alert">Catalog unavailable. Refresh to retry.</p> : !catalog ? <p>Loading wishlist...</p> : ids.length === 0 ? <p>Your wishlist is empty.</p> : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{ids.map(id => {const product = catalog.find(p=>p.id===id); return product ? <ProductCard key={id} product={product}/> : <div key={id}>Product {id} unavailable. <button className="underline" onClick={()=>toggleWishlist(id)}>Remove</button></div>;})}</div>}
  </main>;
}
