"use client";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { useBreadcrumb } from "@/hooks/use-breadcrumb";
import { ConstructionFreeIcons } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useLayoutEffect } from "react";

export function DashboardView() {
  const setBreadcrumb = useBreadcrumb((state) => state.setBreadcrumb);

  useLayoutEffect(() => {
    setBreadcrumb([{ label: "Home" }]);

    return () => {
      setBreadcrumb([]);
    };
  }, [setBreadcrumb]);

  function watchIt() {
    window.location.assign("https://www.youtube.com/watch?v=3M6aPbFi2JA");
  }

  return (
    <div className="flex items-center justify-center h-full">
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <HugeiconsIcon icon={ConstructionFreeIcons} />
          </EmptyMedia>
          <EmptyTitle>Çalışma var</EmptyTitle>
          <EmptyDescription>izlemek istermisiniz</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button onClick={watchIt}>İzle</Button>
        </EmptyContent>
      </Empty>
    </div>
  );
}
