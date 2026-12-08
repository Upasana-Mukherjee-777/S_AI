import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Globe, Landmark, Menu, X, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { LANGUAGES, useLanguage, type AppLanguage } from "@/lib/i18n";

export default function Header() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const { lang, setLang, t } = useLanguage();

  const navLinks = [
    { to: "/", label: t("navHome"), testid: "header-nav-link-home" },
    { to: "/find-schemes", label: t("navFind"), testid: "header-nav-link-find" },
    { to: "/visual-guide", label: t("navVisualGuide"), testid: "header-nav-link-visual" },
    { to: "/assistant", label: t("navAssistant"), testid: "header-nav-link-assistant" },
    { to: "/schemes", label: t("navBrowse"), testid: "header-nav-link-browse" },
    { to: "/demo-profiles", label: t("navDemo"), testid: "header-nav-link-demo" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur print:hidden">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" data-testid="header-nav-logo" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Landmark className="h-5 w-5" aria-hidden />
          </span>
          <span className="leading-tight">
            <span className="block font-heading text-lg font-bold tracking-tight text-slate-900">
              Sahayak AI
            </span>
            <span className="hidden text-xs text-slate-500 sm:block">Government Welfare Scheme Advisor</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {navLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              data-testid={l.testid}
              aria-current={pathname === l.to ? "page" : undefined}
              className={cn(
                "rounded-md px-2.5 py-2 text-sm font-medium transition-colors duration-150",
                pathname === l.to
                  ? "bg-teal-50 text-teal-700"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
              )}
            >
              {l.label}
            </Link>
          ))}

          {/* Language Switcher */}
          <label className="ml-1 inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700">
            <Globe className="h-3.5 w-3.5 text-teal-700" aria-hidden />
            <span className="sr-only">Language</span>
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as AppLanguage)}
              aria-label="Select website language"
              data-testid="language-selector"
              className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeLabel}
                </option>
              ))}
            </select>
          </label>

          <Link
            to="/admin"
            data-testid="header-nav-link-admin"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "ml-1 gap-1.5",
            )}
          >
            <ShieldCheck className="h-4 w-4" aria-hidden />
            {t("navAdmin")}
          </Link>
        </nav>

        {/* Mobile language + menu toggle */}
        <div className="flex items-center gap-2 lg:hidden">
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value as AppLanguage)}
            aria-label="Select website language"
            data-testid="language-selector-mobile"
            className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-800"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.nativeLabel}
              </option>
            ))}
          </select>
          <button
            type="button"
            data-testid="header-mobile-menu-button"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
            className="rounded-md p-2 text-slate-700 hover:bg-slate-100"
          >
            {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      {open && (
        <nav aria-label="Mobile" className="border-t border-slate-200 bg-white px-4 pb-4 pt-2 lg:hidden">
          {navLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              data-testid={`${l.testid}-mobile`}
              onClick={() => setOpen(false)}
              className={cn(
                "block rounded-md px-3 py-2 text-sm font-medium",
                pathname === l.to ? "bg-teal-50 text-teal-700" : "text-slate-700 hover:bg-slate-100",
              )}
            >
              {l.label}
            </Link>
          ))}
          <Link
            to="/admin"
            data-testid="header-nav-link-admin-mobile"
            onClick={() => setOpen(false)}
            className="block rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            {t("navAdmin")}
          </Link>
        </nav>
      )}
    </header>
  );
}
