import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { jsPDF } from "jspdf";
import type { Database } from "@/types/database";

type Event = Database["public"]["Tables"]["events"]["Row"];

interface EventDetailsModalProps {
  event: Event | null;
  isOpen: boolean;
  onClose: () => void;
}

const EventDetailsModal: React.FC<EventDetailsModalProps> = ({ event, isOpen, onClose }) => {
  if (!event) return null;

  const handleDownloadReport = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Event Report", 20, 20);

    doc.setFontSize(12);
    doc.text(`Title: ${event.title}`, 20, 40);
    doc.text(`Date: ${new Date(event.date).toLocaleDateString()} ${event.time || ""}`, 20, 50);
    doc.text(`Venue: ${event.venue}`, 20, 60);
    if (event.faculty_name) doc.text(`Faculty: ${event.faculty_name}`, 20, 70);
    if (event.department) doc.text(`Department: ${event.department}`, 20, 80);
    if (event.semester) doc.text(`Semester: ${event.semester}`, 20, 90);
    if (event.sponsors) doc.text(`Sponsors: ${event.sponsors}`, 20, 100);
    if (event.collaborators) doc.text(`Collaborators: ${event.collaborators}`, 20, 110);

    // Multi-line description
    if (event.description) {
      doc.text("Description:", 20, 130);
      const splitText = doc.splitTextToSize(event.description, 170);
      doc.text(splitText, 20, 140);
    }

    doc.save(`${event.title}_report.pdf`);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{event.title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-2 text-sm">
          <p><strong>Date:</strong> {new Date(event.date).toLocaleDateString()} {event.time}</p>
          <p><strong>Venue:</strong> {event.venue}</p>
          {event.faculty_name && <p><strong>Faculty:</strong> {event.faculty_name}</p>}
          {event.department && <p><strong>Department:</strong> {event.department}</p>}
          {event.semester && <p><strong>Semester:</strong> {event.semester}</p>}
          {event.sponsors && <p><strong>Sponsors:</strong> {event.sponsors}</p>}
          {event.collaborators && <p><strong>Collaborators:</strong> {event.collaborators}</p>}
          {event.description && <p><strong>Description:</strong> {event.description}</p>}
        </div>
        <DialogFooter>
          <Button onClick={handleDownloadReport}>Download Report</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EventDetailsModal;
