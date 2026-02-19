"use client";

import type { Tenant, Wheel } from "@/lib/schema";
import type { VehicleSelection } from "@/types";
import { useEffect, useState } from "react";
import VehicleSelector from "./VehicleSelector";
import PhotoUpload from "./PhotoUpload";
import WheelPicker from "./WheelPicker";
import AnnotationCanvas from "./AnnotationCanvas";
import QuoteModal from "./QuoteModal";

type Step = "vehicle" | "photo" | "wheels" | "annotate" | "done";

interface Props {
  tenant: Tenant;
}

export default function WidgetRoot({ tenant }: Props) {
  const [step, setStep] = useState<Step>("vehicle");
  const [vehicle, setVehicle] = useState<VehicleSelection | null>(null);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [wheels, setWheels] = useState<Wheel[]>([]);
  const [selectedWheel, setSelectedWheel] = useState<Wheel | null>(null);
  const [compositeDataUrl, setCompositeDataUrl] = useState<string | null>(null);
  const [buildId, setBuildId] = useState<string | null>(null);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quoteDone, setQuoteDone] = useState(false);

  // Load wheel inventory on mount
  useEffect(() => {
    fetch(`/api/wheels?slug=${tenant.slug}`)
      .then((r) => r.json())
      .then((data) => setWheels(data.wheels ?? []));
  }, [tenant.slug]);

  // Create or update the build in the DB
  async function saveBuild(extra: Record<string, unknown> = {}) {
    if (!vehicle) return;
    const payload = {
      tenantId: tenant.id,
      vehicleYear: vehicle.year,
      vehicleMake: vehicle.make,
      vehicleModel: vehicle.model,
      vehicleTrim: vehicle.trim,
      wheelId: selectedWheel?.id ?? null,
      originalPhotoDataUrl: photoDataUrl,
      compositePhotoDataUrl: compositeDataUrl,
      status: "saved",
      ...extra,
    };

    if (buildId) {
      await fetch(`/api/builds/${buildId}?tenantId=${tenant.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } else {
      const res = await fetch("/api/builds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.build?.id) setBuildId(data.build.id);
    }
  }

  const progress = {
    vehicle: 25,
    photo: 50,
    wheels: 75,
    annotate: 90,
    done: 100,
  }[step];

  const stepLabels: Record<Step, string> = {
    vehicle: "Select vehicle",
    photo: "Upload photo",
    wheels: "Pick wheels",
    annotate: "Preview",
    done: "Done",
  };

  return (
    <div
      className="min-h-screen"
      style={{ "--brand": tenant.themeColor } as React.CSSProperties}
    >
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-gray-700">
              Wheel Visualizer — {tenant.name}
            </span>
            <span className="text-xs text-gray-400">{stepLabels[step]}</span>
          </div>
          {/* Progress bar */}
          <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${progress}%`, background: tenant.themeColor }}
            />
          </div>
        </div>
      </div>

      {/* Steps */}
      <div className="max-w-2xl mx-auto px-4 py-6">
        {step === "vehicle" && (
          <VehicleSelector
            onSelect={(v) => {
              setVehicle(v);
              setStep("photo");
            }}
          />
        )}

        {step === "photo" && (
          <PhotoUpload
            vehicle={vehicle!}
            onUpload={(dataUrl) => {
              setPhotoDataUrl(dataUrl);
              setStep("wheels");
            }}
            onBack={() => setStep("vehicle")}
          />
        )}

        {step === "wheels" && (
          <WheelPicker
            wheels={wheels}
            selected={selectedWheel}
            onSelect={(w) => setSelectedWheel(w)}
            onNext={() => setStep("annotate")}
            onBack={() => setStep("photo")}
            themeColor={tenant.themeColor}
          />
        )}

        {step === "annotate" && photoDataUrl && (
          <AnnotationCanvas
            photoDataUrl={photoDataUrl}
            wheel={selectedWheel}
            themeColor={tenant.themeColor}
            onComposite={(dataUrl) => setCompositeDataUrl(dataUrl)}
            onBack={() => setStep("wheels")}
            onSave={async (composite) => {
              setCompositeDataUrl(composite);
              await saveBuild({ compositePhotoDataUrl: composite });
              setStep("done");
            }}
            ctaText={tenant.ctaText}
          />
        )}

        {step === "done" && (
          <BuildSummary
            vehicle={vehicle!}
            wheel={selectedWheel}
            originalUrl={photoDataUrl}
            compositeUrl={compositeDataUrl}
            ctaText={tenant.ctaText}
            themeColor={tenant.themeColor}
            quoteDone={quoteDone}
            onRequestQuote={() => setQuoteOpen(true)}
            onRestart={() => {
              setStep("vehicle");
              setVehicle(null);
              setPhotoDataUrl(null);
              setSelectedWheel(null);
              setCompositeDataUrl(null);
              setBuildId(null);
              setQuoteDone(false);
            }}
          />
        )}
      </div>

      {/* Quote modal */}
      {quoteOpen && buildId && (
        <QuoteModal
          buildId={buildId}
          tenantId={tenant.id}
          ctaText={tenant.ctaText}
          themeColor={tenant.themeColor}
          onClose={() => setQuoteOpen(false)}
          onSuccess={() => {
            setQuoteOpen(false);
            setQuoteDone(true);
          }}
        />
      )}
    </div>
  );
}

