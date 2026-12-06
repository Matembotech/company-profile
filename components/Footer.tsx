"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Facebook,
  Instagram,
  Linkedin,
  Github,
  ArrowRight,
  ChevronDown,
} from "lucide-react";

export default function Footer() {
  const [projectsOpen, setProjectsOpen] = useState(false);

  const headingClass = "text-lg font-bold text-foreground";
  const linkClass =
    "inline-flex min-h-11 min-w-11 items-center text-muted-strong transition-colors hover:text-accent";

  return (
    <footer className="border-t border-border bg-surface-muted px-4 pb-8 pt-12 text-sm text-foreground sm:px-6 sm:pt-16 lg:px-8">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
        {/* Brand Section */}
        <div className="sm:col-span-2 lg:col-span-1">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center font-bold text-xl">
              <Image
                src="/matembo logo.jpg"
                alt="Logo"
                width={30}
                height={30}
                className="rounded-full"
              />
            </div>
            <span className="text-[18px] font-bold tracking-tight text-foreground">
              Matembo Tech
            </span>
          </div>
          <p className="mb-8 max-w-md text-muted-strong">
            Building intelligent automation systems that streamline operations
            and drive business growth.
          </p>
          <div className="flex flex-wrap gap-3">
            {[
              {
                href: "https://www.facebook.com/MatemboTech",
                label: "Facebook",
                Icon: Facebook,
              },
              {
                href: "https://www.instagram.com/matembo_dev/",
                label: "Instagram",
                Icon: Instagram,
              },
              {
                href: "https://www.linkedin.com/in/ibrahim-abdulrahman-maulid-458211368/",
                label: "LinkedIn",
                Icon: Linkedin,
              },
              {
                href: "https://github.com/Matembotech",
                label: "GitHub",
                Icon: Github,
              },
            ].map(({ href, label, Icon }) => (
              <Link
                key={label}
                href={href}
                target="_blank"
                aria-label={label}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface text-muted-strong transition-colors duration-300 hover:border-accent hover:bg-accent hover:text-white"
              >
                <Icon size={18} />
              </Link>
            ))}
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className={headingClass}>Quick Links</h4>
          <div className="w-8 h-[3px] bg-accent rounded-full mb-7 mt-3" />
          <ul className="flex flex-col gap-1 text-muted-strong">
            <li>
              <Link href="/" className={linkClass}>
                Home
              </Link>
            </li>
            <li>
              <Link href="/about" className={linkClass}>
                About
              </Link>
            </li>
            <li>
              <Link href="/services" className={linkClass}>
                Services
              </Link>
            </li>
            <li>
              <div>
                <button
                  onClick={() => setProjectsOpen(!projectsOpen)}
                  className={`flex min-h-11 w-full items-center gap-1.5 text-left ${linkClass}`}
                  aria-expanded={projectsOpen}
                >
                  Projects
                  <ChevronDown
                    size={14}
                    className={`transition-transform duration-200 ${projectsOpen ? "rotate-180" : ""}`}
                  />
                </button>
                {projectsOpen && (
                  <ul className="ml-2 mt-1 flex flex-col gap-1 border-l border-border pl-3">
                    <li>
                      <Link
                        href="/portfolio/website-design"
                        className="inline-flex min-h-11 items-center text-sm text-muted transition-colors hover:text-accent"
                      >
                        Web Designs
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/portfolio/app-design"
                        className="inline-flex min-h-11 items-center text-sm text-muted transition-colors hover:text-accent"
                      >
                        App Designs
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/portfolio/graphics-design"
                        className="inline-flex min-h-11 items-center text-sm text-muted transition-colors hover:text-accent"
                      >
                        Graphics Designs
                      </Link>
                    </li>
                  </ul>
                )}
              </div>
            </li>
            <li>
              <Link href="/contact" className={linkClass}>
                Contact
              </Link>
            </li>
          </ul>
        </div>

        {/* Resources */}
        <div>
          <h4 className={headingClass}>Resources</h4>
          <div className="w-8 h-[3px] bg-accent rounded-full mb-7 mt-3" />
          <ul className="flex flex-col gap-1 text-muted-strong">
            <li>
              <Link href="#" className={linkClass}>
                Workflows
              </Link>
            </li>
            <li>
              <Link href="#" className={linkClass}>
                AI Tools
              </Link>
            </li>
            <li>
              <Link href="/#faq" className={linkClass}>
                FAQ
              </Link>
            </li>
          </ul>
        </div>

        {/* Legal */}
        <div>
          <h4 className={headingClass}>Legal</h4>
          <div className="w-8 h-[3px] bg-accent rounded-full mb-7 mt-3" />
          <ul className="flex flex-col gap-1 text-muted-strong">
            <li>
              <Link href="/privacy-policy" className={linkClass}>
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms-and-conditions" className={linkClass}>
                Terms &amp; Conditions
              </Link>
            </li>
          </ul>
        </div>

        {/* Newsletter Section */}
        <div>
          <h4 className={headingClass}>Newsletter</h4>
          <div className="w-8 h-[3px] bg-accent rounded-full mb-7 mt-3" />
          <p className="text-muted-strong mb-6">
            Get updates on AI automation tips.
          </p>
          <div className="relative mb-4">
            <input
              type="email"
              placeholder="Your email"
              aria-label="Email address"
              className="w-full rounded-lg border border-border bg-surface px-4 py-3 text-base text-foreground transition-colors placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </div>
          <button className="mb-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-accent py-3 font-bold text-white transition-colors hover:bg-accent-strong">
            Subscribe <ArrowRight size={16} />
          </button>
          <label
            htmlFor="terms"
            className="flex min-h-11 cursor-pointer flex-wrap items-center gap-x-2 gap-y-1 py-1 text-xs text-muted-strong"
          >
            <input
              type="checkbox"
              id="terms"
              className="h-5 w-5 shrink-0 accent-accent"
            />
            <span>
              I agree to the{" "}
              <Link
                href="/terms-and-conditions"
                className="inline-flex min-h-11 min-w-11 items-center justify-center text-accent hover:underline"
              >
                Terms
              </Link>
            </span>
          </label>
        </div>
      </div>

      {/* Copyright */}
      <div className="mx-auto mt-12 flex max-w-7xl flex-col items-center justify-between gap-4 border-t border-border pt-8 text-xs text-muted sm:mt-16 sm:flex-row sm:pt-10">
        <p>© {new Date().getFullYear()} Matembo Tech. All rights reserved.</p>
        <div className="flex gap-4">
          <Link
            href="/privacy-policy"
            className="inline-flex min-h-11 min-w-11 items-center justify-center transition-colors hover:text-accent"
          >
            Privacy
          </Link>
          <Link
            href="/terms-and-conditions"
            className="inline-flex min-h-11 min-w-11 items-center justify-center transition-colors hover:text-accent"
          >
            Terms
          </Link>
        </div>
      </div>
    </footer>
  );
}
