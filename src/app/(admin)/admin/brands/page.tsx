"use client";

import React, { useEffect, useState } from "react";

interface Brand {
  id: string;
  name: string;
  slug: string;
  description: string;
  status?: string | number;
  productCount?: number;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

function normalizeBrand(value: unknown): Brand | null {
  const brand = asRecord(value);
  if (!brand || brand.id == null || !brand.name) return null;
  return {
    id: String(brand.id),
    name: String(brand.name),
    slug: String(brand.slug ?? ""),
    description: String(brand.description ?? ""),
    status: brand.status as string | number | undefined,
    productCount: Number(brand.productCount ?? brand.product_count ?? 0),
  };
}

function unwrapBrandList(payload: unknown): Brand[] {
  if (Array.isArray(payload)) return payload.map(normalizeBrand).filter((brand): brand is Brand => brand !== null);
  const record = asRecord(payload);
  if (!record) return [];
  for (const key of ["brands", "data", "items", "results"]) {
    const nested = record[key];
    if (Array.isArray(nested)) return unwrapBrandList(nested);
    const object = asRecord(nested);
    if (object) {
      const result = unwrapBrandList(object);
      if (result.length) return result;
    }
  }
  return [];
}

function unwrapSingleBrand(payload: unknown): Brand | null {
  const record = asRecord(payload);
  if (!record) return normalizeBrand(payload);
  for (const key of ["brand", "data", "result"]) {
    if (record[key] !== undefined) {
      const result = unwrapSingleBrand(record[key]);
      if (result) return result;
    }
  }
  return normalizeBrand(payload);
}

async function readError(response: Response) {
  const text = await response.text();
  try {
    const body = JSON.parse(text) as Record<string, unknown>;
    return String(body.message || body.error || text || `Request failed (${response.status})`);
  } catch {
    return text || `Request failed (${response.status})`;
  }
}

export default function BrandsPage() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("1");

