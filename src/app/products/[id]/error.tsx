"use client";

import Link from "next/link";
import { AlertCircle, RefreshCw, Home } from "lucide-react";

interface ProductDetailsErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ProductDetailsError({
  reset,
}: ProductDetailsErrorProps) {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-7xl items-center justify-center px-4 py-12">
      <section
        role="alert"
        className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm"
      >
        <AlertCircle
          className="mx-auto mb-5 h-14 w-14 text-red-500"
          aria-hidden="true"
        />

        <h1 className="mb-3 text-2xl font-bold text-gray-900">
          Unable to load product
        </h1>

        <p className="mb-6 text-gray-600">
          We couldn&apos;t load the product details right now.
          Please try again.
        </p>

        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-700"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Try Again
          </button>

          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-5 py-3 font-medium text-gray-700 transition hover:bg-gray-50"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Back to Home
          </Link>
        </div>
      </section>
    </main>
  );
}
