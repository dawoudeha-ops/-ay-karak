import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Trash2, Copy } from "lucide-react";
import { API, useApp } from "@/context/AppContext";
import { ImageUpload } from "@/components/site/ImageUpload";

/**
 * ImagesTab — media library.
 * Upload/list/delete images stored in Mongo, served via /api/images/{id}.
 */
export default function ImagesTab() {
  const { authHeaders } = useApp();
  const [items, setItems] = useState([]);
  const [temp, setTemp] = useState("");

  const backendUrl = process.env.REACT_APP_BACKEND_URL;

  const reload = () => axios.get(`${API}/admin/images`, { headers: authHeaders() }).then((r) => setItems(r.data));
  useEffect(() => { reload(); }, []);

  const del = async (id) => {
    if (!window.confirm("Delete image?")) return;
    await axios.delete(`${API}/admin/images/${id}`, { headers: authHeaders() });
    reload();
  };

  const copyUrl = (url) => {
    navigator.clipboard.writeText(url);
    toast.success("URL copied");
  };

  return (
    <div className="space-y-6">
      <div className="glass rounded-2xl p-6">
        <div className="text-xs uppercase tracking-widest text-gold mb-3">Upload New</div>
        <ImageUpload value={temp} onChange={(u) => { setTemp(""); reload(); }} testId="library-upload" />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {items.map((im) => {
          const url = im.url.startsWith("/api/") ? `${backendUrl}${im.url}` : im.url;
          return (
            <div key={im.id} className="group relative rounded-xl overflow-hidden border border-white/5 aspect-square">
              <img src={url} alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                <button data-testid={`img-copy-${im.id}`} onClick={() => copyUrl(url)} className="w-9 h-9 rounded-full bg-gold text-brown-deep flex items-center justify-center"><Copy size={14} /></button>
                <button data-testid={`img-del-${im.id}`} onClick={() => del(im.id)} className="w-9 h-9 rounded-full bg-red-500/70 text-cream flex items-center justify-center"><Trash2 size={14} /></button>
              </div>
            </div>
          );
        })}
        {items.length === 0 && <div className="col-span-full text-center text-cream/40 py-8">No images yet</div>}
      </div>
    </div>
  );
}
