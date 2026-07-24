import React, { useEffect, useState } from "react";
import axios from "axios";
import { Navigate, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  LayoutDashboard, Package, Tag, ShoppingBag, MessageSquare, Settings as SettingsIcon,
  LogOut, Plus, Trash2, Edit, Copy, Save, X, QrCode, Palette, Image as ImageIcon,
  FileSpreadsheet, Shield, Eye, EyeOff, ArrowUp, ArrowDown
} from "lucide-react";
import { useApp, API } from "@/context/AppContext";
import { ImageUpload } from "@/components/site/ImageUpload";
import QRCodesTab from "@/pages/admin/QRCodesTab";
import AppearanceTab from "@/pages/admin/AppearanceTab";
import ImagesTab from "@/pages/admin/ImagesTab";
import DataSyncTab from "@/pages/admin/DataSyncTab";
import SecurityTab from "@/pages/admin/SecurityTab";

const TABS = [
  { id: "overview", icon: LayoutDashboard, label: "overview" },
  { id: "products", icon: Package, label: "products" },
  { id: "categories", icon: Tag, label: "categories" },
  { id: "images", icon: ImageIcon, label: "images", staticLabel: "Images" },
  { id: "orders", icon: ShoppingBag, label: "orders" },
  { id: "reviews", icon: MessageSquare, label: "reviews" },
  { id: "qr", icon: QrCode, label: "qr", staticLabel: "QR Codes" },
  { id: "appearance", icon: Palette, label: "appearance", staticLabel: "Appearance" },
  { id: "sync", icon: FileSpreadsheet, label: "sync", staticLabel: "CSV / Sheets" },
  { id: "settings", icon: SettingsIcon, label: "settings" },
  { id: "security", icon: Shield, label: "security", staticLabel: "Security" },
];

