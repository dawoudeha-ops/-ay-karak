import React, { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { KeyRound, Shield } from "lucide-react";
import { API, useApp } from "@/context/AppContext";

export default function SecurityTab() {
  const { authHeaders, t } = useApp();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (next !== confirm) return toast.error("Passwords do not match");
    if (next.length < 4) return toast.error("Password too short");
    try {
      await axios.post(`${API}/admin/change-password`, { current, new: next }, { headers: authHeaders() });
      toast.success(t.admin.saved);
      setCurrent(""); setNext(""); setConfirm("");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed");
    }
  };

  return (
    <div className="max-w-xl">
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <Shield className="text-gold" />
          <h3 className="font-display text-2xl text-cream">Security · Change Password</h3>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-xs uppercase tracking-widest text-gold">Current password</label>
            <input data-testid="pw-current" type="password" value={current} onChange={(e) => setCurrent(e.target.value)} className="mt-1 w-full bg-brown-deep border border-white/10 rounded-lg px-3 py-2 text-cream" />
          </div>
          <div>
            <label className="text-xs uppercase tracking-widest text-gold">New password</label>
            <input data-testid="pw-new" type="password" value={next} onChange={(e) => setNext(e.target.value)} className="mt-1 w-full bg-brown-deep border border-white/10 rounded-lg px-3 py-2 text-cream" />
          </div>
          <div>
            <label className="text-xs uppercase tracking-widest text-gold">Confirm new password</label>
            <input data-testid="pw-confirm" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="mt-1 w-full bg-brown-deep border border-white/10 rounded-lg px-3 py-2 text-cream" />
          </div>
          <button data-testid="pw-save" type="submit" className="btn-gold"><KeyRound size={16} /> Update Password</button>
        </form>
      </div>
    </div>
  );
}
