"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";

interface Category {
  id: string;
  parentId: string | null;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  status?: string | number;
  sortOrder?: number;
}

function unwrapCategories(payload: unknown): Category[] {
  if (Array.isArray(payload)) {
    return payload.filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object").map(item => ({
      id: String(item.id ?? ""),
      parentId: item.parentId == null && item.parent_id == null ? null : String(item.parentId ?? item.parent_id),
      name: String(item.name ?? ""),
      slug: String(item.slug ?? ""),
      description: String(item.description ?? ""),
      image: String(item.image ?? ""),
      status: item.status as string | number | undefined,
      sortOrder: Number(item.sortOrder ?? item.sort_order ?? 0),
    })).filter(category => category.id && category.name);
  }
  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    for (const key of ["data", "categories", "items", "results"]) {
      if (record[key] !== undefined) {
        const result = unwrapCategories(record[key]);
        if (result.length) return result;
      }
    }
  }
  return [];
}

async function fetchCategories(parentId?: string): Promise<Category[]> {
  const query = parentId ? `?parentId=${encodeURIComponent(parentId)}` : "";
  const response = await fetch(`/api/categories${query}`, { cache: "no-store" });
  if (!response.ok) throw new Error("Could not load categories");
  return unwrapCategories(await response.json());
}

