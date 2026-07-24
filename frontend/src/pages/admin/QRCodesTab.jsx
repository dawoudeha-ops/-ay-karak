import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { QRCodeCanvas, QRCodeSVG } from "qrcode.react";
import { Download, QrCode, Link as LinkIcon } from "lucide-react";
import { API, useApp } from "@/context/AppContext";

/**
 * QRCodesTab — generate QR for website / each category / each product.
 * PNG & SVG download.
 */
export default function QRCodesTab() {
  const { t, localName } = useApp();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [tab, setTab] = useState("site");
  const origin = window.location.origin;

  useEffect(() => {
    axios.get(`${API}/categories?active_only=false`).then((r) => setCategories(r.data));
    axios.get(`${API}/products?available_only=false&limit=500`).then((r) => setProducts(r.data));
  }, []);

  const sub = [
    { id: "site", label: "Website", testId: "qr-tab-site" },
    { id: "categories", label: t.admin.categories, testId: "qr-tab-categories" },
    { id: "products", label: t.admin.products, testId: "qr-tab-products" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        {sub.map((s) => (
          <button
            key={s.id}
            data-testid={s.testId}
            onClick={() => setTab(s.id)}
            className={`px-4 py-2 rounded-full text-xs uppercase tracking-widest ${tab === s.id ? "bg-gold text-brown-deep" : "border border-white/10 text-cream/70 hover:text-gold"}`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {tab === "site" && (
        <div className="grid md:grid-cols-2 gap-6">
          <QrCard title="Website" subtitle={origin} url={origin} filename="caykarak-site" />
          <QrCard title={`${t.nav.menu}`} subtitle={`${origin}/menu`} url={`${origin}/menu`} filename="caykarak-menu" />
        </div>
      )}

      {tab === "categories" && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((c) => (
            <QrCard
              key={c.id}
              title={localName(c.name)}
              subtitle={c.slug}
              url={`${origin}/menu?cat=${c.id}`}
              filename={`cat-${c.slug}`}
            />
          ))}
        </div>
      )}

      {tab === "products" && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {products.map((p) => (
            <QrCard
              key={p.id}
              title={localName(p.name)}
              subtitle={`${p.price} ${p.currency || "TRY"}`}
              url={`${origin}/product/${p.id}`}
              filename={`prod-${p.id.slice(0, 8)}`}
              image={p.image}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function QrCard({ title, subtitle, url, filename, image }) {
  const canvasRef = useRef();
  const svgRef = useRef();

  const downloadPNG = () => {
    const canvas = canvasRef.current?.querySelector("canvas");
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `${filename}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };
  const downloadSVG = () => {
    const svg = svgRef.current?.querySelector("svg");
    if (!svg) return;
    const data = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([data], { type: "image/svg+xml" });
    const link = document.createElement("a");
    link.download = `${filename}.svg`;
    link.href = URL.createObjectURL(blob);
    link.click();
  };

  return (
    <div className="glass rounded-2xl p-5 flex flex-col items-center">
      {image && <img src={image} alt="" className="w-14 h-14 rounded-full object-cover mb-2 border border-[var(--gold)]/30" />}
      <div className="text-cream font-display text-lg text-center">{title}</div>
      <div className="text-cream/50 text-xs mt-1 mb-4 truncate max-w-full">{subtitle}</div>
      <div ref={canvasRef} className="p-3 bg-white rounded-xl">
        <QRCodeCanvas value={url} size={160} bgColor="#FFFFFF" fgColor="#0F0A06" level="H" />
      </div>
      <div ref={svgRef} className="hidden">
        <QRCodeSVG value={url} size={160} bgColor="#FFFFFF" fgColor="#0F0A06" level="H" />
      </div>
      <div className="mt-4 flex gap-2 w-full">
        <button data-testid={`qr-png-${filename}`} onClick={downloadPNG} className="flex-1 btn-ghost-gold text-xs !py-2"><Download size={12} /> PNG</button>
        <button data-testid={`qr-svg-${filename}`} onClick={downloadSVG} className="flex-1 btn-ghost-gold text-xs !py-2"><Download size={12} /> SVG</button>
      </div>
      <a href={url} target="_blank" rel="noreferrer" className="mt-2 text-[10px] text-cream/40 hover:text-gold flex items-center gap-1"><LinkIcon size={10} /> Open</a>
    </div>
  );
}
