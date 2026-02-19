"use client";

/**
 * AnnotationCanvas — the core vehicle + wheel overlay tool
 *
 * How it works:
 * 1. Draws the vehicle photo as the canvas background
 * 2. Renders up to 2 draggable wheel annotation handles per wheel position:
 *    - Center handle (●) — moves the wheel
 *    - Radius handle (○) — resizes the wheel
 *    - Top handle (△) — adjusts vertical compression (perspective / ellipse ratio)
 * 3. For each annotation, the selected wheel PNG is drawn as a perspective-corrected
 *    ellipse using canvas scale transforms
 * 4. "Use this preview" exports the composite canvas as a JPEG data URL
 */

import type { Wheel } from "@/lib/schema";
import type { WheelAnnotation } from "@/types";
import { useCallback, useEffect, useRef, useState } from "react";

interface Props {
  photoDataUrl: string;
  wheel: Wheel | null;
  themeColor: string;
  onComposite: (dataUrl: string) => void;
  onBack: () => void;
  onSave: (compositeDataUrl: string) => void;
  ctaText: string;
}

type HandleType = "center" | "radius" | "top";
type DragTarget = { annotationIdx: number; handle: HandleType } | null;

const DEFAULT_ANNOTATION: WheelAnnotation = {
  centerX: 0.25, // fractional — 0..1 of canvas width
  centerY: 0.75,
  radiusPx: 0.10, // fraction of canvas width
  ellipseRatio: 0.35,
  side: "front",
};

const DEFAULT_ANNOTATIONS: WheelAnnotation[] = [
  { ...DEFAULT_ANNOTATION, centerX: 0.22, side: "front" },
  { ...DEFAULT_ANNOTATION, centerX: 0.72, side: "rear" },
];

