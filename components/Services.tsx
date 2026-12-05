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
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2 },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" as const },
    },
  };

  return (
    <section className="relative bg-surface-muted border-y border-border px-4 sm:px-6 md:px-10 pt-16 pb-32 sm:pt-24 sm:pb-36 overflow-hidden">
      {/* Header */}
      <div className="flex flex-col items-center justify-center mb-16 relative z-10">
        <motion.h6
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-[0.85rem] font-semibold text-center text-accent tracking-[0.2em] uppercase mb-4"
        >
          Our Services
        </motion.h6>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="text-[2.25rem] sm:text-[3.5rem] font-bold text-foreground tracking-tighter leading-tight text-center max-w-2xl"
        >
          Transforming Ideas <br className="md:hidden" /> into Reality
        </motion.h2>
      </div>

      {/* Grid */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 max-w-7xl mx-auto"
      >
        {services.map((svc, idx) => (
          <motion.div
            key={idx}
            variants={cardVariants}
            whileHover={{ y: -8, transition: { duration: 0.3 } }}
            className="flex flex-col bg-surface border border-border rounded-2xl p-8 hover:border-accent/40 hover:shadow-lift transition-all duration-300 shadow-soft relative overflow-hidden group gap-1.5"
          >
            {/* Service Image */}
            <div className="w-full h-48 mb-8 rounded-xl overflow-hidden border border-border relative">
              <Image
                src={svc.image}
                alt={svc.title}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>

            <h3 className="text-2xl font-bold text-foreground tracking-tight mb-3">
              {svc.title}
            </h3>
            <p className="text-muted-strong text-sm leading-relaxed mb-8 flex-grow">
              {svc.description}
            </p>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="mt-auto bg-transparent border border-accent/40 hover:bg-accent text-accent hover:text-white font-bold py-2.5 px-5 rounded-full text-sm inline-flex items-center justify-between transition-all duration-300 w-fit group"
            >
              Let&apos;s Build
              <span className="ml-3 bg-accent-soft group-hover:bg-white/15 p-1 rounded-full inline-flex items-center justify-center transition-colors">
                <ArrowRight className="w-4 h-4 text-accent group-hover:text-white transition-colors" />
              </span>
            </motion.button>
          </motion.div>
        ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="max-w-7xl mx-auto mt-12 flex justify-center relative z-10"
      >
        <Link
          href="/services"
          className="border border-accent py-3 px-8 text-accent font-bold text-sm rounded-full transition-all duration-500 hover:bg-accent hover:text-white shadow-soft"
        >
          View All Services{" "}
          <span className="ml-2 text-lg inline-block align-middle pb-0.5">
            →
          </span>
        </Link>
      </motion.div>

      {/* Dynamic Footer Ribbon */}
      <div className="absolute bottom-6 sm:bottom-8 left-0 right-0 w-full overflow-hidden py-4 z-0">
        <div className="bg-accent transform -rotate-2 scale-110 shadow-lift border-y border-accent-strong/30">
          <motion.div
            animate={{ x: "-50%" }}
            transition={{ repeat: Infinity, ease: "linear", duration: 25 }}
            className="flex whitespace-nowrap w-fit"
          >
            {/* Double set to allow infinite 50% scroll jump without visible seams */}
            {[...Array(2)].map((_, idx) => (
              <div key={idx} className="flex items-center min-w-max">
                <span className="text-white font-bold text-lg sm:text-2xl uppercase tracking-[0.15em] mx-6">
                  Matembo Tech - Bringing Technology into Life
                </span>
                <span className="text-white/70 select-none text-xl sm:text-2xl">
                  ✦
                </span>
                <span className="text-white font-bold text-lg sm:text-2xl uppercase tracking-[0.15em] mx-6">
                  Trust Us - To make your digital way Smart
                </span>
                <span className="text-white/70 select-none text-xl sm:text-2xl">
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
