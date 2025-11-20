"use client";

import { useState } from "react";
import { Printer } from "lucide-react";
import BillPrintModal from "./BillPrintModal";

/**
 * BillPrintButton Component
 * Print icon button that opens the billing print modal
 */
export function BillPrintButton({ bill, disabled = false }) {
  const [showPrintModal, setShowPrintModal] = useState(false);

  const handleClick = (e) => {
    e.stopPropagation();
    if (!disabled && bill?.id) {
      setShowPrintModal(true);
    }
  };

  return (
    <>
      <button
        onClick={handleClick}
        disabled={disabled || !bill?.id}
        className="p-1.5 text-primary hover:bg-primary/10 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        title="Print Bill"
      >
        <Printer className="w-4 h-4" />
      </button>

      <BillPrintModal
        isOpen={showPrintModal}
        onClose={() => setShowPrintModal(false)}
        invoiceId={bill?.id}
      />
    </>
  );
}
