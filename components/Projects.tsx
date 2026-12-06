"use client";

import Image from "next/image";
import { Github, ExternalLink } from "lucide-react";

const projects = [
  {
    title: "Laki Construction co. ltd",
    description:
      "A professional and responsive construction company website built with HTML, CSS, and JavaScript. Features a clean design, service showcase, contact form, and optimized performance across all devices",
    image: "/Laki.png",
    tech: ["HTML", "CSS", "JavaScript"],
    liveDemo: "https://matembotech.github.io/Laki-construction-site/",
    github: "https://github.com/Matembotech/Laki-construction-site",
  },
  {
    title: "QuizzApp",
    description:
      "A full-stack quiz platform with user authentication, real-time scoring, and admin controls. Built with TypeScript and deployed on Vercel — supports creating, managing, and taking quizzes for learning and engagement.",
    image: "/quizz-app.png",
    tech: ["TypeScript", "React", "Next.js", "expressjs", "node.js"],
    liveDemo: "https://quizz-app-eight-dun.vercel.app/",
    github: "https://github.com/Matembotech/QuizzApp",
  },
  {
    title: "Bakery Site",
    description:
      "A modern bakery website built with TypeScript and deployed on Vercel. Features a clean product showcase, elegant design, and responsive layout tailored for a small business online presence.",
    image: "/bakery.png",
    tech: ["TypeScript", "React", "Next.js"],
    liveDemo: "https://bakery-site-nine.vercel.app/",
    github: "https://github.com/Matembotech/Bakery-site",
  },
];

export default function Projects() {
  return (
    <section className="projects-section overflow-hidden bg-background py-12 sm:py-16 lg:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="projects-header mb-12 flex flex-col items-center justify-center sm:mb-16">
          <h6 className="projects-reveal mb-4 text-[0.85rem] font-semibold uppercase tracking-[0.2em] text-accent">
            Our Work
          </h6>
          <h2 className="projects-reveal max-w-2xl text-center text-[2.25rem] font-bold leading-tight tracking-tighter text-foreground sm:text-[3.5rem]">
            Feature Projects
          </h2>
          <div className="projects-reveal mt-6 h-1.5 w-[80px] rounded-full bg-accent" />
        </div>

        <div className="projects-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project, index) => (
            <div
              key={index}
              className="project-card group overflow-hidden rounded-2xl border border-border bg-surface shadow-soft transition-all duration-500 hover:border-accent/40 hover:shadow-lift"
            >
              <div className="relative h-40 sm:h-48 md:h-56 overflow-hidden border-b border-border">
                <Image
                  src={project.image}
                  alt={project.title}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />
              </div>

              <div className="p-4 sm:p-5 flex flex-col gap-2">
                <h3 className="text-[1.2rem] sm:text-[1.5rem] font-bold text-foreground mb-4 sm:mb-6 group-hover:text-accent transition-colors duration-300">
                  {project.title}
                </h3>

                <p className="text-muted-strong text-sm leading-relaxed mb-4 sm:mb-6 mt-3 sm:mt-5">
                  {project.description}
                </p>

                <div className="flex flex-wrap gap-2 mb-6 sm:mb-8 mt-3 sm:mt-5">
                  {project.tech.map((tech, i) => (
                    <span
                      key={i}
                      className="text-[0.7rem] font-bold text-accent-strong bg-accent-soft px-3 py-1 rounded-full uppercase tracking-wider"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="flex gap-4">
                  <a
                    href={project.liveDemo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-bold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-accent-strong"
                  >
                    <span>Live Demo</span>
                    <ExternalLink size={16} />
                  </a>
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${project.title} on GitHub`}
                    className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 text-sm font-bold text-muted-strong transition-all duration-300 hover:-translate-y-1 hover:border-accent hover:text-accent"
                  >
                    <Github size={18} />
                    <span className="sr-only">GitHub</span>
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
