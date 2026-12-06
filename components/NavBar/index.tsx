"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/context/AuthContext";
import { Avatar } from "reshaped";
import { useState, useRef, useEffect } from "react";
import { User, Settings, LogOut, Menu, X } from "lucide-react";
import LogoutModal from "../Auth/LogoutModal";
import NavLink from "../NavLink";
import BookCallButton from "../BookCallButton";

const portfolioLinks = [
  { href: "/portfolio/website-design", label: "Website Designs" },
  { href: "/portfolio/app-design", label: "App Designs" },
  { href: "/portfolio/graphics-design", label: "Graphics Designs" },
];

export default function NavBar() {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const { token, user, signout } = useAuth();

  // Portfolio dropdown state (desktop)
  const [portfolioOpen, setPortfolioOpen] = useState(false);
  const portfolioRef = useRef<HTMLDivElement>(null);

  // Portfolio accordion state (mobile sidebar — separate to avoid outside-click conflict)
  const [mobilePortfolioOpen, setMobilePortfolioOpen] = useState(false);

  // Close portfolio dropdown on outside click
  useEffect(() => {
    function handlePortfolioClickOutside(event: MouseEvent) {
      if (
        portfolioRef.current &&
        !portfolioRef.current.contains(event.target as Node)
      ) {
        setPortfolioOpen(false);
      }
    }
    document.addEventListener("mousedown", handlePortfolioClickOutside);
    return () =>
      document.removeEventListener("mousedown", handlePortfolioClickOutside);
  }, []);

  // Lock the page and support Escape while the mobile menu is open.
  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  const handleConfirmLogout = () => {
    setLogoutOpen(false);
    signout();
  };

  const goToPortfolio = (href: string) => {
    router.push(href);
    setMobileOpen(false);
    setMobilePortfolioOpen(false);
  };

  return (
    <>
      {/* ── Main Navbar ── */}
      <header className="sticky top-0 z-50 w-full border-b border-border bg-surface shadow-soft">
        <div className="relative mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <Link
            href="/"
            className="group inline-flex min-h-11 shrink-0 items-center gap-2"
          >
            <span className="text-base font-bold tracking-tight text-foreground">
              Matembo<span className="text-accent">Tech</span>
            </span>
          </Link>

          {/* Nav links */}
          <div className="hidden items-center gap-1 lg:flex">
            <NavLink href="/">Home</NavLink>
            <NavLink href="/about">About</NavLink>
            <NavLink href="/services">Services</NavLink>

            {/* Portfolio Dropdown */}
            <div className="relative" ref={portfolioRef}>
              <button
                onClick={() => setPortfolioOpen(!portfolioOpen)}
                className="relative flex min-h-11 cursor-pointer items-center gap-1 rounded-lg px-3 py-2.5 text-sm font-semibold text-muted transition-colors duration-200 hover:bg-surface-muted hover:text-foreground"
                aria-expanded={portfolioOpen}
                aria-haspopup="true"
              >
                Projects
                <svg
                  className={`w-3 h-3 transition-transform duration-200 ${portfolioOpen ? "rotate-180" : ""}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {portfolioOpen && (
                <div className="absolute left-0 mt-2 w-56 rounded-xl shadow-lift bg-surface border border-border overflow-hidden z-[60] animate-in fade-in zoom-in-95 duration-150">
                  <div className="p-1.5">
                    {portfolioLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setPortfolioOpen(false)}
                        className="flex items-center px-3 py-2.5 text-sm text-muted-strong hover:bg-surface-muted hover:text-foreground rounded-lg transition-colors"
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <NavLink href="/contact">Contact</NavLink>
          </div>

          {/* Right side */}
          <div className="flex shrink-0 items-center gap-2">
            <BookCallButton className="hidden min-h-11 cursor-pointer rounded-full bg-accent px-3 py-2.5 text-xs font-bold text-white transition-colors duration-300 hover:bg-accent-strong min-[320px]:block sm:px-4 sm:text-sm" />

            {/* Hamburger */}
            <button
              onClick={() => setMobileOpen(true)}
              className="flex h-11 w-11 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-muted hover:text-foreground lg:hidden"
              aria-label="Open menu"
              aria-expanded={mobileOpen}
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* ── Mobile Sidebar ── */}
      {/* Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-[90] bg-foreground/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <nav
        aria-label="Mobile navigation"
        aria-hidden={!mobileOpen}
        inert={!mobileOpen}
        className={`fixed left-0 top-0 z-[100] flex h-full w-[min(18rem,85vw)] flex-col border-r border-border bg-surface shadow-lift transition-transform duration-300 ease-in-out lg:hidden
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        <div className="flex items-center justify-between p-5 border-b border-border">
          <Link
            href="/"
            className="flex min-h-11 items-center gap-2"
            onClick={() => setMobileOpen(false)}
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-accent/30 bg-accent-soft">
              <span className="text-xs font-bold text-accent">M</span>
            </div>
            <span className="text-base font-bold tracking-tight text-foreground">
              Matembo<span className="text-accent">Tech</span>
            </span>
          </Link>
          <button
            onClick={() => setMobileOpen(false)}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        {token && user && (
          <div className="px-4 py-4 border-b border-border">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-muted border border-border">
              <Avatar
                initials={user?.firstName?.[0]}
                src={user?.image}
                size={9}
                className="w-8 h-8"
              />
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-semibold text-foreground truncate">
                  {user?.firstName} {user?.lastName}
                </span>
                <span className="text-[11px] text-muted truncate">
                  {user?.email}
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="flex-1 flex flex-col p-4 gap-1 overflow-y-auto">
          {/* Main Navigation Links */}
          <NavLink href="/" onClick={() => setMobileOpen(false)}>
            Home
          </NavLink>
          <NavLink href="/about" onClick={() => setMobileOpen(false)}>
            About
          </NavLink>
          <NavLink href="/services" onClick={() => setMobileOpen(false)}>
            Services
          </NavLink>

          {/* Portfolio Accordion */}
          <div>
            <button
              onClick={() => setMobilePortfolioOpen(!mobilePortfolioOpen)}
              className="flex min-h-11 w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold text-muted transition-colors duration-200 hover:bg-surface-muted hover:text-foreground"
              aria-expanded={mobilePortfolioOpen}
            >
              Projects
              <svg
                className={`w-3 h-3 transition-transform duration-200 ${mobilePortfolioOpen ? "rotate-180" : ""}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            {mobilePortfolioOpen && (
              <div className="ml-3 mt-1 flex flex-col gap-0.5">
                {portfolioLinks.map((link) => (
                  <button
                    key={link.href}
                    onClick={() => goToPortfolio(link.href)}
                    className="flex min-h-11 w-full cursor-pointer items-center rounded-lg px-3 py-2.5 text-left text-sm text-muted-strong transition-colors hover:bg-surface-muted hover:text-foreground"
                  >
                    {link.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <NavLink href="/contact" onClick={() => setMobileOpen(false)}>
            Contact
          </NavLink>

          <div className="mt-3 border-t border-border pt-3">
            <BookCallButton
              onClick={() => setMobileOpen(false)}
              className="w-full cursor-pointer rounded-full bg-accent px-4 py-2.5 text-sm font-bold text-white transition-colors duration-300 hover:bg-accent-strong"
            />
          </div>

          {token && (
            <>
              <div className="h-px bg-border my-2" />
              <Link
                href="/profile"
                className="flex min-h-11 items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-muted-strong transition-colors hover:bg-surface-muted hover:text-foreground"
                onClick={() => setMobileOpen(false)}
              >
                <User size={15} className="text-accent" /> Profile
              </Link>
              <Link
                href="/settings"
                className="flex min-h-11 items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-muted-strong transition-colors hover:bg-surface-muted hover:text-foreground"
                onClick={() => setMobileOpen(false)}
              >
                <Settings size={15} className="text-accent" /> Settings
              </Link>
            </>
          )}
        </div>

        {!token && (
          <div className="p-4 border-t border-border flex flex-col gap-2">
            <Link
              href="/signin"
              className="min-h-11 w-full rounded-lg border border-border py-2.5 text-center text-sm font-semibold text-muted-strong transition-colors hover:bg-surface-muted"
              onClick={() => setMobileOpen(false)}
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="min-h-11 w-full rounded-lg bg-accent py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
              onClick={() => setMobileOpen(false)}
            >
              Get started
            </Link>
          </div>
        )}

        {token && (
          <div className="p-4 border-t border-border">
            <button
              onClick={() => {
                setMobileOpen(false);
                setLogoutOpen(true);
              }}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
            >
              <LogOut size={15} /> Sign out
            </button>
          </div>
        )}
      </nav>

      <LogoutModal
        isOpen={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </>
  );
}
