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
      <header className="sticky top-0 z-50 w-full bg-surface border-b border-border shadow-soft">
        <div className="relative flex items-center justify-between px-5 h-16 max-w-7xl mx-auto">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <span className="text-foreground font-bold text-base tracking-tight">
              Matembo<span className="text-accent">Tech</span>
            </span>
          </Link>

          {/* Nav links */}
          <div className="hidden md:flex items-center gap-4">
            <NavLink href="/">Home</NavLink>
            <NavLink href="/about">About</NavLink>
            <NavLink href="/services">Services</NavLink>

            {/* Portfolio Dropdown */}
            <div className="relative" ref={portfolioRef}>
              <button
                onClick={() => setPortfolioOpen(!portfolioOpen)}
                className="relative px-3 py-2.5 text-sm font-semibold transition-colors duration-200 text-muted hover:text-foreground cursor-pointer flex items-center gap-1"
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
          <div className="flex items-center gap-2">
            <BookCallButton className="px-4 py-1.5 bg-accent hover:bg-accent-strong text-white font-bold block mx-auto md:mx-0 rounded-full transition-colors duration-300 cursor-pointer text-sm" />

            {/* Hamburger */}
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden w-8 h-8 flex items-center justify-center rounded-lg hover:bg-surface-muted text-muted hover:text-foreground transition-colors cursor-pointer"
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* ── Mobile Sidebar ── */}
      {/* Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-[90] bg-foreground/40 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <nav
        className={`md:hidden fixed top-0 left-0 h-full w-72 z-[100] flex flex-col bg-surface border-r border-border shadow-lift transform transition-transform duration-300 ease-in-out
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        <div className="flex items-center justify-between p-5 border-b border-border">
          <Link
            href="/"
            className="flex items-center gap-2"
            onClick={() => setMobileOpen(false)}
          >
            <div className="w-7 h-7 rounded-lg bg-accent-soft border border-accent/30 flex items-center justify-center">
              <span className="text-accent text-xs font-bold">M</span>
            </div>
            <span className="text-foreground font-bold text-base tracking-tight">
              Matembo<span className="text-accent">Tech</span>
            </span>
          </Link>
          <button
            onClick={() => setMobileOpen(false)}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-surface-muted text-muted hover:text-foreground transition-colors"
            aria-label="Close menu"
          >
            <X size={16} />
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
              className="w-full flex items-center justify-between px-3 py-2.5 text-sm font-semibold transition-colors duration-200 text-muted hover:text-foreground rounded-lg hover:bg-surface-muted cursor-pointer"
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
                    className="flex items-center px-3 py-2.5 text-sm text-muted-strong hover:text-foreground hover:bg-surface-muted rounded-lg transition-colors cursor-pointer w-full text-left"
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

          {token && (
            <>
              <div className="h-px bg-border my-2" />
              <Link
                href="/profile"
                className="flex items-center gap-2.5 px-3 py-2.5 text-sm text-muted-strong hover:text-foreground hover:bg-surface-muted rounded-lg transition-colors"
                onClick={() => setMobileOpen(false)}
              >
                <User size={15} className="text-accent" /> Profile
              </Link>
              <Link
                href="/settings"
                className="flex items-center gap-2.5 px-3 py-2.5 text-sm text-muted-strong hover:text-foreground hover:bg-surface-muted rounded-lg transition-colors"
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
              className="w-full py-2.5 text-center text-muted-strong border border-border rounded-lg text-sm font-semibold hover:bg-surface-muted transition-colors"
              onClick={() => setMobileOpen(false)}
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="w-full py-2.5 text-center bg-accent text-white rounded-lg text-sm font-semibold hover:bg-accent-strong transition-colors"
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
              className="w-full flex items-center justify-center gap-2 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors font-semibold"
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
