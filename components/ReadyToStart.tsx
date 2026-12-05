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
    <section className="ready-to-start-section px-4 sm:px-6 py-12 sm:py-16 lg:py-20 max-w-7xl mx-auto">
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-surface border border-border p-6 sm:p-10 md:p-16 text-center shadow-soft">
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
          <div className="flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full border border-accent/25 bg-accent-soft text-xs sm:text-sm font-semibold text-accent-strong mb-6 sm:mb-8 ready-reveal-item">
            <Sparkles className="w-4 h-4 text-accent" />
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
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-12 sm:mb-20 mt-3 sm:mt-5 ready-reveal-item w-full sm:w-auto">
            <Link
              href="/contact"
              className="flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-4 bg-accent text-white font-bold rounded-full hover:bg-accent-strong transition-all duration-300 hover:scale-105 active:scale-95 group shadow-soft text-sm sm:text-base w-full sm:w-auto"
            >
              Start a project
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <BookCallButton className="px-6 sm:px-8 py-3 sm:py-4 bg-surface border border-border-strong text-foreground font-bold rounded-full hover:border-accent hover:text-accent transition-all duration-300 hover:scale-105 active:scale-95 shadow-soft text-sm sm:text-base w-full sm:w-auto" />
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-12 border-t border-border pt-8 sm:pt-12 w-full max-w-4xl ready-reveal-item">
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
                    0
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
