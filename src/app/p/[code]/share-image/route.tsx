import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { prisma } from "@/lib/db";
import { publicPageWhere } from "@/lib/pages/access";
import { getPageMonogram, PAGE_SHARE_IMAGE_SIZE } from "@/lib/pages/cover";

export const dynamic = "force-dynamic";

const imageHeaders = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex",
};

function GlassArtwork({ light, mid, deep }: ReturnType<typeof getPageMonogram>["palette"]) {
  return (
    <svg width="1200" height="630" viewBox="0 0 1200 630">
      <defs>
        <radialGradient id="stage" cx="50%" cy="45%" r="60%">
          <stop offset="0" stopColor={deep} />
          <stop offset="1" stopColor="#121616" />
        </radialGradient>
        <radialGradient id="floor">
          <stop offset="0" stopColor={mid} stopOpacity=".55" />
          <stop offset="1" stopColor={mid} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="shadow">
          <stop offset=".2" stopColor="#020404" stopOpacity=".92" />
          <stop offset="1" stopColor="#020404" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="edge" x2="1" y2="1">
          <stop offset="0" stopColor={light} />
          <stop offset=".55" stopColor={deep} />
          <stop offset="1" stopColor={mid} />
        </linearGradient>
        <linearGradient id="glass" x2=".2" y2="1">
          <stop offset="0" stopColor={light} stopOpacity=".85" />
          <stop offset=".38" stopColor={mid} stopOpacity=".46" />
          <stop offset=".68" stopColor={deep} stopOpacity=".94" />
          <stop offset="1" stopColor={mid} stopOpacity=".95" />
        </linearGradient>
        <linearGradient id="reflection" x1="0" y1="0" x2="1" y2=".83">
          <stop offset="0" stopColor="#fff" stopOpacity=".63" />
          <stop offset=".21" stopColor="#fff" stopOpacity=".07" />
          <stop offset=".39" stopColor="#fff" stopOpacity="0" />
          <stop offset=".51" stopColor="#fff" stopOpacity=".25" />
          <stop offset=".63" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity=".23" />
        </linearGradient>
        <radialGradient id="face-glow" cx="28%" cy="23%" r="57%">
          <stop offset="0" stopColor="#fff" stopOpacity=".37" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1200" height="630" fill="url(#stage)" />
      <ellipse cx="607" cy="504" rx="386" ry="99" fill="url(#floor)" transform="rotate(-7 607 504)" />
      <ellipse cx="597" cy="482" rx="198" ry="46" fill="url(#shadow)" transform="rotate(-8 597 482)" />
      <g transform="translate(600 303) rotate(-12) skewY(-5) scale(.91 1)">
        <rect x="-123" y="-161" width="263" height="340" rx="26" fill="url(#edge)" stroke={mid} strokeWidth="2" />
        <rect x="-128" y="-166" width="263" height="340" rx="26" fill="none" stroke={light} strokeOpacity=".69" strokeWidth="2" />
        <rect x="-135" y="-170" width="263" height="340" rx="26" fill={deep} />
        <rect x="-135" y="-170" width="263" height="340" rx="26" fill="url(#glass)" />
        <rect x="-135" y="-170" width="263" height="340" rx="26" fill="url(#reflection)" stroke="#fff" strokeOpacity=".8" strokeWidth="2.5" />
        <rect x="-123" y="-158" width="239" height="316" rx="20" fill="url(#face-glow)" stroke="#fff" strokeOpacity=".4" strokeWidth="2" />
        <path d="M-122 -150Q-118 -166 -101 -167H100Q114 -167 121 -155" fill="none" stroke="#fff" strokeOpacity=".65" strokeWidth="3" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export async function GET(_request: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const page = await prisma.page.findFirst({
    where: publicPageWhere(code),
    select: { id: true, title: true },
  });
  if (!page) return new Response(null, { status: 404, headers: imageHeaders });

  const { initial, palette } = getPageMonogram(page.title, page.id);
  const font = await readFile(join(process.cwd(), "src/lib/pages/fonts/stix-two-text-latin-600.woff"));

  return new ImageResponse((
    <div style={{ display: "flex", width: "100%", height: "100%", position: "relative" }}>
      <GlassArtwork {...palette} />
      <div style={{
        display: "flex",
        position: "absolute",
        inset: 0,
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
      }}>
        <span style={{
          color: palette.light,
          fontFamily: "STIX Two Text",
          fontWeight: 600,
          fontSize: initial.length > 1 ? 124 : 174,
          lineHeight: 1,
          transform: "translate(-5px, -10px) rotate(-12deg) skewY(-5deg)",
          textShadow: `1px 2px 0 ${palette.deep}, 2px 4px 0 ${palette.deep}, 0 0 24px ${palette.mid}`,
        }}>
          {initial}
        </span>
      </div>
    </div>
  ), {
    ...PAGE_SHARE_IMAGE_SIZE,
    fonts: [{ name: "STIX Two Text", data: font, weight: 600, style: "normal" }],
    headers: imageHeaders,
  });
}
