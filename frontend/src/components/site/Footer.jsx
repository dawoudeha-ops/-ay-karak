import React from "react";
import { Link } from "react-router-dom";
import { Instagram, Facebook, Twitter, MapPin, Phone, Mail, Clock } from "lucide-react";
import { useApp } from "@/context/AppContext";

export const Footer = () => {
  const { t, settings, localName } = useApp();
  return (
    <footer className="relative bg-brown-deep border-t border-white/5 mt-24">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full border border-[var(--gold)]/60 flex items-center justify-center">
              <span className="text-gold font-display text-xl">ك</span>
            </div>
            <div>
              <div className="font-display text-cream text-lg">ÇAY KARAK</div>
              <div className="text-[10px] text-gold tracking-[0.35em] uppercase">Cafe</div>
            </div>
          </div>
          <p className="text-cream/60 text-sm leading-relaxed">
            {localName(settings?.about) || t.hero.subtitle}
          </p>
        </div>

        <div>
          <h4 className="text-gold text-xs tracking-[0.3em] uppercase mb-5">{t.nav.menu}</h4>
          <ul className="space-y-3 text-sm text-cream/70">
            <li><Link data-testid="footer-menu" to="/menu" className="hover:text-gold">{t.nav.menu}</Link></li>
            <li><Link data-testid="footer-gallery" to="/gallery" className="hover:text-gold">{t.nav.gallery}</Link></li>
            <li><Link data-testid="footer-about" to="/about" className="hover:text-gold">{t.nav.about}</Link></li>
            <li><Link data-testid="footer-contact" to="/contact" className="hover:text-gold">{t.nav.contact}</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-gold text-xs tracking-[0.3em] uppercase mb-5">{t.sections.contact}</h4>
          <ul className="space-y-3 text-sm text-cream/70">
            <li className="flex items-start gap-2"><MapPin size={16} className="text-gold mt-0.5" /> {localName(settings?.address)}</li>
            <li className="flex items-center gap-2"><Phone size={16} className="text-gold" /> {settings?.phone}</li>
            <li className="flex items-center gap-2"><Mail size={16} className="text-gold" /> {settings?.email}</li>
            <li className="flex items-start gap-2"><Clock size={16} className="text-gold mt-0.5" /> {localName(settings?.working_hours)}</li>
          </ul>
        </div>

        <div>
          <h4 className="text-gold text-xs tracking-[0.3em] uppercase mb-5">{t.common.followUs}</h4>
          <div className="flex gap-3">
            {settings?.instagram && (
              <a href={settings.instagram} target="_blank" rel="noreferrer" data-testid="social-instagram" className="w-10 h-10 rounded-full border border-[var(--gold)]/40 flex items-center justify-center text-gold hover:bg-gold hover:text-brown-deep transition-colors">
                <Instagram size={16} />
              </a>
            )}
            {settings?.facebook && (
              <a href={settings.facebook} target="_blank" rel="noreferrer" data-testid="social-facebook" className="w-10 h-10 rounded-full border border-[var(--gold)]/40 flex items-center justify-center text-gold hover:bg-gold hover:text-brown-deep transition-colors">
                <Facebook size={16} />
              </a>
            )}
            {settings?.twitter && (
              <a href={settings.twitter} target="_blank" rel="noreferrer" data-testid="social-twitter" className="w-10 h-10 rounded-full border border-[var(--gold)]/40 flex items-center justify-center text-gold hover:bg-gold hover:text-brown-deep transition-colors">
                <Twitter size={16} />
              </a>
            )}
          </div>
          <div className="mt-8">
            <span className="divider-gold">{t.footer.tagline}</span>
          </div>
        </div>
      </div>
      <div className="border-t border-white/5 py-6 flex flex-col md:flex-row items-center justify-center md:justify-between gap-3 max-w-7xl mx-auto px-6 lg:px-10">
        <div className="text-xs text-cream/40">© {new Date().getFullYear()} ÇAY KARAK CAFE — {t.footer.rights}</div>
        <Link
          to="/admin/login"
          data-testid="footer-admin-link"
          className="text-xs uppercase tracking-[0.35em] text-gold/60 hover:text-gold flex items-center gap-2"
        >
          <span className="w-2 h-2 rounded-full bg-gold/60" /> Admin
        </Link>
      </div>
    </footer>
  );
};
