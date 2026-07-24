import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Download, Upload, FileSpreadsheet } from "lucide-react";
import { API, useApp } from "@/context/AppContext";

/**
 * DataSyncTab — CSV export/import (Google Sheets-friendly).
 * Owner can open exported CSV in Google Sheets, edit, save-as-CSV, and re-import.
 */
export default function DataSyncTab() {
  const { authHeaders, t } = useApp();
  const backendUrl = process.env.REACT_APP_BACKEND_URL;
  const fileRef = useRef();

  const download = async (path, filename) => {
    const res = await axios.get(`${backendUrl}${path}`, {
      headers: authHeaders(),
      responseType: "blob",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(res.data);
    link.download = filename;
    link.click();
  };

  const importCsv = async (file) => {
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await axios.post(`${API}/admin/import/products.csv`, fd, {
        headers: { ...authHeaders(), "Content-Type": "multipart/form-data" },
      });
      toast.success(`Imported ${res.data.created} new, updated ${res.data.updated}`);
    } catch (e) {
      toast.error("Import failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <FileSpreadsheet className="text-gold" />
          <h3 className="font-display text-2xl text-cream">Data Sync — CSV / Google Sheets</h3>
        </div>
        <p className="text-cream/60 text-sm max-w-2xl">
          Export products or orders as CSV, open in Google Sheets to edit prices, translations, or availability from your phone. Re-import the CSV to update everything at once. No coding needed.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="glass rounded-2xl p-6">
          <div className="text-xs uppercase tracking-widest text-gold mb-3">Export</div>
          <div className="space-y-3">
            <button data-testid="export-products" onClick={() => download("/api/admin/export/products.csv", "products.csv")} className="btn-gold w-full justify-center"><Download size={16} /> Products CSV</button>
            <button data-testid="export-orders" onClick={() => download("/api/admin/export/orders.csv", "orders.csv")} className="btn-ghost-gold w-full justify-center"><Download size={16} /> Orders CSV</button>
          </div>
        </div>

        <div className="glass rounded-2xl p-6">
          <div className="text-xs uppercase tracking-widest text-gold mb-3">Import Products</div>
          <input ref={fileRef} type="file" accept=".csv" hidden onChange={(e) => importCsv(e.target.files?.[0])} />
          <button data-testid="import-products" onClick={() => fileRef.current?.click()} className="btn-gold w-full justify-center"><Upload size={16} /> Upload CSV</button>
          <p className="mt-3 text-xs text-cream/50">Columns: id, category_id, name_en/tr/ar, description_en/tr/ar, price, currency, image, badges (pipe-separated), available, order</p>
        </div>
      </div>

      <div className="glass rounded-2xl p-6">
        <div className="text-xs uppercase tracking-widest text-gold mb-3">How to sync with Google Sheets</div>
        <ol className="list-decimal list-inside text-cream/70 space-y-2 text-sm">
          <li>Click <span className="text-gold">Products CSV</span> above to download the current menu.</li>
          <li>In Google Drive, choose <span className="text-gold">New → File upload</span> and select the CSV — Sheets opens it automatically.</li>
          <li>Edit prices, translations, badges, or availability. Keep the header row intact.</li>
          <li>Choose <span className="text-gold">File → Download → Comma-separated values</span>.</li>
          <li>Come back here, click <span className="text-gold">Upload CSV</span>, and every row is synced back into the menu.</li>
        </ol>
      </div>
    </div>
  );
}
