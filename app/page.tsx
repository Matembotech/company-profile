"use client";

import Image from "next/image";
import NavBar from "../components/NavBar";
import HeroPage from "../components/HeroPage";
import TechStack from "../components/TechStack";
import Projects from "../components/Projects";
import FAQ from "../components/FAQ";
import ReadyToStart from "../components/ReadyToStart";
import Footer from "../components/Footer";
import Services from "../components/Services";
import { useRef } from "react";
import { ArrowRight } from "lucide-react";
import gsap from "gsap";
import Link from "next/link";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const stats = [
  { icon: "/experience.png", alt: "experience", target: "2", label: "Years of Experience", size: 70, height: 49 },
  { icon: "/icon1.png", alt: "projects", target: "20", label: "Projects Done", size: 50, height: 50 },
  { icon: "/review.png", alt: "reviews", target: "10", label: "Client Reviews", size: 55, height: 55 },
  { icon: "/team members.png", alt: "team", target: "2", label: "Team Members", size: 55, height: 55 },
];

export default function Home() {
  const mainContainer = useRef(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      // All animations use gsap.from(), so the server-rendered content stays
      // visible if JavaScript or a ScrollTrigger never runs.
      gsap.from(".achievement-item", {
        scrollTrigger: {
          trigger: ".achievement-section",
          start: "top 88%",
          once: true,
        },
        y: 28,
        opacity: 0,
        duration: 0.7,
        stagger: 0.12,
        ease: "power3.out",
      });

      const counters = gsap.utils.toArray(".counter") as HTMLElement[];
      counters.forEach((counter) => {
        const target = parseInt(counter.getAttribute("data-target") || "0");
        const trigger =
          counter.closest(".achievement-section") ??
          counter.closest(".ready-to-start-section") ??
          counter;

        // The server renders the final number, so a failed trigger can never
        // leave a "0" on screen. The count-up only runs once it is visible.
        ScrollTrigger.create({
          trigger,
          start: "top 92%",
          once: true,
          onEnter: () => {
            gsap.fromTo(
              counter,
              { innerText: 0 },
              {
                innerText: target,
                duration: 1.6,
                snap: { innerText: 1 },
                ease: "power1.inOut",
              },
            );
          },
        });
      });

      gsap.from(".about-content", {
        scrollTrigger: {
          trigger: ".about-section",
          start: "top 88%",
          once: true,
        },
        y: 24,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
      });

      gsap.from(".about-img", {
        scrollTrigger: {
          trigger: ".about-section",
          start: "top 88%",
          once: true,
        },
        y: 24,
        opacity: 0,
        duration: 0.7,
        delay: 0.1,
        ease: "power3.out",
      });

      gsap.from(".projects-reveal", {
        scrollTrigger: {
          trigger: ".projects-section",
          start: "top 90%",
          once: true,
        },
        y: 18,
        opacity: 0,
        duration: 0.6,
        stagger: 0.12,
        ease: "power3.out",
      });

      // Project cards and the Ready-to-start block stay fully visible without
      // relying on a scroll trigger. Only the section headings animate.
    },
    { scope: mainContainer },
  );

  return (
    <div ref={mainContainer}>
      <NavBar />
      <hr className="w-full border-accent/30 border-t" />
      <HeroPage />

      {/* Our achievement */}
      <section className="achievement-section mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-10 lg:gap-12">
          <div className="achievement-item md:col-start-2">
            <h2 className="mb-4 text-[2.25rem] font-bold leading-tight text-foreground sm:text-[3rem]">
              Our Achievement
            </h2>
            <div className="mb-6 h-1 w-[60px] rounded-full bg-accent" />
            <p className="mt-3 text-sm/7 text-muted-strong sm:text-base">
              From its early beginnings,{" "}
              <strong className="font-semibold italic text-foreground">
                Matembo Tech
              </strong>{" "}
              was driven by a single bold vision: to empower individuals and
              organizations through intelligent digital solutions that solve
              real-world problems. What began as a handful of passionate
              developers and thinkers has grown into a dynamic technology company
              known for innovation, creativity, and meaningful impact.
            </p>
          </div>

          <figure className="achievement-item order-2 overflow-hidden rounded-2xl border border-border shadow-soft md:order-none md:col-start-1 md:row-span-2 md:row-start-1">
            <Image
              src="/24113.png"
              alt="Achievement"
              width={700}
              height={700}
              sizes="(max-width: 768px) 100vw, 50vw"
              className="h-auto w-full"
            />
          </figure>

          <div className="achievement-item order-3 grid grid-cols-1 gap-4 sm:grid-cols-2 md:order-none md:col-start-2 md:grid-cols-1 xl:grid-cols-2">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="flex min-w-0 items-center gap-4 rounded-xl border border-border bg-surface p-3 shadow-soft sm:p-4"
              >
                <Image
                  src={stat.icon}
                  alt={stat.alt}
                  width={stat.size}
                  height={stat.height}
                  className="h-auto w-12 shrink-0 object-contain sm:w-14"
                />
                <div className="flex min-w-0 flex-col">
                  <p className="mb-1 text-[2.5rem] font-bold leading-none text-accent">
                    <span className="counter" data-target={stat.target}>
                      {stat.target}
                    </span>
                    +
                  </p>
                  <p className="text-[0.7rem] font-semibold uppercase tracking-wider text-muted-strong">
                    {stat.label}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About us */}
      <section className="about-section mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-2 md:gap-10 lg:gap-12">
          <div className="about-content">
            <h2 className="mb-4 text-[2.25rem] font-bold leading-tight text-foreground sm:text-[3rem]">
              About Our Company
            </h2>
            <div className="mb-6 h-1 w-[60px] rounded-full bg-accent" />
            <p className="mt-3 text-sm/7 text-muted-strong sm:text-base">
              Matembo Tech is a technology company built around one clear goal:
              using smart, scalable digital solutions to solve real-world
              challenges. We specialize in software development, AI automation,
              and digital transformation, helping businesses adapt and thrive in a
              rapidly changing technological landscape. Our focus is on quality,
              efficiency, and innovation. At Matembo Tech, we don’t just build
              technology—we create tools that empower progress....
            </p>

            <div className="mt-5 flex justify-start">
              <Link
                href="/about"
                className="inline-flex min-h-11 items-center rounded-lg font-bold text-accent transition-colors hover:text-accent-strong"
              >
                Read More <ArrowRight className="ml-2 inline-block h-5 w-5" />
              </Link>
            </div>
          </div>

          <figure className="about-img relative">
            <div className="overflow-hidden rounded-xl border border-border shadow-soft">
              <Image
                src="/24114.png"
                alt="About us"
                width={400}
                height={400}
                sizes="(max-width: 768px) 90vw, 50vw"
                className="block h-auto w-full"
              />
            </div>
          </figure>
        </div>
      </section>

      <Services />

      <Projects />

      <FAQ />

      <ReadyToStart />

      <TechStack />

      <Footer />
    </div>
  );
}
