"use client";

import type { VehicleSelection } from "@/types";
import { useEffect, useState } from "react";
import { POPULAR_MAKES, YEARS } from "@/lib/vehicles";

interface Props {
  onSelect: (vehicle: VehicleSelection) => void;
}

export default function VehicleSelector({ onSelect }: Props) {
  const [year, setYear] = useState<number | "">("");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [trim, setTrim] = useState("");
  const [models, setModels] = useState<string[]>([]);
  const [loadingModels, setLoadingModels] = useState(false);

  useEffect(() => {
    if (!make || !year) {
      setModels([]);
      setModel("");
      return;
    }
    setLoadingModels(true);
    fetch(`/api/vehicles?action=models&make=${encodeURIComponent(make)}&year=${year}`)
      .then((r) => r.json())
      .then((data) => {
        setModels(data.models ?? []);
        setModel("");
      })
      .catch(() => setModels([]))
      .finally(() => setLoadingModels(false));
  }, [make, year]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!year || !make || !model) return;
    onSelect({ year: year as number, make, model, trim: trim || undefined });
  }

  const canSubmit = !!year && !!make && !!model;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Select your vehicle</h2>
        <p className="text-sm text-gray-500 mt-1">
          Tell us what you&apos;re working with so we can match fitment.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Year */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
          <select
            className="block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
            value={year}
            onChange={(e) => {
              setYear(e.target.value ? parseInt(e.target.value) : "");
              setModel("");
            }}
            required
          >
            <option value="">Select year…</option>
            {YEARS.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>

        {/* Make */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Make</label>
          <select
            className="block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
            value={make}
            onChange={(e) => {
              setMake(e.target.value);
              setModel("");
            }}
            required
          >
            <option value="">Select make…</option>
            {POPULAR_MAKES.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>

        {/* Model */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Model</label>
          {loadingModels ? (
            <div className="block w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-400 bg-gray-50">
              Loading models…
            </div>
          ) : models.length > 0 ? (
            <select
              className="block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              required
            >
              <option value="">Select model…</option>
              {models.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          ) : (
            <input
              className="block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
              placeholder={make && year ? "Type model name…" : "Select year and make first"}
              value={model}
              onChange={(e) => setModel(e.target.value)}
              disabled={!make || !year}
            />
          )}
        </div>

        {/* Trim (optional) */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Trim <span className="font-normal text-gray-400">(optional)</span>
          </label>
          <input
            className="block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
            placeholder="e.g. SE, M Sport, Limited…"
            value={trim}
            onChange={(e) => setTrim(e.target.value)}
          />
        </div>

        <button
          type="submit"
          disabled={!canSubmit}
          className="w-full py-3 rounded-xl text-white font-semibold text-base bg-gray-900 hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Continue — Upload a photo
        </button>
      </form>
    </div>
  );
}
