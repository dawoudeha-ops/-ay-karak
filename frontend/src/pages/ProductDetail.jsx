import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Clock, Flame, Share2 } from "lucide-react";
import { useApp, API } from "@/context/AppContext";
import { ProductCard } from "@/components/site/ProductCard";

export default function ProductDetail() {
  const { id } = useParams();
  const { t, localName, wa } = useApp();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    axios.get(`${API}/products/${id}`).then((r) => {
      setProduct(r.data);
      setActiveImg(0);
      axios.get(`${API}/products?category_id=${r.data.category_id}`).then((rr) => {
        setRelated(rr.data.filter((p) => p.id !== id).slice(0, 4));
      });
    }).catch(() => setProduct(null));
    window.scrollTo(0, 0);
  }, [id]);

  if (!product) return <div className="pt-32 text-center text-cream/60 min-h-screen">{t.common.loading}</div>;

  const gallery = product.gallery?.length ? product.gallery : [product.image];
  const name = localName(product.name);
  const desc = localName(product.description);

  const orderMsg = `${t.whatsapp.orderMessage}\n- ${name} × ${qty} — ${(product.price * qty).toFixed(2)} ${product.currency || "TRY"}${notes ? `\n${t.common.notes}: ${notes}` : ""}`;

  const logOrder = () => {
    axios.post(`${API}/orders`, {
      items: [{ product_id: product.id, product_name: name, price: product.price, quantity: qty }],
      total: product.price * qty,
      notes,
      language: t.dir === "rtl" ? "ar" : "tr",
    }).catch(() => {});
  };

  const share = async () => {
    try {
      await navigator.share({ title: name, text: desc, url: window.location.href });
    } catch (e) {
      navigator.clipboard.writeText(window.location.href);
    }
  };

  return (
    <div data-testid="product-detail" className="pt-32 pb-24 bg-brown-deep min-h-screen">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <Link to="/menu" data-testid="back-to-menu" className="inline-flex items-center gap-2 text-cream/60 hover:text-gold mb-8 text-sm">
          <ArrowLeft size={16} className="flip-x" /> {t.nav.menu}
        </Link>

        <div className="grid lg:grid-cols-2 gap-12 xl:gap-20">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-brown">
              <motion.img
                key={activeImg}
                initial={{ opacity: 0, scale: 1.05 }}
                animate={{ opacity: 1, scale: 1 }}
                src={gallery[activeImg]}
                alt={name}
                className="w-full h-full object-cover"
              />
              {product.badges?.[0] && (
                <div className="absolute top-6 start-6">
                  <span className="badge-gold">{t.badges[product.badges[0]] || product.badges[0]}</span>
                </div>
              )}
            </div>
            {gallery.length > 1 && (
              <div className="mt-4 flex gap-3 overflow-x-auto">
                {gallery.map((g, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    data-testid={`gallery-thumb-${i}`}
                    className={`shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition-colors ${i === activeImg ? "border-[var(--gold)]" : "border-transparent hover:border-white/20"}`}
                  >
                    <img src={g} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
            <span className="divider-gold">{product.badges?.[0] ? t.badges[product.badges[0]] || product.badges[0] : t.sections.featured}</span>
            <h1 className="font-display text-5xl md:text-6xl text-cream mt-4 leading-tight">{name}</h1>
            <p className="mt-5 text-cream/70 text-lg leading-relaxed">{desc}</p>

            <div className="mt-8 flex items-center gap-6 flex-wrap">
              <div className="font-display text-4xl text-gold">
                {product.price} <span className="text-sm tracking-widest">{product.currency || "TRY"}</span>
              </div>
              {product.prep_time && (
                <div className="flex items-center gap-2 text-cream/70 text-sm">
                  <Clock size={16} className="text-gold" /> {product.prep_time} {t.common.minutes}
                </div>
              )}
              {product.calories && (
                <div className="flex items-center gap-2 text-cream/70 text-sm">
                  <Flame size={16} className="text-gold" /> {product.calories} kcal
                </div>
              )}
            </div>

            {product.ingredients && localName(product.ingredients) && (
              <div className="mt-8">
                <h4 className="text-gold text-xs tracking-[0.3em] uppercase mb-3">{t.common.ingredients}</h4>
                <p className="text-cream/70">{localName(product.ingredients)}</p>
              </div>
            )}

            <div className="mt-10 glass rounded-2xl p-6">
              <div className="flex items-center gap-4 mb-4">
                <label className="text-xs tracking-widest uppercase text-cream/60">{t.common.qty}</label>
                <div className="flex items-center gap-3">
                  <button data-testid="qty-minus" onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-9 h-9 rounded-full border border-white/10 text-cream hover:border-[var(--gold)] hover:text-gold">−</button>
                  <span className="w-8 text-center text-cream font-display text-xl">{qty}</span>
                  <button data-testid="qty-plus" onClick={() => setQty((q) => q + 1)} className="w-9 h-9 rounded-full border border-white/10 text-cream hover:border-[var(--gold)] hover:text-gold">+</button>
                </div>
              </div>
              <textarea
                data-testid="order-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t.common.notes}
                rows={2}
                className="w-full bg-brown border border-white/5 rounded-xl p-3 text-cream placeholder:text-cream/40 focus:outline-none focus:border-[var(--gold)]/50 resize-none"
              />
              <div className="mt-4 flex flex-wrap gap-3">
                <a
                  data-testid="wa-order-btn"
                  href={wa(orderMsg)}
                  target="_blank" rel="noreferrer"
                  onClick={logOrder}
                  className="btn-gold flex-1 justify-center"
                >
                  {t.common.addToOrder} · {(product.price * qty).toFixed(2)} {product.currency || "TRY"}
                </a>
                <button data-testid="share-btn" onClick={share} className="btn-ghost-gold">
                  <Share2 size={16} /> {t.common.share}
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        {related.length > 0 && (
          <div className="mt-24">
            <h3 className="font-display text-3xl md:text-4xl text-cream mb-8">{t.sections.relatedProducts}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {related.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
