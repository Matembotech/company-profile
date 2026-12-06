"use client";

import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Palette, X, ChevronLeft, ChevronRight } from "lucide-react";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";

/* ─────────────────────────────────────────────
   DATA
   ───────────────────────────────────────────── */

const BASE = "/graphics design";

type Category = {
  id: string;
  label: string;
  images: { src: string; alt: string }[];
};

const categories: Category[] = [
  {
    id: "logo",
    label: "Logo",
    images: [
      { src: `${BASE}/matembo logo.jpg`, alt: "Matembo Logo" },
      { src: `${BASE}/1000144311.jpg`, alt: "Logo Design 396" },
      { src: `${BASE}/1000140696.jpg`, alt: "Logo Design 22096" },
      { src: `${BASE}/24114-2.png`, alt: "Logo Design 22141" },
    ],
  },
  {
    id: "flyers",
    label: "Flyers & Posters",
    images: [
      { src: `${BASE}/file_0000000026cc71fdb2d82868fcdb096c.png`, alt: "Poster Design 2" },
      { src: `${BASE}/20260426_210455.jpg`, alt: "Flyer Design 3" },
      { src: `${BASE}/22574.jpg`, alt: "Poster Design 3" },
      { src: `${BASE}/22141_with_bgc.png`, alt: "Flyer Design 4" },
      { src: `${BASE}/22071 (1).png`, alt: "Flyer Design 4" },
    ],
  },
  {
    id: "photo",
    label: "Photo Design",
    images: [
      { src: `${BASE}/092a33dd11806f5a5a47ead307a52754.jpg`, alt: "Photo Design 1" },
      { src: `${BASE}/396.png`, alt: "Photo Design 2" },
      { src: `${BASE}/Gemini_Generated_Image_o0dh58o0dh58o0dh.png`, alt: "AI Generated Art 1" },
      { src: `${BASE}/Gemini_Generated_Image_o6w84qo6w84qo6w8.png`, alt: "AI Generated Art 2" },
      { src: `${BASE}/22836.jpg`, alt: "Photo Design 2" },
      { src: `${BASE}/22096.png`, alt: "Photo Design 2" },
      { src: `${BASE}/1000144003.jpg`, alt: "Photo Design 2" }
    ],
  },
];

/* ─────────────────────────────────────────────
   PAGE
   ───────────────────────────────────────────── */

