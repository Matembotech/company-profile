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
    <section className="projects-section bg-background py-12 sm:py-16 lg:py-20 px-4 sm:px-6 md:px-10 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="projects-header flex flex-col items-center justify-center mb-16">
          <h6 className="text-[0.85rem] font-semibold text-accent tracking-[0.2em] uppercase mb-4 opacity-0 projects-reveal">
            Our Work
          </h6>
          <h2 className="text-[2.25rem] sm:text-[3.5rem] font-bold text-foreground tracking-tighter leading-tight text-center max-w-2xl opacity-0 projects-reveal">
            Feature Projects
          </h2>
          <div className="w-[80px] h-1.5 bg-accent rounded-full mt-6 opacity-0 projects-reveal" />
        </div>

        <div className="projects-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project, index) => (
            <div
              key={index}
              className="project-card group bg-surface border border-border rounded-2xl overflow-hidden hover:border-accent/40 transition-all duration-500 hover:shadow-lift shadow-soft opacity-0 translate-y-20"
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
                    className="flex-1 flex items-center justify-center gap-2 bg-accent hover:bg-accent-strong text-white py-3 px-4 rounded-xl text-sm font-bold transition-all duration-300 transform hover:-translate-y-1"
                  >
                    <span>Live Demo</span>
                    <ExternalLink size={16} />
                  </a>
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${project.title} on GitHub`}
                    className="flex items-center justify-center gap-2 border border-border hover:border-accent hover:text-accent text-muted-strong py-3 px-4 rounded-xl text-sm font-bold transition-all duration-300 transform hover:-translate-y-1"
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
