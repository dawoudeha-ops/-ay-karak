import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import axios from "axios";
import { translations } from "@/i18n/translations";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem("ck_lang") || "tr");
  const [settings, setSettings] = useState(null);
  const [adminToken, setAdminToken] = useState(() => localStorage.getItem("ck_admin_token"));

  const t = translations[lang] || translations.tr;

  useEffect(() => {
    document.documentElement.setAttribute("lang", lang);
    document.documentElement.setAttribute("dir", t.dir);
    localStorage.setItem("ck_lang", lang);
  }, [lang, t.dir]);

  useEffect(() => {
    axios.get(`${API}/settings`).then((r) => {
      setSettings(r.data);
      applyTheme(r.data);
    }).catch(() => {});
    axios.post(`${API}/track/visit`, { page: window.location.pathname, language: lang }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applyTheme = (s) => {
    if (!s) return;
    const r = document.documentElement.style;
    if (s.color_primary) r.setProperty("--gold", s.color_primary);
    if (s.color_primary_hover) r.setProperty("--gold-bright", s.color_primary_hover);
    if (s.color_background) r.setProperty("--brown-deep", s.color_background);
    if (s.color_surface) r.setProperty("--brown", s.color_surface);
    if (s.color_text) r.setProperty("--cream", s.color_text);
    // SEO
    if (s.seo_title) document.title = s.seo_title;
    const setMeta = (name, content) => {
      if (!content) return;
      let m = document.querySelector(`meta[name="${name}"]`);
      if (!m) { m = document.createElement("meta"); m.setAttribute("name", name); document.head.appendChild(m); }
      m.setAttribute("content", content);
    };
    setMeta("description", s.seo_description);
    setMeta("keywords", s.seo_keywords);
  };

  const localName = useCallback((obj) => {
    if (!obj) return "";
    return obj[lang] || obj.en || obj.tr || "";
  }, [lang]);

  const wa = useCallback((message) => {
    const number = (settings?.whatsapp_number || "05431075020").replace(/[^0-9]/g, "");
    const withCountry = number.startsWith("90") ? number : `90${number.replace(/^0/, "")}`;
    return `https://wa.me/${withCountry}?text=${encodeURIComponent(message)}`;
  }, [settings]);

  const loginAdmin = async (password) => {
    const res = await axios.post(`${API}/admin/login`, { password });
    localStorage.setItem("ck_admin_token", res.data.token);
    setAdminToken(res.data.token);
    return res.data.token;
  };

  const logoutAdmin = () => {
    localStorage.removeItem("ck_admin_token");
    setAdminToken(null);
  };

  const authHeaders = () => ({ Authorization: `Bearer ${adminToken}` });

  return (
    <AppContext.Provider value={{ lang, setLang, t, settings, setSettings, localName, wa, adminToken, loginAdmin, logoutAdmin, authHeaders }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
