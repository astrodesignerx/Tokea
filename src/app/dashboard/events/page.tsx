import Link from "next/link";
import { requireUser } from "@/lib/require-user";
import { listEventsByOwner } from "@/lib/queries/events";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CalendarDays, Plus } from "lucide-react";
import glass from "@/components/ui/glass.module.css";

export const metadata = { title: "Events" };

const eventDate = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  dateStyle: "medium",
  timeStyle: "short",
});

const eventMonth = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", month: "short" });
const eventDay = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "2-digit" });

export default async function EventsPage() {
  const user = await requireUser();
  const events = await listEventsByOwner(user.id);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="nf-eyebrow">Invitations and RSVPs</p>
          <h1 className="mt-3 font-display text-3xl font-medium tracking-tight">
            Your events
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {events.length === 0
              ? "Create your first event to get started."
              : `${events.length} event${events.length === 1 ? "" : "s"}.`}
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/events/new">
            <Plus className="size-4" /> New event
          </Link>
        </Button>
      </div>

      {events.length === 0 ? (
        <Card className="mt-12 border-dashed bg-transparent">
          <CardContent className="p-12 text-center">
            <CalendarDays className="mx-auto size-8 text-brand" />
            <h2 className="mt-4 font-display text-lg font-medium">No events yet</h2>
            <p className="text-sm text-muted-foreground mt-1">Create one and you can invite guests in minutes.</p>
            <Button asChild className="mt-6">
              <Link href="/dashboard/events/new">Create your first event</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {events.map((event) => {
            const published = event.status === "published";
            const tone = published ? glass.lime : glass.mauve;
            const surface = event.cover_image_url ? "" : glass.event;

            return (
              <Link
                key={event.id}
                href={`/dashboard/events/${event.id}`}
                className={`${glass.panel} ${surface} ${tone} group grid min-h-27 grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-3 p-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:gap-4 sm:p-4`}
              >
                {event.cover_image_url ? (
                  // Event covers can use external image hosts. The link is named by the event title.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={event.cover_image_url} alt="" loading="lazy" className="size-[4.5rem] rounded-lg bg-muted object-cover" />
                ) : (
                  <div className={`${glass.mark} size-[4.5rem]`} aria-hidden="true">
                    <div className={`${glass.surface} ${glass.tile} h-16 w-[3.25rem] content-center`}>
                      <span className="font-mono text-[0.625rem] font-semibold tracking-widest uppercase">
                        {eventMonth.format(event.starts_at)}
                      </span>
                      <span className="font-display text-[1.75rem] leading-none font-semibold tabular-nums">
                        {eventDay.format(event.starts_at)}
                      </span>
                    </div>
                  </div>
                )}
                <div className="min-w-0">
                  <h2 className="font-semibold wrap-anywhere group-hover:underline">{event.title}</h2>
                  <time dateTime={event.starts_at.toISOString()} className="mt-1 block text-sm text-muted-foreground">
                    {eventDate.format(event.starts_at)} UTC
                  </time>
                  <span className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground capitalize">
                    <span className={`size-1.5 rounded-full ${published ? "bg-brand" : "bg-muted-foreground"}`} aria-hidden="true" />
                    {event.status}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