async function fetchAllCategories(): Promise<Category[]> {
  const response = await fetch("/api/categories?status=all", { cache: "no-store" });
  if (!response.ok) throw new Error("Could not load category list");
  const listedCategories = unwrapCategories(await response.json());
  const allCategories = new Map(listedCategories.map(category => [category.id, category]));
  const queriedParents = new Set<string>();
  let parentsToLoad = listedCategories;

  // The all-status endpoint can return only top-level rows on some API deployments.
  // Walk the child endpoint as well so the table always includes the full tree.
  while (parentsToLoad.length > 0) {
    const batch = parentsToLoad.filter(category => !queriedParents.has(category.id));
    if (batch.length === 0) break;
    batch.forEach(category => queriedParents.add(category.id));
    const childrenByBatch = await Promise.all(batch.map(category =>
      fetchCategories(category.id).catch(() => [])
    ));
    const nextBatch: Category[] = [];
    for (const children of childrenByBatch) {
      for (const child of children) {
        if (!allCategories.has(child.id)) nextBatch.push(child);
        allCategories.set(child.id, child);
      }
    }
    parentsToLoad = nextBatch;
  }

  return [...allCategories.values()];
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [childrenByParent, setChildrenByParent] = useState<Record<string, Category[] | null>>({});
  const [parentPath, setParentPath] = useState<string[]>([]);
  const [openLevel, setOpenLevel] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [status, setStatus] = useState("1");
  const [sortOrder, setSortOrder] = useState("1");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadMainCategories = useCallback(async () => {
    try {
      setCategories(await fetchAllCategories());
      setError("");
    } catch {
      setError("Could not load categories. Check the API connection and try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllCategories()
      .then(allCategories => {
        setCategories(allCategories);
        setError("");
      })
      .catch(() => setError("Could not load categories. Check the API connection and try again."))
      .finally(() => setLoading(false));
  }, []);

  const loadChildren = async (parentId: string) => {
    if (childrenByParent[parentId] !== undefined) return;
    setChildrenByParent(previous => ({ ...previous, [parentId]: null }));
    try {
      const children = await fetchCategories(parentId);
      setChildrenByParent(previous => ({ ...previous, [parentId]: children }));
      setCategories(previous => [...previous, ...children.filter(child => !previous.some(item => item.id === child.id))]);
    } catch {
      setChildrenByParent(previous => ({ ...previous, [parentId]: [] }));
      setError("Could not load child categories.");
    }
  };

  const chooseParent = (level: number, id: string) => {
    const next = id ? [...parentPath.slice(0, level), id] : parentPath.slice(0, level);
    setParentPath(next);
    setOpenLevel(null);
    setSearch("");
    if (id) void loadChildren(id);
  };

  const levels = useMemo(() => {
    const result: Category[][] = [];
    for (let level = 0; level <= parentPath.length; level += 1) {
      const options = level === 0 ? categories.filter(item => !item.parentId) : childrenByParent[parentPath[level - 1]] || [];
      if (level > 0 && !options.length) break;
      result.push(options);
      if (level >= parentPath.length || !parentPath[level]) break;
    }
    return result;
  }, [categories, childrenByParent, parentPath]);

  const selectedParentId = parentPath.at(-1) || "";
  const selectedParent = categories.find(category => category.id === selectedParentId);
  const rows = useMemo(() => {
    const unique = new Map(categories.map(category => [category.id, category]));
    return [...unique.values()].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.name.localeCompare(b.name));
  }, [categories]);

  const handleNameChange = (value: string) => {
    setName(value);
    setSlug(value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    const payload = {
      parent_id: selectedParentId,
      name: name.trim(),
      slug: slug.trim(),
      description: description.trim(),
      image: image.trim(),
      status: Number(status),
      sort_order: Number(sortOrder) || 1,
    };

    try {
      const response = await fetch("/api/categories/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || `Category create failed (${response.status})`);
      }
      setSuccess(`Category “${payload.name}” created successfully.`);
      setName("");
      setSlug("");
      setDescription("");
      setImage("");
      setStatus("1");
      setSortOrder("1");
      if (selectedParentId) setChildrenByParent(previous => { const next = { ...previous }; delete next[selectedParentId]; return next; });
      else setCategories([]);
      await loadMainCategories();
      if (selectedParentId) {
        const children = await fetchCategories(selectedParentId);
        setChildrenByParent(previous => ({ ...previous, [selectedParentId]: children }));
        setCategories(previous => [...previous.filter(category => !children.some(child => child.id === category.id)), ...children]);
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not create category.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 font-sans transition-colors duration-200">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Categories</h1>
        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">Create categories and nested child categories from the store API.</p>
      </div>

      {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-300">{error}</div>}
      {success && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">{success}</div>}

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-3">
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 xl:col-span-2">
          <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-5 dark:border-slate-800">
            <div>
              <h2 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">Category list</h2>
              <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">Parent categories and children loaded from the API.</p>
            </div>
            <button type="button" onClick={() => void loadMainCategories()} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">Refresh</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead><tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400"><th className="px-4 py-3">Name</th><th className="px-4 py-3">Slug</th><th className="px-4 py-3">Description</th><th className="px-4 py-3">Parent</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Sort order</th></tr></thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {loading ? <tr><td colSpan={6} className="py-10 text-center text-slate-400">Loading categories…</td></tr> : rows.length === 0 ? <tr><td colSpan={6} className="py-10 text-center text-slate-400">No categories found.</td></tr> : rows.map(category => (
                  <tr key={category.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">{category.name}</td>
                    <td className="px-4 py-3 font-medium text-slate-500 dark:text-slate-400">{category.slug}</td>
                    <td className="max-w-xs px-4 py-3 text-slate-500 dark:text-slate-400">{category.description || "—"}</td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{category.parentId ? categories.find(item => item.id === category.parentId)?.name || "Nested category" : "— Root —"}</td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{category.status === 1 || category.status === "1" ? "Active" : category.status === 0 || category.status === "0" ? "Inactive" : category.status ?? "—"}</td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{category.sortOrder}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-5 border-b border-slate-100 pb-5 dark:border-slate-800">
            <h2 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">Create category</h2>
            <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">Choose a parent to create a child, or leave it empty for a root category.</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-3">
              {levels.map((options, level) => (
                <div key={level} className="relative">
                  <label className="mb-2 block text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">{level === 0 ? "Parent category" : `Child category ${level}`}</label>
                  <button type="button" aria-expanded={openLevel === level} onClick={() => { setOpenLevel(current => current === level ? null : level); setSearch(""); }} className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-left text-xs font-semibold text-slate-700 transition-all hover:border-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:border-slate-600">
                    <span className={parentPath[level] ? "truncate" : "text-slate-400 font-normal"}>{options.find(item => item.id === parentPath[level])?.name || (level === 0 ? "No parent (root category)" : "Select child category…")}</span>
                    <svg className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform ${openLevel === level ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="m19 9-7 7-7-7" /></svg>
                  </button>
                  {openLevel === level && (
                    <div className="absolute z-30 mt-1 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-950">
                      <div className="border-b border-slate-100 p-2 dark:border-slate-800"><input type="search" autoFocus value={search} onChange={event => setSearch(event.target.value)} placeholder="Search category…" className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-violet-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200" /></div>
                      <div className="max-h-48 overflow-y-auto">
                        <button type="button" onClick={() => chooseParent(level, "")} className="w-full border-b border-slate-100 px-3 py-2 text-left text-xs font-semibold text-slate-500 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800/50">{level === 0 ? "No parent (root category)" : "Clear this level and close children"}</button>
                        {options.filter(item => !search.trim() || item.name.toLowerCase().includes(search.toLowerCase())).map(item => <button key={item.id} type="button" onClick={() => chooseParent(level, item.id)} className={`w-full px-3 py-2 text-left text-xs transition-colors ${parentPath[level] === item.id ? "bg-violet-50 font-bold text-violet-700 dark:bg-violet-950/30 dark:text-violet-300" : "text-slate-800 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/50"}`}>{item.name}</button>)}
                      </div>
                    </div>
                  )}
                </div>
              ))}
              {parentPath.length > 0 && selectedParent && (childrenByParent[selectedParent.id]?.length || 0) > 0 && <button type="button" onClick={() => setParentPath(path => path.slice(0, -1))} className="justify-self-start text-[10px] font-bold text-rose-500 hover:underline">Close child selection</button>}
            </div>

            <div><label className="mb-2 block text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Category name</label><input value={name} onChange={event => handleNameChange(event.target.value)} placeholder="e.g. Food" required className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-violet-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200" /></div>
            <div><label className="mb-2 block text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Slug</label><input value={slug} onChange={event => setSlug(event.target.value)} required className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-violet-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200" /></div>
            <div><label className="mb-2 block text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Description</label><textarea value={description} onChange={event => setDescription(event.target.value)} rows={3} placeholder="Category description" className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-violet-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200" /></div>
            <div><label className="mb-2 block text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Image URL</label><input type="url" value={image} onChange={event => setImage(event.target.value)} placeholder="https://example.com/image.jpg" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-violet-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200" /></div>
            <div><label className="mb-2 block text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Sort order</label><input type="number" min="0" value={sortOrder} onChange={event => setSortOrder(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-violet-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200" /></div>
            <div><label className="mb-2 block text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Status</label><select value={status} onChange={event => setStatus(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-violet-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"><option value="1">Active</option><option value="0">Inactive</option></select></div>
            <button type="submit" disabled={saving} className="w-full rounded-xl bg-violet-600 py-3 text-xs font-bold text-white shadow-md shadow-violet-600/25 transition-colors hover:bg-violet-700 disabled:cursor-wait disabled:opacity-60">{saving ? "Saving…" : "Create category"}</button>
          </form>
        </section>
      </div>
    </div>
  );
}
