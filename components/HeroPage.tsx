"use client";

import Link from "next/link";
import Image from "next/image";
import Typewriter from "typewriter-effect";
import { ArrowUpRight, MessageCircle, Sparkles } from "lucide-react";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

/** Flip to false to show the portrait in full colour. */
const PORTRAIT_GRAYSCALE = true;

/**
 * Background-removed version of `/matembo-image.webp` (transparent studio
 * background, generated from the original). Swap back to
 * `/matembo-image.webp` if you prefer the untouched photo.
 */
const PORTRAIT_SRC = "/matembo-portrait.webp";

/** Fade the chest/shoulders into the page like the reference. */
const portraitMask = [
  "linear-gradient(to top, transparent 0%, #000 32%)", // chest fade
  "linear-gradient(to right, transparent 0%, #000 11%)", // left edge
  "linear-gradient(to left, transparent 0%, #000 11%)", // right edge
].join(", ");

export default function HeroPage() {
  const container = useRef(null);

  useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.from(".hero-badge", {
        y: 16,
        opacity: 0,
        duration: 0.6,
        delay: 0.15,
      })
        .from(
          ".hero-line",
          { y: 30, opacity: 0, duration: 0.9, stagger: 0.12 },
          "-=0.35",
        )
        .from(".hero-p", { y: 16, opacity: 0, duration: 0.7 }, "-=0.45")
        .from(".hero-actions", { y: 16, opacity: 0, duration: 0.6 }, "-=0.4")
        .from(
          ".hero-cloud",
          { opacity: 0, scale: 0.9, duration: 1.3 },
          "-=0.7",
        )
        .from(".hero-img", { opacity: 0, y: 30, duration: 1.1 }, "-=1.1");
    },
    { scope: container },
  );

  return (
    <section
      ref={container}
      className="relative isolate overflow-hidden bg-[#FAF8F7]"
    >
      {/* Soft background gradient */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "linear-gradient(180deg, #FCFAF9 0%, #FAF8F7 60%, #FAF8F7 100%)",
        }}
      />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-6 px-4 pb-0 pt-12 text-center sm:gap-8 sm:px-6 sm:pt-16 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-10 lg:px-8 lg:py-16 lg:text-left xl:gap-14 xl:py-20">
        <div className="mx-auto w-full max-w-xl lg:mx-0 lg:max-w-none">
          {/* Badge */}
          <div className="hero-badge inline-flex w-fit items-center gap-2 rounded-full bg-[#FBE9E2] px-3.5 py-1.5">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#E8A58F]" strokeWidth={2} />
            <span className="text-[11px] font-semibold tracking-wide text-[#8A6F66] sm:text-xs">
              Changing Ideas Into Powerful Digital Solutions
            </span>
          </div>

          {/* Headline */}
          <h1 className="mt-6 text-[2rem] font-semibold leading-[1.1] tracking-[-0.03em] text-[#0E0E0E] sm:mt-7 sm:text-[3.2rem] lg:text-[3.6rem] xl:text-[4.2rem]">
            <span className="hero-line block">Transform Your Business with</span>
            <span className="hero-line hero-typewriter mt-1 block pb-1 font-normal italic tracking-[-0.01em] text-[#E8A58F]">
              <Typewriter
                options={{
                  strings: [
                    "Smart Solutions",
                    "Intelligent Tech",
                    "AI&Automation",
                  ],
                  autoStart: true,
                  loop: true,
                  deleteSpeed: 120,
                  delay: 120,
                }}
              />
            </span>
          </h1>

          {/* Paragraph */}
          <p className="hero-p mx-auto mt-6 max-w-[420px] text-[13px] leading-relaxed text-[#6B6B6B] sm:text-sm lg:mx-0">
            Authentication, Roles, and Modern Architecture—engineered for
            high-impact digital experiences from day one.
          </p>

          {/* Buttons */}
          <div className="hero-actions mt-8 flex w-full flex-col items-stretch gap-2.5 min-[400px]:flex-row min-[400px]:items-center min-[400px]:justify-center sm:gap-3 lg:justify-start">
            <Link
              href="/contact"
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#111111] px-5 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_-12px_rgba(0,0,0,0.55)] transition-transform duration-200 hover:-translate-y-0.5 min-[400px]:w-auto sm:px-6"
            >
              Start a Project
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/portfolio/website-design"
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-[#E7E5E4] bg-white px-5 py-3 text-sm font-semibold text-[#111111] shadow-sm transition-transform duration-200 hover:-translate-y-0.5 min-[400px]:w-auto sm:px-6"
            >
              View Our Work
              <MessageCircle className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* ── Portrait + cloud ── */}
        <div className="hero-portrait relative mx-auto h-[320px] w-full max-w-[360px] sm:h-[420px] sm:max-w-[440px] lg:h-[600px] lg:max-w-none xl:h-[680px]">
          <div className="relative h-full w-full">
            {/* Cloud glow (outer handles position, inner is animated by GSAP) */}
            <div
              aria-hidden
              className="absolute left-1/2 top-[30%] h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 sm:h-[480px] sm:w-[480px] lg:left-[50%] lg:top-[33%] lg:h-[600px] lg:w-[600px] xl:h-[680px] xl:w-[680px]"
            >
              <div
                className="hero-cloud h-full w-full rounded-full blur-[80px]"
                style={{
                  background:
                    "radial-gradient(circle at center, rgba(244,178,158,0.55) 0%, rgba(244,178,158,0.22) 40%, transparent 70%)",
                }}
              />
            </div>

            {/* Portrait */}
            <div className="hero-img absolute inset-0 lg:inset-x-0 lg:top-[6%] lg:bottom-0">
              <Image
                src={PORTRAIT_SRC}
                alt="Portrait of a Matembo Tech team member"
                fill
                priority
                sizes="(max-width: 640px) 90vw, (max-width: 1024px) 440px, 50vw"
                className="object-contain object-bottom"
                style={{
                  maskImage: portraitMask,
                  WebkitMaskImage: portraitMask,
                  maskComposite: "intersect",
                  WebkitMaskComposite: "source-in",
                  filter: PORTRAIT_GRAYSCALE
                    ? "grayscale(1) contrast(1.05)"
                    : "none",
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
