"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavLinkProps = {
  href: string;
  children: React.ReactNode;
  onClick?: () => void;
};

export default function NavLink({ href, children, onClick }: NavLinkProps) {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <Link
      href={href}
      onClick={onClick}
      className={`relative flex min-h-11 w-full items-center rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors duration-200 lg:w-auto
        ${isActive ? "text-accent" : "text-muted hover:text-foreground"}
      `}
    >
      {children}
      {isActive && (
        <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-accent" />
      )}
    </Link>
  );
}
