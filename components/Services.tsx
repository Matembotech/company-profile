"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

const services = [
  {
    title: "App Design",
    description:
      "We craft intuitive, scalable mobile experiences tailored to your audience, ensuring flawless performance across all devices.",
    image: "/thumbnail-13.jpg",
  },
  {
    title: "Website Design",
    description:
      "Build high-performance, responsive web applications that captivate users and accelerate your business growth.",
    image: "/thumbail-15.jpg",
  },
  {
    title: "UI/UX Solution",
    description:
      "Designing engaging interface workflows and stunning visuals that transform ideas into seamless user journeys.",
    image: "/thumbnail-14.jpg",
  },
];

export default function Services() {
  return (
    <section className="relative overflow-hidden border-y border-border bg-surface-muted pb-32 pt-12 sm:pb-36 sm:pt-16 lg:pt-20">
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12 flex flex-col items-center justify-center sm:mb-16">
          <motion.h6
            initial={false}
            className="mb-4 text-center text-[0.85rem] font-semibold uppercase tracking-[0.2em] text-accent"
          >
            Our Services
          </motion.h6>
          <motion.h2
            initial={false}
            className="max-w-2xl text-center text-[2.25rem] font-bold leading-tight tracking-tighter text-foreground sm:text-[3.5rem]"
          >
            Transforming Ideas <br className="md:hidden" /> into Reality
          </motion.h2>
        </div>

        {/* Single column until large screens: no card ever gets squeezed. */}
        <div className="relative z-10 grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-3">
          {services.map((svc, idx) => (
            <motion.div
              key={idx}
              initial={false}
              whileHover={{ y: -6, transition: { duration: 0.3 } }}
              className="group relative flex min-w-0 flex-col gap-1.5 overflow-hidden rounded-2xl border border-border bg-surface p-5 shadow-soft transition-all duration-300 hover:border-accent/40 hover:shadow-lift sm:p-6 lg:p-8"
            >
              <div className="relative mb-6 h-44 w-full overflow-hidden rounded-xl border border-border sm:mb-8 sm:h-48">
                <Image
                  src={svc.image}
                  alt={svc.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              <h3 className="mb-2 text-2xl font-bold tracking-tight text-foreground">
                {svc.title}
              </h3>
              <p className="mb-6 flex-grow text-sm leading-relaxed text-muted-strong sm:mb-8">
                {svc.description}
              </p>

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="group mt-auto inline-flex min-h-11 w-fit items-center justify-between rounded-full border border-accent/40 bg-transparent py-2.5 pl-5 pr-2.5 text-sm font-bold text-accent transition-all duration-300 hover:bg-accent hover:text-white"
              >
                Let&apos;s Build
                <span className="ml-3 inline-flex items-center justify-center rounded-full bg-accent-soft p-1 transition-colors group-hover:bg-white/15">
                  <ArrowRight className="h-4 w-4 text-accent transition-colors group-hover:text-white" />
                </span>
              </motion.button>
            </motion.div>
          ))}
        </div>

        <div className="relative z-10 mt-10 flex justify-center sm:mt-12">
          <Link
            href="/services"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-accent px-6 py-3 text-center text-sm font-bold text-accent shadow-soft transition-all duration-500 hover:bg-accent hover:text-white sm:px-8"
          >
            View All Services{" "}
            <span className="ml-2 inline-block align-middle text-lg">→</span>
          </Link>
        </div>
      </div>

      {/* Dynamic Footer Ribbon */}
      <div className="absolute bottom-6 left-0 right-0 z-0 w-full overflow-hidden py-4 sm:bottom-8">
        <div className="scale-110 border-y border-accent-strong/30 bg-accent shadow-lift transform -rotate-2">
          <motion.div
            animate={{ x: "-50%" }}
            transition={{ repeat: Infinity, ease: "linear", duration: 25 }}
            className="flex w-fit whitespace-nowrap"
          >
            {[...Array(2)].map((_, idx) => (
              <div key={idx} className="flex min-w-max items-center">
                <span className="mx-6 text-lg font-bold uppercase tracking-[0.15em] text-white sm:text-2xl">
                  Matembo Tech - Bringing Technology into Life
                </span>
                <span className="select-none text-xl text-white/70 sm:text-2xl">
                  ✦
                </span>
                <span className="mx-6 text-lg font-bold uppercase tracking-[0.15em] text-white sm:text-2xl">
                  Trust Us - To make your digital way Smart
                </span>
                <span className="select-none text-xl text-white/70 sm:text-2xl">
                  ✦
                </span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
