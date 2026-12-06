"use client";

import { useState } from "react";
import Image from "next/image";
import { categoryImage } from "@/lib/images";

// Vendor's own first photo, or a category photo if they have none (or it fails to load)
export default function ServiceCover({
  category,
  imageUrls,
}: {
  category: string;
  imageUrls: string[] | null;
}) {
  const own = imageUrls?.find((u) => /^https?:\/\//.test(u));
  const [failed, setFailed] = useState(false);
  const sizes = "(min-width: 768px) 40vw, 100vw";

  if (own && !failed) {
    return (
      <Image
        src={own}
        alt=""
        fill
        unoptimized
        sizes={sizes}
        className="object-cover"
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <Image src={categoryImage(category)} alt="" fill sizes={sizes} placeholder="blur" className="object-cover" />
  );
}
