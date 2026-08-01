"use client";

import { Button } from "@/components/bos/button";

export function ContractPrintButton() {
  return (
    <Button
      type="button"
      onClick={() => window.print()}
      className="print:hidden"
    >
      Print / Save PDF
    </Button>
  );
}
