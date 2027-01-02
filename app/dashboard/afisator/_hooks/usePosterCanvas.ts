import { useEffect, useRef, useState, type PointerEvent } from "react";

import { getAssets, readImage } from "../_lib/assets";
import { crop, heights, type Pan } from "../_lib/model";
import { createRenderer } from "../_lib/render";
import { usePosterStore } from "./usePosterStore";

export function usePosterCanvas() {
  const setImage = usePosterStore((state) => state.setImage);
  const setZoom = usePosterStore((state) => state.setZoom);

  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const offset = useRef<Pan>({ x: 0, y: 0 });
  const request = useRef(0);
  const render = useRef<() => boolean>(() => false);
  const redraw = useRef<() => void>(() => {});

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [ready, setReady] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [assetError, setAssetError] = useState(false);
  const [overflow, setOverflow] = useState(false);

  useEffect(() => {
    const surface = canvas.current!;
    let disposed = false;
    let frame = 0;
    let unsubscribe: (() => void) | undefined;

    getAssets()
      .then((assets) => {
        if (disposed) return;

        const draw = createRenderer(surface, assets);

        render.current = () => {
          cancelAnimationFrame(frame);
          frame = 0;

          try {
            const fits = draw(usePosterStore.getState(), offset.current);
            setOverflow(!fits);
            return fits;
          } catch {
            setError("Afiş çizilemedi. Başka bir görsel deneyin.");
            return false;
          }
        };

        function schedule() {
          if (!frame) frame = requestAnimationFrame(() => render.current());
        }

        redraw.current = schedule;

        unsubscribe = usePosterStore.subscribe((state, previous) => {
          if (state.image !== previous.image || state.format !== previous.format) {
            drag.current = null;
            offset.current = { x: 0, y: 0 };
          } else if (state.image && state.zoom !== previous.zoom) {
            offset.current = crop(
              state.image,
              heights[state.format],
              state.zoom,
              offset.current,
            ).pan;
          }

          schedule();
        });

        setReady(true);
        schedule();
      })
      .catch(() => {
        if (!disposed) setAssetError(true);
      });

    return () => {
      disposed = true;
      unsubscribe?.();
      cancelAnimationFrame(frame);
      render.current = () => false;
      redraw.current = () => {};
    };
  }, [attempt]);

  useEffect(
    () => () => {
      request.current++;
    },
    [],
  );

  async function upload(file?: File) {
    if (!file) return;

    const id = ++request.current;
    setError("");

    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setLoading(false);
      setError("PNG, JPG veya WebP biçiminde bir görsel seçin.");
      return;
    }

    setLoading(true);
    const url = URL.createObjectURL(file);

    try {
      const image = await readImage(url);
      if (id === request.current) setImage(image);
    } catch {
      if (id === request.current) setError("Görsel açılamadı. Başka bir dosya seçin.");
    } finally {
      URL.revokeObjectURL(url);
      if (id === request.current) setLoading(false);
    }
  }

  function reset() {
    offset.current = { x: 0, y: 0 };
    setZoom(100);
  }

  function end(e: PointerEvent<HTMLCanvasElement>) {
    if (drag.current?.id === e.pointerId) drag.current = null;
  }

  const events = {
    onPointerDown(e: PointerEvent<HTMLCanvasElement>) {
      if (!usePosterStore.getState().image || !e.isPrimary || e.button !== 0) return;

      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
    },

    onPointerMove(e: PointerEvent<HTMLCanvasElement>) {
      const last = drag.current;
      const { image, format, zoom } = usePosterStore.getState();

      if (!last || last.id !== e.pointerId || !image) return;

      const bounds = e.currentTarget.getBoundingClientRect();
      const h = heights[format];

      offset.current = crop(image, h, zoom, {
        x: offset.current.x + ((e.clientX - last.x) * 1080) / bounds.width,
        y: offset.current.y + ((e.clientY - last.y) * h) / bounds.height,
      }).pan;

      last.x = e.clientX;
      last.y = e.clientY;
      redraw.current();
    },

    onPointerUp: end,
    onPointerCancel: end,
    onLostPointerCapture: end,
  };

  function download() {
    const surface = canvas.current;
    const { layout, page, image } = usePosterStore.getState();

    if (!image || !surface || saving || !render.current()) return;

    const name = layout === "standard" ? "standart" : "collab_piknik";
    const filename = `unog_${name}_sayfa${page}_${surface.width}x${surface.height}.png`;

    setSaving(true);
    setError("");

    try {
      surface.toBlob((blob) => {
        setSaving(false);

        if (!blob) {
          setError("PNG oluşturulamadı.");
          return;
        }

        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.href = url;
        link.download = filename;
        link.click();

        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }, "image/png");
    } catch {
      setSaving(false);
      setError("PNG oluşturulamadı.");
    }
  }

  function retry() {
    setAssetError(false);
    setAttempt((n) => n + 1);
  }

  return {
    canvas,
    events,
    upload,
    reset,
    download,
    error,
    loading,
    saving,
    ready,
    assetError,
    overflow,
    retry,
  };
}
