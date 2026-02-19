"use client";
import type { Tenant } from "@/lib/schema";
import { useState } from "react";

export default function EmbedSettings({ tenant }: { tenant: Tenant }) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://buildview.io";
  const embedUrl = `${appUrl}/embed/${tenant.slug}`;
  const iframeCode = `<iframe\n  src="${embedUrl}"\n  width="100%"\n  height="700"\n  frameborder="0"\n  allow="camera"\n  style="border-radius:12px;border:1px solid #e5e7eb"\n></iframe>`;
  const scriptCode = `<div id="buildview-widget"></div>\n<script\n  src="${appUrl}/embed.js"\n  data-shop="${tenant.slug}"\n  async\n></script>`;

  const [copied, setCopied] = useState<"iframe" | "script" | null>(null);
  const [notifyEmail, setNotifyEmail] = useState(tenant.notifyEmail ?? "");
  const [ctaText, setCtaText] = useState(tenant.ctaText);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  function copy(type: "iframe" | "script", text: string) {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await fetch(`/api/tenants/${tenant.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notifyEmail, ctaText }),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div className="space-y-6">
      {/* Embed codes */}
      <div className="card p-6">
        <h2 className="font-semibold mb-1">Embed code</h2>
        <p className="text-sm text-gray-500 mb-6">
          Paste either option into your website. The widget loads your live inventory automatically.
        </p>

        <div className="space-y-4">
          {/* iframe */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="label mb-0">Option A — iframe (recommended for most sites)</label>
              <button
                onClick={() => copy("iframe", iframeCode)}
                className="text-xs text-brand-600 hover:underline"
              >
                {copied === "iframe" ? "Copied!" : "Copy"}
              </button>
            </div>
            <pre className="bg-gray-900 text-green-300 text-xs rounded-lg p-4 overflow-x-auto whitespace-pre-wrap">
              {iframeCode}
            </pre>
          </div>

          {/* JS snippet */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="label mb-0">Option B — JavaScript snippet</label>
              <button
                onClick={() => copy("script", scriptCode)}
                className="text-xs text-brand-600 hover:underline"
              >
                {copied === "script" ? "Copied!" : "Copy"}
              </button>
            </div>
            <pre className="bg-gray-900 text-green-300 text-xs rounded-lg p-4 overflow-x-auto whitespace-pre-wrap">
              {scriptCode}
            </pre>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-gray-100">
          <p className="text-xs text-gray-500">
            Widget URL:{" "}
            <a href={embedUrl} target="_blank" className="text-brand-600 hover:underline">
              {embedUrl}
            </a>
          </p>
        </div>
      </div>

      {/* Shop settings */}
      <div className="card p-6">
        <h2 className="font-semibold mb-4">Shop settings</h2>
        <form onSubmit={saveSettings} className="space-y-4">
          <div>
            <label className="label">Quote notification email</label>
            <input
              className="input"
              type="email"
              value={notifyEmail}
              onChange={(e) => setNotifyEmail(e.target.value)}
              placeholder="quotes@yourshop.com"
            />
            <p className="text-xs text-gray-400 mt-1">
              Where to send email alerts when a customer requests a quote.
            </p>
          </div>
          <div>
            <label className="label">Widget CTA button text</label>
            <input
              className="input"
              value={ctaText}
              onChange={(e) => setCtaText(e.target.value)}
              maxLength={60}
            />
          </div>
          <div>
            <label className="label">Shop name</label>
            <input className="input bg-gray-50 text-gray-500 cursor-not-allowed" value={tenant.name} disabled readOnly />
          </div>
          <div>
            <label className="label">Shop slug</label>
            <input className="input bg-gray-50 text-gray-500 cursor-not-allowed" value={tenant.slug} disabled readOnly />
          </div>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? "Saving…" : saved ? "Saved!" : "Save settings"}
          </button>
        </form>
      </div>

      {/* Plan */}
      <div className="card p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold">Plan</h2>
            <p className="text-sm text-gray-500 capitalize mt-1">
              {tenant.plan} — {tenant.plan === "trial" ? "30-day free trial" : "Active"}
            </p>
          </div>
          <span className="text-xs px-3 py-1 rounded-full bg-brand-100 text-brand-700 font-medium capitalize">
            {tenant.plan}
          </span>
        </div>
      </div>
    </div>
  );
}