export default function AnnotationCanvas({
  photoDataUrl,
  wheel,
  themeColor,
  onComposite,
  onBack,
  onSave,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const vehicleImgRef = useRef<HTMLImageElement | null>(null);
  const wheelImgRef = useRef<HTMLImageElement | null>(null);
  const [annotations, setAnnotations] = useState<WheelAnnotation[]>(DEFAULT_ANNOTATIONS);
  const [dragging, setDragging] = useState<DragTarget>(null);
  const [showHandles, setShowHandles] = useState(true);
  const [wheelCount, setWheelCount] = useState(2);
  const [saving, setSaving] = useState(false);
  const animFrameRef = useRef<number>(0);

  // Load vehicle photo
  useEffect(() => {
    const img = new Image();
    img.onload = () => { vehicleImgRef.current = img; };
    img.src = photoDataUrl;
  }, [photoDataUrl]);

  // Load wheel PNG when wheel changes
  useEffect(() => {
    if (!wheel) { wheelImgRef.current = null; return; }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => { wheelImgRef.current = img; };
    img.src = wheel.imageFrontUrl;
  }, [wheel]);

  // ── Drawing ──────────────────────────────────────────────────────────────────
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const W = canvas.width;
    const H = canvas.height;

    ctx.clearRect(0, 0, W, H);

    // 1. Vehicle photo
    if (vehicleImgRef.current) {
      ctx.drawImage(vehicleImgRef.current, 0, 0, W, H);
    } else {
      ctx.fillStyle = "#e5e7eb";
      ctx.fillRect(0, 0, W, H);
    }

    const visibleAnnotations = annotations.slice(0, wheelCount);

    // 2. Wheel overlays
    visibleAnnotations.forEach((ann) => {
      const cx = ann.centerX * W;
      const cy = ann.centerY * H;
      const r = ann.radiusPx * W;
      const ratio = ann.ellipseRatio;

      // Drop shadow under wheel
      ctx.save();
      ctx.translate(cx, cy + r * ratio * 0.5);
      ctx.scale(1, 0.15);
      const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.1);
      shadow.addColorStop(0, "rgba(0,0,0,0.45)");
      shadow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = shadow;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Wheel PNG (perspective-corrected ellipse via scale transform)
      if (wheelImgRef.current) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(1, ratio); // squish vertically for perspective
        ctx.drawImage(
          wheelImgRef.current,
          -r, -r,
          r * 2, r * 2
        );
        ctx.restore();
      } else {
        // Placeholder circle when no wheel image
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(1, ratio);
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(100,100,100,0.6)";
        ctx.fill();
        ctx.restore();
      }
    });

    // 3. Annotation handles (shown in edit mode)
    if (showHandles) {
      visibleAnnotations.forEach((ann, i) => {
        const cx = ann.centerX * W;
        const cy = ann.centerY * H;
        const r = ann.radiusPx * W;
        const ratio = ann.ellipseRatio;

        // Ellipse outline
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(1, ratio);
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.strokeStyle = themeColor;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.stroke();
        ctx.restore();

        // Center handle
        drawHandle(ctx, cx, cy, 8, themeColor, "●");
        // Radius handle (right edge)
        drawHandle(ctx, cx + r, cy, 7, "#ffffff", "○", themeColor);
        // Top handle (top of ellipse, for ratio adjustment)
        drawHandle(ctx, cx, cy - r * ratio, 7, "#fbbf24", "△");

        // Label
        ctx.fillStyle = "rgba(0,0,0,0.6)";
        ctx.font = "11px system-ui";
        ctx.textAlign = "center";
        ctx.fillText(ann.side === "front" ? "Front" : "Rear", cx, cy - r * ratio - 14);
      });
    }
  }, [annotations, wheelCount, showHandles, themeColor]);

  // Run draw on each animation frame when needed
  useEffect(() => {
    const frame = () => {
      draw();
    };
    frame();
  }, [draw]);

  function drawHandle(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    fill: string,
    _symbol?: string,
    stroke?: string
  ) {
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  // ── Hit testing ──────────────────────────────────────────────────────────────
  function hitTest(
    px: number,
    py: number,
    W: number
  ): DragTarget {
    const HIT = 18; // pixels
    for (let i = annotations.slice(0, wheelCount).length - 1; i >= 0; i--) {
      const ann = annotations[i];
      const cx = ann.centerX * W;
      const cy = ann.centerY * (canvasRef.current!.height);
      const r = ann.radiusPx * W;
      const ratio = ann.ellipseRatio;

      // Top handle
      if (dist(px, py, cx, cy - r * ratio) < HIT) return { annotationIdx: i, handle: "top" };
      // Radius handle
      if (dist(px, py, cx + r, cy) < HIT) return { annotationIdx: i, handle: "radius" };
      // Center handle
      if (dist(px, py, cx, cy) < HIT) return { annotationIdx: i, handle: "center" };
    }
    return null;
  }

  function dist(x1: number, y1: number, x2: number, y2: number) {
    return Math.sqrt((x1 - x2) ** 2 + (y1 - y2) ** 2);
  }

  // ── Pointer events ────────────────────────────────────────────────────────────
  function getCanvasPoint(e: React.PointerEvent | React.TouchEvent) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    let clientX: number, clientY: number;
    if ("touches" in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.PointerEvent).clientX;
      clientY = (e as React.PointerEvent).clientY;
    }
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }

  function handlePointerDown(e: React.PointerEvent) {
    const canvas = canvasRef.current!;
    const { x, y } = getCanvasPoint(e);
    const target = hitTest(x, y, canvas.width);
    if (target) {
      setDragging(target);
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    }
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (!dragging) return;
    const canvas = canvasRef.current!;
    const W = canvas.width;
    const H = canvas.height;
    const { x, y } = getCanvasPoint(e);

    setAnnotations((prev) => {
      const next = prev.map((ann, i) => {
        if (i !== dragging.annotationIdx) return ann;
        if (dragging.handle === "center") {
          return {
            ...ann,
            centerX: Math.max(0.05, Math.min(0.95, x / W)),
            centerY: Math.max(0.05, Math.min(0.95, y / H)),
          };
        }
        if (dragging.handle === "radius") {
          const cx = ann.centerX * W;
          const cy = ann.centerY * H;
          const r = Math.max(0.04, Math.min(0.35, (x - cx) / W));
          return { ...ann, radiusPx: r };
        }
        if (dragging.handle === "top") {
          const cy = ann.centerY * H;
          const r = ann.radiusPx * W;
          const topY = cy - r * ann.ellipseRatio;
          const newTopDist = cy - y;
          const ratio = Math.max(0.1, Math.min(1.0, newTopDist / r));
          return { ...ann, ellipseRatio: ratio };
        }
        return ann;
      });
      return next;
    });
  }

  function handlePointerUp() {
    setDragging(null);
  }

  // ── Canvas sizing ─────────────────────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const img = vehicleImgRef.current;

    function resize() {
      if (!canvas) return;
      const container = canvas.parentElement!;
      const maxW = Math.min(container.clientWidth, 700);
      canvas.width = maxW;
      // Maintain image aspect ratio if loaded
      if (img) {
        canvas.height = Math.round((maxW * img.naturalHeight) / img.naturalWidth);
      } else {
        canvas.height = Math.round(maxW * 0.65);
      }
    }

    // Wait for image to load then size
    if (vehicleImgRef.current) {
      resize();
    } else {
      const checkImg = setInterval(() => {
        if (vehicleImgRef.current) {
          clearInterval(checkImg);
          resize();
        }
      }, 100);
    }
  }, [photoDataUrl]);

  // ── Export composite ──────────────────────────────────────────────────────────
  function exportComposite(): string {
    const canvas = canvasRef.current!;
    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = canvas.width;
    exportCanvas.height = canvas.height;
    const ctx = exportCanvas.getContext("2d")!;

    // Draw without handles
    if (vehicleImgRef.current) {
      ctx.drawImage(vehicleImgRef.current, 0, 0, canvas.width, canvas.height);
    }

    const W = canvas.width;
    const H = canvas.height;
    annotations.slice(0, wheelCount).forEach((ann) => {
      const cx = ann.centerX * W;
      const cy = ann.centerY * H;
      const r = ann.radiusPx * W;
      const ratio = ann.ellipseRatio;

      // Shadow
      ctx.save();
      ctx.translate(cx, cy + r * ratio * 0.5);
      ctx.scale(1, 0.15);
      const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.1);
      shadow.addColorStop(0, "rgba(0,0,0,0.45)");
      shadow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = shadow;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (wheelImgRef.current) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(1, ratio);
        ctx.drawImage(wheelImgRef.current, -r, -r, r * 2, r * 2);
        ctx.restore();
      }
    });

    return exportCanvas.toDataURL("image/jpeg", 0.88);
  }

  async function handleSave() {
    setSaving(true);
    const composite = exportComposite();
    onComposite(composite);
    await onSave(composite);
    setSaving(false);
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Position the wheels</h2>
        <p className="text-sm text-gray-500 mt-1">
          Drag the handles to align wheels with your vehicle photo.
        </p>
      </div>

      {/* Canvas */}
      <div className="relative rounded-xl overflow-hidden border border-gray-200 bg-gray-100 touch-none">
        <canvas
          ref={canvasRef}
          className="w-full block cursor-crosshair"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        />
      </div>

      {/* Instructions */}
      <div className="grid grid-cols-3 gap-2 text-xs text-center">
        <div className="bg-gray-50 rounded-lg p-2">
          <div className="w-4 h-4 rounded-full mx-auto mb-1" style={{ background: themeColor }} />
          Drag center to move
        </div>
        <div className="bg-gray-50 rounded-lg p-2">
          <div className="w-4 h-4 rounded-full border-2 mx-auto mb-1" style={{ borderColor: themeColor }} />
          Drag right edge to resize
        </div>
        <div className="bg-gray-50 rounded-lg p-2">
          <div className="w-4 h-4 bg-yellow-400 rounded-full mx-auto mb-1" />
          Drag top to adjust angle
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <label className="text-sm text-gray-600 flex items-center gap-2">
            <input
              type="checkbox"
              checked={showHandles}
              onChange={(e) => setShowHandles(e.target.checked)}
              className="rounded"
            />
            Show handles
          </label>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">Wheels:</span>
          {[1, 2].map((n) => (
            <button
              key={n}
              onClick={() => setWheelCount(n)}
              className={`w-8 h-8 rounded-lg text-sm font-medium border transition-colors ${
                wheelCount === n
                  ? "text-white border-transparent"
                  : "border-gray-300 text-gray-600 hover:border-gray-400"
              }`}
              style={wheelCount === n ? { background: themeColor } : {}}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={onBack}
          className="px-4 py-2.5 rounded-xl border border-gray-300 text-sm text-gray-600 hover:bg-gray-50"
        >
          ← Back
        </button>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex-1 py-2.5 rounded-xl text-white font-semibold text-sm transition-opacity hover:opacity-90 disabled:opacity-60"
          style={{ background: themeColor }}
        >
          {saving ? "Saving…" : "Use this preview →"}
        </button>
      </div>
    </div>
  );
}
