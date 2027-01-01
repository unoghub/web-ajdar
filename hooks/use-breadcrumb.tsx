import { create } from "zustand";

type IBreadcrumb = {
  label: string;
  href?: string;
};

type IBreadcrumbActions = {
  setBreadcrumb: (crumbs: IBreadcrumb[]) => void;
};

type IBreadcrumbState = {
  breadcrumbs: IBreadcrumb[];
} & IBreadcrumbActions;

export const useBreadcrumb = create<IBreadcrumbState>((set) => ({
  breadcrumbs: [],
  setBreadcrumb: (crumbs: IBreadcrumb[]) => set({ breadcrumbs: crumbs }),
}));
