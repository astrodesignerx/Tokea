import type { CSSProperties } from "react";
import { getPageMonogram } from "@/lib/pages/cover";

export function PageCover({ title, pageId }: { title: string; pageId: string }) {
  const { initial, tint, palette } = getPageMonogram(title, pageId);
  const colors = {
    "--glass-light": palette.light,
    "--glass-mid": palette.mid,
    "--glass-deep": palette.deep,
  } as CSSProperties;

  return <div className="gallery-cover" data-tint={tint} style={colors} aria-hidden="true">
    <div className="gallery-glass-scene">
      <div className="gallery-monogram">
        <span>{initial}</span>
      </div>
    </div>
  </div>;
}
