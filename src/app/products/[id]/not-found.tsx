import Link from "next/link";

import {
  PackageX,
  ArrowLeft,
} from "lucide-react";

import Header from "@/components/layout/Header";

export default function ProductNotFound() {
  return (
    <div className="min-h-screen bg-slate-50">

      <Header />

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">

        <section className="flex min-h-[450px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 text-center">

          <div className="flex h-28 w-28 items-center justify-center rounded-full bg-indigo-50">
            <PackageX
              size={52}
              strokeWidth={1.5}
              className="text-indigo-600"
              aria-hidden="true"
            />
          </div>

          <h1 className="mt-7 text-3xl font-extrabold text-slate-900">
            Product Not Found
          </h1>

          <p className="mt-3 max-w-md text-sm leading-7 text-slate-500">
            The product you are looking for does not
            exist or is no longer available in our
            product collection.
          </p>

          <Link
            href="/#products"
            className="mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            <ArrowLeft
              size={18}
              aria-hidden="true"
            />

            Browse Products
          </Link>

        </section>

      </main>

    </div>
  );
}