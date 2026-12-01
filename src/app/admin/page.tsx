import { Suspense } from "react";
import { connection } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateInventory } from "./actions";
import Link from "next/link";

async function Dashboard() {
  await connection();
  const user = await currentUser();

  if (user?.role !== "ADMIN") {
    return <main className="p-10">
      <h1>Admin access required</h1>
      <Link href="/">Return home</Link>
    </main>;
  }

  const [products, orders, customers] = await Promise.all([
    prisma.product.findMany({ orderBy: { id: "asc" } }),
    prisma.order.count(),
    prisma.user.count({ where: { role: "CUSTOMER" } })
  ]);

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-6">
      <Link href="/">ShopSphere Home</Link>
      <h1 className="text-3xl font-bold">Admin Dashboard</h1>
      <div className="grid grid-cols-3 gap-4">
        {[
          ["Products", products.length],
          ["Orders", orders],
          ["Customers", customers]
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border p-5">
            <p>{label}</p>
            <p className="text-2xl font-bold">{value}</p>
          </div>
        ))}
      </div>
      <h2 className="text-xl font-bold">Inventory Management</h2>
      {products.map(product => (
        <form key={product.id} action={updateInventory}
          className="flex flex-wrap items-center gap-4 rounded-lg border p-4">
          <input type="hidden" name="id" value={product.id} />
          <div className="flex-1">
            <p className="font-semibold">{product.name}</p>
            <p>INR {product.price.toString()}</p>
          </div>
          <input name="stock" type="number" min="0"
            max="1000000" required aria-label="Stock quantity"
            defaultValue={product.stockQuantity}
            className="w-24 rounded border p-2" />
          <button className="rounded bg-blue-600 px-4 py-2 text-white">
            Update Stock
          </button>
        </form>
      ))}
    </main>
  );
}

export default function AdminPage() {
  return <Suspense fallback={<p>Loading dashboard...</p>}>
    <Dashboard />
  </Suspense>;
}
