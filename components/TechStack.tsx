import Image from "next/image";

const technologies = [
  {
    name: "Python",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg",
  },
  {
    name: "Node.js",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg",
  },
  {
    name: "React",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg",
  },
  {
    name: "Next.js",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg",
  },
  {
    name: "TypeScript",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg",
  },
  {
    name: "Docker",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg",
  },
  {
    name: "PostgreSQL",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg",
  },
  {
    name: "Tailwind CSS",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tailwindcss/tailwindcss-original.svg",
  },
  {
    name: "MongoDB",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg",
  },
  {
    name: "GraphQL",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/graphql/graphql-plain.svg",
  },
  {
    name: "AWS",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/amazonwebservices/amazonwebservices-original.svg",
  },
  {
    name: "Firebase",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/firebase/firebase-plain.svg",
  },
  {
    name: "Figma",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/figma/figma-original.svg",
  },
  {
    name: "Git",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg",
  },
  {
    name: "Go",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/go/go-original-wordmark.svg",
  },
  {
    name: "Kubernetes",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/kubernetes/kubernetes-plain.svg",
  },
  {
    name: "Redis",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/redis/redis-original.svg",
  },
  {
    name: "Sass",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/sass/sass-original.svg",
  },
  {
    name: "Three.js",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/threejs/threejs-original.svg",
  },
  {
    name: "Prisma",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/prisma/prisma-original.svg",
  },
];

const MarqueeRow = ({
  items,
  direction,
}: {
  items: typeof technologies;
  direction: "left" | "right";
}) => (
  <div className="group flex select-none overflow-hidden py-3 sm:py-4">
    <div
      className={`flex min-w-full shrink-0 items-center gap-12 whitespace-nowrap ${direction === "left" ? "animate-marquee-left" : "animate-marquee-right"}`}
    >
      {[...items, ...items].map((tech, idx) => (
        <div
          key={`${tech.name}-${idx}`}
          className="flex items-center gap-2.5 rounded-xl border border-border bg-surface px-3 py-2 shadow-soft transition-colors duration-300 hover:border-accent/50 sm:gap-4 sm:px-6 sm:py-3"
        >
          <Image
            src={tech.icon}
            alt={tech.name}
            width={40}
            height={40}
            className="h-7 w-7 object-contain sm:h-10 sm:w-10"
          />
          <span className="text-sm font-semibold text-foreground sm:text-lg">
            {tech.name}
          </span>
        </div>
      ))}
    </div>
  </div>
);

export default function TechStack() {
  const row1 = technologies.slice(0, 10);
  const row2 = technologies.slice(10, 20);

  return (
    <section className="tech-stack-section overflow-hidden border-y border-border bg-surface-muted px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
      <div className="mx-auto mb-10 max-w-7xl text-center sm:mb-14 lg:mb-16">
        <h6 className="tech-title-small mb-4 text-[0.85rem] font-semibold uppercase tracking-[0.2em] text-accent">
          Tech Stack
        </h6>
        <h2 className="tech-title-main mb-4 text-[2.25rem] font-bold leading-tight tracking-tighter text-foreground sm:text-[3.5rem]">
          Powerful Languages &amp; Tools
        </h2>
        <div className="mx-auto mb-6 h-1 w-[100px] rounded-full bg-accent" />
        <p className="tech-description mx-auto max-w-2xl text-center text-sm leading-relaxed text-muted-strong sm:text-base">
          We use industry-leading technologies and modern tools to build secure,
          scalable, and high-performance digital solutions tailored to your
          needs.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <MarqueeRow items={row1} direction="left" />
        <MarqueeRow items={row2} direction="right" />
      </div>
    </section>
  );
}
