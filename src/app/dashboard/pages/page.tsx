import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/require-user";
import { getCardsOrigin } from "@/lib/cards/links";
import { isPagesStorageConfigured } from "@/lib/pages/storage";
import { PageCover } from "@/components/pages/page-cover";
import { UploadFile } from "@/components/pages/upload-file";
import { CopyPageLink } from "@/components/pages/copy-link";

export const metadata = { title: "Pages" };

export default async function PagesPage() {
  const user = await requireUser();
  const [pages, origin] = await Promise.all([
    prisma.page.findMany({ where: { owner_id: user.id, deleted_at: null, current_file: { confirmed_at: { not: null } } }, include: { current_file: true }, orderBy: { created_at: "desc" } }),
    getCardsOrigin(),
  ]);
  const configured = isPagesStorageConfigured();
  return <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
    <p className="nf-eyebrow">Your services</p><h1 className="mt-3 text-3xl font-medium">Pages</h1>
    <p className="mt-2 text-sm text-muted-foreground">Upload a file and share a full-screen page with a permanent link.</p>
    {!configured && <p role="status" className="mt-6 rounded-lg border bg-muted p-4 text-sm">Pages storage is not configured yet. Uploads and file viewing will be available once private storage is connected.</p>}
    <div className="pages-enter mt-8"><UploadFile disabled={!configured} /></div>
    <section className="pages-enter pages-follow mt-8" aria-label="Your pages">
      {pages.length ? <ul className="pages-gallery">{pages.map((page) => {
        const file = page.current_file!;
        const live = page.is_live && !page.blocked_at;
        return <li key={page.id} className="gallery-card min-w-0 rounded-xl border bg-card">
          <Link href={`/dashboard/pages/${page.id}`} className="block rounded-t-xl">
            <PageCover key={file.id} fileId={file.id} kind={file.kind} extension={file.file_name.split(".").pop() || file.kind} enabled={configured && !page.blocked_at} />
            <div className="px-3 pt-3 sm:px-4">
              <h2 className="truncate font-medium" title={page.title}>{page.title}</h2>
              <p className="mt-1 truncate font-mono text-xs text-muted-foreground">/p/{page.short_code}</p>
            </div>
          </Link>
          <div className="px-3 pb-3 sm:px-4">
            <p className="mt-2 text-xs text-muted-foreground">Updated {page.updated_at.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}, {page.view_count.toLocaleString("en-GB")} {page.view_count === 1 ? "view" : "views"}</p>
            <div className="mt-3 flex items-center justify-between gap-1 border-t pt-2">
              <span className={`rounded-full px-2 py-1 text-xs ${live ? "bg-primary/10 text-brand" : "bg-muted text-muted-foreground"}`}>{page.blocked_at ? "Blocked" : live ? "Live" : "Off"}</span>
              <CopyPageLink url={`${origin}/p/${page.short_code}`} compact />
            </div>
          </div>
        </li>;
      })}</ul> : <div className="nf-panel p-8 text-center"><h2 className="text-base font-medium">Your first page starts with a file</h2><p className="mt-2 text-sm text-muted-foreground">Upload a proposal, portfolio, deck or video, then send its link or QR code to your client.</p></div>}
    </section>
  </div>;
}
