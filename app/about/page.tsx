import Image from "next/image";
import Link from "next/link";
import NavBar from "../../components/NavBar";
import Footer from "../../components/Footer";

const programmingSkills = [
  "React",
  "Next.js",
  "TypeScript",
  "Node.js",
  "Tailwind CSS",
  "REST APIs",
];

const graphicsSkills = [
  "Figma",
  "Adobe Illustrator",
  "Photoshop",
  "Motion Design",
  "Brand Identity",
  "UI/UX",
];

const expertiseGroups = [
  {
    title: "System and Architecture",
    items: [
      ["System Design", "Advanced"],
      ["Scalability Patterns", "Advanced"],
      ["API Design", "Advanced"],
      ["Database Architecture", "Advanced"],
    ],
  },
  {
    title: "DevOps",
    items: [
      ["Docker and Containers", "Advanced"],
      ["CI/CD Pipelines", "Proficient"],
      ["Nginx and Reverse Proxy", "Proficient"],
    ],
  },
  {
    title: "AI Systems",
    items: [
      ["AI Integration and LLM APIs", "Advanced"],
      ["AI Automation Workflows", "Advanced"],
      ["RAG and Vector Search", "Growing"],
    ],
  },
  {
    title: "Full-Stack",
    items: [
      ["Backend Systems", "Advanced"],
      ["SaaS Product Architecture", "Advanced"],
      ["Security and Auth", "Proficient"],
    ],
  },
];

const companyStats = [
  { value: "10", label: "Projects Delivered" },
  { value: "5", label: "Client Reviews" },
  { value: "2", label: "Years Experience" },
  { value: "1", label: "Team Members" },
];

const visions = [
  {
    title: "Empower Through Technology",
    body: "We envision a world where every business, regardless of size, can harness cutting-edge AI and automation to scale efficiently and compete globally.",
  },
  {
    title: "Design-Driven Engineering",
    body: "Great software is not just functional. It is beautiful. We believe the future belongs to products where design and engineering are inseparable disciplines.",
  },
  {
    title: "Sustainable Innovation",
    body: "Building for tomorrow means building responsibly. We craft systems that are scalable, maintainable, and environmentally conscious.",
  },
  {
    title: "Community-First Growth",
    body: "Technology should uplift communities. We are committed to knowledge-sharing, mentorship, and creating digital ecosystems that benefit everyone.",
  },
];

const timeline = [
  {
    date: "May 2025",
    title: "My Portfolio",
    tech: "HTML",
    desc: "Knew nothing about web development. Started from scratch with HTML and CSS, then built a personal portfolio one line at a time. Learned how to push code to GitHub and deploy with Pages. This was the moment it clicked: I could actually build things for the web.",
  },
  {
    date: "Sep 2025",
    title: "Laki Construction",
    tech: "HTML",
    desc: "Landed the first paying client. Built a complete construction company site from the ground up. Learned to translate real business needs into working code: deadlines, feedback loops, and the pressure of delivering for someone counting on you.",
  },
  {
    date: "Oct 2025",
    title: "MY-BLOGS",
    tech: "EJS",
    desc: "Static sites were not enough anymore. Dived into EJS and server-side rendering, then built a blog that could serve dynamic content. Started thinking like a full-stack developer. The boundaries between frontend and backend began to blur.",
  },
  {
    date: "Jan 2026",
    title: "Ecommerce Startup",
    tech: "HTML",
    desc: "Wanted to understand how real products are built. Explored e-commerce architecture: product catalogs, page flows, checkout patterns. Learned that structure matters more than clever tricks when you are building something meant to scale.",
  },
  {
    date: "Feb 2026",
    title: "matembo-dev-CLI",
    tech: "JavaScript",
    desc: "Built a command-line tool in JavaScript: not for a client, not for a tutorial, just because I wanted to automate my own workflow. This was the shift from learning to code to building with code. Started thinking in terms of developer experience.",
  },
  {
    date: "Apr 2026",
    title: "QuizzApp + Auth Starter",
    tech: "TypeScript",
    desc: "Made the leap to TypeScript. Built a real-time quiz platform with authentication, admin dashboards, and live scoring. Then built a reusable auth starter. Went from coding features to designing systems. The gap between student and engineer closed here.",
  },
];

const portraitMask =
  "linear-gradient(to bottom, black 55%, transparent 100%)";