function BuildSummary({
  vehicle,
  wheel,
  originalUrl,
  compositeUrl,
  ctaText,
  themeColor,
  quoteDone,
  onRequestQuote,
  onRestart,
}: {
  vehicle: VehicleSelection;
  wheel: Wheel | null;
  originalUrl: string | null;
  compositeUrl: string | null;
  ctaText: string;
  themeColor: string;
  quoteDone: boolean;
  onRequestQuote: () => void;
  onRestart: () => void;
}) {
  const [view, setView] = useState<"after" | "before">("after");

  const displayUrl = view === "after" ? compositeUrl ?? originalUrl : originalUrl;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold">Your build</h2>
        <p className="text-sm text-gray-500">
          {vehicle.year} {vehicle.make} {vehicle.model}
          {vehicle.trim ? ` ${vehicle.trim}` : ""}
          {wheel ? ` · ${wheel.brand} ${wheel.name}` : ""}
        </p>
      </div>

      {/* Before / After toggle */}
      {compositeUrl && originalUrl && (
        <div>
          <div className="flex rounded-lg overflow-hidden border border-gray-200 w-fit mb-3">
            {(["after", "before"] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`px-4 py-1.5 text-sm font-medium transition-colors ${
                  view === v
                    ? "text-white"
                    : "bg-white text-gray-500 hover:bg-gray-50"
                }`}
                style={view === v ? { background: themeColor } : {}}
              >
                {v === "after" ? "With wheels" : "Original"}
              </button>
            ))}
          </div>
          {displayUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={displayUrl}
              alt={view === "after" ? "With selected wheels" : "Original vehicle"}
              className="w-full rounded-xl border border-gray-200 object-contain max-h-80"
            />
          )}
        </div>
      )}

      {/* If no composite, show original */}
      {!compositeUrl && originalUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={originalUrl}
          alt="Vehicle"
          className="w-full rounded-xl border border-gray-200 object-contain max-h-80"
        />
      )}

      {wheel && (
        <div className="flex items-center gap-4 p-4 rounded-xl bg-white border border-gray-200">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={wheel.imageFrontUrl}
            alt={`${wheel.brand} ${wheel.name}`}
            className="w-16 h-16 object-contain"
          />
          <div className="flex-1">
            <p className="font-semibold">{wheel.brand} {wheel.name}</p>
            {wheel.finish && <p className="text-sm text-gray-500">{wheel.finish}</p>}
            <p className="text-sm text-gray-500">
              {wheel.diameter}" × {wheel.width}"
              {wheel.offset != null ? ` · ET${wheel.offset}` : ""}
            </p>
          </div>
          {wheel.priceEach && (
            <div className="text-right">
              <p className="text-xs text-gray-400">per wheel</p>
              <p className="font-bold text-lg">${(wheel.priceEach / 100).toFixed(0)}</p>
            </div>
          )}
        </div>
      )}

      {quoteDone ? (
        <div className="p-5 rounded-xl bg-green-50 border border-green-200 text-center">
          <p className="text-green-800 font-semibold">Quote request sent!</p>
          <p className="text-green-600 text-sm mt-1">
            The shop will be in touch shortly.
          </p>
          <button
            onClick={onRestart}
            className="mt-4 text-sm text-gray-500 hover:underline"
          >
            Start a new build
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <button
            onClick={onRequestQuote}
            className="w-full py-3 rounded-xl text-white font-semibold text-base transition-opacity hover:opacity-90"
            style={{ background: themeColor }}
          >
            {ctaText}
          </button>
          <button
            onClick={onRestart}
            className="text-sm text-gray-400 hover:text-gray-600 text-center"
          >
            Start over
          </button>
        </div>
      )}
    </div>
  );
}
