import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowDownToLine,
  ArrowUpRight,
  CircleAlert,
  Clock3,
  IndianRupee,
  LoaderCircle,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
  Utensils,
  XCircle,
} from "lucide-react";

const API_BASE =
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8000/api/management";
const COLORS = ["#4c6fff", "#23a785", "#f2a93b", "#e66c6c"];
const CURRENCY = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 2,
});
const PERIOD_LABELS = {
  today: "Today",
  week: "Last 7 days",
  month: "Last 30 days",
};

async function fetchJson(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Request failed (${response.status}): ${url}`);
  }
  return response.json();
}

export default function ManagementDashboard() {
  const [period, setPeriod] = useState("week");
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  async function loadDashboard(signal) {
    setLoading(true);
    setError("");

    try {
      const [overview, topItems, peakHours, categories] = await Promise.all([
        fetchJson(`${API_BASE}/overview?period=${period}`, signal),
        fetchJson(`${API_BASE}/top-items?limit=5`, signal),
        fetchJson(`${API_BASE}/peak-hours`, signal),
        fetchJson(`${API_BASE}/category-split`, signal),
      ]);

      setDashboard({ overview, topItems, peakHours, categories });
    } catch (requestError) {
      if (requestError.name !== "AbortError") {
        setError(
          "Could not load analytics. Check that the FastAPI server is running and try again.",
        );
      }
    } finally {
      if (!signal.aborted) {
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    loadDashboard(controller.signal);
    return () => controller.abort();
  }, [period, refreshKey]);

  function exportCsv() {
    if (!dashboard?.topItems.length) return;

    const quoteCsv = (value) => `"${String(value).replaceAll('"', '""')}"`;
    const rows = [
      ["Item Name", "Units Sold", "Revenue (INR)"],
      ...dashboard.topItems.map((item) => [
        item.name,
        item.units_sold,
        item.revenue,
      ]),
    ];
    const csv = rows.map((row) => row.map(quoteCsv).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `canteen_report_${period}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  const overview = dashboard?.overview;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 text-slate-900 sm:px-7 lg:px-10 lg:py-9">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="rounded-2xl bg-indigo-600 p-3 text-white shadow-lg shadow-indigo-200">
              <Utensils size={22} />
            </div>
            <div>
              <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">
                Canteen analytics
              </p>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Management overview
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Sales, rush hours, and menu performance at a glance.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="sr-only" htmlFor="period">
              Select reporting period
            </label>
            <select
              id="period"
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
            >
              <option value="today">Today</option>
              <option value="week">Last 7 days</option>
              <option value="month">Last 30 days</option>
            </select>
            <button
              type="button"
              onClick={exportCsv}
              disabled={!dashboard?.topItems.length}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ArrowDownToLine size={17} />
              Export CSV
            </button>
          </div>
        </header>

        {error && (
          <div
            role="alert"
            className="mb-6 flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between"
          >
            <span className="flex items-center gap-2">
              <CircleAlert size={18} />
              {error}
            </span>
            <button
              type="button"
              onClick={() => setRefreshKey((key) => key + 1)}
              className="inline-flex items-center gap-2 self-start font-semibold hover:underline sm:self-auto"
            >
              <RefreshCw size={15} />
              Retry
            </button>
          </div>
        )}

        {loading && !dashboard ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-sm font-medium text-slate-500">
            <LoaderCircle className="animate-spin text-indigo-600" size={20} />
            Loading canteen analytics…
          </div>
        ) : dashboard ? (
          <>
            <div className="mb-6 flex items-center justify-between text-xs text-slate-500">
              <span>{PERIOD_LABELS[period]} overview</span>
              {loading && (
                <span className="inline-flex items-center gap-2">
                  <LoaderCircle
                    className="animate-spin text-indigo-600"
                    size={14}
                  />
                  Updating…
                </span>
              )}
            </div>

            <section
              aria-label="Key performance indicators"
              className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
            >
              <KpiCard
                title="Total revenue"
                value={`₹${CURRENCY.format(overview.total_revenue)}`}
                icon={IndianRupee}
                accent="green"
                caption={PERIOD_LABELS[period]}
              />
              <KpiCard
                title="Completed orders"
                value={CURRENCY.format(overview.completed_orders)}
                icon={ShoppingBag}
                accent="blue"
                caption="Successfully served"
              />
              <KpiCard
                title="Cancelled orders"
                value={CURRENCY.format(overview.cancelled_orders)}
                icon={XCircle}
                accent="rose"
                caption="Within selected period"
              />
              <KpiCard
                title="Average order value"
                value={`₹${CURRENCY.format(overview.average_order_value)}`}
                icon={TrendingUp}
                accent="amber"
                caption="Per completed order"
              />
            </section>

            <section
              aria-label="Sales analytics charts"
              className="mb-7 grid grid-cols-1 gap-5 xl:grid-cols-5"
            >
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 xl:col-span-3">
                <ChartHeading
                  icon={Clock3}
                  eyebrow="Order volume"
                  title="Peak rush hours"
                />
                <div className="mt-6 h-72">
                  {dashboard.peakHours.length ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={dashboard.peakHours}
                        margin={{ top: 8, right: 4, left: -20, bottom: 0 }}
                      >
                        <CartesianGrid
                          vertical={false}
                          stroke="#edf0f5"
                          strokeDasharray="4 4"
                        />
                        <XAxis
                          dataKey="hour"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: "#8290a5", fontSize: 12 }}
                          dy={9}
                        />
                        <YAxis
                          allowDecimals={false}
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: "#8290a5", fontSize: 12 }}
                        />
                        <Tooltip
                          cursor={{ fill: "#f4f6fb" }}
                          contentStyle={{
                            border: "1px solid #e8ebf1",
                            borderRadius: 12,
                            boxShadow: "0 8px 24px #17255414",
                          }}
                          formatter={(value) => [value, "Orders"]}
                          labelFormatter={(label) => `${label} rush`}
                        />
                        <Bar
                          dataKey="orders"
                          fill="#536dfe"
                          radius={[7, 7, 0, 0]}
                          maxBarSize={48}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <EmptyChart message="No rush-hour data available." />
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 xl:col-span-2">
                <ChartHeading
                  icon={ArrowUpRight}
                  eyebrow="Revenue breakdown"
                  title="Sales by category"
                />
                <div className="mt-4 h-72">
                  {dashboard.categories.length ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={dashboard.categories}
                          dataKey="revenue"
                          nameKey="category"
                          cx="50%"
                          cy="46%"
                          innerRadius={55}
                          outerRadius={91}
                          paddingAngle={4}
                          stroke="none"
                        >
                          {dashboard.categories.map((category, index) => (
                            <Cell
                              key={category.category}
                              fill={COLORS[index % COLORS.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value) => [
                            `₹${CURRENCY.format(value)}`,
                            "Revenue",
                          ]}
                          contentStyle={{
                            border: "1px solid #e8ebf1",
                            borderRadius: 12,
                            boxShadow: "0 8px 24px #17255414",
                          }}
                        />
                        <Legend
                          iconType="circle"
                          iconSize={8}
                          wrapperStyle={{ fontSize: 12, color: "#64748b" }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <EmptyChart message="No category data available." />
                  )}
                </div>
              </div>
            </section>

            <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
              <div className="flex flex-col gap-1 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <div>
                  <h2 className="font-bold text-slate-900">
                    Top-selling menu items
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Best performers by units sold
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 sm:self-auto">
                  <ArrowUpRight size={14} />
                  Top 5 items
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left">
                  <thead>
                    <tr className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      <th className="px-6 py-3.5">Rank</th>
                      <th className="px-6 py-3.5">Menu item</th>
                      <th className="px-6 py-3.5 text-right">Units sold</th>
                      <th className="px-6 py-3.5 text-right">Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {dashboard.topItems.length ? (
                      dashboard.topItems.map((item, index) => (
                        <tr
                          key={item.name}
                          className="transition hover:bg-slate-50/70"
                        >
                          <td className="px-6 py-4">
                            <span
                              className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                                index === 0
                                  ? "bg-amber-100 text-amber-700"
                                  : "bg-slate-100 text-slate-500"
                              }`}
                            >
                              {String(index + 1).padStart(2, "0")}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                            {item.name}
                          </td>
                          <td className="px-6 py-4 text-right text-sm text-slate-600">
                            {CURRENCY.format(item.units_sold)}
                          </td>
                          <td className="px-6 py-4 text-right text-sm font-bold text-emerald-700">
                            ₹{CURRENCY.format(item.revenue)}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan="4"
                          className="px-6 py-10 text-center text-sm text-slate-500"
                        >
                          No item sales available yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        ) : (
          <div className="flex min-h-64 flex-col items-center justify-center gap-2 text-center text-slate-500">
            <CircleAlert className="text-red-500" size={24} />
            <p className="text-sm">Dashboard data is currently unavailable.</p>
          </div>
        )}

        <footer className="mt-7 text-center text-xs text-slate-400">
          College canteen · Management analytics
        </footer>
      </div>
    </main>
  );
}

function KpiCard({ title, value, icon: Icon, accent, caption }) {
  const accents = {
    green: "bg-emerald-50 text-emerald-600",
    blue: "bg-indigo-50 text-indigo-600",
    rose: "bg-rose-50 text-rose-600",
    amber: "bg-amber-50 text-amber-600",
  };

  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
        </div>
        <span className={`rounded-xl p-3 ${accents[accent]}`}>
          <Icon size={20} />
        </span>
      </div>
      <p className="mt-4 text-xs text-slate-400">{caption}</p>
    </article>
  );
}

function ChartHeading({ icon: Icon, eyebrow, title }) {
  return (
    <div className="flex items-center gap-3">
      <span className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
        <Icon size={18} />
      </span>
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
          {eyebrow}
        </p>
        <h2 className="mt-0.5 text-base font-bold text-slate-900">{title}</h2>
      </div>
    </div>
  );
}

function EmptyChart({ message }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 text-sm text-slate-400">
      <ShoppingBag size={22} />
      {message}
    </div>
  );
}
