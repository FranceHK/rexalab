"use client";

import { Button } from "@/components/bos/button";

export function PrintButton() {
  return (
    <Button
      type="button"
      onClick={() => window.print()}
      className="print:hidden"
    >
      Print
    </Button>
  );
}
