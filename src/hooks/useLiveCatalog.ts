"use client";
import { useEffect, useState } from "react";
import type { Product } from "@/data/products";
import type { ApiResponse } from "@/types/api";
import type { CatalogProductPage } from "@/types/catalog";
export function useLiveCatalog() {
  const [result, setResult] = useState<{catalog: readonly Product[] | null; failed: boolean}>({catalog:null,failed:false});
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const items: Product[] = [];
        for (let page = 1; ; page++) {
          const response = await fetch(`/api/products?limit=100&page=${page}`, {cache:"no-store",signal:controller.signal});
          const body: ApiResponse<CatalogProductPage> = await response.json();
          if (!response.ok || !body.success) throw new Error("Catalog unavailable");
          items.push(...body.data.items);
          if (!body.data.pagination.hasNextPage) break;
          if (page >= 10000) throw new Error("Catalog too large");
        }
        if (!controller.signal.aborted) setResult({catalog:items,failed:false});
      } catch {
        if (!controller.signal.aborted) setResult({catalog:null,failed:true});
      }
    }
    void load();
    return () => controller.abort();
  }, []);
  return result;
}
