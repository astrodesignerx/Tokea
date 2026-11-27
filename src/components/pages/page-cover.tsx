"use client";

import { useEffect, useRef, useState } from "react";
import { getPageCover } from "@/lib/actions/page-cover";
import { PageIcon } from "./page-icon";

export function PageCover({ fileId, kind, extension, enabled }: { fileId: string; kind: string; extension: string; enabled: boolean }) {
  const cover = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [url, setUrl] = useState("");
  const [html, setHtml] = useState("");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!enabled || kind === "office" || !cover.current) return;
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      const src = await getPageCover(fileId);
      if (!src || signal.aborted) return;
      if (kind === "html") {
        const response = await fetch(src, { signal, credentials: "omit" });
        if (!response.ok) return;
        const content = await response.text();
        if (!signal.aborted) setHtml(content);
      } else if (kind === "pdf") {
        const pdfjs = await import("pdfjs-dist");
        if (signal.aborted) return;
        pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
        const assets = `/pages-pdf/${pdfjs.version}`;
        const task = pdfjs.getDocument({ url: src, cMapUrl: assets + "/cmaps/", cMapPacked: true, standardFontDataUrl: assets + "/standard_fonts/", wasmUrl: assets + "/wasm/" });
        const dispose = () => { void task.destroy().catch(() => {}); };
        signal.addEventListener("abort", dispose, { once: true });
        try {
          const pdf = await task.promise;
          const page = await pdf.getPage(1);
          const target = canvas.current;
          if (!target || signal.aborted) return;
          const natural = page.getViewport({ scale: 1 });
          const viewport = page.getViewport({ scale: Math.min(720 / natural.width, 1200 / natural.height) });
          target.width = Math.max(1, Math.ceil(viewport.width));
          target.height = Math.max(1, Math.ceil(viewport.height));
          await page.render({ canvas: target, viewport }).promise;
          if (!signal.aborted) setReady(true);
        } finally {
          signal.removeEventListener("abort", dispose);
          if (!signal.aborted) dispose();
        }
      } else setUrl(src);
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect();
        void load().catch(() => {});
      }
    });
    observer.observe(cover.current);
    return () => { observer.disconnect(); controller.abort(); };
  }, [enabled, fileId, kind]);

  return <div ref={cover} aria-hidden="true" inert className="gallery-cover">
    <div className={`gallery-media ${ready ? "opacity-0" : "opacity-100"}`}>
      <div className="gallery-fallback text-brand">
        <PageIcon kind={kind} className="size-7" />
        <span className="font-mono text-xs uppercase tracking-widest">{extension}</span>
      </div>
    </div>
    <div className={`gallery-media ${ready ? "opacity-100" : "opacity-0"}`}>
      {/* Private originals load directly from their signed URLs. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {url && kind === "image" && <img src={url} alt="" onLoad={() => setReady(true)} onError={() => setReady(false)} />}
      {url && kind === "video" && <video src={url + "#t=0.1"} muted playsInline preload="metadata" onLoadedData={() => setReady(true)} onError={() => setReady(false)} />}
      {kind === "pdf" && <canvas ref={canvas} />}
      {html && <div className="gallery-html-sheet">
        <iframe
          sandbox=""
          referrerPolicy="no-referrer"
          title="Document preview"
          tabIndex={-1}
          srcDoc={`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; form-action 'none'; base-uri 'none'">${html}`}
          onLoad={() => setReady(true)}
        />
      </div>}
    </div>
  </div>;
}
