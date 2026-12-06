"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Smartphone } from "lucide-react";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";

export default function AppDesignsPage() {
  return (
    <div className="relative bg-background min-h-screen overflow-x-hidden">
      <NavBar />
      <hr className="w-full border-accent/30 border-t" />

      {/* Hero */}
      <section className="relative px-4 pb-12 pt-16 sm:px-6 sm:pb-16 sm:pt-24 lg:px-8">
        <div className="mx-auto w-full max-w-7xl text-center">
          <motion.h6
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-[0.85rem] font-semibold text-accent tracking-[0.2em] uppercase mb-4"
          >
            App Design Portfolio
          </motion.h6>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-[2.5rem] sm:text-[3.5rem] font-bold text-foreground tracking-tighter leading-tight mb-6"
          >
            App Designs
          </motion.h1>
        </div>
      </section>

      {/* Empty State */}
      <section className="relative px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-lg text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="overflow-hidden rounded-2xl border border-border bg-surface p-6 shadow-soft sm:p-10 lg:p-14"
          >
            <div className="w-16 h-16 rounded-full bg-accent-soft border border-accent/20 flex items-center justify-center mx-auto mb-6">
              <Smartphone size={28} className="text-accent" />
            </div>

            <h2 className="text-[1.5rem] sm:text-[1.75rem] font-bold text-foreground tracking-tight mb-3">
              No Projects Yet
            </h2>

            <p className="text-muted-strong text-sm leading-relaxed mb-8">
              We don&apos;t have any app design projects to showcase right now.
              But we&apos;re actively working on exciting mobile experiences —
              check back soon or reach out to start a project together!
            </p>

            <Link
              href="/contact"
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-accent px-7 py-3 font-bold text-white shadow-soft transition-colors duration-300 hover:bg-accent-strong sm:w-auto"
            >
              Start a Project
              <ArrowRight size={16} />
            </Link>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
