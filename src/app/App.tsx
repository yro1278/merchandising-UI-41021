import { useState, useEffect, useRef, useMemo, useCallback, memo } from "react";
import { useIsMobile } from "../app/components/ui/use-mobile";
import {
  LayoutDashboard, ShoppingCart, Package, Tag, Truck, Star,
  ClipboardList, FileText, Activity, Brain, Cloud, UserCog,
  ScrollText, Settings, Search, Bell, ChevronLeft, ChevronRight,
  ChevronDown, TrendingUp, TrendingDown, AlertTriangle, CheckCircle,
  XCircle, Download, Filter, Plus, MoreHorizontal, ArrowUpRight,
  ArrowDownRight, Zap, ShieldCheck, DollarSign, Boxes, Award,
  Target, Clock, Calendar, RefreshCw, Eye, Printer, Mail,
  PackageOpen, BarChart3, Users, Database, LogOut, Moon, Sun,
  Minus, ChevronsUpDown, Info, Layers, PieChart, LineChart, X,
  CreditCard, QrCode, Receipt, CalendarClock, UserPlus, ListOrdered,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, PieChart as RPieChart,
  Pie, Cell, Legend, ComposedChart, Line, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from "recharts";
import { useAuth } from "../lib/auth";
import { apiFetch, getToken } from "../lib/api";

// ─── CONSTANTS ─────────────────────────────────────────────────────────────────
const V = "#5B21B6";      // primary violet
const VL = "#EDE9FE";     // violet light bg
const VD = "#4C1D95";     // violet dark
const SB = "#111827";     // sidebar charcoal
const BG = "#F8FAFC";     // main bg
const TX = "#0F172A";     // primary text
const TX2 = "#6B7280";    // secondary text
const BD = "#E5E7EB";     // border
const SUCCESS = "#22C55E";
const WARNING = "#F59E0B";
const ERROR = "#EF4444";
const INFO = "#3B82F6";

// ─── TYPES ─────────────────────────────────────────────────────────────────────
type NavKey =
  | "dashboard" | "sales" | "inventory" | "merchandise"
  | "suppliers" | "evaluation" | "purchase-orders"
  | "reports" | "kpi" | "bi" | "cloud" | "users" | "audit" | "settings"
  | "pos" | "reservations";

// ─── DATA HOOK ────────────────────────────────────────────────────────────────
const pieColors = [V, "#7C3AED", "#A78BFA", "#C4B5FD", "#DDD6FE"];

const iconMap: Record<string, React.ComponentType<any>> = { TrendingUp, AlertTriangle, Star, ShieldCheck, Target, Zap };

function useData(isAuthed: boolean) {
  const [salesTrendData, setSalesTrend] = useState<any[]>([]);
  const [categoryData, setCategoryData] = useState<any[]>([]);
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<any[]>([]);
  const [inventoryItems, setInventoryItems] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [biInsights, setBiInsights] = useState<any[]>([]);
  const [kpis, setKpis] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [supplierMetrics, setSupplierMetrics] = useState<any[]>([]);
  const [merchandise, setMerchandise] = useState<any[]>([]);
  const [salesTransactions, setSalesTransactions] = useState<any[]>([]);
  const [settings, setSettings] = useState<any[]>([]);
  const [reportTypes, setReportTypes] = useState<any[]>([]);
  const [scheduledReports, setScheduledReports] = useState<any[]>([]);
  const [cloudStats, setCloudStats] = useState<any>(null);
  const [cloudBackups, setCloudBackups] = useState<any[]>([]);
  const [posProducts, setPosProducts] = useState<any[]>([]);
  const [posSales, setPosSales] = useState<any[]>([]);
  const [reservations, setReservations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    try {
      const [trend, cats, products, po, inv, audit, bi, kpiData, userData, suppliers, merch, salesTx, sets, rTypes, schReports, cStats, cBackups] = await Promise.all([
        apiFetch<any[]>('/dashboard/sales-trend').catch(() => []),
        apiFetch<any[]>('/dashboard/category-breakdown').catch(() => []),
        apiFetch<any[]>('/dashboard/top-products').catch(() => []),
        apiFetch<any[]>('/purchase-orders').catch(() => []),
        apiFetch<any[]>('/inventory').catch(() => []),
        apiFetch<any[]>('/audit').catch(() => []),
        apiFetch<any[]>('/bi/insights').catch(() => []),
        apiFetch<any[]>('/kpi').catch(() => []),
        apiFetch<any[]>('/users').catch(() => []),
        apiFetch<any[]>('/suppliers/metrics').catch(() => []),
        apiFetch<any[]>('/merchandise').catch(() => []),
        apiFetch<any[]>('/sales/transactions').catch(() => []),
        apiFetch<any[]>('/settings').catch(() => []),
        apiFetch<any[]>('/reports/types').catch(() => []),
        apiFetch<any[]>('/reports/scheduled').catch(() => []),
        apiFetch<any>('/cloud/stats').catch(() => null),
        apiFetch<any[]>('/cloud/backups').catch(() => []),
        apiFetch<any[]>('/pos/products').catch(() => []),
        apiFetch<any[]>('/pos/sales').catch(() => []),
        apiFetch<any[]>('/reservations').catch(() => []),
      ]);
      setSalesTrend(trend);
      setCategoryData(cats);
      setTopProducts(products.map((p: any) => ({ rank: p.rank ?? p.rank_position, name: p.name, sku: p.sku, category: p.category, units: p.units ?? p.units_sold, revenue: p.revenue, margin: p.margin, stock: p.stock ?? p.stock_level, trend: p.trend || 'stable' })));
      setPurchaseOrders(po.map((o: any) => ({ id: o.order_id, supplier: o.supplier_name, date: o.order_date ? new Date(o.order_date).toLocaleDateString('en-US', {month:'short',day:'numeric',year:'numeric'}) : '', expected: o.expected_delivery ? new Date(o.expected_delivery).toLocaleDateString('en-US', {month:'short',day:'numeric',year:'numeric'}) : '', amount: o.amount, items: o.items_count, status: o.status })));
      setInventoryItems(inv.map((i: any) => ({ sku: i.sku, name: i.name, category: i.category, stock: i.stock, min: i.min_stock, max: i.max_stock, value: i.value, status: i.status })));
      setAuditLogs(audit.map((l: any) => ({ id: l.log_id, user: l.user_name, role: l.role, action: l.action, module: l.module, timestamp: l.created_at ? new Date(l.created_at).toLocaleString() : '', ip: l.ip_address, result: l.result })));
      setBiInsights(bi.map((b: any) => ({ ...b, icon: iconMap[b.icon] || TrendingUp, desc: b.description })));
      setKpis(kpiData.map((k: any) => ({ name: k.name, value: parseFloat(k.value), target: parseFloat(k.target), unit: k.unit, color: k.color })));
      setUsers(userData.map((u: any) => ({ name: u.name, email: u.email, role: u.role, dept: u.department, status: u.status, lastLogin: u.last_login ? new Date(u.last_login).toLocaleString() : 'Never' })));
      setSupplierMetrics(suppliers.map((s: any) => ({ name: s.name, quality: s.quality, delivery: s.delivery, cost: s.cost, reliability: s.reliability, rating: parseFloat(s.rating), spend: s.spend, status: s.status })));
      setMerchandise(merch);
      setSalesTransactions(salesTx);
      setSettings(sets);
      setReportTypes(rTypes);
      setScheduledReports(schReports);
      setCloudStats(cStats);
      setCloudBackups(cBackups);
      setPosProducts(prods);
      setPosSales(salesList);
      setReservations(resList);
    } catch(e) { console.error('Failed to load data', e); }
    setLoading(false);
  };

  useEffect(() => { if (isAuthed && getToken()) refresh(); else setLoading(false); }, [isAuthed]);

  return { salesTrendData, categoryData, topProducts, purchaseOrders, inventoryItems, auditLogs, biInsights, kpis, users, supplierMetrics, merchandise, salesTransactions, settings, reportTypes, scheduledReports, cloudStats, cloudBackups, posProducts, posSales, reservations, pieColors, loading, refresh };
}

// ─── LOGIN FORM ──────────────────────────────────────────────────────────────
function LoginForm() {
  const { login } = useAuth();
  const [email, setEmail] = useState("s.laurent@company.com");
  const [password, setPassword] = useState("password123");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setBusy(true);
    try { await login(email, password); }
    catch (err: any) { setError(err.message || "Login failed"); }
    finally { setBusy(false); }
  };

  return (
    <div className="flex h-screen items-center justify-center px-4" style={{ background: SB, fontFamily: "'Inter', sans-serif" }}>
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: V, boxShadow: `0 8px 24px ${V}50` }}>
            <Boxes size={24} className="text-white" />
          </div>
          <h1 className="text-xl font-bold text-white">MerchandiseMS</h1>
          <p className="text-sm mt-1" style={{ color: "#9CA3AF" }}>Sign in to your account</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 shadow-2xl">
          {error && <div className="mb-4 p-3 rounded-xl text-sm font-medium" style={{ background: "#FEF2F2", color: ERROR }} role="alert">{error}</div>}
          <div className="mb-4">
            <label htmlFor="login-email" className="block text-xs font-semibold mb-1.5" style={{ color: TX2 }}>Email</label>
            <input id="login-email" type="email" value={email} onChange={e => setEmail(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
              style={{ borderColor: BD, color: TX }} required />
          </div>
          <div className="mb-6">
            <label htmlFor="login-password" className="block text-xs font-semibold mb-1.5" style={{ color: TX2 }}>Password</label>
            <input id="login-password" type="password" value={password} onChange={e => setPassword(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
              style={{ borderColor: BD, color: TX }} required />
          </div>
          <button type="submit" disabled={busy}
            className="w-full py-2.5 rounded-xl text-sm font-bold text-white transition-colors focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
            style={{ background: busy ? "#9CA3AF" : V }}>
            {busy ? "Signing in…" : "Sign In"}
          </button>
          <p className="text-xs text-center mt-4" style={{ color: TX2 }}>Demo: s.laurent@company.com / password123</p>
        </form>
      </div>
    </div>
  );
}

// ─── MODAL COMPONENT ──────────────────────────────────────────────────────────
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { closeRef.current?.focus(); const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); }; document.addEventListener("keydown", handler); return () => document.removeEventListener("keydown", handler); }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: "rgba(0,0,0,0.5)" }} onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[80vh] overflow-y-auto p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-base font-bold" style={{ color: TX }}>{title}</h3>
          <button ref={closeRef} onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2" aria-label="Close dialog"><X size={16} style={{ color: TX2 }} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── SIDEBAR NAV GROUPS ─────────────────────────────────────────────────────────
const navGroups = [
  {
    label: "Main",
    items: [
      { key: "dashboard" as NavKey, icon: LayoutDashboard, label: "Dashboard" },
      { key: "pos" as NavKey, icon: CreditCard, label: "Point of Sale" },
      { key: "reservations" as NavKey, icon: CalendarClock, label: "Reservations" },
      { key: "sales" as NavKey, icon: ShoppingCart, label: "Sales Management" },
      { key: "inventory" as NavKey, icon: Package, label: "Inventory" },
      { key: "merchandise" as NavKey, icon: Tag, label: "Merchandise" },
    ],
  },
  {
    label: "Procurement",
    items: [
      { key: "suppliers" as NavKey, icon: Truck, label: "Supplier Management" },
      { key: "evaluation" as NavKey, icon: Star, label: "Supplier Evaluation" },
      { key: "purchase-orders" as NavKey, icon: ClipboardList, label: "Purchase Orders", badge: "23" },
    ],
  },
  {
    label: "Analytics & BI",
    items: [
      { key: "reports" as NavKey, icon: FileText, label: "Reports" },
      { key: "kpi" as NavKey, icon: Activity, label: "KPI Monitoring" },
      { key: "bi" as NavKey, icon: Brain, label: "Business Intelligence" },
    ],
  },
  {
    label: "System",
    items: [
      { key: "cloud" as NavKey, icon: Cloud, label: "Cloud Sync" },
      { key: "users" as NavKey, icon: UserCog, label: "User Management" },
      { key: "audit" as NavKey, icon: ScrollText, label: "Audit Logs" },
      { key: "settings" as NavKey, icon: Settings, label: "Settings" },
    ],
  },
];

// ─── HELPERS ───────────────────────────────────────────────────────────────────
function cx(...c: (string | false | undefined | null)[]) { return c.filter(Boolean).join(" "); }

function useCountUp(target: number, duration = 1200) {
  const [v, setV] = useState(0);
  const ref = useRef<number | null>(null);
  useEffect(() => {
    if (ref.current !== null) cancelAnimationFrame(ref.current);
    const start = performance.now();
    const frame = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setV(Math.round(ease * target));
      if (p < 1) ref.current = requestAnimationFrame(frame);
    };
    ref.current = requestAnimationFrame(frame);
    return () => { if (ref.current !== null) cancelAnimationFrame(ref.current); };
  }, [target, duration]);
  return v;
}

function Counter({ value, prefix = "", suffix = "" }: { value: number; prefix?: string; suffix?: string }) {
  const v = useCountUp(value);
  return <>{prefix}{v.toLocaleString()}{suffix}</>;
}

const TT_STYLE = {
  background: "#111827",
  border: "none",
  borderRadius: 10,
  color: "#F9FAFB",
  fontSize: 12,
  fontFamily: "Inter, sans-serif",
  padding: "10px 14px",
  boxShadow: "0 10px 25px rgba(0,0,0,0.25)",
};

const statusCfg: Record<string, { bg: string; text: string; dot: string }> = {
  Healthy:     { bg: "#F0FDF4", text: "#15803D", dot: SUCCESS },
  Low:         { bg: "#FFFBEB", text: "#92400E", dot: WARNING },
  Critical:    { bg: "#FEF2F2", text: "#991B1B", dot: ERROR },
  Active:      { bg: "#F0FDF4", text: "#15803D", dot: SUCCESS },
  Suspended:   { bg: "#FEF2F2", text: "#991B1B", dot: ERROR },
  Excellent:   { bg: "#EDE9FE", text: "#5B21B6", dot: V },
  Good:        { bg: "#EFF6FF", text: "#1D4ED8", dot: INFO },
  Review:      { bg: "#FFFBEB", text: "#92400E", dot: WARNING },
  Confirmed:   { bg: "#EFF6FF", text: "#1D4ED8", dot: INFO },
  "In Transit":{ bg: "#F0FDF4", text: "#15803D", dot: SUCCESS },
  Pending:     { bg: "#FFFBEB", text: "#92400E", dot: WARNING },
  Draft:       { bg: "#F9FAFB", text: "#6B7280", dot: "#D1D5DB" },
  Success:     { bg: "#F0FDF4", text: "#15803D", dot: SUCCESS },
  Failed:      { bg: "#FEF2F2", text: "#991B1B", dot: ERROR },
  Completed:   { bg: "#F0FDF4", text: "#15803D", dot: SUCCESS },
  Voided:      { bg: "#FEF2F2", text: "#991B1B", dot: ERROR },
  Ready:       { bg: "#EFF6FF", text: "#1D4ED8", dot: INFO },
};

