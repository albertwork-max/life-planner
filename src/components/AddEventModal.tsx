"use client";

import { usePlanner } from "@/lib/planner-store";
import AddBlockForm from "./calendar/AddBlockForm";
import Modal from "./Modal";

export default function AddEventModal() {
  const p = usePlanner();
  if (!p.addDate) return null;
  return (
    <Modal title="Nowe wydarzenie" onClose={p.closeAddEvent}>
      <AddBlockForm
        key={p.addDate}
        defaultDate={p.addDate}
        onCancel={p.closeAddEvent}
        onSubmit={(b) => {
          p.addEvent(b);
          p.requestFocus(b.date);
          p.closeAddEvent();
        }}
      />
    </Modal>
  );
}
