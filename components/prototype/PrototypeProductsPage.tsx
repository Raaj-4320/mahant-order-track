"use client";

import { useMemo, useState } from "react";
import { Boxes, Download, Filter, Plus, Search, Trash2 } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { prototypeProducts } from "./staticData";

export function PrototypeProductsPage() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("active");
  const [category, setCategory] = useState("all");

  const categories = useMemo(
    () => Array.from(new Set(prototypeProducts.map((product) => (product.marka || "").split("-")[0]?.trim()).filter(Boolean))),
    [],
  );

  const rows = useMemo(() => {
    return prototypeProducts.filter((product) => {
      if (category !== "all" && !product.marka?.startsWith(category)) return false;
      if (!query.trim()) return true;
      return [product.marka, product.detail1, product.detail2, product.detail3, product.product_ref].join(" ").toLowerCase().includes(query.trim().toLowerCase());
    });
  }, [category, query]);

  return (
    <PageShell title="Products">
      <div className="mx-auto flex w-full max-w-[1520px] flex-col gap-4 px-5 py-5 xl:px-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-6">
            {[
              { label: "Total Products", value: String(prototypeProducts.length), icon: <Boxes size={16} /> },
              { label: "Active Products", value: String(prototypeProducts.length) },
              { label: "Inactive Products", value: "0" },
              { label: "Categories", value: String(categories.length) },
              { label: "Low Stock Items", value: "0" },
              { label: "Active Catalog Value", value: "0" },
            ].map((card) => (
              <div key={card.label} className="card rounded-[22px] p-4 shadow-[0_12px_28px_rgba(15,23,42,0.05)]">
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-fg-subtle">{card.icon}{card.label}</div>
                <div className="mt-3 text-[28px] font-semibold">{card.value}</div>
              </div>
            ))}
          </div>
          <Button variant="primary"><Plus size={14} />Add Product</Button>
        </div>

        <div className="card flex flex-wrap items-center gap-2 rounded-[22px] p-3 shadow-[0_12px_28px_rgba(15,23,42,0.05)]">
          <div className="min-w-[280px] flex-1">
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by product, marka, details..." leadingIcon={<Search size={14} />} />
          </div>
          <div className="w-[170px]">
            <Select value={category} onChange={(event) => setCategory(event.target.value)} options={[{ value: "all", label: "All Categories" }, ...categories.map((item) => ({ value: item, label: item }))]} />
          </div>
          <div className="w-[160px]">
            <Select value={status} onChange={(event) => setStatus(event.target.value)} options={[{ value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }]} />
          </div>
          <Button variant="secondary"><Filter size={14} />More Filters</Button>
          <Button variant="secondary"><Download size={14} />Export</Button>
        </div>

        <div className="card overflow-hidden rounded-[24px] shadow-[0_16px_36px_rgba(15,23,42,0.05)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1300px] text-[13px]">
              <thead className="border-b border-border bg-bg-card/95 text-[12px] uppercase tracking-[0.03em] text-fg-subtle">
                <tr>
                  <th className="px-4 py-3 text-center">Product Photo</th>
                  <th className="px-3 py-3 text-center">Marka</th>
                  <th className="px-3 py-3 text-center">Details</th>
                  <th className="px-3 py-3 text-center">Payment Agent</th>
                  <th className="px-3 py-3 text-center">WeChat ID</th>
                  <th className="px-3 py-3 text-center">Customer</th>
                  <th className="px-3 py-3 text-center">Total Ctn</th>
                  <th className="px-3 py-3 text-center">Qty/Ctn</th>
                  <th className="px-3 py-3 text-center">Total Qty</th>
                  <th className="px-3 py-3 text-center">Rate/Pcs</th>
                  <th className="px-3 py-3 text-center">Amount</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.product_ref} className="border-b border-border transition-colors hover:bg-bg-subtle/30">
                    <td className="px-4 py-3">
                      <div className="grid h-12 w-12 place-items-center overflow-hidden rounded-lg border border-border bg-bg-subtle">
                        {row.product_photo_url ? <img src={row.product_photo_url} alt="" className="h-full w-full object-cover" /> : <span className="text-[10px] text-fg-subtle">—</span>}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-center font-semibold">{row.marka || "—"}</td>
                    <td className="px-3 py-3"><div className="font-medium">{[row.detail1, row.detail2, row.detail3].filter(Boolean).join(" / ") || "—"}</div><div className="mt-1 text-[11px] text-fg-subtle">{row.product_ref}</div></td>
                    <td className="px-3 py-3 text-center">—</td>
                    <td className="px-3 py-3 text-center">—</td>
                    <td className="px-3 py-3 text-center">—</td>
                    <td className="px-3 py-3 text-center">0</td>
                    <td className="px-3 py-3 text-center">0</td>
                    <td className="px-3 py-3 text-center">0</td>
                    <td className="px-3 py-3 text-center font-semibold text-emerald-700">0</td>
                    <td className="px-3 py-3 text-center font-semibold">0</td>
                    <td className="px-4 py-3 text-right"><Button size="sm" variant="secondary"><Trash2 size={13} /></Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