  const loadBrands = async (targetPage = page) => {
    try {
      const response = await fetch(`/api/brands?status=all&page=${targetPage}&limit=20`, { cache: "no-store" });
      if (!response.ok) throw new Error(await readError(response));
      const payload: unknown = await response.json();
      const list = unwrapBrandList(payload);
      setBrands(list);
      const record = asRecord(payload);
      const pagination = asRecord(record?.pagination ?? record?.meta);
      const responsePage = Number(pagination?.page ?? targetPage);
      const limit = Number(pagination?.limit ?? 20);
      const total = Number(pagination?.total ?? pagination?.totalItems ?? record?.total ?? 0);
      const pages = Number(pagination?.totalPages ?? (total > 0 ? Math.ceil(total / limit) : responsePage));
      setPage(responsePage || targetPage);
      setTotalPages(Math.max(1, pages || 1));
      setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load brands.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetch("/api/brands?status=all&page=1&limit=20", { cache: "no-store" })
      .then(async response => {
        if (!response.ok) throw new Error(await readError(response));
        const payload: unknown = await response.json();
        setBrands(unwrapBrandList(payload));
        const record = asRecord(payload);
        const pagination = asRecord(record?.pagination ?? record?.meta);
        const total = Number(pagination?.total ?? pagination?.totalItems ?? record?.total ?? 0);
        const limit = Number(pagination?.limit ?? 20);
        setTotalPages(Math.max(1, Number(pagination?.totalPages ?? (total ? Math.ceil(total / limit) : 1))));
        setError("");
      })
      .catch(loadError => setError(loadError instanceof Error ? loadError.message : "Could not load brands."))
      .finally(() => setLoading(false));
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setDescription("");
    setStatus("1");
  };

  const handleNameChange = (value: string) => {
    setName(value);
    if (!editingId) setSlug(value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
  };

  const startEdit = async (id: string) => {
    setError("");
    try {
      const response = await fetch(`/api/brands/${encodeURIComponent(id)}`, { cache: "no-store" });
      if (!response.ok) throw new Error(await readError(response));
      const brand = unwrapSingleBrand(await response.json());
      if (!brand) throw new Error("Brand details were not found in the API response.");
      setEditingId(brand.id);
      setName(brand.name);
      setSlug(brand.slug);
      setDescription(brand.description);
      setStatus(brand.status === 0 || brand.status === "0" ? "0" : "1");
      setSuccess("");
    } catch (editError) {
      setError(editError instanceof Error ? editError.message : "Could not load brand details.");
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    const payload = { name: name.trim(), slug: slug.trim(), description: description.trim(), status: Number(status) };
    try {
      const response = editingId
        ? await fetch(`/api/brands/${encodeURIComponent(editingId)}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch("/api/brands/create", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
      if (!response.ok) throw new Error(await readError(response));
      setSuccess(editingId ? `Brand “${payload.name}” updated.` : `Brand “${payload.name}” created.`);
      resetForm();
      await loadBrands(page);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save brand.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 font-sans transition-colors duration-200">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Brands</h1>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">Manage product brands using the store API.</p>
        </div>
        <button type="button" onClick={() => void loadBrands(page)} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800">Refresh list</button>
      </div>

      {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-300">{error}</div>}
      {success && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">{success}</div>}

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-3">
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 xl:col-span-2">
          <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-5 dark:border-slate-800">
            <div><h2 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">Brand list</h2><p className="mt-1 text-xs text-slate-400 dark:text-slate-500">Page {page} · {brands.length} brands shown</p></div>
            <div className="flex gap-2">
              <button type="button" disabled={page <= 1} onClick={() => { const next = page - 1; setPage(next); void loadBrands(next); }} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300">Previous</button>
              <button type="button" disabled={page >= totalPages} onClick={() => { const next = page + 1; setPage(next); void loadBrands(next); }} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300">Next</button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead><tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400"><th className="px-4 py-3">Brand name</th><th className="px-4 py-3">Slug</th><th className="px-4 py-3">Description</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Action</th></tr></thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {loading ? <tr><td colSpan={5} className="py-10 text-center text-slate-400">Loading brands…</td></tr> : brands.length === 0 ? <tr><td colSpan={5} className="py-10 text-center text-slate-400">No brands found.</td></tr> : brands.map(brand => (
                  <tr key={brand.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">{brand.name}</td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{brand.slug}</td>
                    <td className="max-w-xs px-4 py-3 text-slate-500 dark:text-slate-400">{brand.description || "—"}</td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{brand.status === 1 || brand.status === "1" ? "Active" : brand.status === 0 || brand.status === "0" ? "Inactive" : brand.status ?? "—"}</td>
                    <td className="px-4 py-3 text-right"><button type="button" onClick={() => void startEdit(brand.id)} className="rounded-lg border border-violet-200 px-3 py-1.5 font-bold text-violet-700 hover:bg-violet-50 dark:border-violet-900 dark:text-violet-300 dark:hover:bg-violet-950/40">Edit</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-5 flex items-start justify-between border-b border-slate-100 pb-5 dark:border-slate-800">
            <div><h2 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">{editingId ? "Edit brand" : "Create brand"}</h2><p className="mt-1 text-xs text-slate-400 dark:text-slate-500">{editingId ? "Update this brand’s details." : "Add a new manufacturer brand."}</p></div>
            {editingId && <button type="button" onClick={resetForm} className="text-xs font-bold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white">Cancel</button>}
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div><label className="mb-2 block text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Brand name</label><input value={name} onChange={event => handleNameChange(event.target.value)} placeholder="e.g. Carter’s" required className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-violet-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200" /></div>
            <div><label className="mb-2 block text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Brand slug</label><input value={slug} onChange={event => setSlug(event.target.value)} required className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-violet-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200" /></div>
            <div><label className="mb-2 block text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Description</label><textarea value={description} onChange={event => setDescription(event.target.value)} rows={4} placeholder="Brand description" className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-violet-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200" /></div>
            <div><label className="mb-2 block text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Status</label><select value={status} onChange={event => setStatus(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-violet-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"><option value="1">Active</option><option value="0">Inactive</option></select></div>
            <button type="submit" disabled={saving} className="w-full rounded-xl bg-violet-600 py-3.5 text-xs font-bold text-white shadow-md shadow-violet-600/25 transition-colors hover:bg-violet-700 disabled:cursor-wait disabled:opacity-60">{saving ? "Saving…" : editingId ? "Update brand" : "Add brand"}</button>
          </form>
        </section>
      </div>
    </div>
  );
}
