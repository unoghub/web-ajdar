"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { FilterControlValue } from "@/components/filters/filter-controls";
import { client } from "@/lib/orpc";
import type { NewsSort, PublishedNewsFilterValues } from "@/orpc/news-filters";
import { EmptyNewsSection } from "./EmptyNewsSection";
import { FilterSidebar } from "./FilterSidebar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Entries = Awaited<ReturnType<typeof client.newsRouter.listPublished>>;
type Controls = Awaited<ReturnType<typeof client.newsRouter.getPublishedFilters>>;
type Query = { filters: PublishedNewsFilterValues; sort: NewsSort };

const dateFormatter = new Intl.DateTimeFormat("tr-TR", {
  dateStyle: "long",
  timeZone: "Europe/Istanbul",
});

export function NewsArchive({
  initialEntries,
  controls,
}: {
  initialEntries: Entries;
  controls: Controls;
}) {
  const [entries, setEntries] = useState(initialEntries);
  const [query, setQuery] = useState<Query | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const lastSearch = useRef<string | undefined>(undefined);
  const filters = query?.filters ?? {};
  const sort = query?.sort ?? controls.sorting.defaultValue;
  const hasFilters = Object.values(filters).some((value) =>
    Array.isArray(value) ? value.length > 0 : Boolean(value?.trim()),
  );
  const hasChanges = hasFilters || sort !== controls.sorting.defaultValue;

  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    setError(null);
    const delay = query.filters.search && query.filters.search !== lastSearch.current ? 300 : 0;
    const timer = setTimeout(async () => {
      lastSearch.current = query.filters.search;
      try {
        const result = await client.newsRouter.listPublished(query, { signal: controller.signal });
        if (active) setEntries(result);
      } catch {
        if (active) setError("Bültenler yüklenemedi. Lütfen tekrar deneyin.");
      } finally {
        if (active) setLoading(false);
      }
    }, delay);
    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, retry]);

  function changeFilter(key: string, value: FilterControlValue) {
    setLoading(true);
    setQuery((current) => {
      const next = { ...current?.filters, [key]: value };
      // Omit unselected fields; undefined is not needed on the wire.
      if (value === undefined || value === "" || (Array.isArray(value) && value.length === 0))
        delete next[key as keyof typeof next];
      return { filters: next, sort: current?.sort ?? controls.sorting.defaultValue };
    });
  }

  function reset() {
    setLoading(true);
    setQuery({ filters: {}, sort: controls.sorting.defaultValue });
  }

  return (
    <main className="mx-auto grid max-w-8xl w-full grid-cols-1 gap-6 px-4 py-10 sm:px-8 md:py-14 lg:grid-cols-[17rem_minmax(0,1fr)]">
      <FilterSidebar
        definitions={controls.filters}
        values={filters}
        onChange={changeFilter}
        onReset={reset}
        hasFilters={hasChanges}
      />
      <section aria-label="Bülten sonuçları" className="min-w-0 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" className="text-sm text-muted-foreground">
            {loading
              ? "Bültenler yükleniyor…"
              : error
                ? "Sonuçlar güncellenemedi"
                : `${entries.length} bülten`}
          </p>
          <label className="flex items-center gap-2 text-sm">
            Sıralama
            <Select
              value={sort}
              onValueChange={(event) => {
                setLoading(true);
                setQuery((current) => ({
                  filters: current?.filters ?? {},
                  sort: event as NewsSort,
                }));
              }}
              items={controls.sorting.options}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {controls.sorting.options.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
        </div>
        {error && (
          <div role="alert" className="space-y-3 rounded-xl border border-destructive/30 p-5">
            <p>{error}</p>
            <Button variant="outline" onClick={() => setRetry((value) => value + 1)}>
              Tekrar dene
            </Button>
          </div>
        )}
        <div aria-busy={loading} className={loading ? "space-y-4 opacity-60" : "space-y-4"}>
          {!error &&
            entries.length === 0 &&
            !loading &&
            (hasFilters ? (
              <div className="space-y-3 rounded-xl border border-border p-8 text-center">
                <h2 className="text-lg font-semibold">Sonuç bulunamadı</h2>
                <p className="text-muted-foreground">
                  Farklı bir arama veya filtre seçimi deneyin.
                </p>
                <Button variant="outline" onClick={reset}>
                  Filtreleri temizle
                </Button>
              </div>
            ) : (
              <EmptyNewsSection />
            ))}

          <div className="grid grid-cols-4 gap-3">
            {!error &&
              entries.map((entry) => (
                <Link
                  href={`/bulten/${encodeURIComponent(entry.slug)}`}
                  className="hover:-translate-y-1 transition-transform duration-200"
                >
                  <article key={entry.id} className="rounded-lg border border-border">
                    <div>
                      <img
                        src={entry.coverImageUrl ?? ""}
                        className="max-h-60 w-full rounded-t-lg"
                      />
                    </div>
                    <div className="bg-secondary hover:bg-secondary/50 rounded-b-lg p-2">
                      <h2 className="text-xl font-semibold">{entry.title}</h2>
                      {entry.summary && (
                        <p className="mt-2 text-muted-foreground">{entry.summary}</p>
                      )}
                    </div>
                  </article>
                </Link>
              ))}
          </div>
        </div>
      </section>
    </main>
  );
}