export default function AboutPage() {
  return (
    <main className="min-h-screen overflow-x-hidden bg-white text-[#0F172A]">
      <NavBar />

      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* 1. Hero */}
        <section className="relative overflow-hidden pt-12 sm:pt-16 lg:pt-20">
          <h1
            className="about-fade relative z-0 text-[clamp(2.2rem,8.5vw,6rem)] font-semibold uppercase text-[#0F172A]"
            style={{
              fontWeight: 600,
              lineHeight: 0.95,
              letterSpacing: "-0.02em",
            }}
          >
            <span className="block sm:inline">KNOW</span>{" "}
            <span className="block sm:inline">MATEMBO DEV</span>
          </h1>

          <div className="about-fade relative z-10 mx-auto mt-3 flex w-full max-w-[300px] justify-center sm:-mt-10 sm:max-w-[360px] md:-mt-12 md:max-w-[440px] lg:-mt-16 lg:max-w-[520px]">
            <Image
              src="/matembo-portrait.webp"
              alt="Portrait of Matembo"
              width={1254}
              height={1254}
              priority
              sizes="(max-width: 640px) 300px, (max-width: 1024px) 440px, 520px"
              className="h-auto w-full select-none object-contain"
              style={{
                maskImage: portraitMask,
                WebkitMaskImage: portraitMask,
              }}
            />
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 border-t border-[#E7E5E4] pt-8 sm:mt-12 sm:grid-cols-[200px_1fr] sm:gap-10 md:grid-cols-12 md:gap-12 md:pt-10">
            <div className="w-full max-w-[200px]">
              <div className="relative aspect-[4/5] w-full overflow-hidden">
                <Image
                  src="/matembophoto.png"
                  alt="Matembo Tech at work"
                  fill
                  sizes="200px"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="md:col-span-6 md:col-start-7">
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#0F172A]">
                Who is Matembo Dev?
              </p>
              <p className="mt-4 max-w-[46ch] text-lg leading-[1.65] text-[#475569]">
                Matembo Dev is an emerging Tanzanian Full-Stack Developer and AI enthusiast founder of MatemboTech,
                and IT student passionate about building web and mobile applications, intelligent systems,
                and innovative digital solutions. His mission is to use technology, creativity, and continuous learning to solve real-world problems,
                empower businesses, and contribute to Africa's digital transformation.
                My perspective. Matembo Dev is still building his journey. He isn't someone who has figured everything out yet; he is someone actively
                investing in becoming the developer, entrepreneur, and innovator he envisions.
                And perhaps the most important thing: He doesn't just want to learn technology. He wants to build something meaningful with it
              </p>
            </div>
          </div>
        </section>

        {/* 2. Our Story */}
        <section className="border-t border-[#E7E5E4] py-12 sm:py-16 lg:py-24">
          <div className="grid gap-10 md:grid-cols-12 md:gap-12">
            <div className="md:col-span-5">
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#475569]">
                Our Story
              </p>
              <h2
                className="mt-5 max-w-[16ch] text-3xl font-semibold leading-[1.2] sm:text-4xl lg:text-[2.75rem]"
                style={{ fontWeight: 600, lineHeight: 1.2 }}
              >
                Embracing Technology To Elevate Business
              </h2>
            </div>

            <div className="md:col-span-6 md:col-start-7">
              <p className="max-w-[65ch] text-base leading-[1.75] text-[#475569] sm:text-lg">
                At Matembo Tech, we focus on building solutions that solve real
                problems using AI and automation. The goal is clear. Help
                businesses scale with systems that work in real conditions, not
                demos. We design with intent and build with discipline. Every
                decision ties back to performance, usability, and impact. We
                avoid complexity that does not add value. We ship fast, but we
                keep standards high.
              </p>
              <p className="mt-6 max-w-[65ch] text-base leading-[1.75] text-[#475569] sm:text-lg">
                We work where design meets engineering. We build products that
                are clean, usable, and reliable. Every interface serves a
                purpose. Every function supports a clear outcome. We treat
                design and development as one process, not separate steps. That
                alignment leads to systems that scale, stay maintainable, and
                perform under load. The result is software that solves real
                needs and remains stable over time.
              </p>
            </div>
          </div>
        </section>

        {/* 3. Numbers */}
        <section className="border-t border-[#E7E5E4] py-12 sm:py-16 lg:py-24">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#475569]">
            Numbers
          </p>

          <dl className="mt-10 grid grid-cols-2 md:grid-cols-4">
            {companyStats.map((stat, index) => (
              <div
                key={stat.label}
                className={`border-t border-[#E7E5E4] py-8 sm:px-6 sm:py-10 ${index > 0 ? "sm:border-l" : ""
                  }`}
              >
                <dd className="text-4xl font-semibold leading-none sm:text-5xl">
                  {stat.value}
                </dd>
                <dt className="mt-3 text-sm leading-snug text-[#475569]">
                  {stat.label}
                </dt>
              </div>
            ))}
          </dl>
        </section>

        {/* 4. Vision */}
        <section className="border-t border-[#E7E5E4] py-12 sm:py-16 lg:py-24">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#475569]">
            Vision
          </p>

          <div className="mt-10 border-t border-[#E7E5E4]">
            {visions.map((vision, index) => (
              <article
                key={vision.title}
                className="grid gap-4 border-b border-[#E7E5E4] py-8 md:grid-cols-12 md:gap-8 md:py-10"
              >
                <span className="text-sm font-semibold text-[#E8A58F] md:col-span-1">
                  0{index + 1}
                </span>
                <h3
                  className="text-xl font-semibold leading-snug md:col-span-4"
                  style={{ fontWeight: 600, lineHeight: 1.3 }}
                >
                  {vision.title}
                </h3>
                <p className="max-w-[60ch] text-base leading-[1.75] text-[#475569] md:col-span-6 md:col-start-7">
                  {vision.body}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* 5. Skills */}
        <section className="border-t border-[#E7E5E4] py-12 sm:py-16 lg:py-24">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#475569]">
            Skills
          </p>

          <div className="mt-10 grid gap-14 md:grid-cols-2 md:gap-16">
            <div>
              <h3
                className="text-lg font-semibold"
                style={{ fontWeight: 600, lineHeight: 1.3 }}
              >
                Programming
              </h3>
              <ul className="mt-5 border-t border-[#E7E5E4]">
                {programmingSkills.map((skill) => (
                  <li
                    key={skill}
                    className="border-b border-[#E7E5E4] py-3 text-base text-[#475569]"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3
                className="text-lg font-semibold"
                style={{ fontWeight: 600, lineHeight: 1.3 }}
              >
                Graphics
              </h3>
              <ul className="mt-5 border-t border-[#E7E5E4]">
                {graphicsSkills.map((skill) => (
                  <li
                    key={skill}
                    className="border-b border-[#E7E5E4] py-3 text-base text-[#475569]"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-20">
            <h3 className="text-sm font-semibold uppercase tracking-[0.22em] text-[#475569]">
              Expertise
            </h3>

            <div className="mt-6 border-t border-[#E7E5E4]">
              {expertiseGroups.map((group) => (
                <div
                  key={group.title}
                  className="grid gap-4 border-b border-[#E7E5E4] py-6 md:grid-cols-12 md:gap-8"
                >
                  <h4
                    className="text-base font-semibold leading-snug md:col-span-3"
                    style={{ fontWeight: 600, lineHeight: 1.35 }}
                  >
                    {group.title}
                  </h4>

                  <dl className="grid gap-x-10 gap-y-2 md:col-span-9 sm:grid-cols-2">
                    {group.items.map(([label, level]) => (
                      <div
                        key={label}
                        className="flex items-baseline justify-between gap-4 py-1"
                      >
                        <dt className="text-base text-[#475569]">{label}</dt>
                        <dd className="shrink-0 text-sm text-[#64748B]">
                          {level}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Our Journey */}
        <section className="border-t border-[#E7E5E4] py-12 sm:py-16 lg:py-24">
          <h2
            className="text-center text-3xl font-semibold uppercase sm:text-4xl"
            style={{
              fontWeight: 600,
              lineHeight: 1.15,
              letterSpacing: "-0.02em",
            }}
          >
            Our Journey
          </h2>

          <div className="mt-12 border-t border-[#E7E5E4]">
            {timeline.map((item) => (
              <article
                key={item.date}
                className="group grid gap-3 border-b border-[#E7E5E4] py-7 md:grid-cols-12 md:gap-8 md:py-8"
              >
                <time className="text-sm uppercase tracking-[0.14em] text-[#64748B] transition-colors duration-200 md:col-span-2 md:group-hover:text-[#E8A58F]">
                  {item.date}
                </time>

                <div className="md:col-span-4">
                  <h3
                    className="text-lg font-semibold leading-snug"
                    style={{ fontWeight: 600, lineHeight: 1.3 }}
                  >
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#E8A58F]">{item.tech}</p>
                </div>

                <p className="max-w-[60ch] text-base leading-[1.75] text-[#475569] md:col-span-6">
                  {item.desc}
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* 7. Closing band */}
      <section className="w-full bg-[#0F172A] py-12 text-white sm:py-16 lg:py-24">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-white/60">
            Ready to scale your vision?
          </p>
          <h2
            className="mt-6 max-w-[18ch] text-3xl font-semibold leading-[1.15] sm:text-4xl lg:text-5xl"
            style={{ fontWeight: 600, lineHeight: 1.15 }}
          >
            Let&apos;s Build Something Extraordinary Together
          </h2>
          <Link
            href="/contact"
            className="mt-6 inline-flex min-h-11 items-center border-b border-[#E8A58F] pb-1 text-base text-white transition-colors hover:text-[#E8A58F]"
          >
            Start a project
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
