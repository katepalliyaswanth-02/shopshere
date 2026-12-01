"use client";

import { useState } from "react";
import Image from "next/image";

import {
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import type {
  ProductImage,
} from "@/types/productDetails";

type ProductImageGalleryProps = {
  images: readonly ProductImage[];
  productName: string;
};

export default function ProductImageGallery({
  images,
  productName,
}: ProductImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);

  const activeImage =
    images[activeIndex] ?? images[0];

  function selectImage(index: number) {
    if (index < 0 || index >= images.length) {
      return;
    }

    setActiveIndex(index);
    setIsZoomed(false);
  }

  if (!activeImage) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-2xl bg-slate-100">
        <p className="text-sm text-slate-500">
          Product image unavailable
        </p>
      </div>
    );
  }

  return (
    <section
      aria-label={`${productName} image gallery`}
      className="min-w-0 space-y-4"
    >
      <div className="relative aspect-square overflow-hidden rounded-2xl border border-slate-200 bg-white">

        <Image
          src={activeImage.src}
          alt={activeImage.alt}
          fill
          sizes="(max-width: 1023px) 100vw, 50vw"
          className={`object-contain p-6 transition-transform duration-300 motion-reduce:transition-none ${
            isZoomed ? "scale-150" : "scale-100"
          }`}
        />

        <button
          type="button"
          onClick={() => setIsZoomed((value) => !value)}
          aria-label={
            isZoomed
              ? "Zoom out product image"
              : "Zoom in product image"
          }
          aria-pressed={isZoomed}
          className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-indigo-50 hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-indigo-600"
        >
          {isZoomed ? (
            <ZoomOut size={21} aria-hidden="true" />
          ) : (
            <ZoomIn size={21} aria-hidden="true" />
          )}
        </button>

        {images.length > 1 && (
          <>
            <button
              type="button"
              disabled={activeIndex === 0}
              onClick={() => selectImage(activeIndex - 1)}
              aria-label="Previous product image"
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-md disabled:opacity-30"
            >
              <ChevronLeft aria-hidden="true" />
            </button>

            <button
              type="button"
              disabled={activeIndex === images.length - 1}
              onClick={() => selectImage(activeIndex + 1)}
              aria-label="Next product image"
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-md disabled:opacity-30"
            >
              <ChevronRight aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        {images.map((image, index) => (
          <button
            key={`${image.src}-${index}`}
            type="button"
            onClick={() => selectImage(index)}
            aria-label={`View product image ${index + 1}`}
            aria-pressed={index === activeIndex}
            className={`relative h-20 w-20 overflow-hidden rounded-xl border-2 bg-white transition-colors focus-visible:outline-2 focus-visible:outline-indigo-600 ${
              index === activeIndex
                ? "border-indigo-600"
                : "border-slate-200 hover:border-indigo-300"
            }`}
          >
            <Image
              src={image.src}
              alt=""
              fill
              sizes="80px"
              className="object-contain p-2"
            />
          </button>
        ))}
      </div>

      <p
        aria-live="polite"
        className="text-center text-xs text-slate-500"
      >
        Image {activeIndex + 1} of {images.length}
        {" · "}
        {isZoomed ? "Zoomed view" : "Normal view"}
      </p>
    </section>
  );
}