"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";

const COMMON_BOLT_PATTERNS = [
  "4x100", "4x108", "4x114.3", "5x100", "5x108", "5x112",
  "5x114.3", "5x120", "5x127", "5x130", "5x150", "6x135", "6x139.7",
];

export default function NewWheelPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    brand: "", name: "", finish: "", sku: "",
    diameter: "18", width: "8", offset: "", boltPattern: "5x114.3",
    priceEach: "", imageFrontUrl: "", imageAngleUrl: "",
  });

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/wheels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brand: form.brand,
          name: form.name,
          finish: form.finish || undefined,
          sku: form.sku || undefined,
          diameter: parseFloat(form.diameter),
          width: parseFloat(form.width),
          offset: form.offset ? parseInt(form.offset) : undefined,
          boltPattern: form.boltPattern,
          priceEach: form.priceEach ? Math.round(parseFloat(form.priceEach) * 100) : undefined,
          imageFrontUrl: form.imageFrontUrl,
          imageAngleUrl: form.imageAngleUrl || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to add wheel");
      router.push("/dashboard/wheels");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <Link href="/dashboard/wheels" className="text-sm text-brand-600 hover:underline">
          ← Back to inventory
        </Link>
        <h1 className="text-2xl font-bold mt-3">Add wheel</h1>
      </div>

      <form onSubmit={handleSubmit} className="card p-8 space-y-6">
        {/* Identity */}
        <div>
          <h2 className="font-semibold text-gray-800 mb-4">Wheel details</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Brand *</label>
              <input className="input" value={form.brand} onChange={(e) => set("brand", e.target.value)} placeholder="Vossen" required />
            </div>
            <div>
              <label className="label">Model name *</label>
              <input className="input" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="HF-5" required />
            </div>
            <div>
              <label className="label">Finish / color</label>
              <input className="input" value={form.finish} onChange={(e) => set("finish", e.target.value)} placeholder="Gloss Black" />
            </div>
            <div>
              <label className="label">SKU</label>
              <input className="input" value={form.sku} onChange={(e) => set("sku", e.target.value)} placeholder="VS-HF5-20-GB" />
            </div>
          </div>
        </div>

        {/* Fitment */}
        <div>
          <h2 className="font-semibold text-gray-800 mb-4">Fitment specs</h2>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="label">Diameter (in) *</label>
              <input className="input" type="number" step="0.5" min="10" max="36" value={form.diameter} onChange={(e) => set("diameter", e.target.value)} required />
            </div>
            <div>
              <label className="label">Width (in) *</label>
              <input className="input" type="number" step="0.5" min="4" max="16" value={form.width} onChange={(e) => set("width", e.target.value)} required />
            </div>
            <div>
              <label className="label">Offset / ET</label>
              <input className="input" type="number" min="-100" max="150" value={form.offset} onChange={(e) => set("offset", e.target.value)} placeholder="35" />
            </div>
            <div className="col-span-2">
              <label className="label">Bolt pattern *</label>
              <select className="input" value={form.boltPattern} onChange={(e) => set("boltPattern", e.target.value)} required>
                {COMMON_BOLT_PATTERNS.map((bp) => (
                  <option key={bp} value={bp}>{bp}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Price per wheel ($)</label>
              <input className="input" type="number" step="0.01" min="0" value={form.priceEach} onChange={(e) => set("priceEach", e.target.value)} placeholder="399.00" />
            </div>
          </div>
        </div>

        {/* Images */}
        <div>
          <h2 className="font-semibold text-gray-800 mb-1">Wheel images</h2>
          <p className="text-xs text-gray-500 mb-4">
            Use transparent-background PNGs for best overlay results. Host them on any CDN or use a direct product image URL.
          </p>
          <div className="space-y-4">
            <div>
              <label className="label">Front-facing image URL * <span className="font-normal text-gray-400">(transparent PNG preferred)</span></label>
              <input className="input" type="url" value={form.imageFrontUrl} onChange={(e) => set("imageFrontUrl", e.target.value)} placeholder="https://cdn.example.com/wheels/hf5-front.png" required />
            </div>
            <div>
              <label className="label">3/4 angle image URL <span className="font-normal text-gray-400">(optional)</span></label>
              <input className="input" type="url" value={form.imageAngleUrl} onChange={(e) => set("imageAngleUrl", e.target.value)} placeholder="https://cdn.example.com/wheels/hf5-angle.png" />
            </div>
            {form.imageFrontUrl && (
              <div className="flex gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={form.imageFrontUrl} alt="Preview" className="w-24 h-24 object-contain border rounded bg-gray-50" />
                {form.imageAngleUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={form.imageAngleUrl} alt="Angle preview" className="w-24 h-24 object-contain border rounded bg-gray-50" />
                )}
              </div>
            )}
          </div>
        </div>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
            {error}
          </p>
        )}

        <div className="flex gap-3 pt-2">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Saving…" : "Add wheel"}
          </button>
          <Link href="/dashboard/wheels" className="btn-secondary">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
