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
  const linkClass = "text-muted-strong hover:text-accent transition-colors";

  return (
    <footer className="bg-surface-muted text-foreground pt-12 sm:pt-16 pb-8 px-4 sm:px-8 md:px-16 border-t border-border text-sm">
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 sm:gap-10 lg:gap-8">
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
          <p className="text-muted-strong mb-10">
            Building intelligent automation systems that streamline operations
            and drive business growth.
          </p>
          <div className="flex gap-4 mt-4">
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
                className="w-10 h-10 rounded-full bg-surface border border-border text-muted-strong flex items-center justify-center hover:bg-accent hover:border-accent hover:text-white transition-colors duration-300"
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
          <ul className="flex flex-col gap-5 text-muted-strong">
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
                  className={`flex items-center gap-1.5 ${linkClass} cursor-pointer w-full text-left`}
                  aria-expanded={projectsOpen}
                >
                  Projects
                  <ChevronDown
                    size={14}
                    className={`transition-transform duration-200 ${projectsOpen ? "rotate-180" : ""}`}
                  />
                </button>
                {projectsOpen && (
                  <ul className="mt-3 ml-2 flex flex-col gap-3 border-l border-border pl-3">
                    <li>
                      <Link
                        href="/portfolio/website-design"
                        className="text-muted hover:text-accent transition-colors text-sm"
                      >
                        Web Designs
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/portfolio/app-design"
                        className="text-muted hover:text-accent transition-colors text-sm"
                      >
                        App Designs
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/portfolio/graphics-design"
                        className="text-muted hover:text-accent transition-colors text-sm"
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
          <ul className="flex flex-col gap-5 text-muted-strong">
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
          <ul className="flex flex-col gap-5 text-muted-strong">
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
              className="w-full bg-surface border border-border rounded-lg py-3 px-4 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-colors text-foreground placeholder:text-muted"
            />
          </div>
          <button className="w-full bg-accent hover:bg-accent-strong text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-colors mb-4 cursor-pointer">
            Subscribe <ArrowRight size={16} />
          </button>
          <div className="flex items-start gap-2">
            <input
              type="checkbox"
              id="terms"
              className="mt-1 accent-accent"
            />
            <label htmlFor="terms" className="text-xs text-muted-strong">
              I agree to the{" "}
              <Link href="#" className="text-accent hover:underline">
                Terms
              </Link>
            </label>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="max-w-7xl mx-auto mt-20 sm:mt-28 pt-8 sm:pt-10 border-t border-border flex flex-col sm:flex-row justify-between items-center gap-4 text-muted text-xs">
        <p>© {new Date().getFullYear()} Matembo Tech. All rights reserved.</p>
        <div className="flex gap-6">
          <Link href="/privacy-policy" className="hover:text-accent transition-colors">
            Privacy
          </Link>
          <Link
            href="/terms-and-conditions"
            className="hover:text-accent transition-colors"
          >
            Terms
          </Link>
        </div>
      </div>
    </footer>
  );
}
