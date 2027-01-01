import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  CalendarDays,
  Focus,
  Layers,
  Palette,
  SlidersHorizontal,
  Type,
  type LucideIcon,
} from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldGroup, FieldTitle } from "@/components/ui/field";
import { TabsContent } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import { usePosterStore } from "../_hooks/usePosterStore";
import { formatSelection, selectedStyle, type Alignment } from "../_lib/format";
import { heights, layouts, type Format } from "../_lib/model";
import { Choice, Color, Range, ShadowControls, TextField } from "./PosterFields";

type ControlsProps = {
  reset: () => void;
};

type SectionProps = {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
  value: string;
};

function Section({ icon: Icon, title, children, value }: SectionProps) {
  return (
    <AccordionItem value={value}>
      <AccordionTrigger>
        <span className="flex items-center gap-2">
          <Icon className="size-4" />
          {title}
        </span>
      </AccordionTrigger>

      <AccordionContent>
        <FieldGroup className="gap-4">{children}</FieldGroup>
      </AccordionContent>
    </AccordionItem>
  );
}

function Framing({ reset }: ControlsProps) {
  const format = usePosterStore((state) => state.format);
  const zoom = usePosterStore((state) => state.zoom);

  const setFormat = usePosterStore((state) => state.setFormat);
  const setZoom = usePosterStore((state) => state.setZoom);

  return (
    <Section value="framing" icon={Focus} title="Görsel ve kadraj">
      <Field>
        <FieldTitle>Çıktı oranı</FieldTitle>

        <ToggleGroup
          variant="outline"
          spacing={0}
          aria-label="Çıktı oranı"
          value={[format]}
          onValueChange={([ratio]) => {
            if (ratio) setFormat(ratio as Format);
          }}
        >
          {(Object.keys(heights) as Format[]).map((ratio) => (
            <ToggleGroupItem
              key={ratio}
              value={ratio}
              className="flex-1"
              title={`1080 × ${heights[ratio]} px`}
            >
              {ratio}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Field>

      <Range label="Yakınlaştırma" value={zoom} min={100} max={220} onChange={setZoom} />

      <Button variant="secondary" onClick={reset}>
        <Focus />
        Kadrajı ortala
      </Button>
    </Section>
  );
}

function EventFields() {
  const info = usePosterStore((state) => state[state.layout]);

  const updateEvent = usePosterStore((state) => state.updateEvent);
  const updateCollab = usePosterStore((state) => state.updateCollab);

  return (
    <Section value="event" title="Etkinlik bilgileri" icon={CalendarDays}>
      <TextField label="Başlık" value={info.title} onChange={(title) => updateEvent({ title })} />

      <div className="grid grid-cols-2 gap-3">
        <TextField label="Tarih" value={info.date} onChange={(date) => updateEvent({ date })} />
        <TextField
          label="Gün / Saat"
          value={info.time}
          onChange={(time) => updateEvent({ time })}
        />
      </div>

      {"city" in info && (
        <TextField
          label="Birinci şehir"
          value={info.city}
          onChange={(city) => updateCollab({ city })}
        />
      )}

      <TextField label="Mekan" value={info.venue} onChange={(venue) => updateEvent({ venue })} />

      <TextField
        label="Konum"
        value={info.location}
        onChange={(location) => updateEvent({ location })}
      />

      {"city" in info && (
        <>
          <TextField
            label="İkinci şehir"
            value={info.city2}
            onChange={(city2) => updateCollab({ city2 })}
          />

          <TextField
            label="İkinci mekan"
            value={info.venue2}
            onChange={(venue2) => updateCollab({ venue2 })}
          />

          <TextField
            label="İkinci konum"
            value={info.location2}
            onChange={(location2) => updateCollab({ location2 })}
          />
        </>
      )}
    </Section>
  );
}

function StandardEffects() {
  const standard = usePosterStore((state) => state.standard);

  const updateStandard = usePosterStore((state) => state.updateStandard);

  return (
    <Section value="logo" title="Logo ve geçiş" icon={Layers}>
      <div className="grid grid-cols-2 gap-3">
        <Choice
          label="Logo konumu"
          value={standard.logoPos}
          items={{ auto: "Otomatik", top: "Üstte", bottom: "Altta" }}
          onChange={(logoPos) => updateStandard({ logoPos })}
        />
        <Choice
          label="Renk geçişi"
          value={standard.gradientPos}
          items={{ none: "Yok", top: "Üstten", bottom: "Alttan" }}
          onChange={(gradientPos) => updateStandard({ gradientPos })}
        />
      </div>

      {standard.gradientPos !== "none" && (
        <>
          <Color
            label="Geçiş rengi"
            value={standard.gradientColor}
            onChange={(gradientColor) => updateStandard({ gradientColor })}
          />

          <Range
            label="Geçiş yoğunluğu"
            value={standard.gradientStrength}
            min={25}
            onChange={(gradientStrength) => updateStandard({ gradientStrength })}
          />
        </>
      )}
    </Section>
  );
}

function CollabColors() {
  const collab = usePosterStore((state) => state.collab);

  const updateCollab = usePosterStore((state) => state.updateCollab);

  return (
    <div className="grid grid-cols-2 gap-3">
      <Color
        label="Vurgu rengi"
        value={collab.accentFill}
        onChange={(accentFill) => updateCollab({ accentFill })}
      />
      <Color
        label="Vurgu konturu"
        value={collab.accentStroke}
        onChange={(accentStroke) => updateCollab({ accentStroke })}
      />
    </div>
  );
}

function Typography() {
  const style = usePosterStore((state) => state.style);
  const layout = usePosterStore((state) => state.layout);

  const updateStyle = usePosterStore((state) => state.updateStyle);

  return (
    <Section title="Tipografi ve gölge" icon={Palette} value="typography">
      {layout === "collab" && <CollabColors />}

      <div className="grid grid-cols-2 gap-3">
        <Color
          label="Başlık rengi"
          value={style.titleFill}
          onChange={(titleFill) => updateStyle({ titleFill })}
        />

        <Color
          label="Başlık konturu"
          value={style.titleStroke}
          onChange={(titleStroke) => updateStyle({ titleStroke })}
        />

        <Color
          label="Metin rengi"
          value={style.bodyFill}
          onChange={(bodyFill) => updateStyle({ bodyFill })}
        />

        <Color
          label="Metin konturu"
          value={style.bodyStroke}
          onChange={(bodyStroke) => updateStyle({ bodyStroke })}
        />
      </div>

      <Range
        label="Başlık kontur kalınlığı"
        value={style.titleStrokeWidth}
        max={12}
        step={0.5}
        unit=" px"
        onChange={(titleStrokeWidth) => updateStyle({ titleStrokeWidth })}
      />

      <Range
        label="Metin ve ikon kontur kalınlığı"
        value={style.bodyStrokeWidth}
        max={12}
        step={0.5}
        unit=" px"
        onChange={(bodyStrokeWidth) => updateStyle({ bodyStrokeWidth })}
      />

      <ShadowControls value={style.shadow} onChange={(shadow) => updateStyle({ shadow })} />
    </Section>
  );
}

const tools = [
  ["left", "Sola yasla", AlignLeft],
  ["center", "Ortala", AlignCenter],
  ["right", "Sağa yasla", AlignRight],
] as const;

function DescriptionEditor() {
  const desc = usePosterStore((state) => state.descriptions[state.layout]);

  const updateDescription = usePosterStore((state) => state.updateDescription);

  const input = useRef<HTMLTextAreaElement>(null);
  const [selection, setSelection] = useState({ start: 0, end: 0 });
  const active = selectedStyle(desc.text, selection.start, selection.end);
  const pending = useRef<{ start: number; end: number } | null>(null);

  useLayoutEffect(() => {
    if (!pending.current) return;

    input.current?.focus();
    input.current?.setSelectionRange(pending.current.start, pending.current.end);
    pending.current = null;
  });

  function format(action: Alignment | "bold") {
    const el = input.current;
    if (!el) return;

    const next = formatSelection(el.value, el.selectionStart, el.selectionEnd, action);

    pending.current = next;
    setSelection({ start: next.start, end: next.end });
    updateDescription({ text: next.value });
  }

  return (
    <>
      <Section value="description" title="Açıklama" icon={Type}>
        <div className="flex items-center gap-2">
          <Toggle
            variant="outline"
            aria-label="Kalın"
            title="Kalın"
            pressed={active.bold}
            onMouseDown={(e) => e.preventDefault()}
            onPressedChange={() => format("bold")}
          >
            <Bold />
          </Toggle>

          <ToggleGroup
            variant="outline"
            spacing={0}
            aria-label="Metin hizalama"
            value={[active.align]}
          >
            {tools.map(([key, title, Icon]) => (
              <ToggleGroupItem
                key={key}
                value={key}
                aria-label={title}
                title={title}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => format(key)}
              >
                <Icon />
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        <Field>
          <Textarea
            aria-label="Açıklama"
            ref={input}
            className="field-sizing-fixed h-64 resize-y"
            value={desc.text}
            onChange={(e) => updateDescription({ text: e.target.value })}
            onSelect={(e) =>
              setSelection({
                start: e.currentTarget.selectionStart,
                end: e.currentTarget.selectionEnd,
              })
            }
          />

          <FieldDescription>
            Kalın yazmak için metni seç veya **iki yıldız** arasına al. Hizalama seçilen satırlara
            uygulanır.
          </FieldDescription>
        </Field>
      </Section>

      <Section value="overlay" title="Gölge ve karartı" icon={SlidersHorizontal}>
        <ShadowControls value={desc.shadow} onChange={(shadow) => updateDescription({ shadow })} />

        <Color
          label="Karartı rengi"
          value={desc.overlayColor}
          onChange={(overlayColor) => updateDescription({ overlayColor })}
        />

        <Range
          label="Karartı opasitesi"
          value={desc.opacity}
          onChange={(opacity) => updateDescription({ opacity })}
        />
      </Section>
    </>
  );
}

export function Controls({ reset }: ControlsProps) {
  const layout = usePosterStore((state) => state.layout);
  const page = usePosterStore((state) => state.page);

  const setLayout = usePosterStore((state) => state.setLayout);

  return (
    <aside
      key={page}
      aria-label="Afiş ayarları"
      className="min-w-0 space-y-4 lg:overflow-y-auto lg:overscroll-contain"
    >
      <Choice label="Şablon" items={layouts} value={layout} onChange={setLayout} />

      <TabsContent value={1}>
        <Accordion multiple defaultValue={["framing", "event", "logo"]}>
          <Framing reset={reset} />
          <EventFields />
          {layout === "standard" && <StandardEffects />}
          <Typography />
        </Accordion>
      </TabsContent>

      <TabsContent value={2}>
        <Accordion multiple defaultValue={["description", "overlay"]}>
          <DescriptionEditor key={layout} />
        </Accordion>
      </TabsContent>
    </aside>
  );
}
