"use client";

import { Drawer } from "@/shared/components/ui";

// Simplified version
export default function EditInvoiceModal({ isOpen, onClose, invoiceId }) {
  return (
    <Drawer isOpen={isOpen} onClose={onClose} title="Edit Invoice" size="xl">
      <div className="text-center py-12">
        <p className="text-slate-600">
          Edit invoice functionality coming soon...
        </p>
        <button
          onClick={onClose}
          className="mt-4 px-4 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-100 hover:border-slate-400 transition-all font-semibold shadow-sm hover:shadow-md transform hover:scale-[1.02]"
        >
          Close
        </button>
      </div>
    </Drawer>
  );
}