function StatusBadge({ label }: { label: string }) {
  const cfg = statusCfg[label] ?? { bg: "#F3F4F6", text: "#6B7280", dot: "#9CA3AF" };
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border"
      style={{ background: cfg.bg, color: cfg.text, borderColor: cfg.bg }}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: cfg.dot }} />
      {label}
    </span>
  );
}

function StarRow({ rating }: { rating: number }) {
  return (
    <span className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={11}
          className={i <= Math.round(rating) ? "fill-amber-400 text-amber-400" : "text-gray-200 fill-gray-200"} />
      ))}
      <span className="ml-1 text-xs font-semibold text-slate-500">{rating}</span>
    </span>
  );
}

// ─── SHARED UI ─────────────────────────────────────────────────────────────────
function Card({ children, className = "", p = true }: { children: React.ReactNode; className?: string; p?: boolean }) {
  return (
    <div className={cx("bg-white rounded-2xl border", p && "p-6", className)}
      style={{ borderColor: BD, boxShadow: "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)" }}>
      {children}
    </div>
  );
}

function PrimaryBtn({ children, icon: Icon, onClick, size = "md" }: {
  children?: React.ReactNode; icon?: React.ElementType; onClick?: () => void; size?: "sm" | "md";
}) {
  return (
    <button onClick={onClick}
      className={cx("inline-flex items-center gap-2 font-semibold rounded-xl transition-all duration-150 hover:opacity-90 active:scale-95 focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2",
        size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm"
      )}
      style={{ background: V, color: "#fff" }}>
      {Icon && <Icon size={size === "sm" ? 12 : 14} />}
      {children}
    </button>
  );
}

function SecondaryBtn({ children, icon: Icon, onClick, size = "md" }: {
  children?: React.ReactNode; icon?: React.ElementType; onClick?: () => void; size?: "sm" | "md";
}) {
  return (
    <button onClick={onClick}
      className={cx("inline-flex items-center gap-2 font-semibold rounded-xl border bg-white transition-all duration-150 hover:bg-violet-50 active:scale-95 focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2",
        size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm"
      )}
      style={{ color: V, borderColor: V }}>
      {Icon && <Icon size={size === "sm" ? 12 : 14} />}
      {children}
    </button>
  );
}

function GhostBtn({ children, icon: Icon, onClick }: { children?: React.ReactNode; icon?: React.ElementType; onClick?: () => void }) {
  return (
    <button onClick={onClick}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl transition-colors hover:bg-gray-100 text-gray-600 focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2">
      {Icon && <Icon size={12} />}
      {children}
    </button>
  );
}

function SectionHead({ title, subtitle, children }: { title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-5">
      <div>
        <h3 className="text-base font-bold" style={{ color: TX }}>{title}</h3>
        {subtitle && <p className="text-xs mt-0.5" style={{ color: TX2 }}>{subtitle}</p>}
      </div>
      {children && <div className="flex items-center gap-2 shrink-0 flex-wrap">{children}</div>}
    </div>
  );
}

function SearchBar({ placeholder = "Search…", className = "" }: { placeholder?: string; className?: string }) {
  return (
    <div className={cx("flex items-center gap-2 border bg-white rounded-xl px-3 py-2", className)} style={{ borderColor: BD }}>
      <Search size={14} style={{ color: TX2 }} />
      <input placeholder={placeholder}
        aria-label={placeholder}
        className="bg-transparent text-sm focus:outline-none flex-1"
        style={{ color: TX }} />
    </div>
  );
}

function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
      <div>
        <h2 className="text-xl font-bold" style={{ color: TX }}>{title}</h2>
        {subtitle && <p className="text-sm mt-0.5" style={{ color: TX2 }}>{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2 flex-wrap">{children}</div>
    </div>
  );
}

