export function PageCover({ title, pageId }: { title: string; pageId: string }) {
  const initial = title.normalize("NFC").match(/[\p{L}\p{N}]\p{M}*/u)?.[0].toUpperCase() ?? "P";
  // Keep a page's tint stable across renames and file replacements.
  let tint = 0;
  for (const character of pageId) {
    tint = (tint * 31 + character.charCodeAt(0)) % 4;
  }

  return <div className="gallery-cover" data-tint={tint} aria-hidden="true">
    <div className="gallery-glass-scene">
      <div className="gallery-monogram">
        <span>{initial}</span>
      </div>
    </div>
  </div>;
}
