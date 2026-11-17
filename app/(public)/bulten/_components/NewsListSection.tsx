import { client } from "@/lib/orpc.server";
import Link from "next/link";
import { EmptyNewsSection } from "./EmptyNewsSection";
import { FilterSidebar } from "./FilterSidebar";

const dateFormatter = new Intl.DateTimeFormat("tr-TR", {
  dateStyle: "long",
  timeZone: "Europe/Istanbul",
});

export async function NewsListSection() {
  const entries = await client.newsRouter.listPublished();

  if (entries.length === 0) return <EmptyNewsSection />;

  return (
    <div className="mx-auto grid grid-cols-4 w-full gap-4 px-16 py-10 md:py-14">
      <FilterSidebar />

      <div className="col-span-3">
        {entries.map((entry) => (
          <article key={entry.id} className="rounded-xl border border-border bg-background p-6">
            {entry.publishedAt && (
              <time
                dateTime={entry.publishedAt.toISOString()}
                className="text-sm text-muted-foreground"
              >
                {dateFormatter.format(entry.publishedAt)}
              </time>
            )}
            <h2 className="mt-2 text-xl font-semibold">
              <Link href={`/bulten/${encodeURIComponent(entry.slug)}`} className="hover:underline">
                {entry.title}
              </Link>
            </h2>
            {entry.summary && <p className="mt-2 text-muted-foreground">{entry.summary}</p>}
          </article>
        ))}
      </div>
    </div>
  );
}