export default function AdminDashboard() {
  const { t, adminToken, logoutAdmin, authHeaders, localName } = useApp();
  const [tab, setTab] = useState("overview");
  const nav = useNavigate();

  if (!adminToken) return <Navigate to="/admin/login" replace />;

  const doLogout = () => { logoutAdmin(); nav("/admin/login"); };

  return (
    <div data-testid="admin-dashboard" className="min-h-screen bg-brown-deep pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4">
          <div>
            <span className="divider-gold">Admin</span>
            <h1 className="font-display text-4xl md:text-5xl text-cream mt-3">{t.admin.title}</h1>
          </div>
          <button data-testid="admin-logout" onClick={doLogout} className="btn-ghost-gold self-start"><LogOut size={16} /> {t.admin.logout}</button>
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          {TABS.map((tb) => {
            const Icon = tb.icon;
            const label = tb.staticLabel || t.admin[tb.label];
            return (
              <button
                key={tb.id}
                data-testid={`tab-${tb.id}`}
                onClick={() => setTab(tb.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs uppercase tracking-widest ${tab === tb.id ? "bg-gold text-brown-deep" : "border border-white/10 text-cream/70 hover:text-gold"}`}
              >
                <Icon size={14} /> {label}
              </button>
            );
          })}
        </div>

        {tab === "overview" && <OverviewTab authHeaders={authHeaders} t={t} />}
        {tab === "products" && <ProductsTab authHeaders={authHeaders} t={t} localName={localName} />}
        {tab === "categories" && <CategoriesTab authHeaders={authHeaders} t={t} localName={localName} />}
        {tab === "images" && <ImagesTab />}
        {tab === "orders" && <OrdersTab authHeaders={authHeaders} t={t} />}
        {tab === "reviews" && <ReviewsTab authHeaders={authHeaders} t={t} localName={localName} />}
        {tab === "qr" && <QRCodesTab />}
        {tab === "appearance" && <AppearanceTab />}
        {tab === "sync" && <DataSyncTab />}
        {tab === "settings" && <SettingsTab authHeaders={authHeaders} t={t} />}
        {tab === "security" && <SecurityTab />}
      </div>
    </div>
  );
}

function OverviewTab({ authHeaders, t }) {
  const [data, setData] = useState(null);
  useEffect(() => {
    axios.get(`${API}/admin/analytics`, { headers: authHeaders() }).then((r) => setData(r.data)).catch(() => {});
  }, []);
  if (!data) return <div className="text-cream/60">{t.common.loading}</div>;
  const stats = [
    { label: t.admin.totalProducts, value: data.total_products, testId: "stat-products" },
    { label: t.admin.totalOrders, value: data.total_orders, testId: "stat-orders" },
    { label: t.admin.totalVisits, value: data.total_visits, testId: "stat-visits" },
    { label: t.admin.revenue, value: `${data.revenue.toFixed(2)} TRY`, testId: "stat-revenue" },
  ];
  return (
    <div className="grid gap-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} data-testid={s.testId} className="glass rounded-2xl p-6">
            <div className="text-xs uppercase tracking-widest text-gold">{s.label}</div>
            <div className="font-display text-4xl text-cream mt-3">{s.value}</div>
          </div>
        ))}
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass rounded-2xl p-6">
          <div className="text-xs uppercase tracking-widest text-gold mb-4">Top Viewed</div>
          <ul className="space-y-3">
            {data.top_viewed.map((p) => (
              <li key={p.id} className="flex items-center justify-between text-cream/80">
                <div className="flex items-center gap-3">
                  <img src={p.image} alt="" className="w-10 h-10 rounded-full object-cover" />
                  <span>{p.name?.en || p.name?.tr}</span>
                </div>
                <span className="text-gold">{p.views || 0}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="glass rounded-2xl p-6">
          <div className="text-xs uppercase tracking-widest text-gold mb-4">Top Ordered</div>
          <ul className="space-y-3">
            {data.top_ordered.map((p) => (
              <li key={p.id} className="flex items-center justify-between text-cream/80">
                <div className="flex items-center gap-3">
                  <img src={p.image} alt="" className="w-10 h-10 rounded-full object-cover" />
                  <span>{p.name?.en || p.name?.tr}</span>
                </div>
                <span className="text-gold">{p.orders_count || 0}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

const emptyProduct = () => ({
  category_id: "",
  name: { en: "", tr: "", ar: "" },
  description: { en: "", tr: "", ar: "" },
  price: 0,
  currency: "TRY",
  image: "",
  gallery: [],
  badges: [],
  available: true,
});

function ProductsTab({ authHeaders, t, localName }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editing, setEditing] = useState(null);

  const reload = () => axios.get(`${API}/products?available_only=false`).then((r) => setProducts(r.data));
  useEffect(() => {
    reload();
    axios.get(`${API}/categories?active_only=false`).then((r) => setCategories(r.data));
  }, []);

  const save = async () => {
    try {
      if (editing.id) {
        await axios.put(`${API}/admin/products/${editing.id}`, editing, { headers: authHeaders() });
      } else {
        await axios.post(`${API}/admin/products`, editing, { headers: authHeaders() });
      }
      toast.success(t.admin.saved);
      setEditing(null);
      reload();
    } catch { toast.error("Error"); }
  };

  const del = async (p) => {
    if (!window.confirm(t.admin.confirmDelete)) return;
    await axios.delete(`${API}/admin/products/${p.id}`, { headers: authHeaders() });
    toast.success(t.admin.deleted);
    reload();
  };

  const duplicate = async (p) => {
    await axios.post(`${API}/admin/products/${p.id}/duplicate`, {}, { headers: authHeaders() });
    reload();
  };

  const toggleAvailable = async (p) => {
    await axios.put(`${API}/admin/products/${p.id}`, { available: !p.available }, { headers: authHeaders() });
    reload();
  };

  const move = async (p, dir) => {
    const sorted = [...products].sort((a, b) => (a.order || 0) - (b.order || 0));
    const idx = sorted.findIndex((x) => x.id === p.id);
    const swap = dir === "up" ? idx - 1 : idx + 1;
    if (swap < 0 || swap >= sorted.length) return;
    [sorted[idx], sorted[swap]] = [sorted[swap], sorted[idx]];
    await axios.post(`${API}/admin/products/reorder`, { ids: sorted.map((x) => x.id) }, { headers: authHeaders() });
    reload();
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div className="text-cream/60 text-sm">{products.length} {t.admin.products.toLowerCase()}</div>
        <button data-testid="add-product" onClick={() => setEditing(emptyProduct())} className="btn-gold"><Plus size={16} /> {t.admin.addNew}</button>
      </div>

      {/* Mobile: card list */}
      <div className="grid gap-3 md:hidden">
        {products.map((p) => (
          <div key={p.id} className="glass rounded-2xl p-4">
            <div className="flex gap-3">
              <img src={p.image} alt="" className="w-20 h-20 rounded-xl object-cover shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-cream font-display text-lg truncate">{localName(p.name)}</div>
                <div className="text-cream/50 text-xs mt-0.5 truncate">{localName(categories.find((c) => c.id === p.category_id)?.name)}</div>
                <div className="mt-1 flex items-center gap-2 flex-wrap">
                  <span className="text-gold font-display text-lg">{p.price} {p.currency}</span>
                  {!p.available && <span className="badge-outline text-[9px]">HIDDEN</span>}
                  {p.badges?.map((b) => <span key={b} className="badge-outline text-[9px]">{t.badges[b] || b}</span>)}
                </div>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              <button data-testid={`m-edit-${p.id}`} onClick={() => setEditing(p)} className="flex items-center justify-center gap-1 py-2 rounded-lg bg-gold text-brown-deep text-xs font-semibold">
                <Edit size={14} /> {t.admin.edit}
              </button>
              <button data-testid={`m-toggle-${p.id}`} onClick={() => toggleAvailable(p)} className="flex items-center justify-center gap-1 py-2 rounded-lg border border-white/10 text-cream/80 text-xs">
                {p.available ? <><EyeOff size={14} /> Hide</> : <><Eye size={14} /> Show</>}
              </button>
              <button data-testid={`m-del-${p.id}`} onClick={() => del(p)} className="flex items-center justify-center gap-1 py-2 rounded-lg border border-red-400/40 text-red-300 text-xs">
                <Trash2 size={14} /> {t.admin.delete}
              </button>
              <button data-testid={`m-dup-${p.id}`} onClick={() => duplicate(p)} className="flex items-center justify-center gap-1 py-2 rounded-lg border border-white/10 text-cream/80 text-xs">
                <Copy size={14} /> Duplicate
              </button>
              <button data-testid={`m-up-${p.id}`} onClick={() => move(p, "up")} className="flex items-center justify-center gap-1 py-2 rounded-lg border border-white/10 text-cream/80 text-xs">
                <ArrowUp size={14} /> Up
              </button>
              <button data-testid={`m-down-${p.id}`} onClick={() => move(p, "down")} className="flex items-center justify-center gap-1 py-2 rounded-lg border border-white/10 text-cream/80 text-xs">
                <ArrowDown size={14} /> Down
              </button>
            </div>
          </div>
        ))}
        {products.length === 0 && <div className="text-center text-cream/50 py-8">No products yet</div>}
      </div>

      {/* Desktop: table */}
      <div className="glass rounded-2xl overflow-x-auto hidden md:block">
        <table className="w-full min-w-[720px]">
          <thead className="bg-black/30">
            <tr className="text-xs uppercase tracking-widest text-gold">
              <th className="text-start p-4">Img</th>
              <th className="text-start p-4">{t.admin.name}</th>
              <th className="text-start p-4">{t.admin.category}</th>
              <th className="text-start p-4">{t.admin.price}</th>
              <th className="text-start p-4">{t.admin.badges}</th>
              <th className="text-end p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-t border-white/5 hover:bg-white/[0.02]">
                <td className="p-3"><img src={p.image} alt="" className="w-12 h-12 rounded-lg object-cover" /></td>
                <td className="p-3 text-cream">{localName(p.name)}</td>
                <td className="p-3 text-cream/60 text-sm">{localName(categories.find((c) => c.id === p.category_id)?.name)}</td>
                <td className="p-3 text-gold">{p.price} {p.currency}</td>
                <td className="p-3">
                  <div className="flex gap-1 flex-wrap">
                    {!p.available && <span className="badge-outline text-[9px]">HIDDEN</span>}
                    {p.badges?.map((b) => <span key={b} className="badge-outline text-[9px]">{t.badges[b] || b}</span>)}
                  </div>
                </td>
                <td className="p-3 text-end">
                  <div className="inline-flex gap-1">
                    <button data-testid={`up-${p.id}`} onClick={() => move(p, "up")} className="p-2 text-cream/70 hover:text-gold" title="Move up"><ArrowUp size={14} /></button>
                    <button data-testid={`down-${p.id}`} onClick={() => move(p, "down")} className="p-2 text-cream/70 hover:text-gold" title="Move down"><ArrowDown size={14} /></button>
                    <button data-testid={`toggle-${p.id}`} onClick={() => toggleAvailable(p)} className="p-2 text-cream/70 hover:text-gold" title={p.available ? "Hide" : "Show"}>
                      {p.available ? <Eye size={14} /> : <EyeOff size={14} />}
                    </button>
                    <button data-testid={`edit-${p.id}`} onClick={() => setEditing(p)} className="px-3 py-1.5 rounded-md bg-gold text-brown-deep text-xs font-semibold inline-flex items-center gap-1" title="Edit"><Edit size={12} /> Edit</button>
                    <button data-testid={`dup-${p.id}`} onClick={() => duplicate(p)} className="p-2 text-cream/70 hover:text-gold" title="Duplicate"><Copy size={14} /></button>
                    <button data-testid={`del-${p.id}`} onClick={() => del(p)} className="px-3 py-1.5 rounded-md border border-red-400/40 text-red-300 text-xs inline-flex items-center gap-1" title="Delete"><Trash2 size={12} /> Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-start md:items-center justify-center p-3 md:p-6 overflow-y-auto">
          <div className="bg-brown border border-white/10 rounded-2xl p-5 md:p-8 w-full max-w-2xl my-6 md:my-0 md:max-h-[90vh] md:overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-display text-xl md:text-2xl text-cream">{editing.id ? t.admin.edit : t.admin.addNew}</h3>
              <button data-testid="close-edit" onClick={() => setEditing(null)} className="text-cream/60"><X /></button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {["en", "tr", "ar"].map((l) => (
                  <div key={l}>
                    <label className="text-xs uppercase tracking-widest text-gold">{t.admin.name} ({l})</label>
                    <input value={editing.name[l] || ""} onChange={(e) => setEditing({ ...editing, name: { ...editing.name, [l]: e.target.value } })} className="mt-1 w-full bg-brown-deep border border-white/10 rounded-lg px-3 py-2 text-cream" />
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {["en", "tr", "ar"].map((l) => (
                  <div key={l}>
                    <label className="text-xs uppercase tracking-widest text-gold">{t.admin.description} ({l})</label>
                    <textarea rows={2} value={editing.description?.[l] || ""} onChange={(e) => setEditing({ ...editing, description: { ...(editing.description || {}), [l]: e.target.value } })} className="mt-1 w-full bg-brown-deep border border-white/10 rounded-lg px-3 py-2 text-cream" />
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs uppercase tracking-widest text-gold">{t.admin.price}</label>
                  <input type="number" value={editing.price} onChange={(e) => setEditing({ ...editing, price: parseFloat(e.target.value) || 0 })} className="mt-1 w-full bg-brown-deep border border-white/10 rounded-lg px-3 py-2 text-cream" />
                </div>
                <div>
                  <label className="text-xs uppercase tracking-widest text-gold">{t.admin.category}</label>
                  <select value={editing.category_id} onChange={(e) => setEditing({ ...editing, category_id: e.target.value })} className="mt-1 w-full bg-brown-deep border border-white/10 rounded-lg px-3 py-2 text-cream">
                    <option value="">—</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{localName(c.name)}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs uppercase tracking-widest text-gold">{t.admin.image}</label>
                <div className="mt-2">
                  <ImageUpload value={editing.image} onChange={(url) => setEditing({ ...editing, image: url, gallery: [url] })} testId="product-image-upload" />
                </div>
              </div>
              <div>
                <label className="text-xs uppercase tracking-widest text-gold">{t.admin.badges}</label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {["new", "bestseller", "hot", "offer", "featured"].map((b) => {
                    const on = editing.badges?.includes(b);
                    return (
                      <button key={b} type="button" onClick={() => setEditing({ ...editing, badges: on ? editing.badges.filter((x) => x !== b) : [...(editing.badges || []), b] })} className={`px-3 py-1 rounded-full text-xs ${on ? "bg-gold text-brown-deep" : "border border-white/10 text-cream/70"}`}>
                        {t.badges[b]}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" checked={editing.available} onChange={(e) => setEditing({ ...editing, available: e.target.checked })} id="av" />
                <label htmlFor="av" className="text-cream/70 text-sm">{t.admin.available}</label>
              </div>
            </div>
            <div className="mt-6 flex gap-3 justify-end">
              <button onClick={() => setEditing(null)} className="btn-ghost-gold">{t.admin.cancel}</button>
              <button data-testid="save-product" onClick={save} className="btn-gold"><Save size={16} /> {t.admin.save}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CategoriesTab({ authHeaders, t, localName }) {
  const [cats, setCats] = useState([]);
  const [editing, setEditing] = useState(null);
  const reload = () => axios.get(`${API}/categories?active_only=false`).then((r) => setCats(r.data));
  useEffect(() => { reload(); }, []);

  const save = async () => {
    if (editing.id) await axios.put(`${API}/admin/categories/${editing.id}`, editing, { headers: authHeaders() });
    else await axios.post(`${API}/admin/categories`, editing, { headers: authHeaders() });
    toast.success(t.admin.saved);
    setEditing(null); reload();
  };
  const del = async (c) => {
    if (!window.confirm(t.admin.confirmDelete)) return;
    await axios.delete(`${API}/admin/categories/${c.id}`, { headers: authHeaders() });
    reload();
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div className="text-cream/60 text-sm">{cats.length} {t.admin.categories.toLowerCase()}</div>
        <button data-testid="add-category" onClick={() => setEditing({ slug: "", name: { en: "", tr: "", ar: "" }, image: "", order: 0, active: true })} className="btn-gold"><Plus size={16} /> {t.admin.addNew}</button>
      </div>
      <div className="grid gap-3">
        {cats.map((c) => (
          <div key={c.id} className="glass rounded-2xl p-4 flex items-center gap-4">
            <img src={c.image} alt="" className="w-16 h-16 rounded-xl object-cover" />
            <div className="flex-1">
              <div className="text-cream font-display text-xl">{localName(c.name)}</div>
              <div className="text-cream/50 text-xs">{c.slug}</div>
            </div>
            <button onClick={() => setEditing(c)} className="p-2 text-cream/70 hover:text-gold"><Edit size={14} /></button>
            <button onClick={() => del(c)} className="p-2 text-cream/70 hover:text-red-400"><Trash2 size={14} /></button>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-6">
          <div className="bg-brown border border-white/10 rounded-2xl p-8 w-full max-w-xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-display text-2xl text-cream">{t.admin.category}</h3>
              <button onClick={() => setEditing(null)} className="text-cream/60"><X /></button>
            </div>
            <div className="space-y-3">
              <input placeholder="slug" value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} className="w-full bg-brown-deep border border-white/10 rounded-lg px-3 py-2 text-cream" />
              {["en", "tr", "ar"].map((l) => (
                <input key={l} placeholder={`Name (${l})`} value={editing.name[l] || ""} onChange={(e) => setEditing({ ...editing, name: { ...editing.name, [l]: e.target.value } })} className="w-full bg-brown-deep border border-white/10 rounded-lg px-3 py-2 text-cream" />
              ))}
              <div>
                <label className="text-xs uppercase tracking-widest text-gold">Image</label>
                <div className="mt-2">
                  <ImageUpload value={editing.image} onChange={(url) => setEditing({ ...editing, image: url })} testId="cat-image-upload" />
                </div>
              </div>
            </div>
            <div className="mt-6 flex gap-3 justify-end">
              <button onClick={() => setEditing(null)} className="btn-ghost-gold">{t.admin.cancel}</button>
              <button data-testid="save-category" onClick={save} className="btn-gold">{t.admin.save}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function OrdersTab({ authHeaders, t }) {
  const [orders, setOrders] = useState([]);
  useEffect(() => { axios.get(`${API}/admin/orders`, { headers: authHeaders() }).then((r) => setOrders(r.data)); }, []);
  return (
    <div className="glass rounded-2xl overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-black/30 text-xs uppercase tracking-widest text-gold">
          <tr><th className="p-4 text-start">Date</th><th className="p-4 text-start">Items</th><th className="p-4 text-start">Total</th><th className="p-4 text-start">Notes</th><th className="p-4 text-start">Status</th></tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} className="border-t border-white/5">
              <td className="p-3 text-cream/70">{o.created_at?.slice(0, 16).replace("T", " ")}</td>
              <td className="p-3 text-cream">{o.items?.map((i) => `${i.product_name} × ${i.quantity}`).join(", ")}</td>
              <td className="p-3 text-gold">{o.total?.toFixed(2)} TRY</td>
              <td className="p-3 text-cream/60">{o.notes}</td>
              <td className="p-3"><span className="badge-outline">{o.status}</span></td>
            </tr>
          ))}
          {orders.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-cream/50">No orders yet</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

function ReviewsTab({ authHeaders, t, localName }) {
  const [items, setItems] = useState([]);
  const [n, setN] = useState({ name: "", rating: 5, comment: { en: "", tr: "", ar: "" }, approved: true });
  const reload = () => axios.get(`${API}/reviews`).then((r) => setItems(r.data));
  useEffect(() => { reload(); }, []);

  const create = async () => {
    await axios.post(`${API}/admin/reviews`, n, { headers: authHeaders() });
    setN({ name: "", rating: 5, comment: { en: "", tr: "", ar: "" }, approved: true });
    reload();
  };
  const del = async (r) => {
    await axios.delete(`${API}/admin/reviews/${r.id}`, { headers: authHeaders() });
    reload();
  };
  return (
    <div className="space-y-6">
      <div className="glass rounded-2xl p-6 space-y-3">
        <h4 className="font-display text-xl text-cream">Add Review</h4>
        <input placeholder="Name" value={n.name} onChange={(e) => setN({ ...n, name: e.target.value })} className="w-full bg-brown-deep border border-white/10 rounded-lg px-3 py-2 text-cream" />
        {["en", "tr", "ar"].map((l) => (
          <textarea key={l} placeholder={`Comment (${l})`} value={n.comment[l]} onChange={(e) => setN({ ...n, comment: { ...n.comment, [l]: e.target.value } })} rows={2} className="w-full bg-brown-deep border border-white/10 rounded-lg px-3 py-2 text-cream" />
        ))}
        <button data-testid="add-review" onClick={create} className="btn-gold">{t.admin.addNew}</button>
      </div>
      <div className="grid gap-3">
        {items.map((r) => (
          <div key={r.id} className="glass rounded-2xl p-5 flex items-start justify-between gap-4">
            <div>
              <div className="text-gold text-xs uppercase tracking-widest">{r.name} · ★ {r.rating}</div>
              <div className="text-cream/80 mt-2">{localName(r.comment)}</div>
            </div>
            <button onClick={() => del(r)} className="text-cream/60 hover:text-red-400"><Trash2 size={16} /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

function SettingsTab({ authHeaders, t }) {
  const [s, setS] = useState(null);
  useEffect(() => { axios.get(`${API}/settings`).then((r) => setS(r.data)); }, []);
  if (!s) return <div className="text-cream/60">{t.common.loading}</div>;
  const save = async () => {
    await axios.put(`${API}/admin/settings`, s, { headers: authHeaders() });
    toast.success(t.admin.saved);
  };
  const setField = (k, v) => setS({ ...s, [k]: v });
  const setTx = (k, l, v) => setS({ ...s, [k]: { ...(s[k] || {}), [l]: v } });

  const fields = [
    { key: "restaurant_name", label: "Restaurant Name" },
    { key: "whatsapp_number", label: "WhatsApp Number" },
    { key: "phone", label: "Phone" },
    { key: "email", label: "Email" },
    { key: "instagram", label: "Instagram URL" },
    { key: "facebook", label: "Facebook URL" },
    { key: "twitter", label: "Twitter/X URL" },
    { key: "tiktok", label: "TikTok URL" },
    { key: "youtube", label: "YouTube URL" },
    { key: "google_maps_url", label: "Google Maps Embed URL" },
    { key: "copyright", label: "Copyright" },
  ];

  const seoFields = [
    { key: "seo_title", label: "SEO Title" },
    { key: "seo_description", label: "Meta Description" },
    { key: "seo_keywords", label: "Meta Keywords" },
  ];

  return (
    <div className="glass rounded-2xl p-6 space-y-6">
      <div>
        <div className="text-xs uppercase tracking-widest text-gold mb-3">General</div>
        <div className="grid md:grid-cols-2 gap-4">
          {fields.map((f) => (
            <div key={f.key}>
              <label className="text-xs uppercase tracking-widest text-cream/50">{f.label}</label>
              <input data-testid={`set-${f.key}`} value={s[f.key] || ""} onChange={(e) => setField(f.key, e.target.value)} className="mt-1 w-full bg-brown-deep border border-white/10 rounded-lg px-3 py-2 text-cream" />
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="text-xs uppercase tracking-widest text-gold mb-3">Branding · Images</div>
        <div className="grid md:grid-cols-3 gap-4">
          <ImageUpload value={s.logo} onChange={(u) => setField("logo", u)} label="Logo" testId="upload-logo" />
          <ImageUpload value={s.hero_image} onChange={(u) => setField("hero_image", u)} label="Hero Image" testId="upload-hero" />
          <ImageUpload value={s.background_image} onChange={(u) => setField("background_image", u)} label="Background" testId="upload-bg" />
        </div>
      </div>

      {["address", "working_hours", "about", "footer_note"].map((f) => (
        <div key={f}>
          <label className="text-xs uppercase tracking-widest text-gold">{f.replace("_", " ")} (EN / TR / AR)</label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mt-1">
            {["en", "tr", "ar"].map((l) => (
              <textarea data-testid={`set-${f}-${l}`} key={l} placeholder={l} rows={2} value={s[f]?.[l] || ""} onChange={(e) => setTx(f, l, e.target.value)} className="bg-brown-deep border border-white/10 rounded-lg px-3 py-2 text-cream" />
            ))}
          </div>
        </div>
      ))}

      <div>
        <div className="text-xs uppercase tracking-widest text-gold mb-3">SEO</div>
        <div className="space-y-3">
          {seoFields.map((f) => (
            <div key={f.key}>
              <label className="text-[10px] uppercase tracking-widest text-cream/50">{f.label}</label>
              <input data-testid={`set-${f.key}`} value={s[f.key] || ""} onChange={(e) => setField(f.key, e.target.value)} className="mt-1 w-full bg-brown-deep border border-white/10 rounded-lg px-3 py-2 text-cream" />
            </div>
          ))}
          <ImageUpload value={s.seo_og_image} onChange={(u) => setField("seo_og_image", u)} label="OG Share Image" testId="upload-og" />
        </div>
      </div>

      <button data-testid="save-settings" onClick={save} className="btn-gold"><Save size={16} /> {t.admin.save}</button>
    </div>
  );
}
