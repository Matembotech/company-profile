"use client";
import React from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";
import BookCallButton from "./BookCallButton";

const stats = [
  { value: "30", suffix: "min", label: "Free Consultation" },
  { value: "20", suffix: "+", label: "Projects Done" },
  { value: "24", suffix: "h", label: "Response Time" },
];

const ReadyToStart = () => {
  return (
    <section className="ready-to-start-section mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-surface p-5 text-center shadow-soft sm:rounded-3xl sm:p-10 md:p-16">
        {/* Grid Overlay */}
        <div
          className="absolute inset-0 opacity-[0.05] pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(var(--accent) 1px, transparent 1px), linear-gradient(90deg, var(--accent) 1px, transparent 1px)",
            backgroundSize: "45px 45px",
          }}
        />

        {/* Ambient Glow */}
        <div className="absolute -top-24 -right-24 w-[400px] h-[400px] bg-accent blur-[120px] opacity-[0.08] pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center">
          {/* Badge */}
          <div className="ready-reveal-item mb-6 flex max-w-full items-center gap-2 rounded-full border border-accent/25 bg-accent-soft px-3 py-2 text-[0.7rem] font-semibold text-accent-strong sm:mb-8 sm:px-4 sm:text-sm">
            <Sparkles className="h-4 w-4 shrink-0 text-accent" />
            <span>Ready to transform your business?</span>
          </div>

          {/* Heading */}
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-6xl font-bold text-foreground mb-4 sm:mb-6 tracking-tight ready-reveal-item">
            Ready to Start{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-accent-strong">
              Your Projects
            </span>
          </h2>

          {/* Description */}
          <p className="max-w-2xl text-sm sm:text-base md:text-[1.1rem] text-muted-strong mb-8 sm:mb-10 leading-relaxed ready-reveal-item">
            Elevate your operations with intelligent systems. We&apos;ll guide
            you through the process and build automation that supports your
            long-term growth.
          </p>

          {/* Buttons */}
          <div className="ready-reveal-item mb-12 mt-3 flex w-full flex-col gap-3 sm:mb-20 sm:mt-5 sm:w-auto sm:flex-row sm:gap-4">
            <Link
              href="/contact"
              className="group flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-bold text-white shadow-soft transition-all duration-300 hover:scale-105 hover:bg-accent-strong active:scale-95 sm:w-auto sm:px-8 sm:py-4 sm:text-base"
            >
              Start a project
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Link>
            <BookCallButton className="min-h-11 w-full rounded-full border border-border-strong bg-surface px-6 py-3 text-sm font-bold text-foreground shadow-soft transition-all duration-300 hover:scale-105 hover:border-accent hover:text-accent active:scale-95 sm:w-auto sm:px-8 sm:py-4 sm:text-base" />
          </div>

          {/* Stats Row */}
          <div className="ready-reveal-item grid w-full max-w-4xl grid-cols-1 gap-8 border-t border-border pt-8 sm:grid-cols-3 sm:gap-12 sm:pt-12">
            {stats.map((stat, index) => (
              <div
                key={stat.label}
                className={`flex flex-col items-center ${
                  index === 1
                    ? "border-y sm:border-y-0 sm:border-x border-border py-8 sm:py-0"
                    : ""
                }`}
              >
                <p className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-2">
                  <span className="counter" data-target={stat.value}>
                    {stat.value}
                  </span>
                  {stat.suffix}
                </p>
                <p className="text-[0.8rem] text-muted font-bold uppercase tracking-[0.2em] text-center">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ReadyToStart;
