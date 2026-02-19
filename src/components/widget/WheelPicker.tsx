"use client";

import type { Wheel } from "@/lib/schema";

interface Props {
  wheels: Wheel[];
  selected: Wheel | null;
  onSelect: (wheel: Wheel) => void;
  onNext: () => void;
  onBack: () => void;
  themeColor: string;
}

export default function WheelPicker({
  wheels,
  selected,
  onSelect,
  onNext,
  onBack,
  themeColor,
}: Props) {
  // Group by brand
  const brands = Array.from(new Set(wheels.map((w) => w.brand))).sort();

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Choose wheels</h2>
        <p className="text-sm text-gray-500 mt-1">
          {wheels.length} wheel{wheels.length !== 1 ? "s" : ""} in inventory · tap to select
        </p>
      </div>

      {wheels.length === 0 ? (
        <div className="text-center py-12 text-gray-400 text-sm">
          No wheels available yet. Check back soon.
        </div>
      ) : (
        <div className="space-y-6">
          {brands.map((brand) => (
            <div key={brand}>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                {brand}
              </p>
              <div className="grid grid-cols-2 gap-3">
                {wheels
                  .filter((w) => w.brand === brand)
                  .map((wheel) => {
                    const isSelected = selected?.id === wheel.id;
                    return (
                      <button
                        key={wheel.id}
                        onClick={() => onSelect(wheel)}
                        className={`text-left rounded-xl border-2 p-3 transition-all ${
                          isSelected ? "shadow-md" : "border-gray-200 hover:border-gray-300"
                        }`}
                        style={
                          isSelected
                            ? { borderColor: themeColor, background: `${themeColor}08` }
                            : {}
                        }
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={wheel.imageFrontUrl}
                          alt={`${wheel.brand} ${wheel.name}`}
                          className="w-full h-24 object-contain mb-2"
                        />
                        <p className="text-xs font-semibold text-gray-800 leading-tight">
                          {wheel.name}
                        </p>
                        {wheel.finish && (
                          <p className="text-xs text-gray-400 mt-0.5">{wheel.finish}</p>
                        )}
                        <p className="text-xs text-gray-500 mt-1">
                          {wheel.diameter}" × {wheel.width}"
                        </p>
                        {wheel.priceEach && (
                          <p className="text-xs font-semibold mt-1" style={{ color: themeColor }}>
                            ${(wheel.priceEach / 100).toFixed(0)} ea
                          </p>
                        )}
                        {isSelected && (
                          <div
                            className="mt-2 text-xs text-white text-center py-0.5 rounded-md"
                            style={{ background: themeColor }}
                          >
                            Selected
                          </div>
                        )}
                      </button>
                    );
                  })}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-3 pt-2">
        <button
          onClick={onBack}
          className="px-4 py-2.5 rounded-xl border border-gray-300 text-sm text-gray-600 hover:bg-gray-50"
        >
          ← Back
        </button>
        <button
          onClick={onNext}
          disabled={!selected}
          className="flex-1 py-2.5 rounded-xl text-white font-semibold text-sm disabled:opacity-40 disabled:cursor-not-allowed transition-opacity hover:opacity-90"
          style={{ background: selected ? themeColor : undefined, backgroundColor: !selected ? "#9ca3af" : undefined }}
        >
          {selected ? `Preview ${selected.name} →` : "Select a wheel to continue"}
        </button>
      </div>
    </div>
  );
}