function TableBase({ headers, children }: { headers: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm min-w-[640px]">
        <thead>
          <tr style={{ background: "#F9FAFB", borderBottom: `1px solid ${BD}` }}>
            {headers.map((h) => (
              <th key={h} className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wider whitespace-nowrap" style={{ color: TX2 }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

function TableRow({ children, last = false }: { children: React.ReactNode; last?: boolean }) {
  return (
    <tr className="transition-colors hover:bg-violet-50/30 cursor-pointer"
      style={{ borderBottom: last ? "none" : `1px solid ${BD}` }}>
      {children}
    </tr>
  );
}

function Td({ children, mono = false }: { children: React.ReactNode; mono?: boolean }) {
  return (
    <td className={cx("px-5 py-3.5 text-sm", mono && "font-mono text-xs")} style={{ color: TX }}>
      {children}
    </td>
  );
}

function TdSub({ children }: { children: React.ReactNode }) {
  return <td className="px-5 py-3.5 text-xs" style={{ color: TX2 }}>{children}</td>;
}

function Pagination({ total, current = 1 }: { total: number; current?: number }) {
  return (
    <div className="px-5 py-3.5 flex items-center justify-between border-t" style={{ borderColor: BD }}>
      <span className="text-xs" style={{ color: TX2 }}>Showing {Math.min(5, total)} of {total} records</span>
      <div className="flex items-center gap-1">
        {[1, 2, 3, "...", Math.ceil(total / 5)].map((p, i) => (
          <button key={i}
            className={cx("w-7 h-7 rounded-lg text-xs font-medium transition-colors",
              p === current ? "text-white" : "hover:bg-gray-100"
            )}
            style={p === current ? { background: V, color: "#fff" } : { color: TX2 }}>
            {p}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── KPI STAT CARD ─────────────────────────────────────────────────────────────
function KpiCard({ label, value, change, up, icon: Icon, iconBg, iconColor, prefix = "", suffix = "" }: {
  label: string; value: number; change: string; up: boolean;
  icon: React.ElementType; iconBg: string; iconColor: string;
  prefix?: string; suffix?: string;
}) {
  return (
    <Card>
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: iconBg }}>
          <Icon size={18} style={{ color: iconColor }} />
        </div>
        <span className={cx("flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full",
          up ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"
        )}>
          {up ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
          {change}
        </span>
      </div>
      <div className="text-2xl font-bold mb-0.5" style={{ color: TX }}>
        <Counter value={value} prefix={prefix} suffix={suffix} />
      </div>
      <div className="text-xs font-medium" style={{ color: TX2 }}>{label}</div>
    </Card>
  );
}

// ─── PAGES ─────────────────────────────────────────────────────────────────────

function DashboardPage({ data }: { data: ReturnType<typeof useData> }) {
  const { salesTrendData, categoryData, topProducts, inventoryItems, pieColors } = data;
  const kpiCards = [
    { label: "Total Sales (YTD)", value: 4788, change: "+24.8%", up: true, icon: DollarSign, iconBg: VL, iconColor: V, prefix: "$", suffix: "K" },
    { label: "Monthly Revenue", value: 632, change: "+8.3%", up: true, icon: TrendingUp, iconBg: "#EFF6FF", iconColor: INFO, prefix: "$", suffix: "K" },
    { label: "Gross Profit (Jul)", value: 162, change: "+12.1%", up: true, icon: BarChart3, iconBg: "#F0FDF4", iconColor: SUCCESS, prefix: "$", suffix: "K" },
    { label: "Active Suppliers", value: 47, change: "+2", up: true, icon: Truck, iconBg: "#FFFBEB", iconColor: WARNING },
    { label: "Inventory Value", value: 2840, change: "+4.2%", up: true, icon: Boxes, iconBg: VL, iconColor: V, prefix: "$", suffix: "K" },
    { label: "Low Stock Alerts", value: 6, change: "+2", up: false, icon: AlertTriangle, iconBg: "#FEF2F2", iconColor: ERROR },
    { label: "Purchase Orders", value: 23, change: "-5", up: false, icon: ClipboardList, iconBg: "#FFFBEB", iconColor: WARNING },
    { label: "Sales Growth MoM", value: 8, change: "+1.2pp", up: true, icon: TrendingUp, iconBg: "#F0FDF4", iconColor: SUCCESS, suffix: "%" },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-2xl px-4 py-6 md:px-8 flex items-center justify-between relative overflow-hidden"
        style={{ background: V }}>
        <div className="absolute inset-0 opacity-[0.06]"
          style={{ backgroundImage: "radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
        <div className="relative">
          <p className="text-violet-200 text-sm font-medium mb-1">Good morning, Sophie ✨</p>
          <h1 className="text-white text-xl font-bold mb-1">Merchandising Management System</h1>
          <p className="text-violet-200 text-sm max-w-2xl leading-relaxed">
            Automated Report Generation · Real-Time KPI Monitoring · Supplier Evaluation · Cloud-Based Business Intelligence
          </p>
        </div>
        <div className="relative hidden lg:flex items-center gap-6">
          {[
            { label: "Cloud Status", val: "Synced", icon: Cloud, ok: true },
            { label: "Last Backup", val: "07:00 UTC", icon: Clock, ok: true },
          ].map((item) => (
            <div key={item.label} className="text-center">
              <div className="flex items-center gap-1.5 text-violet-200 text-xs mb-1 justify-center">
                <item.icon size={11} />
                {item.label}
              </div>
              <div className="flex items-center gap-1.5 text-white text-sm font-semibold justify-center">
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: item.ok ? SUCCESS : ERROR }} />
                {item.val}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpiCards.map((k) => <KpiCard key={k.label} {...k} />)}
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2" p={false}>
          <div className="p-6 pb-0">
            <SectionHead title="Monthly Sales Trend" subtitle="Revenue, Sales & Profit — Jan to Dec 2026">
              <GhostBtn icon={Filter}>Filter</GhostBtn>
              <SecondaryBtn icon={Download} size="sm">Export</SecondaryBtn>
            </SectionHead>
          </div>
          <div className="px-6 pb-6">
            <ResponsiveContainer width="100%" height={240}>
              <ComposedChart data={salesTrendData}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={V} stopOpacity={0.12} />
                    <stop offset="100%" stopColor={V} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={BD} vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: TX2, fontFamily: "Inter" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: TX2, fontFamily: "Inter" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}K`} />
                <Tooltip contentStyle={TT_STYLE} formatter={(v: number) => [`$${v}K`, ""]} />
                <Area type="monotone" dataKey="revenue" stroke={V} strokeWidth={2.5} fill="url(#revGrad)" dot={false} name="Revenue" />
                <Line type="monotone" dataKey="sales" stroke={INFO} strokeWidth={1.5} dot={false} name="Sales" strokeDasharray="4 3" />
                <Line type="monotone" dataKey="profit" stroke={SUCCESS} strokeWidth={1.5} dot={false} name="Profit" />
              </ComposedChart>
            </ResponsiveContainer>
            <div className="flex items-center gap-5 mt-2">
              {[{ c: V, l: "Revenue" }, { c: INFO, l: "Sales", d: true }, { c: SUCCESS, l: "Profit" }].map((i) => (
                <div key={i.l} className="flex items-center gap-1.5 text-xs" style={{ color: TX2 }}>
                  <div className="h-0.5 w-5 rounded" style={{ background: i.d ? "transparent" : i.c, borderTop: i.d ? `2px dashed ${i.c}` : undefined }} />
                  {i.l}
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card p={false}>
          <div className="p-6 pb-2">
            <SectionHead title="Revenue Mix" subtitle="By product category" />
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <RPieChart>
              <Pie data={categoryData} cx="50%" cy="50%" innerRadius={55} outerRadius={82}
                paddingAngle={3} dataKey="value" stroke="none">
                {categoryData.map((_, i) => <Cell key={i} fill={pieColors[i % pieColors.length]} />)}
              </Pie>
              <Tooltip contentStyle={TT_STYLE} formatter={(v: number) => [`${v}%`, ""]} />
            </RPieChart>
          </ResponsiveContainer>
          <div className="px-6 pb-6 space-y-2 mt-1">
            {categoryData.map((d, i) => (
              <div key={d.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ background: pieColors[i % pieColors.length] }} />
                  <span style={{ color: TX2 }}>{d.name}</span>
                </div>
                <span className="font-bold" style={{ color: TX }}>{d.value}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2" p={false}>
          <div className="p-6 pb-0">
            <SectionHead title="Product Category Performance" subtitle="Sales volume by category">
              <GhostBtn icon={Filter}>Filter</GhostBtn>
            </SectionHead>
          </div>
          <div className="px-6 pb-6">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={categoryData} barSize={32}>
                <CartesianGrid strokeDasharray="3 3" stroke={BD} vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: TX2, fontFamily: "Inter" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: TX2, fontFamily: "Inter" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
                <Tooltip contentStyle={TT_STYLE} formatter={(v: number) => [`${v}%`, "Share"]} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}
                  fill={V}
                  activeBar={{ fill: VD }} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Low Stock Alerts */}
        <Card p={false}>
          <div className="p-6 pb-3">
            <SectionHead title="Low Stock Alerts">
              <span className="text-xs font-bold px-2 py-1 rounded-full" style={{ background: "#FEF2F2", color: ERROR }}>
                {inventoryItems.filter(i => i.status !== "Healthy").length} items
              </span>
            </SectionHead>
          </div>
          <div className="px-6 pb-6 space-y-3">
            {inventoryItems.filter(i => i.status !== "Healthy").map((item) => {
              const pct = (item.stock / item.min) * 100;
              const barColor = item.status === "Critical" ? ERROR : WARNING;
              return (
                <div key={item.sku} className="rounded-xl p-3 border" style={{ borderColor: BD }}>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="text-xs font-semibold" style={{ color: TX }}>{item.name}</div>
                      <div className="text-[10px] font-mono mt-0.5" style={{ color: TX2 }}>{item.sku}</div>
                    </div>
                    <StatusBadge label={item.status} />
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 rounded-full" style={{ background: BD }}>
                      <div className="h-full rounded-full" style={{ width: `${Math.min(pct, 100)}%`, background: barColor }} />
                    </div>
                    <span className="text-[10px] font-mono" style={{ color: TX2 }}>{item.stock}/{item.min}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Top Products Table */}
      <Card p={false}>
          <div className="p-6 border-b" style={{ borderColor: BD }}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold" style={{ color: TX }}>Top Selling Products</h3>
              <p className="text-xs mt-0.5" style={{ color: TX2 }}>Best performing SKUs — July 2026</p>
            </div>
            <div className="flex gap-2 flex-wrap">
              <SearchBar placeholder="Search products…" className="w-full sm:w-48" />
              <GhostBtn icon={Filter}>Filter</GhostBtn>
              <SecondaryBtn icon={Download} size="sm">Export</SecondaryBtn>
            </div>
          </div>
        </div>
        <TableBase headers={["#", "Product", "SKU", "Category", "Units Sold", "Revenue", "Margin", "Stock", "Trend"]}>
          {topProducts.map((p, i) => (
            <TableRow key={p.sku} last={i === topProducts.length - 1}>
              <Td>
                <span className="w-6 h-6 rounded-lg inline-flex items-center justify-center text-xs font-bold"
                  style={{ background: i === 0 ? "#FFFBEB" : i === 1 ? "#F1F5F9" : "#F9FAFB", color: i === 0 ? "#92400E" : TX2 }}>
                  {p.rank}
                </span>
              </Td>
              <td className="px-5 py-3.5">
                <span className="text-sm font-semibold" style={{ color: TX }}>{p.name}</span>
              </td>
              <Td mono>{p.sku}</Td>
              <TdSub>{p.category}</TdSub>
              <td className="px-5 py-3.5 text-sm font-semibold" style={{ color: TX }}>{p.units.toLocaleString()}</td>
              <td className="px-5 py-3.5 text-sm font-bold" style={{ color: V }}>{p.revenue}</td>
              <TdSub>{p.margin}</TdSub>
              <Td mono>{p.stock}</Td>
              <td className="px-5 py-3.5">
                {p.trend === "up"
                  ? <TrendingUp size={14} style={{ color: SUCCESS }} />
                  : p.trend === "down"
                  ? <TrendingDown size={14} style={{ color: ERROR }} />
                  : <Minus size={14} style={{ color: TX2 }} />}
              </td>
            </TableRow>
          ))}
        </TableBase>
        <Pagination total={topProducts.length} />
      </Card>
    </div>
  );
}

function InventoryPage({ data }: { data: ReturnType<typeof useData> }) {
  const { inventoryItems, refresh } = data;
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ sku: "", name: "", category: "", stock: 0, min_stock: 50, max_stock: 200, value: "" });
  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await apiFetch('/inventory', { method: 'POST', body: JSON.stringify(form) }); setShowModal(false); setForm({ sku: "", name: "", category: "", stock: 0, min_stock: 50, max_stock: 200, value: "" }); refresh(); } catch(err: any) { alert(err.message); }
  };
  return (
    <div className="space-y-6">
      <PageHeader title="Inventory Management" subtitle="Real-time stock levels, valuation, and reorder management">
        <GhostBtn icon={Filter}>Filter</GhostBtn>
        <SecondaryBtn icon={Download}>Export</SecondaryBtn>
        <PrimaryBtn icon={Plus} onClick={() => setShowModal(true)}>Add Item</PrimaryBtn>
      </PageHeader>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total SKUs", value: 312, icon: Boxes, iconBg: VL, iconColor: V },
          { label: "Healthy Stock", value: 274, icon: CheckCircle, iconBg: "#F0FDF4", iconColor: SUCCESS },
          { label: "Low / Critical", value: 6, icon: AlertTriangle, iconBg: "#FEF2F2", iconColor: ERROR },
          { label: "Total Value", value: 2840, icon: DollarSign, iconBg: "#FFFBEB", iconColor: WARNING },
        ].map((s) => (
          <Card key={s.label}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: s.iconBg }}>
                <s.icon size={18} style={{ color: s.iconColor }} />
              </div>
              <div>
                <div className="text-xl font-bold" style={{ color: TX }}>
                  {s.label === "Total Value" ? <Counter value={s.value} prefix="$" suffix="K" /> : <Counter value={s.value} />}
                </div>
                <div className="text-xs" style={{ color: TX2 }}>{s.label}</div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card p={false}>
        <div className="p-5 border-b flex flex-wrap items-center gap-3" style={{ borderColor: BD }}>
          <SearchBar placeholder="Search inventory…" className="flex-1 min-w-[200px] max-w-xs" />
          <select className="border rounded-xl px-3 py-2 text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500" style={{ borderColor: BD, color: TX2 }}>
            <option>All Categories</option>
            <option>Electronics</option>
            <option>Apparel</option>
            <option>Furniture</option>
            <option>Groceries</option>
          </select>
          <select className="border rounded-xl px-3 py-2 text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500" style={{ borderColor: BD, color: TX2 }}>
            <option>All Statuses</option>
            <option>Healthy</option>
            <option>Low</option>
            <option>Critical</option>
          </select>
          <div className="ml-auto flex gap-2">
            <SecondaryBtn icon={Printer} size="sm">PDF</SecondaryBtn>
            <SecondaryBtn icon={Download} size="sm">Excel</SecondaryBtn>
          </div>
        </div>
        <TableBase headers={["SKU", "Product Name", "Category", "Stock", "Min. Level", "Max. Level", "Value", "Status", ""]}>
          {inventoryItems.map((item, i) => {
            const pct = (item.stock / item.max) * 100;
            return (
              <TableRow key={item.sku} last={i === inventoryItems.length - 1}>
                <Td mono>{item.sku}</Td>
                <td className="px-5 py-3.5">
                  <span className="text-sm font-semibold" style={{ color: TX }}>{item.name}</span>
                </td>
                <TdSub>{item.category}</TdSub>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-1.5 rounded-full" style={{ background: BD }}>
                      <div className="h-full rounded-full" style={{
                        width: `${pct}%`,
                        background: item.status === "Critical" ? ERROR : item.status === "Low" ? WARNING : SUCCESS,
                      }} />
                    </div>
                    <span className="text-xs font-semibold" style={{ color: TX }}>{item.stock}</span>
                  </div>
                </td>
                <Td mono>{item.min}</Td>
                <Td mono>{item.max}</Td>
                <td className="px-5 py-3.5 text-sm font-semibold" style={{ color: V }}>{item.value}</td>
                <Td><StatusBadge label={item.status} /></Td>
                <td className="px-5 py-3.5">
                  <button className="text-gray-400 hover:text-gray-600 transition-colors focus-visible:ring-2 focus-visible:ring-violet-500 rounded" aria-label="More options"><MoreHorizontal size={14} /></button>
                </td>
              </TableRow>
            );
          })}
        </TableBase>
        <Pagination total={312} />
      </Card>
      {showModal && (
        <Modal title="Add Inventory Item" onClose={() => setShowModal(false)}>
          <form onSubmit={handleAdd} className="space-y-4">
            <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>SKU</label><input required value={form.sku} onChange={e=>setForm({...form,sku:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Name</label><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Category</label><input required value={form.category} onChange={e=>setForm({...form,category:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            <div className="grid grid-cols-3 gap-3">
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Stock</label><input type="number" value={form.stock} onChange={e=>setForm({...form,stock:+e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Min Stock</label><input type="number" value={form.min_stock} onChange={e=>setForm({...form,min_stock:+e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Max Stock</label><input type="number" value={form.max_stock} onChange={e=>setForm({...form,max_stock:+e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl text-sm font-bold text-white" style={{background:V}}>Save Item</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function SuppliersPage({ data }: { data: ReturnType<typeof useData> }) {
  const { supplierMetrics, refresh } = data;
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", contact_person: "", email: "", phone: "", category: "Mixed" });
  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await apiFetch('/suppliers', { method: 'POST', body: JSON.stringify(form) }); setShowModal(false); setForm({ name: "", contact_person: "", email: "", phone: "", category: "Mixed" }); refresh(); } catch(err: any) { alert(err.message); }
  };
  return (
    <div className="space-y-6">
      <PageHeader title="Supplier Management" subtitle="47 active supplier relationships across all categories">
        <SecondaryBtn icon={Download}>Export</SecondaryBtn>
        <PrimaryBtn icon={Plus} onClick={() => setShowModal(true)}>Add Supplier</PrimaryBtn>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2" p={false}>
          <div className="p-6 pb-0">
            <SectionHead title="Performance Radar" subtitle="Multi-dimensional comparison — top 3 suppliers" />
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={[
              { metric: "Quality", A: 94, B: 78, C: 87 },
              { metric: "Delivery", A: 91, B: 84, C: 97 },
              { metric: "Cost Eff.", A: 87, B: 92, C: 74 },
              { metric: "Reliability", A: 96, B: 80, C: 89 },
              { metric: "Support", A: 92, B: 75, C: 84 },
            ]}>
              <PolarGrid stroke={BD} />
              <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: TX2, fontFamily: "Inter" }} />
              <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 9, fill: TX2 }} />
              <Radar name="TechSource" dataKey="A" stroke={V} fill={V} fillOpacity={0.15} strokeWidth={2} />
              <Radar name="GlobalTrade" dataKey="B" stroke={INFO} fill={INFO} fillOpacity={0.1} strokeWidth={1.5} />
              <Radar name="FastLogix" dataKey="C" stroke={SUCCESS} fill={SUCCESS} fillOpacity={0.1} strokeWidth={1.5} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontFamily: "Inter", fontSize: 11, color: TX2 }} />
              <Tooltip contentStyle={TT_STYLE} />
            </RadarChart>
          </ResponsiveContainer>
        </Card>

        <Card p={false}>
          <div className="p-6 pb-3">
            <SectionHead title="Overall Scores" subtitle="Composite performance index" />
          </div>
          <div className="px-6 pb-6 space-y-4">
            {supplierMetrics.map((s) => {
              const score = Math.round((s.quality + s.delivery + s.reliability) / 3);
              return (
                <div key={s.name}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-semibold" style={{ color: TX }}>{s.name}</span>
                    <span className="text-xs font-bold" style={{ color: score >= 88 ? V : score >= 78 ? WARNING : ERROR }}>{score}</span>
                  </div>
                  <div className="h-2 rounded-full" style={{ background: BD }}>
                    <div className="h-full rounded-full" style={{
                      width: `${score}%`,
                      background: score >= 88 ? V : score >= 78 ? WARNING : ERROR,
                    }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <Card p={false}>
        <div className="p-5 border-b flex flex-wrap items-center gap-3" style={{ borderColor: BD }}>
          <SearchBar placeholder="Search suppliers…" className="flex-1 min-w-[200px] max-w-xs" />
          <div className="ml-auto flex gap-2">
            <SecondaryBtn icon={Printer} size="sm">PDF</SecondaryBtn>
            <SecondaryBtn icon={Download} size="sm">Excel</SecondaryBtn>
          </div>
        </div>
        <TableBase headers={["Supplier", "ID", "Category", "Orders", "Rating", "On-Time", "Defect Rate", "Annual Spend", "Status", ""]}>
          {supplierMetrics.map((s, i) => (
            <TableRow key={s.name} last={i === supplierMetrics.length - 1}>
              <td className="px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold"
                    style={{ background: V }}>{s.name.charAt(0)}</div>
                  <span className="text-sm font-semibold" style={{ color: TX }}>{s.name}</span>
                </div>
              </td>
              <Td mono>{`SUP-00${i + 1}`}</Td>
              <TdSub>Mixed</TdSub>
              <Td>{[148, 92, 214, 67, 183][i]}</Td>
              <Td><StarRow rating={s.rating} /></Td>
              <td className="px-5 py-3.5 text-sm font-bold" style={{ color: s.delivery >= 90 ? SUCCESS : WARNING }}>{s.delivery}%</td>
              <td className="px-5 py-3.5 text-sm font-semibold" style={{ color: s.reliability >= 85 ? SUCCESS : ERROR }}>
                {[2.1, 4.8, 3.2, 0.9, 2.7][i]}%
              </td>
              <td className="px-5 py-3.5 text-sm font-bold" style={{ color: V }}>{s.spend}</td>
              <Td><StatusBadge label={s.status} /></Td>
              <td className="px-5 py-3.5">
                <button className="text-gray-400 hover:text-gray-600 transition-colors focus-visible:ring-2 focus-visible:ring-violet-500 rounded" aria-label="More options"><MoreHorizontal size={14} /></button>
              </td>
            </TableRow>
          ))}
        </TableBase>
        <Pagination total={47} />
      </Card>
      {showModal && (
        <Modal title="Add Supplier" onClose={() => setShowModal(false)}>
          <form onSubmit={handleAdd} className="space-y-4">
            <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Name</label><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Contact Person</label><input value={form.contact_person} onChange={e=>setForm({...form,contact_person:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Email</label><input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Phone</label><input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            </div>
            <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Category</label><input value={form.category} onChange={e=>setForm({...form,category:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            <button type="submit" className="w-full py-2.5 rounded-xl text-sm font-bold text-white" style={{background:V}}>Save Supplier</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function EvaluationPage({ data }: { data: ReturnType<typeof useData> }) {
  const { supplierMetrics } = data;
  const [selected, setSelected] = useState(0);
  const s = supplierMetrics[selected];
  const overall = Math.round((s.quality + s.delivery + s.cost + s.reliability) / 4);
  const overallRating = +(overall / 20).toFixed(1);

  return (
    <div className="space-y-6">
      <PageHeader title="Supplier Evaluation" subtitle="Comprehensive performance scoring and history tracking">
        <SecondaryBtn icon={Calendar}>View History</SecondaryBtn>
        <PrimaryBtn icon={FileText}>Generate Report</PrimaryBtn>
      </PageHeader>

      {/* Selector */}
      <div className="flex gap-2 flex-wrap">
        {supplierMetrics.map((s, i) => (
          <button key={s.name} onClick={() => setSelected(i)}
            className="px-4 py-2 rounded-xl text-sm font-semibold border transition-all"
            style={{
              background: selected === i ? V : "#fff",
              color: selected === i ? "#fff" : TX,
              borderColor: selected === i ? V : BD,
              boxShadow: selected === i ? `0 4px 12px ${V}30` : undefined,
            }}>
            {s.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Score ring */}
        <Card className="text-center">
          <div className="flex items-center justify-center mb-4">
            <div className="relative w-32 h-32">
              <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                <circle cx="60" cy="60" r="50" fill="none" stroke={BD} strokeWidth="10" />
                <circle cx="60" cy="60" r="50" fill="none" stroke={V} strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${(overall / 100) * 314} 314`}
                  className="transition-all duration-700" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold" style={{ color: V }}>{overall}</span>
                <span className="text-xs" style={{ color: TX2 }}>/ 100</span>
              </div>
            </div>
          </div>
          <h3 className="text-sm font-bold mb-1" style={{ color: TX }}>{s.name}</h3>
          <div className="flex justify-center mb-3"><StarRow rating={overallRating} /></div>
          <StatusBadge label={s.status} />

          <div className="mt-4 pt-4 border-t grid grid-cols-2 gap-3 text-left" style={{ borderColor: BD }}>
            {[
              { label: "On-Time Rate", val: `${s.delivery}%` },
              { label: "Defect Rate", val: `${[2.1,4.8,3.2,0.9,2.7][selected]}%` },
              { label: "Avg Lead Time", val: "4.2 days" },
              { label: "Annual Spend", val: s.spend },
            ].map((m) => (
              <div key={m.label} className="rounded-xl p-2.5" style={{ background: BG }}>
                <div className="text-[10px]" style={{ color: TX2 }}>{m.label}</div>
                <div className="text-sm font-bold mt-0.5" style={{ color: TX }}>{m.val}</div>
              </div>
            ))}
          </div>
        </Card>

        {/* Metric breakdown */}
        <Card className="lg:col-span-2">
          <SectionHead title="Performance Breakdown" subtitle="Detailed scoring across evaluation criteria" />
          <div className="grid grid-cols-2 gap-5">
            {[
              { label: "Product Quality", value: s.quality, icon: Award, color: V },
              { label: "Delivery Performance", value: s.delivery, icon: Truck, color: INFO },
              { label: "Cost Efficiency", value: s.cost, icon: DollarSign, color: SUCCESS },
              { label: "Reliability Score", value: s.reliability, icon: ShieldCheck, color: WARNING },
            ].map((m) => (
              <div key={m.label}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <m.icon size={14} style={{ color: m.color }} />
                    <span className="text-sm font-medium" style={{ color: TX }}>{m.label}</span>
                  </div>
                  <span className="text-sm font-bold" style={{ color: m.color }}>{m.value}%</span>
                </div>
                <div className="h-2.5 rounded-full" style={{ background: BD }}>
                  <div className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${m.value}%`, background: m.color }} />
                </div>
              </div>
            ))}
          </div>

          {/* History mini chart */}
          <div className="mt-6 pt-5 border-t" style={{ borderColor: BD }}>
            <div className="text-xs font-semibold mb-3" style={{ color: TX2 }}>Performance History (6 months)</div>
            <ResponsiveContainer width="100%" height={100}>
              <AreaChart data={[
                { m: "Feb", v: 80 }, { m: "Mar", v: 83 }, { m: "Apr", v: 85 },
                { m: "May", v: 82 }, { m: "Jun", v: 87 }, { m: "Jul", v: overall },
              ]}>
                <defs>
                  <linearGradient id="evalGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={V} stopOpacity={0.15} />
                    <stop offset="100%" stopColor={V} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="m" tick={{ fontSize: 10, fill: TX2 }} axisLine={false} tickLine={false} />
                <YAxis domain={[60, 100]} hide />
                <Tooltip contentStyle={TT_STYLE} />
                <Area type="monotone" dataKey="v" stroke={V} strokeWidth={2} fill="url(#evalGrad)" dot={false} name="Score" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}

function PurchaseOrdersPage({ data }: { data: ReturnType<typeof useData> }) {
  const { purchaseOrders, refresh } = data;
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ order_id: "", supplier_name: "", order_date: "", expected_delivery: "", amount: "", items_count: 0, status: "Draft" });
  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await apiFetch('/purchase-orders', { method: 'POST', body: JSON.stringify(form) }); setShowModal(false); setForm({ order_id: "", supplier_name: "", order_date: "", expected_delivery: "", amount: "", items_count: 0, status: "Draft" }); refresh(); } catch(err: any) { alert(err.message); }
  };
  return (
    <div className="space-y-6">
      <PageHeader title="Purchase Orders" subtitle="23 open orders · $186,600 total outstanding value">
        <GhostBtn icon={Filter}>Filter</GhostBtn>
        <SecondaryBtn icon={Download}>Export</SecondaryBtn>
        <PrimaryBtn icon={Plus} onClick={() => setShowModal(true)}>New Order</PrimaryBtn>
      </PageHeader>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Open Orders", value: 23, icon: ClipboardList, iconBg: VL, iconColor: V },
          { label: "In Transit", value: 8, icon: Truck, iconBg: "#EFF6FF", iconColor: INFO },
          { label: "Confirmed", value: 11, icon: CheckCircle, iconBg: "#F0FDF4", iconColor: SUCCESS },
          { label: "Overdue", value: 2, icon: AlertTriangle, iconBg: "#FEF2F2", iconColor: ERROR },
        ].map((s) => (
          <Card key={s.label}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: s.iconBg }}>
                <s.icon size={18} style={{ color: s.iconColor }} />
              </div>
              <div>
                <div className="text-xl font-bold" style={{ color: TX }}><Counter value={s.value} /></div>
                <div className="text-xs" style={{ color: TX2 }}>{s.label}</div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card p={false}>
        <div className="p-5 border-b flex flex-wrap items-center gap-3" style={{ borderColor: BD }}>
          <SearchBar placeholder="Search orders by ID, supplier…" className="flex-1 min-w-[200px] max-w-xs" />
          <select className="border rounded-xl px-3 py-2 text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500" style={{ borderColor: BD, color: TX2 }}>
            <option>All Statuses</option>
            <option>Confirmed</option>
            <option>In Transit</option>
            <option>Pending</option>
            <option>Draft</option>
          </select>
          <div className="ml-auto flex gap-2">
            <SecondaryBtn icon={Printer} size="sm">PDF</SecondaryBtn>
            <SecondaryBtn icon={Download} size="sm">Excel</SecondaryBtn>
          </div>
        </div>
        <TableBase headers={["Order ID", "Supplier", "Order Date", "Expected Delivery", "Amount", "Items", "Status", ""]}>
          {purchaseOrders.map((po, i) => (
            <TableRow key={po.id} last={i === purchaseOrders.length - 1}>
              <Td mono>{po.id}</Td>
              <td className="px-5 py-3.5 text-sm font-semibold" style={{ color: TX }}>{po.supplier}</td>
              <TdSub>{po.date}</TdSub>
              <TdSub>{po.expected}</TdSub>
              <td className="px-5 py-3.5 text-sm font-bold" style={{ color: V }}>{po.amount}</td>
              <TdSub>{po.items} items</TdSub>
              <Td><StatusBadge label={po.status} /></Td>
              <td className="px-5 py-3.5">
                <div className="flex items-center gap-1">
                  <GhostBtn icon={Eye}>View</GhostBtn>
                  <button className="text-gray-400 hover:text-gray-600 transition-colors focus-visible:ring-2 focus-visible:ring-violet-500 rounded" aria-label="More options"><MoreHorizontal size={14} /></button>
                </div>
              </td>
            </TableRow>
          ))}
        </TableBase>
        <Pagination total={23} />
      </Card>
      {showModal && (
        <Modal title="New Purchase Order" onClose={() => setShowModal(false)}>
          <form onSubmit={handleAdd} className="space-y-4">
            <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Order ID</label><input required value={form.order_id} onChange={e=>setForm({...form,order_id:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} placeholder="PO-2026-XXXX" /></div>
            <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Supplier Name</label><input required value={form.supplier_name} onChange={e=>setForm({...form,supplier_name:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Order Date</label><input type="date" required value={form.order_date} onChange={e=>setForm({...form,order_date:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Expected Delivery</label><input type="date" required value={form.expected_delivery} onChange={e=>setForm({...form,expected_delivery:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Amount</label><input required value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} placeholder="$0" /></div>
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Items Count</label><input type="number" value={form.items_count} onChange={e=>setForm({...form,items_count:+e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl text-sm font-bold text-white" style={{background:V}}>Create Order</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function ReportsPage({ data }: { data: ReturnType<typeof useData> }) {
  const reportTypes = [
    { icon: ShoppingCart, label: "Sales Report", desc: "Monthly & quarterly sales analysis with trends", color: V, bg: VL },
    { icon: Truck, label: "Supplier Report", desc: "Vendor performance, ratings & evaluation", color: INFO, bg: "#EFF6FF" },
    { icon: Boxes, label: "Inventory Report", desc: "Stock levels, turnover & valuation summary", color: WARNING, bg: "#FFFBEB" },
    { icon: Activity, label: "KPI Report", desc: "Key performance indicator summary dashboard", color: SUCCESS, bg: "#F0FDF4" },
    { icon: Brain, label: "BI Report", desc: "AI-driven forecasts & business intelligence", color: "#8B5CF6", bg: "#F5F3FF" },
    { icon: DollarSign, label: "Profit & Loss", desc: "P&L statement with category breakdowns", color: ERROR, bg: "#FEF2F2" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Reports & Exports" subtitle="Generate, schedule, and export automated business reports">
        <SecondaryBtn icon={Clock}>Schedule Report</SecondaryBtn>
        <PrimaryBtn icon={Cloud}>Cloud Backup</PrimaryBtn>
      </PageHeader>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {reportTypes.map((r) => (
          <Card key={r.label} className="hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 cursor-pointer">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4" style={{ background: r.bg }}>
              <r.icon size={20} style={{ color: r.color }} />
            </div>
            <div className="text-sm font-bold mb-1" style={{ color: TX }}>{r.label}</div>
            <div className="text-xs mb-4 leading-relaxed" style={{ color: TX2 }}>{r.desc}</div>
            <div className="flex gap-2 flex-wrap">
              <PrimaryBtn icon={Printer} size="sm">Generate</PrimaryBtn>
              <SecondaryBtn icon={FileText} size="sm">PDF</SecondaryBtn>
              <SecondaryBtn icon={Download} size="sm">Excel</SecondaryBtn>
            </div>
          </Card>
        ))}
      </div>

      <Card>
        <SectionHead title="Scheduled Reports" subtitle="Automated report delivery via email and cloud">
          <PrimaryBtn icon={Plus} size="sm">Add Schedule</PrimaryBtn>
        </SectionHead>
        <div className="space-y-3">
          {[
            { name: "Weekly Sales Summary", freq: "Every Monday · 08:00 UTC", to: "team@company.com", fmt: "PDF + Excel", next: "Jul 14, 2026" },
            { name: "Monthly KPI Dashboard", freq: "1st of month · 07:00 UTC", to: "management@company.com", fmt: "PDF", next: "Aug 1, 2026" },
            { name: "Supplier Performance", freq: "Every Friday · 17:00 UTC", to: "procurement@company.com", fmt: "Excel", next: "Jul 11, 2026" },
            { name: "Low Stock Alert", freq: "Daily · 09:00 UTC", to: "warehouse@company.com", fmt: "Email", next: "Jul 10, 2026" },
          ].map((s) => (
            <div key={s.name} className="flex flex-wrap items-center gap-3 md:gap-4 rounded-xl p-4 border" style={{ borderColor: BD }}>
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: VL }}>
                <Calendar size={15} style={{ color: V }} />
              </div>
              <div className="flex-1 min-w-[200px]">
                <div className="text-sm font-semibold" style={{ color: TX }}>{s.name}</div>
                <div className="text-xs mt-0.5" style={{ color: TX2 }}>{s.freq} · To: {s.to}</div>
              </div>
              <StatusBadge label={s.fmt === "Email" ? "Active" : "Active"} />
              <div className="text-xs font-medium" style={{ color: TX2 }}>Next: {s.next}</div>
              <SecondaryBtn icon={Mail} size="sm">Test Send</SecondaryBtn>
              <button className="text-gray-400 hover:text-gray-600 transition-colors" aria-label="More options"><MoreHorizontal size={14} /></button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function KpiPage({ data }: { data: ReturnType<typeof useData> }) {
  const { kpis, salesTrendData } = data;
  return (
    <div className="space-y-6">
      <PageHeader title="KPI Monitoring" subtitle="Real-time key performance indicator tracking against targets">
        <div className="flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full"
          style={{ background: "#F0FDF4", color: SUCCESS }}>
          <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: SUCCESS }} />
          Live · Refresh every 60s
        </div>
        <SecondaryBtn icon={Download}>Export</SecondaryBtn>
      </PageHeader>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {kpis.map((k) => {
          const pct = Math.min((k.value / k.target) * 100, 100);
          return (
            <Card key={k.name}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold" style={{ color: TX }}>{k.name}</span>
                <span className="text-xs font-bold px-2 py-1 rounded-full"
                  style={{ background: pct >= 95 ? "#F0FDF4" : pct >= 85 ? VL : "#FFFBEB", color: pct >= 95 ? SUCCESS : pct >= 85 ? V : WARNING }}>
                  {pct.toFixed(0)}% of target
                </span>
              </div>
              <div className="flex items-end gap-3 mb-3">
                <span className="text-3xl font-bold" style={{ color: k.color }}>{k.value}{k.unit}</span>
                <span className="text-sm mb-0.5" style={{ color: TX2 }}>/ {k.target}{k.unit} target</span>
              </div>
              <div className="h-2.5 rounded-full" style={{ background: BD }}>
                <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${pct}%`, background: k.color }} />
              </div>
            </Card>
          );
        })}
      </div>

      <Card p={false}>
        <div className="p-6 pb-0">
          <SectionHead title="Profit Analysis" subtitle="Net profit vs sales — last 6 months" />
        </div>
        <div className="px-6 pb-6">
          <ResponsiveContainer width="100%" height={240}>
            <ComposedChart data={salesTrendData.slice(-6)}>
              <CartesianGrid strokeDasharray="3 3" stroke={BD} vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: TX2, fontFamily: "Inter" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: TX2, fontFamily: "Inter" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}K`} />
              <Tooltip contentStyle={TT_STYLE} formatter={(v: number) => [`$${v}K`, ""]} />
              <Bar dataKey="profit" fill={V} radius={[6, 6, 0, 0]} name="Net Profit" barSize={36} />
              <Line type="monotone" dataKey="sales" stroke={SUCCESS} strokeWidth={2} dot={false} name="Sales" strokeDasharray="5 3" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}

function BiPage({ data }: { data: ReturnType<typeof useData> }) {
  const { biInsights, salesTrendData } = data;
  return (
    <div className="space-y-6">
      <PageHeader title="Business Intelligence" subtitle="AI-powered insights, demand forecasting, and strategic recommendations">
        <div className="flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-full border"
          style={{ background: VL, color: V, borderColor: "#C4B5FD" }}>
          <Brain size={12} />
          AI Engine Active
        </div>
        <SecondaryBtn icon={RefreshCw}>Refresh Insights</SecondaryBtn>
      </PageHeader>

      {/* Forecast chart */}
      <Card p={false}>
        <div className="p-6 pb-0">
          <SectionHead title="Revenue Forecasting" subtitle="12-month forward projection with 87% confidence interval">
            <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: VL, color: V }}>87% Confidence</span>
          </SectionHead>
        </div>
        <div className="px-6 pb-6">
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={[
              ...salesTrendData.slice(6).map((d) => ({ month: d.month, actual: d.revenue, forecast: undefined as number | undefined })),
              { month: "Jan '27", actual: undefined, forecast: 598 },
              { month: "Feb '27", actual: undefined, forecast: 631 },
              { month: "Mar '27", actual: undefined, forecast: 618 },
              { month: "Apr '27", actual: undefined, forecast: 672 },
              { month: "May '27", actual: undefined, forecast: 714 },
              { month: "Jun '27", actual: undefined, forecast: 698 },
            ]}>
              <defs>
                <linearGradient id="actGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={V} stopOpacity={0.15} /><stop offset="100%" stopColor={V} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="fctGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={SUCCESS} stopOpacity={0.15} /><stop offset="100%" stopColor={SUCCESS} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={BD} vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: TX2, fontFamily: "Inter" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: TX2 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}K`} />
              <Tooltip contentStyle={TT_STYLE} formatter={(v: number) => v ? [`$${v}K`, ""] : [""]} />
              <Area type="monotone" dataKey="actual" stroke={V} strokeWidth={2.5} fill="url(#actGrad)" dot={false} name="Actual" connectNulls />
              <Area type="monotone" dataKey="forecast" stroke={SUCCESS} strokeWidth={2} strokeDasharray="6 3" fill="url(#fctGrad)" dot={false} name="Forecast" connectNulls />
            </AreaChart>
          </ResponsiveContainer>
          <div className="flex items-center gap-5 mt-2">
            {[{ c: V, l: "Actual Revenue" }, { c: SUCCESS, l: "AI Forecast", d: true }].map((i) => (
              <div key={i.l} className="flex items-center gap-1.5 text-xs" style={{ color: TX2 }}>
                <div className="h-0.5 w-5 rounded" style={{ background: i.d ? "transparent" : i.c, borderTop: i.d ? `2px dashed ${i.c}` : undefined }} />
                {i.l}
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* AI Insight Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {biInsights.map((ins) => (
          <Card key={ins.title} className="hover:shadow-md transition-all duration-200 hover:-translate-y-0.5">
            <div className="flex items-start gap-3 mb-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: ins.bg }}>
                <ins.icon size={16} style={{ color: ins.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-xs font-bold" style={{ color: TX }}>{ins.title}</span>
                </div>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: ins.bg, color: ins.color }}>{ins.tag}</span>
              </div>
            </div>
            <p className="text-xs leading-relaxed mb-4" style={{ color: TX2 }}>{ins.desc}</p>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-20 rounded-full" style={{ background: BD }}>
                  <div className="h-full rounded-full" style={{ width: `${ins.confidence}%`, background: ins.color }} />
                </div>
                <span className="text-[10px]" style={{ color: TX2 }}>{ins.confidence}% confidence</span>
              </div>
              <GhostBtn icon={ArrowUpRight}>View</GhostBtn>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function CloudPage({ data }: { data: ReturnType<typeof useData> }) {
  const { cloudStats, cloudBackups, refresh } = data;
  const [syncing, setSyncing] = useState(false);
  return (
    <div className="space-y-6">
      <PageHeader title="Cloud Synchronization" subtitle="Real-time cloud backup, sync status, and storage management">
        <SecondaryBtn icon={RefreshCw} onClick={() => { setSyncing(true); setTimeout(() => setSyncing(false), 2500); }}>
          {syncing ? "Syncing…" : "Sync Now"}
        </SecondaryBtn>
        <PrimaryBtn icon={Cloud}>Configure</PrimaryBtn>
      </PageHeader>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Storage Used", value: "142 / 500 GB", pct: 28, color: V, icon: Database },
          { label: "Last Backup", value: "07:00 UTC · Jul 9", pct: 100, color: SUCCESS, icon: CheckCircle },
          { label: "Sync Status", value: "Online", pct: 100, color: SUCCESS, icon: Cloud },
          { label: "Backup Retention", value: "365 days", pct: 100, color: INFO, icon: Clock },
        ].map((item) => (
          <Card key={item.label}>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: VL }}>
                <item.icon size={15} style={{ color: item.color }} />
              </div>
              <span className="text-xs font-medium" style={{ color: TX2 }}>{item.label}</span>
            </div>
            <div className="text-base font-bold mb-2" style={{ color: TX }}>{item.value}</div>
            <div className="h-1.5 rounded-full" style={{ background: BD }}>
              <div className="h-full rounded-full" style={{ width: `${item.pct}%`, background: item.color }} />
            </div>
          </Card>
        ))}
      </div>

      <Card>
        <SectionHead title="Backup History" subtitle="Automated cloud backup operations log" />
        <div className="space-y-2">
          {[
            { time: "Jul 9, 2026 · 07:00 UTC", type: "Full Backup", size: "4.2 GB", dur: "3m 18s", ok: true },
            { time: "Jul 8, 2026 · 19:00 UTC", type: "Incremental", size: "0.8 GB", dur: "42s", ok: true },
            { time: "Jul 8, 2026 · 07:00 UTC", type: "Full Backup", size: "4.1 GB", dur: "3m 04s", ok: true },
            { time: "Jul 7, 2026 · 19:00 UTC", type: "Incremental", size: "1.1 GB", dur: "58s", ok: true },
            { time: "Jul 7, 2026 · 07:00 UTC", type: "Full Backup", size: "4.0 GB", dur: "3m 22s", ok: true },
          ].map((b, i) => (
            <div key={i} className="flex flex-wrap items-center gap-3 md:gap-4 rounded-xl p-4 border" style={{ borderColor: BD }}>
              <CheckCircle size={16} style={{ color: SUCCESS }} className="shrink-0" />
              <div className="flex-1 min-w-[200px]">
                <div className="text-sm font-semibold" style={{ color: TX }}>{b.time}</div>
                <div className="text-xs mt-0.5" style={{ color: TX2 }}>{b.type} · {b.size} · Duration: {b.dur}</div>
              </div>
              <StatusBadge label="Success" />
              <SecondaryBtn icon={Download} size="sm">Restore</SecondaryBtn>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function UsersPage({ data }: { data: ReturnType<typeof useData> }) {
  const { users, refresh } = data;
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "Staff", department: "General" });
  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await apiFetch('/users', { method: 'POST', body: JSON.stringify(form) }); setShowModal(false); setForm({ name: "", email: "", password: "", role: "Staff", department: "General" }); refresh(); } catch(err: any) { alert(err.message); }
  };
  return (
    <div className="space-y-6">
      <PageHeader title="User Management" subtitle="5 registered users · Role-based access control">
        <SecondaryBtn icon={Download}>Export</SecondaryBtn>
        <PrimaryBtn icon={Plus} onClick={() => setShowModal(true)}>Invite User</PrimaryBtn>
      </PageHeader>

      <Card p={false}>
        <div className="p-5 border-b flex flex-wrap items-center gap-3" style={{ borderColor: BD }}>
          <SearchBar placeholder="Search users by name or email…" className="flex-1 min-w-[200px] max-w-xs" />
          <select className="border rounded-xl px-3 py-2 text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500" style={{ borderColor: BD, color: TX2 }}>
            <option>All Roles</option>
            <option>Administrator</option>
            <option>Manager</option>
            <option>Staff</option>
          </select>
          <select className="border rounded-xl px-3 py-2 text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500" style={{ borderColor: BD, color: TX2 }}>
            <option>All Statuses</option>
            <option>Active</option>
            <option>Suspended</option>
          </select>
        </div>
        <TableBase headers={["User", "Email", "Role", "Department", "Status", "Last Login", ""]}>
          {users.map((u, i) => (
            <TableRow key={u.email} last={i === users.length - 1}>
              <td className="px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold"
                    style={{ background: V }}>{u.name.split(" ").map(n => n[0]).join("")}</div>
                  <span className="text-sm font-semibold" style={{ color: TX }}>{u.name}</span>
                </div>
              </td>
              <TdSub>{u.email}</TdSub>
              <td className="px-5 py-3.5">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ background: VL, color: V }}>{u.role}</span>
              </td>
              <TdSub>{u.dept}</TdSub>
              <Td><StatusBadge label={u.status} /></Td>
              <TdSub>{u.lastLogin}</TdSub>
              <td className="px-5 py-3.5">
                <div className="flex items-center gap-1">
                  <GhostBtn icon={Eye}>View</GhostBtn>
                  <button className="text-gray-400 hover:text-gray-600 transition-colors focus-visible:ring-2 focus-visible:ring-violet-500 rounded" aria-label="More options"><MoreHorizontal size={14} /></button>
                </div>
              </td>
            </TableRow>
          ))}
        </TableBase>
        <Pagination total={5} />
      </Card>
      {showModal && (
        <Modal title="Invite User" onClose={() => setShowModal(false)}>
          <form onSubmit={handleAdd} className="space-y-4">
            <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Name</label><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Email</label><input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Password</label><input type="password" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Role</label><input value={form.role} onChange={e=>setForm({...form,role:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Department</label><input value={form.department} onChange={e=>setForm({...form,department:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl text-sm font-bold text-white" style={{background:V}}>Create User</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function AuditPage({ data }: { data: ReturnType<typeof useData> }) {
  const { auditLogs } = data;
  return (
    <div className="space-y-6">
      <PageHeader title="Audit Logs" subtitle="System activity trail and compliance records">
        <SecondaryBtn icon={Filter}>Filter</SecondaryBtn>
        <SecondaryBtn icon={Calendar}>Date Range</SecondaryBtn>
        <PrimaryBtn icon={Download}>Export Logs</PrimaryBtn>
      </PageHeader>

      <Card p={false}>
        <div className="p-5 border-b flex flex-wrap items-center gap-3" style={{ borderColor: BD }}>
          <SearchBar placeholder="Search by user, action, or module…" className="flex-1 min-w-[200px] max-w-md" />
          <select className="border rounded-xl px-3 py-2 text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500" style={{ borderColor: BD, color: TX2 }}>
            <option>All Results</option>
            <option>Success</option>
            <option>Failed</option>
          </select>
          <select className="border rounded-xl px-3 py-2 text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500" style={{ borderColor: BD, color: TX2 }}>
            <option>All Modules</option>
            <option>Reports</option>
            <option>Inventory</option>
            <option>Cloud Sync</option>
          </select>
        </div>
        <TableBase headers={["Log ID", "User", "Role", "Action", "Module", "Timestamp", "IP Address", "Result"]}>
          {auditLogs.map((log, i) => (
            <TableRow key={log.id} last={i === auditLogs.length - 1}>
              <Td mono>{log.id}</Td>
              <td className="px-5 py-3.5">
                <span className="text-sm font-semibold" style={{ color: TX }}>{log.user}</span>
              </td>
              <td className="px-5 py-3.5">
                <span className="text-xs font-medium px-2 py-1 rounded-lg" style={{ background: "#F3F4F6", color: TX2 }}>{log.role}</span>
              </td>
              <TdSub>{log.action}</TdSub>
              <td className="px-5 py-3.5">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ background: VL, color: V }}>{log.module}</span>
              </td>
              <Td mono>{log.timestamp}</Td>
              <Td mono>{log.ip}</Td>
              <td className="px-5 py-3.5">
                {log.result === "Success"
                  ? <span className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: SUCCESS }}><CheckCircle size={12} />Success</span>
                  : <span className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: ERROR }}><XCircle size={12} />Failed</span>}
              </td>
            </TableRow>
          ))}
        </TableBase>
        <Pagination total={1284} />
      </Card>
    </div>
  );
}

function SalesPage({ data }: { data: ReturnType<typeof useData> }) {
  const { salesTransactions, salesTrendData, refresh } = data;
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ customer_name: "", product_name: "", sku: "", category: "", quantity: 1, unit_price: 0, total_amount: 0, status: "Completed" });
  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await apiFetch('/sales/transactions', { method: 'POST', body: JSON.stringify(form) }); setShowModal(false); setForm({ customer_name: "", product_name: "", sku: "", category: "", quantity: 1, unit_price: 0, total_amount: 0, status: "Completed" }); refresh(); } catch(err: any) { alert(err.message); }
  };
  return (
    <div className="space-y-6">
      <PageHeader title="Sales Management" subtitle="Track sales transactions, quotations, and order history">
        <SecondaryBtn icon={Download}>Export</SecondaryBtn>
        <PrimaryBtn icon={Plus} onClick={() => setShowModal(true)}>New Transaction</PrimaryBtn>
      </PageHeader>
      <Card p={false}>
        <TableBase headers={["Customer", "Product", "SKU", "Category", "Qty", "Amount", "Status", ""]}>
          {(salesTransactions.length ? salesTransactions : []).map((tx: any, i: number) => (
            <TableRow key={tx.id || i} last={i === salesTransactions.length - 1}>
              <td className="px-5 py-3.5 text-sm font-semibold" style={{ color: TX }}>{tx.customer_name || 'N/A'}</td>
              <td className="px-5 py-3.5 text-sm" style={{ color: TX }}>{tx.product_name}</td>
              <Td mono>{tx.sku}</Td>
              <TdSub>{tx.category}</TdSub>
              <TdSub>{tx.quantity}</TdSub>
              <td className="px-5 py-3.5 text-sm font-bold" style={{ color: V }}>${tx.total_amount}</td>
              <Td><StatusBadge label={tx.status} /></Td>
              <td className="px-5 py-3.5">
                <button className="text-gray-400 hover:text-gray-600 transition-colors focus-visible:ring-2 focus-visible:ring-violet-500 rounded" aria-label="More options"><MoreHorizontal size={14} /></button>
              </td>
            </TableRow>
          ))}
        </TableBase>
      </Card>
      {showModal && (
        <Modal title="New Sales Transaction" onClose={() => setShowModal(false)}>
          <form onSubmit={handleAdd} className="space-y-4">
            <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Customer Name</label><input required value={form.customer_name} onChange={e=>setForm({...form,customer_name:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Product Name</label><input required value={form.product_name} onChange={e=>setForm({...form,product_name:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            <div className="grid grid-cols-3 gap-3">
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>SKU</label><input value={form.sku} onChange={e=>setForm({...form,sku:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Category</label><input value={form.category} onChange={e=>setForm({...form,category:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Quantity</label><input type="number" value={form.quantity} onChange={e=>setForm({...form,quantity:+e.target.value,total_amount:+e.target.value*form.unit_price})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Unit Price</label><input type="number" step="0.01" value={form.unit_price} onChange={e=>setForm({...form,unit_price:+e.target.value,total_amount:form.quantity*+e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Total Amount</label><input type="number" step="0.01" value={form.total_amount} onChange={e=>setForm({...form,total_amount:+e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl text-sm font-bold text-white" style={{background:V}}>Save Transaction</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function MerchandisePage({ data }: { data: ReturnType<typeof useData> }) {
  const { merchandise, refresh } = data;
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ sku: "", name: "", description: "", category: "", price: 0, cost: 0, stock: 0, status: "Active" });
  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await apiFetch('/merchandise', { method: 'POST', body: JSON.stringify(form) }); setShowModal(false); setForm({ sku: "", name: "", description: "", category: "", price: 0, cost: 0, stock: 0, status: "Active" }); refresh(); } catch(err: any) { alert(err.message); }
  };
  return (
    <div className="space-y-6">
      <PageHeader title="Merchandise" subtitle="Product catalog, pricing, and merchandise planning">
        <SecondaryBtn icon={Download}>Export</SecondaryBtn>
        <PrimaryBtn icon={Plus} onClick={() => setShowModal(true)}>Add Product</PrimaryBtn>
      </PageHeader>
      <Card p={false}>
        <TableBase headers={["SKU", "Name", "Category", "Price", "Cost", "Stock", "Status", ""]}>
          {(merchandise.length ? merchandise : []).map((m: any, i: number) => (
            <TableRow key={m.id || i} last={i === merchandise.length - 1}>
              <Td mono>{m.sku}</Td>
              <td className="px-5 py-3.5 text-sm font-semibold" style={{ color: TX }}>{m.name}</td>
              <TdSub>{m.category}</TdSub>
              <td className="px-5 py-3.5 text-sm font-bold" style={{ color: V }}>${m.price}</td>
              <TdSub>${m.cost}</TdSub>
              <TdSub>{m.stock}</TdSub>
              <Td><StatusBadge label={m.status} /></Td>
              <td className="px-5 py-3.5">
                <button className="text-gray-400 hover:text-gray-600 transition-colors focus-visible:ring-2 focus-visible:ring-violet-500 rounded" aria-label="More options"><MoreHorizontal size={14} /></button>
              </td>
            </TableRow>
          ))}
        </TableBase>
      </Card>
      {showModal && (
        <Modal title="Add Product" onClose={() => setShowModal(false)}>
          <form onSubmit={handleAdd} className="space-y-4">
            <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>SKU</label><input required value={form.sku} onChange={e=>setForm({...form,sku:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Name</label><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Description</label><input value={form.description} onChange={e=>setForm({...form,description:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Category</label><input value={form.category} onChange={e=>setForm({...form,category:e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Stock</label><input type="number" value={form.stock} onChange={e=>setForm({...form,stock:+e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Price</label><input type="number" step="0.01" value={form.price} onChange={e=>setForm({...form,price:+e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
              <div><label className="block text-xs font-semibold mb-1" style={{color:TX2}}>Cost</label><input type="number" step="0.01" value={form.cost} onChange={e=>setForm({...form,cost:+e.target.value})} className="w-full px-3 py-2 rounded-xl border text-sm" style={{borderColor:BD,color:TX}} /></div>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl text-sm font-bold text-white" style={{background:V}}>Save Product</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function SettingsPage({ data }: { data: ReturnType<typeof useData> }) {
  const { settings, refresh } = data;
  const grouped = settings.reduce((acc: any, s: any) => { (acc[s.category] = acc[s.category] || []).push(s); return acc; }, {});
  const [editKey, setEditKey] = useState<string | null>(null);
  const [editVal, setEditVal] = useState("");
  const handleSave = async (key: string, category: string) => {
    try { await apiFetch(`/settings/${key}`, { method: 'PUT', body: JSON.stringify({ value: editVal, category }) }); setEditKey(null); refresh(); } catch(err: any) { alert(err.message); }
  };
  return (
    <div className="space-y-6">
      <PageHeader title="Settings" subtitle="System configuration, preferences, and integrations">
        <SecondaryBtn icon={Download}>Export</SecondaryBtn>
      </PageHeader>
      {Object.entries(grouped).map(([cat, items]: [string, any]) => (
        <Card key={cat}>
          <SectionHead title={cat.charAt(0).toUpperCase() + cat.slice(1)} subtitle={`${items.length} settings`} />
          <div className="space-y-3">
            {items.map((s: any) => (
              <div key={s.key_name} className="flex items-center gap-4 rounded-xl p-4 border" style={{ borderColor: BD }}>
                <div className="flex-1">
                  <div className="text-sm font-semibold" style={{ color: TX }}>{s.key_name.replace(/_/g, ' ')}</div>
                  {editKey === s.key_name ? (
                    <div className="flex items-center gap-2 mt-1">
                      <input value={editVal} onChange={e => setEditVal(e.target.value)} className="px-3 py-1.5 rounded-lg border text-sm" style={{ borderColor: BD, color: TX }} />
                      <PrimaryBtn size="sm" onClick={() => handleSave(s.key_name, s.category)}>Save</PrimaryBtn>
                      <SecondaryBtn size="sm" onClick={() => setEditKey(null)}>Cancel</SecondaryBtn>
                    </div>
                  ) : (
                    <div className="text-xs mt-0.5" style={{ color: TX2 }}>{s.value}</div>
                  )}
                </div>
                {editKey !== s.key_name && (
                  <SecondaryBtn size="sm" onClick={() => { setEditKey(s.key_name); setEditVal(s.value); }}>Edit</SecondaryBtn>
                )}
              </div>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}

function PosPage({ data }: { data: ReturnType<typeof useData> }) {
  const { posProducts, posSales, merchandise, refresh } = data;
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<any[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'GCash' | 'Card'>('Cash');
  const [discount, setDiscount] = useState(0);
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [amountTendered, setAmountTendered] = useState('');
  const [showReceipt, setShowReceipt] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [activeTab, setActiveTab] = useState<'pos' | 'history' | 'reports'>('pos');

  const loadProducts = async () => {
    setLoadingProducts(true);
    try {
      const data = await apiFetch<any[]>('/pos/products');
      setProducts(data);
    } catch { setProducts([]); }
    setLoadingProducts(false);
  };

  useEffect(() => { loadProducts(); }, []);

  const filteredProducts = products.filter(p =>
    !search || p.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.sku?.toLowerCase().includes(search.toLowerCase()) ||
    p.barcode?.toLowerCase().includes(search.toLowerCase())
  );

  const addToCart = (product: any) => {
    setCart(prev => {
      const existing = prev.find(item => item.sku === product.sku);
      if (existing) {
        return prev.map(item =>
          item.sku === product.sku ? { ...item, quantity: item.quantity + 1, total_price: (item.quantity + 1) * item.unit_price } : item
        );
      }
      return [...prev, {
        sku: product.sku, name: product.name,
        unit_price: parseFloat(product.price), quantity: 1,
        total_price: parseFloat(product.price), stock: product.available_stock ?? product.stock,
      }];
    });
  };

  const updateQty = (sku: string, qty: number) => {
    if (qty <= 0) { setCart(prev => prev.filter(i => i.sku !== sku)); return; }
    setCart(prev => prev.map(item =>
      item.sku === sku ? { ...item, quantity: qty, total_price: qty * item.unit_price } : item
    ));
  };

  const removeFromCart = (sku: string) => setCart(prev => prev.filter(i => i.sku !== sku));

  const subtotal = cart.reduce((sum, i) => sum + i.total_price, 0);
  const discountAmt = discountType === 'fixed' ? discount : subtotal * (discount / 100);
  const afterDiscount = Math.max(0, subtotal - discountAmt);
  const tax = afterDiscount * 0.12;
  const total = afterDiscount + tax;
  const change = parseFloat(amountTendered) - total;

  const handleCheckout = async () => {
    if (!cart.length) return alert('Cart is empty');
    if (paymentMethod === 'Cash' && (!amountTendered || parseFloat(amountTendered) < total)) {
      return alert('Amount tendered must cover the total');
    }
    setBusy(true);
    try {
      const result = await apiFetch<any>('/pos/checkout', {
        method: 'POST',
        body: JSON.stringify({
          customer_name: customerName || 'Walk-in Customer',
          items: cart.map(i => ({ sku: i.sku, name: i.name, quantity: i.quantity, unit_price: i.unit_price, total_price: i.total_price })),
          payment_method: paymentMethod,
          amount_tendered: paymentMethod === 'Cash' ? parseFloat(amountTendered) : total,
          discount, discount_type: discountType,
        }),
      });
      setShowReceipt({ ...result, cart, subtotal, discount: discountAmt, tax, total, payment_method: paymentMethod, amount_tendered: paymentMethod === 'Cash' ? parseFloat(amountTendered) : total, change: paymentMethod === 'Cash' ? (parseFloat(amountTendered) - total) : 0, customer_name: customerName || 'Walk-in Customer' });
      setCart([]);
      setCustomerName('');
      setAmountTendered('');
      setDiscount(0);
      loadProducts();
      refresh();
    } catch (err: any) { alert(err.message); }
    setBusy(false);
  };

  const [historySearch, setHistorySearch] = useState('');
  const [salesList, setSalesList] = useState<any[]>(posSales || []);

  useEffect(() => { setSalesList(posSales || []); }, [posSales]);

  const filteredSales = salesList.filter(s =>
    !historySearch || s.receipt_number?.toLowerCase().includes(historySearch.toLowerCase()) ||
    s.customer_name?.toLowerCase().includes(historySearch.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Point of Sale" subtitle="Product search, cart management, and checkout">
        <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
          <button onClick={() => setActiveTab('pos')} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${activeTab === 'pos' ? 'bg-white shadow-sm' : ''}`} style={{ color: activeTab === 'pos' ? V : TX2 }}>POS Terminal</button>
          <button onClick={() => setActiveTab('history')} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${activeTab === 'history' ? 'bg-white shadow-sm' : ''}`} style={{ color: activeTab === 'history' ? V : TX2 }}>Sales History</button>
          <button onClick={() => setActiveTab('reports')} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${activeTab === 'reports' ? 'bg-white shadow-sm' : ''}`} style={{ color: activeTab === 'reports' ? V : TX2 }}>Reports</button>
        </div>
      </PageHeader>

      {showReceipt && (
        <Modal title="Sale Completed" onClose={() => setShowReceipt(null)}>
          <div className="text-center space-y-3">
            <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mx-auto"><CheckCircle size={28} style={{ color: SUCCESS }} /></div>
            <div>
              <div className="text-lg font-bold" style={{ color: TX }}>Payment Successful</div>
              <div className="text-xs mt-1" style={{ color: TX2 }}>Receipt #{showReceipt.data?.receipt_number}</div>
            </div>
            <div className="border-t pt-3 space-y-1 text-sm" style={{ borderColor: BD }}>
              {showReceipt.cart?.map((item: any, i: number) => (
                <div key={i} className="flex justify-between"><span style={{ color: TX2 }}>{item.name} x{item.quantity}</span><span style={{ color: TX }}>${(item.total_price).toFixed(2)}</span></div>
              ))}
              <div className="border-t pt-1 flex justify-between font-bold" style={{ borderColor: BD }}>
                <span style={{ color: TX }}>Total</span><span style={{ color: V }}>${showReceipt.total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xs" style={{ color: TX2 }}>
                <span>Paid via {showReceipt.payment_method}</span>
                <span>Change: ${showReceipt.change.toFixed(2)}</span>
              </div>
            </div>
            <div className="flex gap-2 justify-center">
              <PrimaryBtn icon={Printer} onClick={() => window.print()}>Print Receipt</PrimaryBtn>
              <SecondaryBtn onClick={() => setShowReceipt(null)}>Close</SecondaryBtn>
            </div>
          </div>
        </Modal>
      )}

      {activeTab === 'pos' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Products Panel */}
          <Card className="lg:col-span-2" p={false}>
            <div className="p-4 border-b flex items-center gap-3" style={{ borderColor: BD }}>
              <div className="flex-1 flex items-center gap-2 border rounded-xl px-3 py-2 bg-white" style={{ borderColor: BD }}>
                <Search size={14} style={{ color: TX2 }} />
                <input placeholder="Search by name, SKU, or barcode…" value={search} onChange={e => setSearch(e.target.value)}
                  className="bg-transparent text-sm focus:outline-none flex-1" style={{ color: TX }} aria-label="Search products" />
              </div>
            </div>
            {loadingProducts ? (
              <div className="flex items-center justify-center py-16"><div className="w-6 h-6 border-2 rounded-full animate-spin" style={{ borderColor: V, borderTopColor: 'transparent' }} /></div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 p-4 max-h-[500px] overflow-y-auto">
                {filteredProducts.map((p) => (
                  <button key={p.sku} onClick={() => addToCart(p)}
                    className="text-left rounded-xl p-3 border transition-all duration-150 hover:shadow-md hover:-translate-y-0.5 active:scale-95"
                    style={{ borderColor: BD }}>
                    <div className="text-xs font-bold truncate mb-1" style={{ color: TX }}>{p.name}</div>
                    <div className="text-[10px] font-mono mb-2" style={{ color: TX2 }}>{p.sku}</div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold" style={{ color: V }}>${parseFloat(p.price).toFixed(2)}</span>
                      <span className="text-[10px] font-medium" style={{ color: (p.available_stock ?? p.stock) <= 0 ? ERROR : TX2 }}>
                        {(p.available_stock ?? p.stock) <= 0 ? 'Out of stock' : `${p.available_stock ?? p.stock} left`}
                      </span>
                    </div>
                  </button>
                ))}
                {!filteredProducts.length && <div className="col-span-full text-center py-8 text-sm" style={{ color: TX2 }}>No products found</div>}
              </div>
            )}
          </Card>

          {/* Cart Panel */}
          <Card p={false} className="flex flex-col">
            <div className="p-4 border-b" style={{ borderColor: BD }}>
              <h3 className="text-sm font-bold" style={{ color: TX }}>Shopping Cart</h3>
              <p className="text-xs mt-0.5" style={{ color: TX2 }}>{cart.length} item(s)</p>
            </div>
            <div className="flex-1 overflow-y-auto max-h-[300px] p-4 space-y-2">
              {!cart.length ? (
                <div className="text-center py-8 text-xs" style={{ color: TX2 }}>Cart is empty. Select products to start.</div>
              ) : cart.map((item) => (
                <div key={item.sku} className="flex items-center gap-2 rounded-xl p-2.5 border" style={{ borderColor: BD }}>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold truncate" style={{ color: TX }}>{item.name}</div>
                    <div className="text-[10px] font-mono" style={{ color: TX2 }}>{item.sku}</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => updateQty(item.sku, item.quantity - 1)} className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold hover:bg-gray-100" style={{ color: TX2 }}>-</button>
                    <span className="w-6 text-center text-xs font-bold" style={{ color: TX }}>{item.quantity}</span>
                    <button onClick={() => updateQty(item.sku, item.quantity + 1)} className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold hover:bg-gray-100" style={{ color: TX2 }}>+</button>
                  </div>
                  <span className="text-xs font-bold w-16 text-right" style={{ color: V }}>${item.total_price.toFixed(2)}</span>
                  <button onClick={() => removeFromCart(item.sku)} className="text-gray-300 hover:text-red-400 transition-colors"><X size={12} /></button>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="p-4 border-t space-y-2" style={{ borderColor: BD }}>
              <div className="flex justify-between text-xs"><span style={{ color: TX2 }}>Subtotal</span><span style={{ color: TX }}>${subtotal.toFixed(2)}</span></div>
              <div className="flex items-center gap-2">
                <select value={discountType} onChange={e => setDiscountType(e.target.value as any)} className="text-[10px] border rounded-lg px-1.5 py-1" style={{ borderColor: BD, color: TX2 }}>
                  <option value="percentage">%</option>
                  <option value="fixed">$</option>
                </select>
                <input type="number" value={discount} onChange={e => setDiscount(parseFloat(e.target.value) || 0)} placeholder="Discount" className="flex-1 text-xs border rounded-lg px-2 py-1" style={{ borderColor: BD, color: TX }} />
                <span className="text-xs" style={{ color: TX2 }}>${discountAmt.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xs"><span style={{ color: TX2 }}>Tax (12%)</span><span style={{ color: TX }}>${tax.toFixed(2)}</span></div>
              <div className="flex justify-between text-sm font-bold pt-1 border-t" style={{ borderColor: BD }}>
                <span style={{ color: TX }}>Total</span><span style={{ color: V }}>${total.toFixed(2)}</span>
              </div>

              <div className="pt-2 space-y-2">
                <input placeholder="Customer name (optional)" value={customerName} onChange={e => setCustomerName(e.target.value)}
                  className="w-full text-xs border rounded-xl px-3 py-2" style={{ borderColor: BD, color: TX }} />
                <div className="flex gap-2">
                  {(['Cash', 'GCash', 'Card'] as const).map(m => (
                    <button key={m} onClick={() => setPaymentMethod(m)}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold border transition-all ${paymentMethod === m ? 'text-white' : ''}`}
                      style={paymentMethod === m ? { background: V, borderColor: V } : { borderColor: BD, color: TX2 }}>
                      {m === 'Cash' ? <DollarSign size={12} /> : m === 'GCash' ? <QrCode size={12} /> : <CreditCard size={12} />}
                      {m}
                    </button>
                  ))}
                </div>
                {paymentMethod === 'Cash' && (
                  <input type="number" placeholder="Amount tendered" value={amountTendered} onChange={e => setAmountTendered(e.target.value)}
                    className="w-full text-xs border rounded-xl px-3 py-2" style={{ borderColor: BD, color: TX }} />
                )}
                {paymentMethod === 'Cash' && amountTendered && (
                  <div className="flex justify-between text-xs font-semibold">
                    <span style={{ color: change >= 0 ? SUCCESS : ERROR }}>Change</span>
                    <span style={{ color: change >= 0 ? SUCCESS : ERROR }}>${(Math.abs(change)).toFixed(2)}</span>
                  </div>
                )}
                <PrimaryBtn onClick={handleCheckout} disabled={busy || !cart.length} className="w-full justify-center">
                  {busy ? 'Processing…' : `Charge $${total.toFixed(2)}`}
                </PrimaryBtn>
              </div>
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'history' && (
        <Card p={false}>
          <div className="p-4 border-b" style={{ borderColor: BD }}>
            <div className="flex items-center gap-2 border rounded-xl px-3 py-2 bg-white max-w-xs" style={{ borderColor: BD }}>
              <Search size={14} style={{ color: TX2 }} />
              <input placeholder="Search receipt or customer…" value={historySearch} onChange={e => setHistorySearch(e.target.value)}
                className="bg-transparent text-xs focus:outline-none flex-1" style={{ color: TX }} />
            </div>
          </div>
          <TableBase headers={["Receipt #", "Customer", "Items", "Total", "Payment", "Date", ""]}>
            {filteredSales.map((s: any, i: number) => (
              <TableRow key={s.id || i} last={i === filteredSales.length - 1}>
                <Td mono>{s.receipt_number}</Td>
                <td className="px-5 py-3.5 text-sm font-semibold" style={{ color: TX }}>{s.customer_name}</td>
                <TdSub>{s.item_count} item(s)</TdSub>
                <td className="px-5 py-3.5 text-sm font-bold" style={{ color: V }}>${parseFloat(s.total || 0).toFixed(2)}</td>
                <Td><StatusBadge label={s.payment_method || 'Cash'} /></Td>
                <TdSub>{s.created_at ? new Date(s.created_at).toLocaleString() : ''}</TdSub>
                <td className="px-5 py-3.5">
                  <GhostBtn icon={Eye}>View</GhostBtn>
                </td>
              </TableRow>
            ))}
          </TableBase>
        </Card>
      )}

      {activeTab === 'reports' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <SectionHead title="Daily / Monthly Sales" subtitle="Sales performance overview" />
            <div className="space-y-3 mt-2">
              <div className="flex items-center justify-between rounded-xl p-3 border" style={{ borderColor: BD }}>
                <span className="text-sm font-semibold" style={{ color: TX }}>Today's Sales</span>
                <span className="text-lg font-bold" style={{ color: V }}>${filteredSales.reduce((s: number, tx: any) => {
                  const d = tx.created_at ? new Date(tx.created_at) : null;
                  return d && new Date().toDateString() === d.toDateString() ? s + parseFloat(tx.total || 0) : s;
                }, 0).toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl p-3 border" style={{ borderColor: BD }}>
                <span className="text-sm font-semibold" style={{ color: TX }}>Monthly Total</span>
                <span className="text-lg font-bold" style={{ color: V }}>${filteredSales.reduce((s: number, tx: any) => {
                  const d = tx.created_at ? new Date(tx.created_at) : null;
                  return d && d.getMonth() === new Date().getMonth() && d.getFullYear() === new Date().getFullYear() ? s + parseFloat(tx.total || 0) : s;
                }, 0).toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl p-3 border" style={{ borderColor: BD }}>
                <span className="text-sm font-semibold" style={{ color: TX }}>Total Transactions</span>
                <span className="text-lg font-bold" style={{ color: V }}>{filteredSales.length}</span>
              </div>
            </div>
          </Card>
          <Card>
            <SectionHead title="Payment Method Breakdown" subtitle="Revenue by payment type" />
            <div className="space-y-3 mt-2">
              {(['Cash', 'GCash', 'Card'] as const).map(m => {
                const totalByMethod = filteredSales.filter((s: any) => s.payment_method === m).reduce((s: number, tx: any) => s + parseFloat(tx.total || 0), 0);
                const pct = filteredSales.length ? (totalByMethod / filteredSales.reduce((s: number, tx: any) => s + parseFloat(tx.total || 0), 0)) * 100 : 0;
                return (
                  <div key={m} className="rounded-xl p-3 border" style={{ borderColor: BD }}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-semibold" style={{ color: TX }}>{m}</span>
                      <span className="text-xs font-bold" style={{ color: V }}>${totalByMethod.toFixed(2)}</span>
                    </div>
                    <div className="h-1.5 rounded-full" style={{ background: BD }}>
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, background: V }} />
                    </div>
                    <div className="text-[10px] mt-0.5" style={{ color: TX2 }}>{pct.toFixed(1)}% of revenue</div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

function ReservationsPage({ data }: { data: ReturnType<typeof useData> }) {
  const { reservations, merchandise, refresh } = data;
  const [showModal, setShowModal] = useState(false);
  const [showDetails, setShowDetails] = useState<any>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [form, setForm] = useState({
    customer_name: '', customer_email: '', customer_phone: '',
    reservation_date: '', pickup_date: '', notes: '', items: [] as any[],
  });
  const [productSearch, setProductSearch] = useState('');
  const [busy, setBusy] = useState(false);

  const filtered = reservations.filter((r: any) => {
    const matchSearch = !search || r.reservation_number?.toLowerCase().includes(search.toLowerCase()) ||
      r.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
      r.customer_phone?.includes(search);
    const matchStatus = !statusFilter || r.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const addReservationItem = (product: any) => {
    const existing = form.items.find(i => i.sku === product.sku);
    if (existing) {
      setForm(f => ({ ...f, items: f.items.map(i => i.sku === product.sku ? { ...i, quantity: i.quantity + 1, total_price: (i.quantity + 1) * i.unit_price } : i) }));
    } else {
      setForm(f => ({ ...f, items: [...f.items, { sku: product.sku, name: product.name, quantity: 1, unit_price: parseFloat(product.price), total_price: parseFloat(product.price) }] }));
    }
  };

  const updateResItemQty = (sku: string, qty: number) => {
    if (qty <= 0) { setForm(f => ({ ...f, items: f.items.filter(i => i.sku !== sku) })); return; }
    setForm(f => ({ ...f, items: f.items.map(i => i.sku === sku ? { ...i, quantity: qty, total_price: qty * i.unit_price } : i) }));
  };

  const handleCreateReservation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.customer_name) return alert('Customer name is required');
    if (!form.reservation_date) return alert('Reservation date is required');
    if (!form.items.length) return alert('At least one product is required');
    setBusy(true);
    try {
      await apiFetch('/reservations', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setShowModal(false);
      setForm({ customer_name: '', customer_email: '', customer_phone: '', reservation_date: '', pickup_date: '', notes: '', items: [] });
      refresh();
    } catch (err: any) { alert(err.message); }
    setBusy(false);
  };

  const updateStatus = async (id: number, status: string) => {
    try {
      await apiFetch(`/reservations/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      if (status === 'Completed') {
        const result = await apiFetch<any>(`/reservations/${id}`);
        setShowDetails(result);
      }
      refresh();
    } catch (err: any) { alert(err.message); }
  };

  const merchForSearch = merchandise.length ? merchandise : [];

  return (
    <div className="space-y-6">
      <PageHeader title="Customer Reservations" subtitle="Manage product reservations, pickup scheduling, and status tracking">
        <PrimaryBtn icon={Plus} onClick={() => setShowModal(true)}>New Reservation</PrimaryBtn>
      </PageHeader>

      {/* Summary */}
      <div className="grid grid-cols-5 gap-3">
        {['Pending', 'Confirmed', 'Ready', 'Completed', 'Cancelled'].map(status => {
          const count = reservations.filter((r: any) => r.status === status).length;
          const cfg = statusCfg[status] || { bg: '#F3F4F6', text: '#6B7280', dot: '#9CA3AF' };
          return (
            <Card key={status} className="text-center">
              <div className="text-2xl font-bold" style={{ color: TX }}>{count}</div>
              <div className="text-xs mt-1 font-medium" style={{ color: TX2 }}>{status}</div>
              <div className="w-2 h-2 rounded-full mx-auto mt-1" style={{ background: cfg.dot }} />
            </Card>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 border rounded-xl px-3 py-2 bg-white flex-1 min-w-[200px] max-w-xs" style={{ borderColor: BD }}>
          <Search size={14} style={{ color: TX2 }} />
          <input placeholder="Search by number, name, or phone…" value={search} onChange={e => setSearch(e.target.value)}
            className="bg-transparent text-xs focus:outline-none flex-1" style={{ color: TX }} />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="border rounded-xl px-3 py-2 text-xs" style={{ borderColor: BD, color: TX2 }}>
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Ready">Ready</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {/* Table */}
      <Card p={false}>
        <TableBase headers={["Reservation #", "Customer", "Contact", "Date", "Pickup", "Items", "Status", ""]}>
          {filtered.map((r: any, i: number) => (
            <TableRow key={r.id || i} last={i === filtered.length - 1}>
              <Td mono>{r.reservation_number}</Td>
              <td className="px-5 py-3.5 text-sm font-semibold" style={{ color: TX }}>{r.customer_name}</td>
              <td className="px-5 py-3.5">
                <div className="text-xs" style={{ color: TX2 }}>{r.customer_phone || r.customer_email || '—'}</div>
              </td>
              <TdSub>{r.reservation_date ? new Date(r.reservation_date).toLocaleDateString() : '—'}</TdSub>
              <TdSub>{r.pickup_date ? new Date(r.pickup_date).toLocaleDateString() : '—'}</TdSub>
              <TdSub>{r.item_count || 0} item(s)</TdSub>
              <Td><StatusBadge label={r.status} /></Td>
              <td className="px-5 py-3.5">
                <div className="flex items-center gap-1">
                  <GhostBtn icon={Eye} onClick={() => { setShowDetails(r); (async () => { try { const d = await apiFetch<any>(`/reservations/${r.id}`); setShowDetails(d); } catch {} })(); }}>View</GhostBtn>
                  <button className="text-gray-400 hover:text-gray-600 transition-colors" aria-label="More options"><MoreHorizontal size={14} /></button>
                </div>
              </td>
            </TableRow>
          ))}
        </TableBase>
      </Card>

      {/* Details Modal */}
      {showDetails && (
        <Modal title={`Reservation: ${showDetails.reservation_number || showDetails.reservation_number}`} onClose={() => setShowDetails(null)}>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div><span className="text-xs font-medium" style={{ color: TX2 }}>Customer</span><div className="text-sm font-semibold mt-0.5" style={{ color: TX }}>{showDetails.customer_name}</div></div>
              <div><span className="text-xs font-medium" style={{ color: TX2 }}>Status</span><div className="mt-0.5"><StatusBadge label={showDetails.status} /></div></div>
              <div><span className="text-xs font-medium" style={{ color: TX2 }}>Reservation Date</span><div className="text-sm mt-0.5" style={{ color: TX }}>{showDetails.reservation_date ? new Date(showDetails.reservation_date).toLocaleDateString() : '—'}</div></div>
              <div><span className="text-xs font-medium" style={{ color: TX2 }}>Pickup Date</span><div className="text-sm mt-0.5" style={{ color: TX }}>{showDetails.pickup_date ? new Date(showDetails.pickup_date).toLocaleDateString() : '—'}</div></div>
            </div>
            {showDetails.items && showDetails.items.length > 0 && (
              <div>
                <span className="text-xs font-semibold" style={{ color: TX2 }}>Items</span>
                <div className="mt-1 space-y-1">
                  {showDetails.items.map((item: any, i: number) => (
                    <div key={i} className="flex justify-between text-xs rounded-lg p-2" style={{ background: BG }}>
                      <span style={{ color: TX }}>{item.name} x{item.quantity}</span>
                      <span className="font-semibold" style={{ color: V }}>${parseFloat(item.total_price || 0).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {showDetails.notes && <div><span className="text-xs font-medium" style={{ color: TX2 }}>Notes</span><div className="text-sm mt-0.5" style={{ color: TX }}>{showDetails.notes}</div></div>}
            {showDetails.status !== 'Completed' && showDetails.status !== 'Cancelled' && (
              <div className="flex flex-wrap gap-2 pt-2 border-t" style={{ borderColor: BD }}>
                {showDetails.status === 'Pending' && <PrimaryBtn size="sm" onClick={() => { updateStatus(showDetails.id, 'Confirmed'); setShowDetails(null); }}>Confirm</PrimaryBtn>}
                {showDetails.status === 'Confirmed' && <PrimaryBtn size="sm" onClick={() => { updateStatus(showDetails.id, 'Ready'); setShowDetails(null); }}>Mark Ready</PrimaryBtn>}
                {showDetails.status === 'Ready' && <PrimaryBtn size="sm" onClick={() => { updateStatus(showDetails.id, 'Completed'); setShowDetails(null); }}>Complete & Convert to Sale</PrimaryBtn>}
                <SecondaryBtn size="sm" onClick={() => { updateStatus(showDetails.id, 'Cancelled'); setShowDetails(null); }}>Cancel Reservation</SecondaryBtn>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Create Modal */}
      {showModal && (
        <Modal title="New Reservation" onClose={() => { setShowModal(false); setProductSearch(''); }}>
          <form onSubmit={handleCreateReservation} className="space-y-4">
            <div><label className="block text-xs font-semibold mb-1" style={{ color: TX2 }}>Customer Name *</label>
              <input required value={form.customer_name} onChange={e => setForm(f => ({ ...f, customer_name: e.target.value }))} className="w-full px-3 py-2 rounded-xl border text-sm" style={{ borderColor: BD, color: TX }} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-xs font-semibold mb-1" style={{ color: TX2 }}>Email</label>
                <input type="email" value={form.customer_email} onChange={e => setForm(f => ({ ...f, customer_email: e.target.value }))} className="w-full px-3 py-2 rounded-xl border text-sm" style={{ borderColor: BD, color: TX }} /></div>
              <div><label className="block text-xs font-semibold mb-1" style={{ color: TX2 }}>Phone</label>
                <input value={form.customer_phone} onChange={e => setForm(f => ({ ...f, customer_phone: e.target.value }))} className="w-full px-3 py-2 rounded-xl border text-sm" style={{ borderColor: BD, color: TX }} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-xs font-semibold mb-1" style={{ color: TX2 }}>Reservation Date *</label>
                <input type="date" required value={form.reservation_date} onChange={e => setForm(f => ({ ...f, reservation_date: e.target.value }))} className="w-full px-3 py-2 rounded-xl border text-sm" style={{ borderColor: BD, color: TX }} /></div>
              <div><label className="block text-xs font-semibold mb-1" style={{ color: TX2 }}>Pickup Date</label>
                <input type="date" value={form.pickup_date} onChange={e => setForm(f => ({ ...f, pickup_date: e.target.value }))} className="w-full px-3 py-2 rounded-xl border text-sm" style={{ borderColor: BD, color: TX }} /></div>
            </div>

            {/* Product selection */}
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: TX2 }}>Products *</label>
              <div className="flex items-center gap-2 border rounded-xl px-3 py-2 mb-2" style={{ borderColor: BD }}>
                <Search size={12} style={{ color: TX2 }} />
                <input placeholder="Search products to add…" value={productSearch} onChange={e => setProductSearch(e.target.value)}
                  className="bg-transparent text-xs focus:outline-none flex-1" style={{ color: TX }} />
              </div>
              {productSearch && (
                <div className="max-h-32 overflow-y-auto border rounded-xl mb-2" style={{ borderColor: BD }}>
                  {merchForSearch.filter((m: any) => m.status === 'Active' && (m.name?.toLowerCase().includes(productSearch.toLowerCase()) || m.sku?.toLowerCase().includes(productSearch.toLowerCase()))).slice(0, 5).map((m: any) => (
                    <button key={m.sku} type="button" onClick={() => { addReservationItem(m); setProductSearch(''); }}
                      className="w-full text-left px-3 py-2 text-xs hover:bg-violet-50 transition-colors flex justify-between" style={{ color: TX }}>
                      <span className="font-medium">{m.name}</span>
                      <span style={{ color: V }}>${parseFloat(m.price).toFixed(2)}</span>
                    </button>
                  ))}
                </div>
              )}
              {form.items.length > 0 && (
                <div className="space-y-1">
                  {form.items.map((item, i) => (
                    <div key={item.sku} className="flex items-center gap-2 rounded-lg p-2" style={{ background: BG }}>
                      <span className="flex-1 text-xs" style={{ color: TX }}>{item.name}</span>
                      <div className="flex items-center gap-1">
                        <button type="button" onClick={() => updateResItemQty(item.sku, item.quantity - 1)} className="w-5 h-5 rounded flex items-center justify-center text-xs hover:bg-gray-200" style={{ color: TX2 }}>-</button>
                        <span className="text-xs font-semibold w-5 text-center" style={{ color: TX }}>{item.quantity}</span>
                        <button type="button" onClick={() => updateResItemQty(item.sku, item.quantity + 1)} className="w-5 h-5 rounded flex items-center justify-center text-xs hover:bg-gray-200" style={{ color: TX2 }}>+</button>
                      </div>
                      <span className="text-xs font-semibold w-16 text-right" style={{ color: V }}>${(item.quantity * item.unit_price).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div><label className="block text-xs font-semibold mb-1" style={{ color: TX2 }}>Notes</label>
              <textarea rows={2} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} className="w-full px-3 py-2 rounded-xl border text-sm" style={{ borderColor: BD, color: TX }} /></div>

            <button type="submit" disabled={busy} className="w-full py-2.5 rounded-xl text-sm font-bold text-white" style={{ background: busy ? '#9CA3AF' : V }}>{busy ? 'Creating…' : 'Create Reservation'}</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function PlaceholderPage({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-80 gap-4">
      <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: VL }}>
        <Layers size={28} style={{ color: V }} />
      </div>
      <div className="text-center">
        <h2 className="text-lg font-bold" style={{ color: TX }}>{title}</h2>
        <p className="text-sm mt-1" style={{ color: TX2 }}>{subtitle}</p>
      </div>
    </div>
  );
}

// ─── MAIN APP ──────────────────────────────────────────────────────────────────
export default function App() {
  const { isAuthenticated, logout } = useAuth();
  const data = useData(isAuthenticated);
  const [active, setActive] = useState<NavKey>("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (isMobile) setCollapsed(true);
    else setCollapsed(false);
    setSidebarOpen(false);
  }, [isMobile]);

  if (!isAuthenticated) return <LoginForm />;

  const currentLabel = navGroups.flatMap(g => g.items).find(i => i.key === active)?.label ?? "Dashboard";

  const notifications = [
    { icon: AlertTriangle, color: WARNING, bg: "#FFFBEB", title: "Low Stock: Dyson V15 Vacuum", time: "2 min ago", unread: true },
    { icon: CheckCircle, color: SUCCESS, bg: "#F0FDF4", title: "Cloud backup completed successfully", time: "1 hour ago", unread: true },
    { icon: Truck, color: INFO, bg: "#EFF6FF", title: "PO-2026-0842 is now in transit", time: "3 hours ago", unread: false },
    { icon: Brain, color: V, bg: VL, title: "New AI insight: Revenue opportunity detected", time: "5 hours ago", unread: false },
  ];
  const hasUnread = notifications.some(n => n.unread);

  const renderPage = () => {
    switch (active) {
      case "dashboard": return <DashboardPage data={data} />;
      case "pos": return <PosPage data={data} />;
      case "reservations": return <ReservationsPage data={data} />;
      case "sales": return <SalesPage data={data} />;
      case "inventory": return <InventoryPage data={data} />;
      case "merchandise": return <MerchandisePage data={data} />;
      case "suppliers": return <SuppliersPage data={data} />;
      case "evaluation": return <EvaluationPage data={data} />;
      case "purchase-orders": return <PurchaseOrdersPage data={data} />;
      case "reports": return <ReportsPage data={data} />;
      case "kpi": return <KpiPage data={data} />;
      case "bi": return <BiPage data={data} />;
      case "cloud": return <CloudPage data={data} />;
      case "users": return <UsersPage data={data} />;
      case "audit": return <AuditPage data={data} />;
      case "settings": return <SettingsPage data={data} />;
      default: return <DashboardPage data={data} />;
    }
  };

  const sidebarContent = (
    <>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 pt-5 pb-5" style={{ borderBottom: "1px solid #1F2937" }}>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: V, boxShadow: `0 4px 12px ${V}50` }}>
          <Boxes size={18} className="text-white" />
        </div>
        {!collapsed && (
          <div>
            <div className="text-sm font-bold text-white leading-tight">MerchandiseMS</div>
            <div className="text-[10px] text-gray-500 leading-tight mt-0.5">SME Edition · v2.1</div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-2.5 space-y-5" style={{ scrollbarWidth: "none" }} aria-label="Main navigation">
        {navGroups.map((group) => (
          <div key={group.label}>
            {!collapsed && (
              <div className="text-[10px] font-bold uppercase tracking-widest px-2 mb-1.5" style={{ color: "#4B5563" }}>
                {group.label}
              </div>
            )}
            <div className="space-y-0.5">
              {group.items.map(({ key, icon: Icon, label, badge }) => {
                const isActive = active === key;
                return (
                  <button key={key} onClick={() => { setActive(key); if (isMobile) setSidebarOpen(false); }}
                    aria-current={isActive ? "page" : undefined}
                    className="relative w-full flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-sm transition-all duration-150 text-left group focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900"
                    style={{
                      background: isActive ? `${V}20` : "transparent",
                      color: isActive ? "#fff" : "#9CA3AF",
                    }}
                    onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.background = "#1F2937"; }}
                    onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.background = "transparent"; }}>
                    {isActive && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full"
                        style={{ background: V }} />
                    )}
                    <Icon size={16} style={{ color: isActive ? "#fff" : "#6B7280", flexShrink: 0 }} />
                    {!collapsed && (
                      <>
                        <span className="flex-1 text-[13px] font-medium"
                          style={{ color: isActive ? "#fff" : "#9CA3AF" }}>{label}</span>
                        {badge && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                            style={{ background: isActive ? `${V}40` : "#374151", color: isActive ? "#fff" : "#D1D5DB" }}>
                            {badge}
                          </span>
                        )}
                      </>
                    )}
                    {collapsed && (
                      <div className="pointer-events-none absolute left-full ml-3 z-50 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity"
                        style={{ background: "#111827", color: "#fff", boxShadow: "0 4px 12px rgba(0,0,0,0.3)", border: "1px solid #374151" }}>
                        {label}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Collapse toggle */}
      {!isMobile && (
        <div className="p-2.5" style={{ borderTop: "1px solid #1F2937" }}>
          <button onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900"
            style={{ color: "#6B7280" }}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onMouseEnter={(e) => { e.currentTarget.style.background = "#1F2937"; e.currentTarget.style.color = "#D1D5DB"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#6B7280"; }}>
            {collapsed ? <ChevronRight size={15} /> : <><ChevronLeft size={15} /><span>Collapse</span></>}
          </button>
        </div>
      )}
    </>
  );

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: BG, fontFamily: "'Inter', sans-serif" }}>
      {/* Skip to content link */}
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:z-[100] focus:top-2 focus:left-2 focus:bg-violet-600 focus:text-white focus:px-4 focus:py-2 focus:rounded-xl focus:font-semibold">
        Skip to content
      </a>

      {/* ── SIDEBAR (Desktop) ── */}
      {!isMobile && (
        <aside className="flex flex-col h-full shrink-0 transition-all duration-300"
          style={{
            width: collapsed ? 68 : 240,
            background: SB,
            boxShadow: "1px 0 0 #1F2937",
          }}>
          {sidebarContent}
        </aside>
      )}

      {/* ── SIDEBAR (Mobile overlay) ── */}
      {isMobile && sidebarOpen && (
        <>
          <div className="fixed inset-0 z-40 bg-black/50 transition-opacity" onClick={() => setSidebarOpen(false)} aria-hidden="true" />
          <aside className="fixed inset-y-0 left-0 z-50 flex flex-col w-[260px] transition-transform duration-300"
            style={{ background: SB }}>
            <div className="flex items-center justify-end p-2">
              <button onClick={() => setSidebarOpen(false)} className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700 transition-colors focus-visible:ring-2 focus-visible:ring-violet-500" aria-label="Close sidebar">
                <X size={18} />
              </button>
            </div>
            {sidebarContent}
          </aside>
        </>
      )}

      {/* ── MAIN ── */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">

        {/* Top Nav */}
        <header className="h-16 shrink-0 flex items-center gap-2 md:gap-4 px-3 md:px-6 bg-white"
          style={{ borderBottom: `1px solid ${BD}`, boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>

          {/* Mobile hamburger */}
          {isMobile && (
            <button onClick={() => setSidebarOpen(true)} className="p-2 -ml-1 rounded-lg hover:bg-gray-100 transition-colors focus-visible:ring-2 focus-visible:ring-violet-500" aria-label="Open navigation menu">
              <LayoutDashboard size={20} style={{ color: TX }} />
            </button>
          )}

          {/* Breadcrumb */}
          <div className="hidden sm:flex items-center gap-2 text-sm shrink-0">
            <span style={{ color: TX2 }}>MerchandiseMS</span>
            <ChevronRight size={14} style={{ color: BD }} />
            <span className="font-semibold" style={{ color: TX }}>{currentLabel}</span>
          </div>
          {isMobile && (
            <span className="text-sm font-semibold truncate" style={{ color: TX }}>{currentLabel}</span>
          )}

          {/* Search */}
          <div className="hidden md:flex items-center gap-2 rounded-xl border px-3 py-2 ml-4 flex-1 max-w-sm"
            style={{ background: BG, borderColor: BD }}>
            <Search size={14} style={{ color: TX2 }} />
            <input placeholder="Search anything… (⌘K)"
              className="bg-transparent text-sm focus:outline-none flex-1" style={{ color: TX }} aria-label="Search" />
          </div>

          <div className="ml-auto flex items-center gap-1 md:gap-2">
            {/* Live indicator */}
            <div className="hidden md:flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full"
              style={{ background: "#F0FDF4", color: SUCCESS, border: `1px solid #BBF7D0` }}>
              <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: SUCCESS }} />
              Live
            </div>

            {/* Notifications */}
            <div className="relative">
              <button onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); }}
                aria-expanded={notifOpen}
                aria-label={`Notifications${notifOpen ? " (open)" : ""}`}
                className={`notif-btn relative w-9 h-9 rounded-xl flex items-center justify-center transition-colors hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-violet-500${hasUnread ? " has-unread" : ""}`}
                style={{ color: TX2 }}>
                <span className="notif-bell-icon inline-flex"><Bell size={16} /></span>
                <span className={`notif-badge-dot absolute top-1.5 right-1.5 w-2 h-2 rounded-full border-2 border-white${hasUnread ? " has-unread" : ""}`}
                  style={{ background: ERROR }} />
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-12 w-80 bg-white rounded-2xl border shadow-2xl z-50 overflow-hidden"
                  style={{ borderColor: BD }}>
                  <div className="px-4 py-3 flex items-center justify-between" style={{ borderBottom: `1px solid ${BD}` }}>
                    <span className="text-sm font-bold" style={{ color: TX }}>Notifications</span>
                    <button className="text-xs font-semibold focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 rounded" style={{ color: V }}>Mark all read</button>
                  </div>
                  {notifications.map((n, i) => (
                    <div key={i} className="flex items-start gap-3 px-4 py-3 transition-colors cursor-pointer"
                      style={{ borderBottom: i < notifications.length - 1 ? `1px solid ${BD}` : "none" }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = BG; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = "#fff"; }}>
                      <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5" style={{ background: n.bg }}>
                        <n.icon size={14} style={{ color: n.color }} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start gap-1">
                          <span className="text-xs font-semibold flex-1" style={{ color: TX }}>{n.title}</span>
                          {n.unread && <div className="w-2 h-2 rounded-full mt-0.5 shrink-0" style={{ background: V }} />}
                        </div>
                        <div className="text-[10px] mt-0.5" style={{ color: TX2 }}>{n.time}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Profile */}
            <div className="relative">
              <button onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); }}
                aria-expanded={profileOpen}
                aria-label="User menu"
                className="flex items-center gap-2.5 pl-2 md:pl-3 md:ml-1 transition-all rounded-xl hover:bg-gray-50 pr-2 py-1.5 focus-visible:ring-2 focus-visible:ring-violet-500"
                style={{ borderLeft: isMobile ? "none" : `1px solid ${BD}` }}>
                <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold"
                  style={{ background: V, boxShadow: `0 2px 8px ${V}40` }}>
                  SL
                </div>
                <div className="hidden md:block text-left">
                  <div className="text-xs font-bold" style={{ color: TX }}>Sophie Laurent</div>
                  <div className="text-[10px]" style={{ color: TX2 }}>Administrator</div>
                </div>
                <ChevronDown size={12} style={{ color: TX2 }} />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-12 w-52 bg-white rounded-2xl border shadow-2xl z-50 overflow-hidden"
                  style={{ borderColor: BD }}>
                  <div className="px-4 py-3" style={{ borderBottom: `1px solid ${BD}` }}>
                    <div className="text-sm font-bold" style={{ color: TX }}>Sophie Laurent</div>
                    <div className="text-xs" style={{ color: TX2 }}>s.laurent@company.com</div>
                  </div>
                  {[
                    { icon: UserCog, label: "Profile Settings" },
                    { icon: Settings, label: "Preferences" },
                    { icon: ShieldCheck, label: "Security" },
                  ].map((item) => (
                    <button key={item.label}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors text-left focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-inset"
                      style={{ color: TX }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = BG; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = "#fff"; }}>
                      <item.icon size={14} style={{ color: TX2 }} />
                      {item.label}
                    </button>
                  ))}
                  <div style={{ borderTop: `1px solid ${BD}` }}>
                    <button onClick={() => { logout(); }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors text-left focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-inset"
                      style={{ color: ERROR }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = "#FEF2F2"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = "#fff"; }}>
                      <LogOut size={14} />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main id="main-content" className="flex-1 overflow-y-auto p-4 md:p-6" style={{ scrollbarWidth: "none" }}
          onClick={() => { setNotifOpen(false); setProfileOpen(false); }}>
          {renderPage()}
        </main>
      </div>
    </div>
  );
}
