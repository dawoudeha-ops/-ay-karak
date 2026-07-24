import React, { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X, Globe } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { motion, AnimatePresence } from "framer-motion";

export const Header = () => {
  const { t, lang, setLang } = useApp();
  const [open, setOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const location = useLocation();

  const nav = [
    { to: "/", label: t.nav.home },
    { to: "/menu", label: t.nav.menu },
    { to: "/gallery", label: t.nav.gallery },
    { to: "/about", label: t.nav.about },
    { to: "/contact", label: t.nav.contact },
  ];

  const isHome = location.pathname === "/";

  return (
    <header
      data-testid="site-header"
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 ${isHome ? "bg-transparent" : "glass-strong"}`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-4 flex items-center justify-between">
        <Link to="/" data-testid="header-logo" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-full border border-[var(--gold)]/60 flex items-center justify-center bg-black/40">
            <span className="text-gold font-display text-xl leading-none">ك</span>
          </div>
          <div className="flex flex-col leading-tight">
            <span className="font-display text-lg text-cream tracking-wide">ÇAY KARAK</span>
            <span className="text-[10px] text-gold tracking-[0.35em] uppercase">Cafe</span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-10">
          {nav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              data-testid={`nav-${n.to.replace("/", "") || "home"}`}
              className={({ isActive }) =>
                `text-sm tracking-wider transition-colors ${isActive ? "text-gold" : "text-cream/80 hover:text-gold"}`
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <div className="relative">
            <button
              data-testid="lang-toggle"
              onClick={() => setLangOpen((v) => !v)}
              className="flex items-center gap-2 px-3 py-2 rounded-full glass text-sm text-cream hover:text-gold"
            >
              <Globe size={16} />
              <span className="tracking-widest">{lang.toUpperCase()}</span>
            </button>
            <AnimatePresence>
              {langOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="absolute end-0 mt-2 min-w-[140px] glass-strong rounded-xl overflow-hidden"
                >
                  {Object.keys(translations_static).map((k) => (
                    <button
                      key={k}
                      data-testid={`lang-option-${k}`}
                      onClick={() => { setLang(k); setLangOpen(false); }}
                      className={`w-full text-start px-4 py-2 text-sm hover:bg-[var(--gold)]/10 ${lang === k ? "text-gold" : "text-cream"}`}
                    >
                      {translations_static[k]}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <button
            data-testid="mobile-menu-toggle"
            className="lg:hidden text-cream"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <Menu />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-brown-deep/95 backdrop-blur-xl lg:hidden"
          >
            <div className="flex justify-end p-6">
              <button data-testid="mobile-menu-close" onClick={() => setOpen(false)} className="text-cream">
                <X />
              </button>
            </div>
            <nav className="flex flex-col items-center gap-8 mt-12">
              {nav.map((n) => (
                <Link
                  key={n.to}
                  to={n.to}
                  data-testid={`mobile-nav-${n.to.replace("/", "") || "home"}`}
                  onClick={() => setOpen(false)}
                  className="font-display text-3xl text-cream hover:text-gold"
                >
                  {n.label}
                </Link>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

const translations_static = { en: "English", tr: "Türkçe", ar: "العربية" };
