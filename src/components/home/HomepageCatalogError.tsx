"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, RefreshCw } from "lucide-react";

export default function HomepageCatalogError() {
  const router = useRouter();

  const [isPending, startTransition] = useTransition();

  function handleRetry() {
    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <div
      role="alert"
      className="flex flex-col items-center rounded-xl border border-gray-200 bg-white px-6 py-16 text-center"
    >
      <div className="mb-4 rounded-full bg-red-50 p-5">
        <AlertCircle
          aria-hidden="true"
          className="h-10 w-10 text-red-600"
        />
      </div>

      <h3 className="text-xl font-semibold text-gray-900">
        Unable to load products
      </h3>

      <p className="mt-2 max-w-md text-sm text-gray-600">
        We couldn&apos;t load the product catalog right now.
        Please try again.
      </p>

      <button
        type="button"
        onClick={handleRetry}
        disabled={isPending}
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <RefreshCw
          aria-hidden="true"
          className={`h-4 w-4 ${
            isPending ? "animate-spin" : ""
          }`}
        />

        {isPending ? "Retrying..." : "Try Again"}
      </button>
    </div>
  );
}
