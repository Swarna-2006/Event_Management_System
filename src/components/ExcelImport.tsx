import React from 'react';
import Papa from 'papaparse';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

// CSV fields expected in your CSV (order doesn't matter for parsed objects)
const CSV_FIELDS = [
  "title", "description", "category", "venue", "date",
  "semester", "faculty_name", "department", "sponsors", "type", "collaborators"
];

// Auto status logic: 'upcoming'/'ongoing'/'completed'
const getEventStatus = (eventDate: string) => {
  const today = new Date();
  const event = new Date(eventDate);
  today.setHours(0, 0, 0, 0);
  event.setHours(0, 0, 0, 0);
  return (event > today)
    ? "upcoming"
    : (event < today)
      ? "completed"
      : "ongoing";
};

const EventCSVImport: React.FC = () => {
  const { toast } = useToast();
  const { user } = useAuth();

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log("handleFileUpload called");
    const file = e.target.files?.[0];
    if (!file) return;
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const rows = results.data as Record<string, string>[];

        // Check if all CSV columns expected are present
        const allFieldsFound = CSV_FIELDS.every(field => results.meta.fields?.includes(field));
        if (!allFieldsFound) {
          toast({
            title: "CSV Error",
            description: "CSV missing one or more required columns.",
            variant: "destructive"
          });
          return;
        }

        // Compose event objects for DB insert, filling required fields
        const now = new Date().toISOString();
        const toInsert = rows.map(row => ({
          // CSV fields
          title: row.title || null,
          description: row.description || null,
          category: row.category || null,
          venue: row.venue || null,
          date: row.date || null,
          semester: row.semester || null,
          faculty_name: row.faculty_name || null,
          department: row.department || null,
          sponsors: row.sponsors || null,
          type: row.type || null,
          collaborators: row.collaborators || null,
          // NOT present in CSV, fill here
          status: row.date ? getEventStatus(row.date) : "upcoming", // default if date missing
          created_by: user?.id ?? null,
          created_at: now,
          updated_at: now,
        }));

        // ----------- DEBUG LOGS BEFORE INSERT -------------
        console.log("User for insert:", user);
        console.log("Events to insert:", toInsert);

        // Insert all events batch (Supabase allows up to 500 at a time)
        const { data, error, count } = await supabase
          .from('events')
          .insert(toInsert, { count: "exact" });

        // ----------- DEBUG LOGS AFTER INSERT --------------
        console.log("Insert response:", { data, error, count });

        if (error) {
          toast({
            title: "Import failed",
            description: error.message,
            variant: "destructive"
          });
        } else {
          toast({
            title: "Import successful",
            description: `${toInsert.length} events created.`
          });
        }
      },
      error: () => {
        toast({
          title: "File Error",
          description: "Could not parse the CSV file.",
          variant: "destructive"
        });
      }
    });
    e.target.value = '';
  };

  return (
    <div>
      <label className="block font-medium mb-2">Upload CSV with columns:</label>
      <input
        type="file"
        accept=".csv"
        onChange={handleFileUpload}
        className="mb-2"
        title="Upload CSV file"
        placeholder="Choose a CSV file"
      />
      <p className="text-xs mt-1 text-gray-500">
        {CSV_FIELDS.join(", ")}
      </p>
    </div>
  );
};

export default EventCSVImport;
