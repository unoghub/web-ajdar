"use client";

import { useBreadcrumb } from "@/hooks/use-breadcrumb";
import { useLayoutEffect } from "react";

export function DashboardView() {
  const setBreadcrumb = useBreadcrumb((state) => state.setBreadcrumb);

  useLayoutEffect(() => {
    setBreadcrumb([{ label: "Home" }]);

    return () => {
      setBreadcrumb([]);
    };
  }, [setBreadcrumb]);

  return null;
}
