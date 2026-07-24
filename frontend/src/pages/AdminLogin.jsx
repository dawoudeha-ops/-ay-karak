import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/context/AppContext";

export default function AdminLogin() {
  const { t, loginAdmin } = useApp();
  const [pw, setPw] = useState("");
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await loginAdmin(pw);
      toast.success(t.admin.saved);
      nav("/admin");
    } catch (err) {
      toast.error(t.admin.wrongPassword);
    } finally { setLoading(false); }
  };

  return (
    <div data-testid="admin-login" className="min-h-screen bg-brown-deep flex items-center justify-center px-6">
      <form onSubmit={submit} className="w-full max-w-md glass-strong rounded-2xl p-10">
        <div className="w-14 h-14 rounded-full bg-gold text-brown-deep flex items-center justify-center mx-auto mb-6">
          <Lock size={20} />
        </div>
        <h1 className="font-display text-3xl text-cream text-center">{t.admin.loginTitle}</h1>
        <p className="text-cream/60 text-sm text-center mt-2">{t.admin.loginSub}</p>
        <input
          data-testid="admin-password"
          type="password"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          placeholder={t.admin.password}
          className="w-full mt-8 bg-brown border border-white/10 rounded-full px-5 py-3 text-cream placeholder:text-cream/40 focus:outline-none focus:border-[var(--gold)]/50"
        />
        <button data-testid="admin-login-btn" type="submit" disabled={loading} className="btn-gold w-full justify-center mt-5">
          {loading ? t.common.loading : t.admin.login}
        </button>
      </form>
    </div>
  );
}
