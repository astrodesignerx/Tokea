const PALETTES = [
  { light: "#dafa9c", mid: "#8caf42", deep: "#2e4c27" },
  { light: "#a1fff0", mid: "#49b6b0", deep: "#145257" },
  { light: "#ecd8ff", mid: "#ad88ef", deep: "#422f6b" },
  { light: "#ffe1a0", mid: "#daa355", deep: "#64431f" },
] as const;

export const PAGE_SHARE_IMAGE_SIZE = { width: 1200, height: 630 };

export function getPageMonogram(title: string, pageId: string) {
  const initial = title.normalize("NFC").match(/[\p{L}\p{N}]\p{M}*/u)?.[0].toUpperCase() ?? "P";
  let tint = 0;
  for (const character of pageId) {
    tint = (tint * 31 + character.charCodeAt(0)) % PALETTES.length;
  }

  return { initial, tint, palette: PALETTES[tint] };
}
