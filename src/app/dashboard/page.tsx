import Link from "next/link";
import { ArrowRight, BarChart3, CalendarCheck, ClipboardList, FileText, IdCard, ListChecks, ListTodo, Plus, QrCode } from "lucide-react";
import { requireUser } from "@/lib/require-user";
import { prisma } from "@/lib/db";
import { PRODUCT } from "@/lib/brand";
import { checklistCounts } from "@/lib/checklists/data";
import glass from "@/components/ui/glass.module.css";

export const metadata = { title: "Dashboard" };

/**
 * The services hub.
 *
 * Each tile carries a live count rather than a static description, so the page
 * answers "what do I have" and not just "what could I do". The counts are four
 * cheap aggregates, not full row fetches.
 *
 * Services that are not built yet are listed alongside the working ones and
 * marked as such. Hiding the roadmap would make the grid look complete when it
 * is deliberately not.
 */
export default async function DashboardPage() {
  const user = await requireUser();
  const checklists = await checklistCounts(user.id);

  const [companies, cards, scans, events, qrCodes, qrScans, forms, formResponses, todoLists, todoRequests, pages] =
    await Promise.all([
      prisma.organisation.count({ where: { owner_id: user.id } }),
      prisma.contactCard.count({
        where: { organisation: { owner_id: user.id }, status: "active" },
      }),
      prisma.cardScan.count({
        where: { card: { organisation: { owner_id: user.id } } },
      }),
      prisma.event.count({ where: { owner_id: user.id } }),
      prisma.qrCode.count({ where: { owner_id: user.id, status: { not: "archived" } } }),
      prisma.qrScan.count({ where: { qr_code: { owner_id: user.id } } }),
      prisma.form.count({ where: { owner_id: user.id, status: { not: "archived" } } }),
      prisma.formResponse.count({ where: { form: { owner_id: user.id } } }),
      prisma.todoList.count({ where: { owner_id: user.id, status: { not: "archived" } } }),
      prisma.todoRequest.count({ where: { list: { owner_id: user.id }, status: "new" } }),
      prisma.page.count({ where: { owner_id: user.id, deleted_at: null, current_file: { confirmed_at: { not: null } } } }),
    ]);

  const services = [
    {
      icon: IdCard,
      tone: glass.lime,
      name: "Digital business cards",
      description:
        "A page per person with a permanent QR code. Edit the details as often as you like without reprinting.",
      stats: [
        { label: companies === 1 ? "company" : "companies", value: companies },
        { label: cards === 1 ? "card" : "cards", value: cards },
        { label: scans === 1 ? "scan" : "scans", value: scans },
      ],
      href: "/dashboard/companies",
      action: { label: "New company", href: "/dashboard/companies/new" },
    },
    {
      icon: QrCode,
      tone: glass.blue,
      name: "Dynamic QR codes",
      description:
        "Print a code once and change where it goes whenever you like, with scan counts for each one.",
      stats: [
        { label: qrCodes === 1 ? "code" : "codes", value: qrCodes },
        { label: qrScans === 1 ? "scan" : "scans", value: qrScans },
      ],
      href: "/dashboard/qr",
      action: { label: "New QR code", href: "/dashboard/qr/new" },
    },
    {
      icon: ClipboardList,
      tone: glass.amber,
      name: "Forms",
      description:
        "Build a form, publish it on its own link, and read the answers as a table, a chart or a spreadsheet.",
      stats: [
        { label: forms === 1 ? "form" : "forms", value: forms },
        { label: formResponses === 1 ? "response" : "responses", value: formResponses },
      ],
      href: "/dashboard/forms",
      action: { label: "New form", href: "/dashboard/forms/new" },
    },
    {
      icon: ListTodo,
      tone: glass.rose,
      name: "To-do",
      description: "Share a list of your services. Clients tick what they need and send it to you.",
      stats: [
        { label: todoLists === 1 ? "list" : "lists", value: todoLists },
        { label: todoRequests === 1 ? "new request" : "new requests", value: todoRequests },
      ],
      href: "/dashboard/todo",
      action: { label: "New to-do list", href: "/dashboard/todo/new" },
    },
    {
      icon: FileText,
      tone: glass.blue,
      name: "Pages",
      description: "Upload HTML, a PDF, images, video or Office files. Share a full-screen page with a permanent link and QR code.",
      stats: [{ label: pages === 1 ? "page" : "pages", value: pages }],
      href: "/dashboard/pages",
      action: { label: "Upload file", href: "/dashboard/pages" },
    },
    {
      icon: ListChecks,
      tone: glass.mint,
      name: "Checklists",
      description: "Keep personal to-do lists or invite a team. Assign tasks, set due dates and see who did what.",
      stats: [
        { label: checklists.active === 1 ? "list" : "lists", value: checklists.active },
        { label: checklists.tasks === 1 ? "open task" : "open tasks", value: checklists.tasks },
      ],
      href: "/dashboard/checklists",
      action: { label: "New list", href: "/dashboard/checklists?new=1" },
    },
    {
      icon: CalendarCheck,
      tone: glass.mauve,
      name: "Events and RSVPs",
      description:
        "A public page per event, a magic link per guest, and QR check-in at the door.",
      stats: [{ label: events === 1 ? "event" : "events", value: events }],
      href: "/dashboard/events",
      action: { label: "New event", href: "/dashboard/events/new" },
    },
    {
      icon: BarChart3,
      tone: glass.neutral,
      name: "Analytics",
      description:
        "Every scan of every code, which links get used, and where the activity comes from.",
      stats: [
        {
          label: scans + qrScans === 1 ? "scan recorded" : "scans recorded",
          value: scans + qrScans,
        },
      ],
      href: "/dashboard/analytics",
      action: null,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="nf-eyebrow">{PRODUCT}</p>
      <h1 className="mt-3 font-display text-3xl font-medium tracking-tight">
        Your services
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Everything this account can hand to people, in one place.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {services.map(({ icon: Icon, tone, name, description, stats, href, action }) => (
          <article
            key={name}
            className={`${glass.panel} ${glass.service} ${tone} grid min-w-0 grid-cols-[3.5rem_minmax(0,1fr)] items-start gap-x-4 p-4 sm:flex sm:flex-col sm:p-5`}
          >
            <div className={`${glass.mark} row-span-2 h-14 w-14`} aria-hidden="true">
              <div className={`${glass.surface} ${glass.tile} h-10 w-[3.25rem]`}>
                <Icon className="size-6" strokeWidth={1.5} />
              </div>
            </div>
            <h2 className="min-w-0 font-display text-base font-semibold sm:mt-3">{name}</h2>
            <p className="col-start-2 mt-1 text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>

            <ul className="col-span-full mt-auto flex flex-wrap gap-x-3 gap-y-1 pt-4 text-xs text-muted-foreground">
              {stats.map(({ label, value }) => (
                <li key={label}>
                  <strong className="font-semibold text-foreground tabular-nums">{value}</strong>{" "}
                  {label}
                </li>
              ))}
            </ul>

            <div className="col-span-full mt-3 flex w-full flex-wrap items-center justify-between gap-x-3 border-t pt-1 text-sm">
              <Link
                href={href}
                aria-label={`Open ${name}`}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-sm font-semibold text-brand hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Open <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
              {action && (
                <Link
                  href={action.href}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-sm text-muted-foreground hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <Plus className="size-3.5" aria-hidden="true" /> {action.label}
                </Link>
              )}
            </div>
          </article>
        ))}

        {/*
          Named rather than hidden. An empty-looking grid would suggest the
          product is finished; it is not.
        */}
        <div className={`${glass.panel} flex flex-col justify-center border-dashed! bg-transparent! p-5`}>
          <h2 className="font-display text-lg font-medium text-muted-foreground">
            More coming
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Bulk import, print packs and contact exchange are next. Each one
            appears here when it lands.
          </p>
        </div>
      </div>
    </div>
  );
}
