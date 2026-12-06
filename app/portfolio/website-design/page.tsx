"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";

/* ─────────────────────────────────────────────
   DATA
   ───────────────────────────────────────────── */

const webProjects = [
  {
    title: "QuizzApp Platform",
    description:
      "An interactive quiz platform built with TypeScript and React, featuring real-time scoring, leaderboards, and a sleek responsive interface.",
    tags: ["TypeScript", "React", "Full-Stack"],
    image: "/quizz-app.png",
    link: "https://quizz-app-eight-dun.vercel.app/",
  },
  {
    title: "Bakery website",
    description:
      "A complete e-commerce website for a bakery business, built with Next.js and TypeScript. Features product catalog, shopping cart, and secure checkout.",
    tags: ["Next.js", "TypeScript"],
    image: "/bakery.png",
    link: "https://bakery-site-nine.vercel.app/",
  },
  {
    title: "Laki Construction",
    description:
      "A responsive construction company website with project galleries, service descriptions, and a contact inquiry form.",
    tags: ["HTML", "CSS", "JavaScript"],
    image: "/Laki.png",
    link: "https://matembotech.github.io/Laki-construction-site/",
  },
  {
    title: "Birthday Wishes",
    description:
      "A fun interactive birthday wishes app built with React and Tailwind CSS, featuring animated cards and message sharing.",
    tags: ["React", "TailwindCSS", "Supabase"],
    image: "/birthday.png",
    link: "https://birthday-wishes-seven-rho.vercel.app",
  },
];

/* ─────────────────────────────────────────────
   PAGE
   ───────────────────────────────────────────── */

export default function WebDesignsPage() {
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
            Web Design Portfolio
          </motion.h6>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-[2.5rem] sm:text-[3.5rem] font-bold text-foreground tracking-tighter leading-tight mb-6"
          >
            Web Designs
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-muted-strong text-base sm:text-lg leading-relaxed text-center"
          >
            From concept to deployment, we build high-performance websites that
            are fast, responsive, and crafted to convert visitors into customers.
          </motion.p>
        </div>
      </section>

      {/* Project Grid */}
      <section className="relative px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="mx-auto w-full max-w-7xl">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {webProjects.map((project, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="group rounded-2xl overflow-hidden border border-border bg-surface shadow-soft flex flex-col hover:border-accent/40 hover:shadow-lift transition-all duration-300"
              >
                {/* Image */}
                <a
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative h-48 sm:h-56 overflow-hidden block border-b border-border"
                >
                  <Image
                    src={project.image}
                    alt={project.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </a>

                <div className="p-5 flex flex-col gap-3 flex-1">
                  {/* Tags */}
                  <div className="flex flex-wrap gap-2">
                    {project.tags.map((tag, j) => (
                      <span
                        key={j}
                        className="text-[0.65rem] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full text-accent-strong bg-accent-soft"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Title */}
                  <h3 className="text-lg font-bold text-foreground group-hover:text-accent transition-colors duration-300">
                    {project.title}
                  </h3>

                  {/* Description */}
                  <p className="text-sm leading-relaxed flex-1 text-muted">
                    {project.description}
                  </p>

                  {/* Visit Link */}
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto inline-flex min-h-11 w-fit items-center gap-1.5 text-xs font-semibold text-muted transition-colors hover:text-accent"
                  >
                    Visit Website
                    <ExternalLink size={12} />
                  </a>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <div className="overflow-hidden rounded-2xl border border-border bg-surface p-6 shadow-soft sm:p-10 lg:p-12">
            <h2 className="text-[1.75rem] sm:text-[2.25rem] font-bold text-foreground tracking-tight mb-4">
              Have a Web Project in Mind?
            </h2>
            <p className="text-muted-strong text-sm leading-relaxed mb-8">
              Let&apos;s discuss your ideas and build something amazing
              together. We&apos;ll help you every step of the way.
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
    </div>
  );
}
