import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Save, Palette } from "lucide-react";
import { API, useApp } from "@/context/AppContext";

const FONT_OPTIONS = [
  "Cormorant Garamond",
  "Playfair Display",
  "Amiri",
  "Marcellus",
  "Cinzel",
  "Montserrat",
  "Inter",
  "Poppins",
  "Bebas Neue",
  "DM Serif Display",
];

/**
 * AppearanceTab — colors + fonts, saved to settings.
 * Applied globally via CSS variables on document.documentElement.
 */
export default function AppearanceTab() {
  const { t, authHeaders, settings, setSettings } = useApp();
  const [s, setS] = useState(settings || {});

  useEffect(() => { if (settings) setS(settings); }, [settings]);

  const set = (k, v) => setS({ ...s, [k]: v });

  const preview = () => {
    const r = document.documentElement.style;
    if (s.color_primary) r.setProperty("--gold", s.color_primary);
    if (s.color_primary_hover) r.setProperty("--gold-bright", s.color_primary_hover);
    if (s.color_background) r.setProperty("--brown-deep", s.color_background);
    if (s.color_surface) r.setProperty("--brown", s.color_surface);
    if (s.color_text) r.setProperty("--cream", s.color_text);
    toast.success("Preview applied");
  };

  const save = async () => {
    await axios.put(`${API}/admin/settings`, s, { headers: authHeaders() });
    setSettings(s);
    preview();
    toast.success(t.admin.saved);
  };

  const colors = [
    { key: "color_primary", label: "Primary (Gold)" },
    { key: "color_primary_hover", label: "Primary Hover" },
    { key: "color_background", label: "Background" },
    { key: "color_surface", label: "Surface" },
    { key: "color_text", label: "Text" },
  ];

  return (
    <div className="glass rounded-2xl p-6 space-y-6">
      <div className="flex items-center gap-3">
        <Palette className="text-gold" />
        <h3 className="font-display text-2xl text-cream">Appearance</h3>
      </div>

      <div>
        <div className="text-xs uppercase tracking-widest text-gold mb-3">Colors</div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {colors.map((c) => (
            <div key={c.key} data-testid={`appearance-${c.key}`}>
              <label className="text-[10px] uppercase tracking-widest text-cream/50">{c.label}</label>
              <div className="mt-1 flex items-center gap-2 bg-brown-deep border border-white/10 rounded-lg px-2 py-1">
                <input type="color" value={s[c.key] || "#000000"} onChange={(e) => set(c.key, e.target.value)} className="w-8 h-8 bg-transparent border-0 rounded cursor-pointer" />
                <input value={s[c.key] || ""} onChange={(e) => set(c.key, e.target.value)} className="flex-1 bg-transparent text-cream text-xs focus:outline-none" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="text-xs uppercase tracking-widest text-gold mb-3">Fonts</div>
        <div className="grid md:grid-cols-2 gap-3">
          <div>
            <label className="text-[10px] uppercase tracking-widest text-cream/50">Display / Heading</label>
            <select data-testid="font-display" value={s.font_display || ""} onChange={(e) => set("font_display", e.target.value)} className="w-full bg-brown-deep border border-white/10 rounded-lg px-3 py-2 text-cream">
              {FONT_OPTIONS.map((f) => <option key={f}>{f}</option>)}
            </select>
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-widest text-cream/50">Body</label>
            <select data-testid="font-body" value={s.font_body || ""} onChange={(e) => set("font_body", e.target.value)} className="w-full bg-brown-deep border border-white/10 rounded-lg px-3 py-2 text-cream">
              {FONT_OPTIONS.map((f) => <option key={f}>{f}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <button onClick={preview} className="btn-ghost-gold">Preview</button>
        <button data-testid="save-appearance" onClick={save} className="btn-gold"><Save size={16} /> {t.admin.save}</button>
      </div>
    </div>
  );
}
