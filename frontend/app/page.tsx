"use client";
import KpiCards, { type KPIs } from "@/components/KpiCards";
import RevenueChart, { type RevenueRow } from "@/components/RevenueChart";
import TopProductsTable, { type Product } from "@/components/TopProductsTable";
import CategoryChart, { type CategoryRow } from "@/components/CategoryChart";
import { useAutoRefresh } from "@/hooks/useAutoRefresh";
import { API_URL } from "@/lib/api";

export default function Home() {
  const kpis = useAutoRefresh<KPIs>(`${API_URL}/kpis`);
  const revenue = useAutoRefresh<RevenueRow[]>(`${API_URL}/revenue-over-time`);
  const categories = useAutoRefresh<CategoryRow[]>(`${API_URL}/categories`);
  const products = useAutoRefresh<Product[]>(`${API_URL}/top-products`);

  const all = [kpis, revenue, categories, products];
  const hasError = all.some((r) => r.error);
  const times = all.map((r) => r.lastUpdated?.getTime() ?? 0);
  const latest = Math.max(...times);
  const refreshAll = () => all.forEach((r) => r.refresh());

  return (
    <main className="min-h-screen p-8" style={{ background: "#F7F5F0" }}>
      <div className="max-w-7xl mx-auto">
        <div
          className="flex justify-between items-baseline mb-6 pb-4"
          style={{ borderBottom: "1px solid #3D3A3422" }}
        >
          <div>
            <h1
              className="text-3xl font-semibold"
              style={{ fontFamily: "var(--font-display)", color: "#3D3A34", letterSpacing: "-0.5px" }}
            >
              InsightFlow
            </h1>
            <p
              className="text-xs uppercase tracking-widest mt-1"
              style={{ color: "#9B9484", fontFamily: "var(--font-mono-data)" }}
            >
              Retail intelligence ledger
            </p>
          </div>
          <div className="text-right">
            <p
              className="text-xs uppercase tracking-widest"
              style={{ color: "#9B9484", fontFamily: "var(--font-mono-data)" }}
            >
              Updated live{latest > 0 && ` · ${new Date(latest).toLocaleTimeString()}`}
            </p>
            <button
              onClick={refreshAll}
              className="text-xs uppercase tracking-widest mt-1 underline cursor-pointer"
              style={{ color: "#1F6F5C", fontFamily: "var(--font-mono-data)" }}
            >
              Refresh now
            </button>
          </div>
        </div>
        {hasError && (
          <p
            className="text-xs mb-4"
            style={{ color: "#C75D3A", fontFamily: "var(--font-mono-data)" }}
          >
            Could not reach the API. Showing the last data we have and retrying.
          </p>
        )}
        <KpiCards kpis={kpis.data} loading={kpis.loading} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <RevenueChart data={revenue.data ?? []} loading={revenue.loading} />
          <CategoryChart data={categories.data ?? []} loading={categories.loading} />
        </div>
        <div className="mt-6">
          <TopProductsTable products={products.data ?? []} loading={products.loading} />
        </div>
      </div>
    </main>
  );
}