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
    axios.get(`${API}/settings`).then((r) => setSettings(r.data)).catch(() => {});
    axios.post(`${API}/track/visit`, { page: window.location.pathname, language: lang }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
