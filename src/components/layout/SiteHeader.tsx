import { useState } from "react";
import { Link, NavLink } from "react-router";
import { Menu, Moon, Sun, X } from "lucide-react";
import { site } from "../../content";
import { useTheme } from "../../lib/theme";

export const NAV_ITEMS = [
  { to: "/", label: "Home", end: true },
  { to: "/explorer", label: "Explorer" },
  { to: "/methodology", label: "How to Use" },
  { to: "/references", label: "Sources" },
  { to: "/about", label: "About" },
];

export function Logo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="8" fill="#f8ece5" />
      <path d="M5 25 L13 12 L16 15 L19 12 L27 25 Z" fill="#c4673e" />
      <path d="M10.5 9 C12.5 6 14.5 8 16 5.8 C17.5 8 19.5 6 21.5 9" stroke="#6f8f78" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [theme, toggleTheme] = useTheme();
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-full px-3.5 py-1.5 text-[14px] transition-colors ${
      isActive ? "bg-white/15 font-medium text-white" : "text-white/75 hover:bg-white/10 hover:text-white"
    }`;

  return (
    <header className="sticky top-0 z-40 bg-header text-white">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:text-text">
        Skip to content
      </a>
      <div className="container-wide flex h-15 items-center gap-2 py-3 sm:gap-4">
        <Link to="/" className="flex items-center gap-2.5">
          <Logo className="h-8 w-8" />
          {/* Slightly smaller on phones so the title stays on one line beside the buttons. */}
          <span className="font-serif text-[15.5px] leading-tight font-semibold tracking-tight sm:text-[18px]">{site.title}</span>
        </Link>
        <nav aria-label="Main" className="ml-auto hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={linkClass}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          aria-pressed={theme === "dark"}
          className="ml-auto inline-flex h-9 w-9 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/10 hover:text-white md:ml-1"
        >
          {theme === "dark" ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
        </button>
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
        </button>
      </div>
      {open && (
        <nav aria-label="Main" className="border-t border-white/15 md:hidden">
          <div className="container-wide flex flex-col gap-1 py-3">
            {NAV_ITEMS.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end} className={linkClass} onClick={() => setOpen(false)}>
                {n.label}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
