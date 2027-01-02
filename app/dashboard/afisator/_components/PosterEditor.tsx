"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight, Download, ImagePlus, Move, RefreshCw } from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useBreadcrumb } from "@/hooks/use-breadcrumb";

import { usePosterCanvas } from "../_hooks/usePosterCanvas";
import { usePosterStore } from "../_hooks/usePosterStore";
import { heights } from "../_lib/model";
import { Controls } from "./Controls";

const illustrationFolder =
  "https://drive.google.com/drive/folders/1p5nxfiGbSJNSm41e8CjQQlIfGoPGsPJa";

export function PosterEditor() {
  const setBreadcrumb = useBreadcrumb((state) => state.setBreadcrumb);

  const page = usePosterStore((state) => state.page);
  const hasImage = usePosterStore((state) => Boolean(state.image));

  const setPage = usePosterStore((state) => state.setPage);
  const resetPoster = usePosterStore((state) => state.resetPoster);

  const preview = usePosterCanvas();
  const canDownload =
    hasImage && preview.ready && !preview.loading && !preview.saving && !preview.overflow;

  useLayoutEffect(() => {
    setBreadcrumb([{ label: "Anasayfa", href: "/dashboard" }, { label: "Afişatör" }]);

    return () => {
      setBreadcrumb([]);
      resetPoster();
    };
  }, [setBreadcrumb, resetPoster]);

  return (
    <div className="flex min-w-0 flex-col gap-4 p-4 lg:h-[calc(100dvh-4.5rem)] lg:min-h-[38rem]">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">Afişatör</h1>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="ghost"
            nativeButton={false}
            render={<a href={illustrationFolder} target="_blank" rel="noopener noreferrer" />}
          >
            İllüstrasyon klasörü
            <ArrowUpRight />
          </Button>

          <Button onClick={preview.download} disabled={!canDownload}>
            <Download />
            {preview.saving ? "Hazırlanıyor…" : "PNG indir"}
          </Button>
        </div>
      </header>

      <Tabs
        className="min-h-0 flex-1"
        value={page}
        onValueChange={(nextPage) => {
          if (nextPage === 1 || nextPage === 2) setPage(nextPage);
        }}
      >
        <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-[minmax(20rem,24rem)_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)]">
          <Controls reset={preview.reset} />
          <PosterPreview preview={preview} />
        </div>
      </Tabs>
    </div>
  );
}

type PosterPreviewProps = {
  preview: ReturnType<typeof usePosterCanvas>;
};

function PosterPreview({ preview }: PosterPreviewProps) {
  const { canvas, events, upload, error, loading, ready, assetError, retry } = preview;

  const image = usePosterStore((state) => state.image);
  const format = usePosterStore((state) => state.format);

  const picker = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  return (
    <Card
      size="sm"
      role="region"
      aria-label="Canlı önizleme"
      className="row-start-1 min-h-0 min-w-0 lg:col-start-2"
    >
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <TabsList aria-label="Afiş sayfası">
            <TabsTrigger value={1}>1. Kapak</TabsTrigger>
            <TabsTrigger value={2}>2. Açıklama</TabsTrigger>
          </TabsList>

          <Badge variant="secondary">1080 × {heights[format]} px</Badge>
        </div>
      </CardHeader>

      <Input
        ref={picker}
        hidden
        type="file"
        aria-label="İllüstrasyon"
        accept="image/png,image/jpeg,image/webp"
        onChange={(e) => {
          void upload(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      <CardContent
        data-dragging={over}
        className="relative grid h-[48svh] min-h-56 place-items-center bg-muted/50 data-[dragging=true]:bg-accent lg:h-auto lg:min-h-0 lg:flex-1"
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          void upload(e.dataTransfer.files[0]);
        }}
      >
        <canvas
          ref={canvas}
          {...events}
          aria-label="Afiş önizlemesi"
          className="absolute inset-0 m-auto h-auto max-h-[calc(100%-2rem)] w-auto max-w-[calc(100%-2rem)] cursor-grab touch-none shadow-lg active:cursor-grabbing"
          hidden={!image || !ready}
        />

        {(!image || !ready) && (
          <Empty className="p-4">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <ImagePlus />
              </EmptyMedia>

              <EmptyTitle>İllüstrasyonunu buraya bırak</EmptyTitle>
              <EmptyDescription>PNG, JPG veya WebP</EmptyDescription>
            </EmptyHeader>

            <EmptyContent>
              <Button onClick={() => picker.current?.click()} disabled={loading || !!image}>
                {loading ? "Yükleniyor…" : image ? "Önizleme hazırlanıyor…" : "Görsel seç"}
              </Button>
            </EmptyContent>
          </Empty>
        )}
      </CardContent>

      {image && (
        <CardFooter className="flex-wrap justify-between gap-2">
          <CardDescription className="flex items-center gap-2">
            <Move className="size-4" />
            Kadrajı sürükleyerek ayarla
          </CardDescription>

          <Button
            variant="outline"
            size="sm"
            disabled={loading}
            onClick={() => picker.current?.click()}
          >
            <RefreshCw />
            {loading ? "Yükleniyor…" : "Görseli değiştir"}
          </Button>
        </CardFooter>
      )}

      {(error || assetError || preview.overflow) && (
        <CardContent>
          <Alert variant="destructive">
            <AlertDescription>
              {assetError ? (
                <>
                  Afiş dosyaları yüklenemedi.{" "}
                  <Button variant="link" onClick={retry}>
                    Tekrar dene
                  </Button>
                </>
              ) : (
                error ||
                "Açıklama afişe sığmıyor. İndirmek için metni kısaltın veya daha uzun bir afiş boyutu seçin."
              )}
            </AlertDescription>
          </Alert>
        </CardContent>
      )}
    </Card>
  );
}
