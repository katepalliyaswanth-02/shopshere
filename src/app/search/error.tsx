"use client";
export default function SearchError({ reset }: { reset: () => void }) {
  return <main className="mx-auto max-w-xl p-8 text-center"><h1 className="text-xl font-bold">Search temporarily unavailable</h1><p className="my-4">Please try again.</p><button className="rounded bg-indigo-600 px-4 py-2 text-white" onClick={reset}>Retry</button></main>;
}
