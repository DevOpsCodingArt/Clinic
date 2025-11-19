"use client";

import { Printer } from "lucide-react";

/**
 * BillPrintButton Component
 * Simple print icon button (no functionality)
 */
export function BillPrintButton({ bill, disabled = false }) {
  return (
    <button
      disabled={disabled}
      className="p-1.5 text-primary hover:bg-primary/10 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      title="Print Bill"
    >
      <Printer className="w-4 h-4" />
    </button>
  );
}
