"use client";

import { useRef, useState } from "react";
import { Fingerprint, RefreshCw } from "lucide-react";

const SIZE = 280;

export async function averageHash(dataUrl: string): Promise<string> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = dataUrl;
  });

  const size = 8;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0, size, size);
  const { data } = ctx.getImageData(0, 0, size, size);

  const grays: number[] = [];
  let sum = 0;
  for (let i = 0; i < data.length; i += 4) {
    const g = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    grays.push(g);
    sum += g;
  }
  const mean = sum / grays.length;
  return grays.map((g) => (g >= mean ? "1" : "0")).join("");
}

export function FingerprintSensor({
  onCapture,
}: {
  onCapture: (dataUrl: string, hash: string) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const centerRef = useRef({ x: SIZE / 2, y: SIZE / 2 });
  const startRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const capturingRef = useRef(false);
  const doneRef = useRef(false);

  const [captured, setCaptured] = useState<{ dataUrl: string; hash: string } | null>(null);
  const [holding, setHolding] = useState(false);

  const drawRings = (elapsed: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);

    const { x, y } = centerRef.current;
    const maxR = Math.min(w, h) / 2 - 10;
    const currentR = Math.min(maxR, 6 + elapsed * 42);

    for (let r = 6; r <= currentR; r += 3.4) {
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.74, -0.14, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(24, 24, 27, ${Math.min(1, 0.15 + (r / currentR) * 0.8)})`;
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }

    ctx.fillStyle = "#18181b";
    ctx.beginPath();
    ctx.ellipse(x, y, 2.6, 2.1, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#18181b";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, maxR + 5, 0, Math.PI * 2);
    ctx.stroke();
  };

  const animate = (time: number) => {
    if (!capturingRef.current) return;
    if (!startRef.current) startRef.current = time;
    drawRings(time - startRef.current);
    rafRef.current = requestAnimationFrame(animate);
  };

  const stop = async () => {
    if (!capturingRef.current) return;
    capturingRef.current = false;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    setHolding(false);

    const canvas = canvasRef.current;
    if (!canvas || doneRef.current) return;
    doneRef.current = true;

    const dataUrl = canvas.toDataURL("image/png");
    const hash = await averageHash(dataUrl);
    setCaptured({ dataUrl, hash });
    onCapture(dataUrl, hash);
  };

  const start = (clientX: number, clientY: number) => {
    if (captured) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = Math.min(Math.max(clientX - rect.left, 24), canvas.width - 24);
    const y = Math.min(Math.max(clientY - rect.top, 24), canvas.height - 24);
    centerRef.current = { x, y };

    capturingRef.current = true;
    doneRef.current = false;
    startRef.current = 0;
    setHolding(true);
    rafRef.current = requestAnimationFrame(animate);
  };

  const reset = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    capturingRef.current = false;
    doneRef.current = false;
    setHolding(false);
    setCaptured(null);

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (ctx && canvas) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = "#d4d4d8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(SIZE / 2, SIZE / 2, SIZE / 2 - 9, 0, Math.PI * 2);
      ctx.stroke();
    }
  };

  if (captured) {
    return (
      <div className="flex flex-col items-center gap-3">
        <img
          src={captured.dataUrl}
          alt="Fingerprint captured"
          className="h-40 w-40 rounded-xl border border-[var(--bos-border)] object-cover"
        />
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 text-xs font-medium text-green-600">
            <Fingerprint className="h-3.5 w-3.5" />
            Fingerprint captured
          </span>
          <button
            type="button"
            onClick={reset}
            className="flex items-center gap-1 text-xs font-medium text-[#0F766E] hover:underline"
          >
            <RefreshCw className="h-3 w-3" />
            Retake
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <canvas
        ref={canvasRef}
        width={SIZE}
        height={SIZE}
        className={`rounded-xl border-2 border-dashed transition-colors ${
          holding ? "border-[#0F766E] bg-teal-50" : "border-[var(--bos-border)] bg-white"
        }`}
        style={{ width: "100%", maxWidth: 280, aspectRatio: "1", touchAction: "none" }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          start(e.clientX, e.clientY);
        }}
        onPointerUp={() => void stop()}
        onPointerCancel={() => void stop()}
      />
      <p className="text-center text-xs text-[var(--bos-text-2)]">
        {holding ? (
          <span className="font-medium text-[#0F766E]">Shikilia kidole…</span>
        ) : (
          <>
            Shikilia kidole chako <strong>katikati</strong> ya sensor na uweke (press
            na hold) — useme kama kipima-fingerprint.
          </>
        )}
      </p>
    </div>
  );
}