export default function GraphicsDesignsPage() {
  const [activeTab, setActiveTab] = useState("logo");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const activeCategory = categories.find((c) => c.id === activeTab)!;

  const openLightbox = (index: number) => setLightboxIndex(index);
  const closeLightbox = () => setLightboxIndex(null);

  const goToPrev = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null) return null;
      return prev === 0 ? activeCategory.images.length - 1 : prev - 1;
    });
  }, [activeCategory.images.length]);

  const goToNext = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null) return null;
      return prev === activeCategory.images.length - 1 ? 0 : prev + 1;
    });
  }, [activeCategory.images.length]);

  // Keyboard navigation
  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") goToPrev();
      if (e.key === "ArrowRight") goToNext();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [lightboxIndex, goToPrev, goToNext]);

  // Lock scroll when lightbox open
  useEffect(() => {
    if (lightboxIndex !== null) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [lightboxIndex]);

  const currentLightboxImage =
    lightboxIndex !== null ? activeCategory.images[lightboxIndex] : null;

  return (
    <div className="relative bg-background min-h-screen overflow-x-hidden">
      <NavBar />
      <hr className="w-full border-accent/30 border-t" />

      {/* Hero */}
      <section className="relative px-4 pb-10 pt-16 sm:px-6 sm:pb-14 sm:pt-24 lg:px-8">
        <div className="mx-auto w-full max-w-7xl text-center">
          <motion.h6
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-[0.85rem] font-semibold text-accent tracking-[0.2em] uppercase mb-4"
          >
            Graphics Design Portfolio
          </motion.h6>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-[2.5rem] sm:text-[3.5rem] font-bold text-foreground tracking-tighter leading-tight mb-6"
          >
            Graphics Designs
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-muted-strong text-base sm:text-lg leading-relaxed mx-auto"
          >
            Explore our collection of logo designs, posters, flyers, and photo
            creations — each crafted to capture your brand&apos;s unique identity.
          </motion.p>
        </div>
      </section>

      {/* Category Tabs */}
      <section className="relative px-4 pb-6 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-wrap justify-center gap-3"
          >
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveTab(cat.id)}
                className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold transition-all duration-300 sm:px-6 ${
                  activeTab === cat.id
                    ? "bg-accent text-white border-accent shadow-soft"
                    : "bg-surface text-muted-strong border-border hover:border-accent hover:text-accent"
                }`}
              >
                <Palette size={14} />
                {cat.label}
              </button>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Image Grid */}
      <section className="relative px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto w-full max-w-7xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
            >
              {activeCategory.images.map((img, i) => (
                <motion.div
                  key={img.src}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="group relative cursor-pointer overflow-hidden rounded-2xl border border-border bg-surface shadow-soft transition-all duration-300 hover:border-accent/40 hover:shadow-lift"
                  onClick={() => openLightbox(i)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      openLightbox(i);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`View ${img.alt}`}
                >
                  <div className="relative w-full aspect-[4/3] overflow-hidden">
                    <Image
                      src={img.src}
                      alt={img.alt}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {/* Overlay on hover */}
                    <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors duration-300 group-hover:bg-black/30">
                      <span className="flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-white opacity-100 transition-opacity duration-300 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100">
                        View
                        <ArrowRight size={12} />
                      </span>
                    </div>
                  </div>

                  <div className="p-4">
                    <p className="text-sm font-semibold text-foreground group-hover:text-accent transition-colors duration-300 truncate">
                      {img.alt}
                    </p>
                    <p className="text-xs mt-1 text-muted">
                      {activeCategory.label}
                    </p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>

          {/* Count */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-center text-xs mt-8 text-muted"
          >
            Showing {activeCategory.images.length}{" "}
            {activeCategory.images.length === 1 ? "item" : "items"} in{" "}
            {activeCategory.label}
          </motion.p>
        </div>
      </section>

      {/* CTA */}
      <section className="relative px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <div className="overflow-hidden rounded-2xl border border-border bg-surface p-6 shadow-soft sm:p-10 lg:p-12">
            <div className="w-14 h-14 rounded-full bg-accent-soft border border-accent/20 flex items-center justify-center mx-auto mb-5">
              <Palette size={24} className="text-accent" />
            </div>
            <h2 className="text-[1.75rem] sm:text-[2.25rem] font-bold text-foreground tracking-tight mb-4">
              Need Custom Graphics?
            </h2>
            <p className="text-muted-strong text-sm leading-relaxed mb-8 mx-auto">
              Whether it&apos;s a logo, poster, flyer, or social media graphics
              — we create designs that make your brand stand out.
            </p>
            <Link
              href="/contact"
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-accent px-8 py-3 font-bold text-white shadow-soft transition-colors duration-300 hover:bg-accent-strong sm:w-auto"
            >
              Start a Project
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <Footer />

      {/* ═══════════════════════════════════════════
          LIGHTBOX
          ═══════════════════════════════════════════ */}
      <AnimatePresence>
        {lightboxIndex !== null && currentLightboxImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[200] flex items-center justify-center"
            onClick={closeLightbox}
          >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/90 backdrop-blur-md" />

            {/* Close button */}
            <button
              onClick={closeLightbox}
              className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/[0.12] bg-white/10 text-white transition-colors hover:bg-white/20 sm:right-6 sm:top-6"
              aria-label="Close image viewer"
            >
              <X size={20} />
            </button>

            {/* Prev button */}
            {activeCategory.images.length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  goToPrev();
                }}
                className="absolute left-2 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/[0.12] bg-white/10 text-white transition-colors hover:bg-white/20 sm:left-4 sm:h-12 sm:w-12"
                aria-label="Previous image"
              >
                <ChevronLeft size={22} />
              </button>
            )}

            {/* Next button */}
            {activeCategory.images.length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  goToNext();
                }}
                className="absolute right-2 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/[0.12] bg-white/10 text-white transition-colors hover:bg-white/20 sm:right-4 sm:h-12 sm:w-12"
                aria-label="Next image"
              >
                <ChevronRight size={22} />
              </button>
            )}

            {/* Image container */}
            <motion.div
              key={currentLightboxImage.src}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="relative z-10 max-w-[92vw] max-h-[88vh] flex flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative h-[55vh] max-h-[70vh] w-[calc(100vw-2rem)] overflow-hidden rounded-xl shadow-2xl sm:h-[75vh] sm:w-[70vw] sm:max-w-5xl">
                <Image
                  src={currentLightboxImage.src}
                  alt={currentLightboxImage.alt}
                  fill
                  sizes="90vw"
                  className="object-contain"
                  priority
                />
              </div>

              {/* Caption */}
              <div className="mt-4 text-center">
                <p className="text-white text-sm sm:text-base font-semibold">
                  {currentLightboxImage.alt}
                </p>
                <p className="text-xs mt-0.5" style={{ color: "rgba(185,185,185,0.5)" }}>
                  {activeCategory.label} &middot;{" "}
                  {lightboxIndex + 1} / {activeCategory.images.length}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
