import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp, API } from "@/context/AppContext";
import { ProductCard } from "@/components/site/ProductCard";

export default function Menu() {
  const { t, localName } = useApp();
  const [sp, setSp] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("popular");
  const [badge, setBadge] = useState("");

  const activeCat = sp.get("cat") || "";

  useEffect(() => {
    axios.get(`${API}/categories`).then((r) => setCategories(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (activeCat) params.set("category_id", activeCat);
    if (badge) params.set("badge", badge);
    axios.get(`${API}/products?${params.toString()}`).then((r) => { setProducts(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, [activeCat, badge]);

  const filtered = useMemo(() => {
    let list = [...products];
    if (q) {
      const s = q.toLowerCase();
      list = list.filter((p) => (localName(p.name) + " " + localName(p.description)).toLowerCase().includes(s));
    }
    if (sort === "price-low") list.sort((a, b) => a.price - b.price);
    else if (sort === "price-high") list.sort((a, b) => b.price - a.price);
    else if (sort === "newest") list.sort((a, b) => (b.created_at || "").localeCompare(a.created_at || ""));
    else list.sort((a, b) => (b.orders_count || 0) - (a.orders_count || 0));
    return list;
  }, [products, q, sort, localName]);

  const setCat = (id) => {
    if (id) sp.set("cat", id); else sp.delete("cat");
    setSp(sp);
  };

  return (
    <div data-testid="menu-page" className="pt-32 pb-24 min-h-screen bg-brown-deep">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="text-center mb-14">
          <span className="divider-gold">{t.sections.menu}</span>
          <h1 className="font-display text-5xl md:text-7xl text-cream mt-5">{t.sections.menuTitle}</h1>
        </div>

        {/* Filters */}
        <div className="glass-strong rounded-2xl p-4 md:p-6 mb-10">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute start-4 top-1/2 -translate-y-1/2 text-cream/40" size={16} />
              <input
                data-testid="menu-search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t.common.search}
                className="w-full bg-brown border border-white/5 rounded-full ps-11 pe-4 py-3 text-cream placeholder:text-cream/40 focus:outline-none focus:border-[var(--gold)]/50"
              />
            </div>
            <select
              data-testid="menu-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="bg-brown border border-white/5 rounded-full px-5 py-3 text-cream text-sm focus:outline-none focus:border-[var(--gold)]/50"
            >
              <option value="popular">{t.common.popular}</option>
              <option value="newest">{t.common.newest}</option>
              <option value="price-low">{t.common.priceLow}</option>
              <option value="price-high">{t.common.priceHigh}</option>
            </select>
            <select
              data-testid="menu-badge"
              value={badge}
              onChange={(e) => setBadge(e.target.value)}
              className="bg-brown border border-white/5 rounded-full px-5 py-3 text-cream text-sm focus:outline-none focus:border-[var(--gold)]/50"
            >
              <option value="">{t.common.all}</option>
              <option value="bestseller">{t.badges.bestseller}</option>
              <option value="new">{t.badges.new}</option>
              <option value="offer">{t.badges.offer}</option>
              <option value="featured">{t.badges.featured}</option>
            </select>
          </div>
        </div>

        {/* Category pills */}
        <div className="flex flex-wrap gap-3 mb-10">
          <button
            data-testid="cat-pill-all"
            onClick={() => setCat("")}
            className={`px-5 py-2 rounded-full text-xs uppercase tracking-widest transition-colors ${!activeCat ? "bg-gold text-brown-deep" : "border border-white/10 text-cream/70 hover:text-gold hover:border-[var(--gold)]/40"}`}
          >
            {t.common.all}
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              data-testid={`cat-pill-${c.slug}`}
              onClick={() => setCat(c.id)}
              className={`px-5 py-2 rounded-full text-xs uppercase tracking-widest transition-colors ${activeCat === c.id ? "bg-gold text-brown-deep" : "border border-white/10 text-cream/70 hover:text-gold hover:border-[var(--gold)]/40"}`}
            >
              {localName(c.name)}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-24 text-cream/60">{t.common.loading}</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24 text-cream/60">{t.common.noResults}</div>
        ) : (
          <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            <AnimatePresence>
              {filtered.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
}
