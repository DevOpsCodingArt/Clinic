'use client';

import { Modal } from '@/shared/components/ui';

// Simplified version - can be expanded later
export default function EditAppointmentModal({ isOpen, onClose, appointmentId }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Appointment" size="xl">
      <div className="text-center py-12">
        <p className="text-slate-600">Edit appointment functionality coming soon...</p>
        <button
          onClick={onClose}
          className="mt-4 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors font-medium"
        >
          Close
        </button>
      </div>
    </Modal>
  );
}
