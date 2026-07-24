import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useApp } from "@/context/AppContext";

export const ProductCard = ({ product, index = 0 }) => {
  const { t, lang, localName, wa } = useApp();
  const name = localName(product.name);
  const desc = localName(product.description);
  const badge = product.badges?.[0];

  const orderMsg = `${t.whatsapp.orderMessage}\n- ${name} — ${product.price} ${product.currency || "TRY"}`;

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, delay: index * 0.05 }}
      className="group relative overflow-hidden rounded-2xl bg-brown border border-white/5 card-hover flex flex-col"
      data-testid={`product-card-${product.id}`}
    >
      <Link to={`/product/${product.id}`} className="block relative overflow-hidden aspect-[4/5]">
        <img
          src={product.image}
          alt={name}
          loading="lazy"
          className="w-full h-full object-cover img-zoom"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brown-deep via-transparent to-transparent" />
        {badge && (
          <div className="absolute top-4 start-4">
            <span className={badge === "bestseller" || badge === "featured" ? "badge-gold" : "badge-outline"}>
              {t.badges[badge] || badge}
            </span>
          </div>
        )}
      </Link>
      <div className="p-5 flex-1 flex flex-col">
        <Link to={`/product/${product.id}`}>
          <h3 className="font-display text-2xl text-cream group-hover:text-gold transition-colors leading-tight">
            {name}
          </h3>
        </Link>
        {desc && <p className="text-sm text-cream/60 mt-2 line-clamp-2">{desc}</p>}
        <div className="mt-auto pt-4 flex items-center justify-between">
          <span className="text-gold font-display text-xl">{product.price} <span className="text-xs tracking-widest">{product.currency || "TRY"}</span></span>
          <a
            data-testid={`product-wa-${product.id}`}
            href={wa(orderMsg)}
            target="_blank"
            rel="noreferrer"
            className="text-xs tracking-widest uppercase text-gold hover:text-[var(--gold-bright)] border-b border-transparent hover:border-[var(--gold-bright)] pb-0.5"
          >
            {t.common.addToOrder}
          </a>
        </div>
      </div>
    </motion.article>
  );
};
