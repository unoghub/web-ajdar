import { create } from "zustand";

import { defaults, type Description, type EventInfo, type Poster } from "../_lib/model";

type PosterActions = {
  setPage: (page: Poster["page"]) => void;
  setLayout: (layout: Poster["layout"]) => void;
  setFormat: (format: Poster["format"]) => void;
  setZoom: (zoom: number) => void;
  setImage: (image: HTMLImageElement) => void;

  updateEvent: (patch: Partial<EventInfo>) => void;
  updateStandard: (patch: Partial<Poster["standard"]>) => void;
  updateCollab: (patch: Partial<Poster["collab"]>) => void;
  updateStyle: (patch: Partial<Poster["style"]>) => void;
  updateDescription: (patch: Partial<Description>) => void;

  resetPoster: () => void;
};

type PosterState = Poster & PosterActions;

export const usePosterStore = create<PosterState>((set, get) => ({
  ...defaults,

  setPage: (page) => set({ page }),
  setLayout: (layout) => set({ layout }),
  setFormat: (format) => set({ format }),
  setZoom: (zoom) => set({ zoom }),
  setImage: (image) => set({ image }),

  updateEvent: (patch) => {
    const { layout, updateStandard, updateCollab } = get();

    if (layout === "standard") {
      updateStandard(patch);
    } else {
      updateCollab(patch);
    }
  },

  updateStandard: (patch) => set(({ standard }) => ({ standard: { ...standard, ...patch } })),

  updateCollab: (patch) => set(({ collab }) => ({ collab: { ...collab, ...patch } })),

  updateStyle: (patch) => set(({ style }) => ({ style: { ...style, ...patch } })),

  updateDescription: (patch) =>
    set(({ descriptions, layout }) => ({
      descriptions: {
        ...descriptions,
        [layout]: { ...descriptions[layout], ...patch },
      },
    })),

  resetPoster: () => set(defaults),
}));
