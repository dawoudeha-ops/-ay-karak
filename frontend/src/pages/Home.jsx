import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Star, MapPin, Clock, Phone, Instagram } from "lucide-react";
import { useApp, API } from "@/context/AppContext";
import { ProductCard } from "@/components/site/ProductCard";

export default function Home() {
  const { t, settings, localName, wa } = useApp();
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    axios.get(`${API}/products/featured?limit=6`).then((r) => setFeatured(r.data)).catch(() => {});
    axios.get(`${API}/categories`).then((r) => setCategories(r.data)).catch(() => {});
    axios.get(`${API}/reviews`).then((r) => setReviews(r.data)).catch(() => {});
  }, []);

  const heroBg = settings?.hero_image || "https://images.unsplash.com/photo-1709548145082-04d0cde481d4?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBjYWZlJTIwaW50ZXJpb3IlMjBkYXJrJTIwd2FybXxlbnwwfHx8fDE3ODQ4NjU0OTZ8MA&ixlib=rb-4.1.0&q=85";

  return (
    <div data-testid="home-page" className="pt-0">
      {/* HERO */}
      <section className="relative h-[100vh] w-full overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroBg} alt="Cafe" className="w-full h-full object-cover" />
          <div className="absolute inset-0 hero-vignette" />
        </div>

        <div className="relative z-10 h-full max-w-6xl mx-auto px-6 lg:px-10 flex flex-col justify-center">
          <motion.span
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.7 }}
            className="divider-gold mb-6"
          >
            {t.hero.established}
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.9 }}
            className="font-display text-6xl md:text-8xl lg:text-9xl text-cream leading-[0.9]"
          >
            <span className="block text-cream/80 text-3xl md:text-4xl italic mb-3">{t.hero.welcome}</span>
            <span className="text-gold">{t.hero.brand}</span>
            <span className="block text-4xl md:text-5xl mt-2 text-cream/90">CAFE</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 0.9 }}
            className="mt-8 max-w-xl text-cream/70 text-lg leading-relaxed"
          >
            {t.hero.subtitle}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65, duration: 0.9 }}
            className="mt-10 flex flex-wrap gap-4"
          >
            <Link data-testid="hero-menu-cta" to="/menu" className="btn-gold">
              {t.hero.exploreMenu} <ArrowRight size={16} className="flip-x" />
            </Link>
            <a
              data-testid="hero-wa-cta"
              href={wa(t.whatsapp.orderMessage)}
              target="_blank" rel="noreferrer"
              className="btn-ghost-gold"
            >
              {t.hero.orderNow}
            </a>
          </motion.div>
        </div>

        <div className="absolute bottom-8 inset-x-0 flex justify-center z-10">
          <div className="w-px h-16 bg-gradient-to-b from-transparent via-[var(--gold)] to-transparent animate-pulse" />
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="relative py-24 md:py-32 bg-brown-deep">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="text-center mb-14">
            <span className="divider-gold">{t.sections.categories}</span>
            <h2 className="font-display text-5xl md:text-6xl text-cream mt-5">{t.sections.menu}</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {categories.map((c, i) => (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.6 }}
              >
                <Link
                  to={`/menu?cat=${c.id}`}
                  data-testid={`cat-tile-${c.slug}`}
                  className="group relative block aspect-[4/5] rounded-2xl overflow-hidden border border-white/5 card-hover"
                >
                  <img src={c.image} alt={localName(c.name)} className="w-full h-full object-cover img-zoom" />
                  <div className="absolute inset-0 bg-gradient-to-t from-brown-deep via-brown-deep/40 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <h3 className="font-display text-2xl text-cream group-hover:text-gold transition-colors">
                      {localName(c.name)}
                    </h3>
                    <span className="text-xs tracking-widest uppercase text-gold/80">{t.common.viewAll} →</span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED */}
      <section className="relative py-24 md:py-32 bg-brown">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-14 gap-4">
            <div>
              <span className="divider-gold">{t.sections.featured}</span>
              <h2 className="font-display text-5xl md:text-6xl text-cream mt-5">{t.sections.featuredTitle}</h2>
              <p className="text-cream/60 mt-3 max-w-xl">{t.sections.featuredSub}</p>
            </div>
            <Link to="/menu" data-testid="featured-view-all" className="btn-ghost-gold self-start md:self-end">
              {t.common.viewAll}
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        </div>
      </section>

      {/* STORY */}
      <section className="relative py-24 md:py-32 bg-brown-deep overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 grid lg:grid-cols-2 gap-16 items-center">
          <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
            <span className="divider-gold">{t.sections.story}</span>
            <h2 className="font-display text-5xl md:text-6xl text-cream mt-5 leading-tight">{t.sections.storyTitle}</h2>
            <p className="mt-6 text-cream/70 leading-relaxed text-lg">
              {localName(settings?.about) || t.hero.subtitle}
            </p>
            <div className="mt-8 grid grid-cols-3 gap-6 max-w-md">
              <div><div className="text-3xl text-gold font-display">10+</div><div className="text-xs uppercase tracking-widest text-cream/50">Years</div></div>
              <div><div className="text-3xl text-gold font-display">30+</div><div className="text-xs uppercase tracking-widest text-cream/50">Dishes</div></div>
              <div><div className="text-3xl text-gold font-display">4.9</div><div className="text-xs uppercase tracking-widest text-cream/50">Rating</div></div>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }} className="relative">
            <div className="grid grid-cols-2 gap-4">
              <img src="https://images.pexels.com/photos/9781945/pexels-photo-9781945.jpeg?auto=compress&cs=tinysrgb&h=650&w=940" alt="" className="rounded-2xl aspect-[3/4] object-cover" />
              <img src="https://images.unsplash.com/photo-1639664342827-2d68822c55c9?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NjV8MHwxfHNlYXJjaHwzfHx5ZW1lbmklMjBmb29kJTIwdHJhZGl0aW9uYWwlMjBwbGF0ZXxlbnwwfHx8fDE3ODQ4NjU1MDl8MA&ixlib=rb-4.1.0&q=85" alt="" className="rounded-2xl aspect-[3/4] object-cover mt-8" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* REVIEWS */}
      <section className="relative py-24 md:py-32 bg-brown">
        <div className="max-w-6xl mx-auto px-6 lg:px-10">
          <div className="text-center mb-14">
            <span className="divider-gold">{t.sections.reviews}</span>
            <h2 className="font-display text-5xl md:text-6xl text-cream mt-5">{t.sections.reviewsTitle}</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {reviews.slice(0, 3).map((r, i) => (
              <motion.blockquote
                key={r.id}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="glass rounded-2xl p-8"
              >
                <div className="flex gap-1 text-gold mb-4">
                  {Array.from({ length: r.rating || 5 }).map((_, k) => <Star key={k} size={14} fill="currentColor" />)}
                </div>
                <p className="text-cream/80 leading-relaxed italic">&ldquo;{localName(r.comment)}&rdquo;</p>
                <footer className="mt-6 text-xs uppercase tracking-[0.3em] text-gold">— {r.name}</footer>
              </motion.blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section className="relative py-24 md:py-32 bg-brown-deep">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 grid lg:grid-cols-2 gap-12">
          <div>
            <span className="divider-gold">{t.sections.contact}</span>
            <h2 className="font-display text-5xl md:text-6xl text-cream mt-5">{t.sections.contactTitle}</h2>
            <div className="mt-10 space-y-5">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-full border border-[var(--gold)]/40 flex items-center justify-center text-gold shrink-0"><MapPin size={18} /></div>
                <div><div className="text-xs uppercase tracking-widest text-gold">{t.common.address}</div><div className="text-cream mt-1">{localName(settings?.address)}</div></div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-full border border-[var(--gold)]/40 flex items-center justify-center text-gold shrink-0"><Phone size={18} /></div>
                <div><div className="text-xs uppercase tracking-widest text-gold">{t.common.phone}</div><div className="text-cream mt-1">{settings?.phone}</div></div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-full border border-[var(--gold)]/40 flex items-center justify-center text-gold shrink-0"><Clock size={18} /></div>
                <div><div className="text-xs uppercase tracking-widest text-gold">{t.common.openingHours}</div><div className="text-cream mt-1">{localName(settings?.working_hours)}</div></div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-full border border-[var(--gold)]/40 flex items-center justify-center text-gold shrink-0"><Instagram size={18} /></div>
                <div><div className="text-xs uppercase tracking-widest text-gold">Instagram</div><a href={settings?.instagram} target="_blank" rel="noreferrer" className="text-cream mt-1 hover:text-gold">@caykarak</a></div>
              </div>
            </div>
          </div>
          <div className="rounded-2xl overflow-hidden border border-white/5 min-h-[400px]">
            <iframe
              title="map"
              src={settings?.google_maps_url || "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d24089.02!2d28.9784!3d41.0082!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1"}
              className="w-full h-full min-h-[400px]"
              style={{ border: 0, filter: "invert(0.9) hue-rotate(180deg) contrast(0.9) saturate(1.2)" }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
