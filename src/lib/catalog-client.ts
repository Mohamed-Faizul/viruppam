"use client";

import { useEffect, useState } from "react";

export interface PublicCatalogItem {
  productSlug: string;
  productName: string;
  tamilName: string;
  variantLabel: string;
  price: number;
  mrp: number;
  inStock: boolean;
  image: string;
}

export function usePublicCatalog() {
  const [items, setItems] = useState<PublicCatalogItem[]>([]);
  useEffect(() => {
    let active = true;
    fetch("/api/public/catalog", { cache: "no-store" })
      .then((res) => res.ok ? res.json() : Promise.reject())
      .then((data) => { if (active && Array.isArray(data.items)) setItems(data.items); })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);
  return items;
}
