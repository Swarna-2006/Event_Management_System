import React, { useState } from 'react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, MapPin, Building, Edit, Trash2, Check, X, DollarSign } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

import Navbar from '@/components/Navbar';
import { useEvents } from '@/hooks/useEvents';
import { useBudget } from '@/hooks/useBudget';
import { useAuth } from '@/contexts/AuthContext';

import Papa from 'papaparse';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

import type { Database } from '@/types/database';
type Event = Database['public']['Tables']['events']['Row'];

// CSV import helper: auto-status logic
const getEventStatus = (eventDate: string) => {
  const today = new Date();
  const event = new Date(eventDate);
  today.setHours(0,0,0,0);
  event.setHours(0,0,0,0);
  return (event > today) ? "upcoming"
       : (event < today) ? "completed"
       : "ongoing";
};

// CSV import component, inlined for simplicity
const EventCSVImport: React.FC = () => {
  const { toast } = useToast();
  const { user } = useAuth();

  const CSV_FIELDS = [
    "title", "description", "category", "venue", "date",
    "semester", "faculty_name", "department", "sponsors", "type", "collaborators"
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const rows = results.data as Record<string, string>[];
        const allFieldsFound = CSV_FIELDS.every(field => results.meta.fields?.includes(field));
        if (!allFieldsFound) {
          toast({
            title: "CSV Error",
            description: "CSV missing one or more required columns.",
            variant: "destructive"
          });
          return;
        }
        const now = new Date().toISOString();
        const toInsert = rows.map(row => ({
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
          status: row.date ? getEventStatus(row.date) : "upcoming",
          created_by: user?.id ?? null,
          created_at: now,
          updated_at: now,
        }));
        const { error } = await supabase.from('events').insert(toInsert);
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
    <div className="mb-4">
      <Label>Import Events via CSV</Label>
      <input
        type="file"
        accept=".csv"
        onChange={handleFileUpload}
        className="border mt-1 p-2"
        placeholder="Select CSV file"
        title="Select CSV file to import events"
      />
      <p className="text-xs mt-1 text-gray-500">
        CSV Columns: title, description, category, venue, date, semester, faculty_name, department, sponsors, type, collaborators
      </p>
    </div>
  );
};

// --- Events main component

const Events = () => {
  const [editingEvent, setEditingEvent] = useState<string | null>(null);
  const [editData, setEditData] = useState<Record<string, any>>({});
  const { events, isLoading: eventsLoading, updateEvent, deleteEvent } = useEvents();
  const { budgetItems, isLoading: budgetLoading } = useBudget();
  const { user } = useAuth();

  // Calculate budget for each event
  const eventBudgets = React.useMemo(() => {
    if (!budgetItems || !events) return new Map();
    const budgetMap = new Map<string, number>();
    budgetItems.forEach(item => {
      const eventName = item.description?.split(' - ')[0] || 'Unknown Event';
      const currentBudget = budgetMap.get(eventName) || 0;
      budgetMap.set(eventName, currentBudget + Number(item.amount || 0));
    });
    return budgetMap;
  }, [budgetItems, events]);

  const handleEdit = (event: Event) => {
    setEditingEvent(event.id);
    setEditData({
      title: event.title,
      type: event.type,
      venue: event.venue,
      date: event.date,
      category: event.category,
      semester: event.semester,
      description: event.description || '',
      department: event.department || '',
      sponsors: event.sponsors || '',
      collaborators: event.collaborators || ''
    });
  };

  const handleSave = async (eventId: string) => {
    try {
      await updateEvent.mutateAsync({
        id: eventId,
        ...editData
      });
      setEditingEvent(null);
      setEditData({});
    } catch (error) {
      console.error('Error updating event:', error);
    }
  };

  const handleCancel = () => {
    setEditingEvent(null);
    setEditData({});
  };

  const handleDelete = async (eventId: string) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      try {
        await deleteEvent.mutateAsync(eventId);
      } catch (error) {
        console.error('Error deleting event:', error);
      }
    }
  };

  const handleChange = (field: string, value: string) => {
    setEditData(prev => ({ ...prev, [field]: value }));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'ongoing':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'completed':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200';
    }
  };

  if (eventsLoading || budgetLoading) {
    return <div>Loading events...</div>;
  }

  return (
    <div className="p-6">
      <Navbar />
      <h1 className="text-2xl font-bold mb-4">Events Management</h1>

      <EventCSVImport />

      <p className="mb-6 text-gray-600">Manage and edit your events</p>
      {events && events.length > 0 ? (
        events.map((event) => {
          const eventBudget = eventBudgets.get(event.title) || 0;

          return (
            <Card key={event.id} className="mb-6">
              <CardHeader>
                <CardTitle>
                  {editingEvent === event.id ? (
                    <Input
                      value={editData.title}
                      onChange={e => handleChange('title', e.target.value)}
                      className="font-semibold"
                    />
                  ) : (
                    <span>{event.title}</span>
                  )}
                  <span className={`ml-2 ${getStatusColor(event.status) || ''} px-2 py-1 rounded text-xs`}>
                    {event.status}
                  </span>
                  <span className="ml-2 text-sm">{event.type}</span>
                  {eventBudget > 0 && (
                    <span className="ml-4 text-green-600"><DollarSign className="inline" /> ₹{eventBudget.toFixed(2)}</span>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {user?.id === event.created_by && (
                  <div className="mb-2 flex gap-2">
                    {editingEvent === event.id ? (
                      <>
                        <Button onClick={() => handleSave(event.id)} disabled={updateEvent.isPending}>Save</Button>
                        <Button onClick={handleCancel} variant="outline">Cancel</Button>
                      </>
                    ) : (
                      <>
                        <Button onClick={() => handleEdit(event)}><Edit size={16} /> Edit</Button>
                        <Button onClick={() => handleDelete(event.id)} variant="destructive" disabled={deleteEvent.isPending}><Trash2 size={16} /> Delete</Button>
                      </>
                    )}
                  </div>
                )}

                <div className="mb-2">
                  {editingEvent === event.id ? (
                    <>
                      <Label>Type</Label>
                      <Select value={editData.type} onValueChange={val => handleChange('type', val)}>
                        <SelectTrigger>
                          <SelectValue>{editData.type}</SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="cultural">Cultural</SelectItem>
                          <SelectItem value="sports">Sports</SelectItem>
                          <SelectItem value="workshop">Workshop</SelectItem>
                          <SelectItem value="seminar">Seminar</SelectItem>
                          <SelectItem value="competition">Competition</SelectItem>
                        </SelectContent>
                      </Select>

                      <Label>Venue</Label>
                      <Input value={editData.venue} onChange={e => handleChange('venue', e.target.value)} />

                      <Label>Date</Label>
                      <Input value={editData.date} onChange={e => handleChange('date', e.target.value)} type="date" />

                      <Label>Description</Label>
                      <Textarea value={editData.description} rows={3} onChange={e => handleChange('description', e.target.value)} />
                    </>
                  ) : (
                    <>
                      <div className="mb-1"><span className="font-medium">Date:</span> {new Date(event.date).toLocaleDateString()}</div>
                      <div className="mb-1"><span className="font-medium">Venue:</span> {event.venue}</div>
                      {event.department && <div className="mb-1"><span className="font-medium">Department:</span> {event.department}</div>}
                      {eventBudget > 0 && <div className="mb-1 font-medium text-green-800">Total Budget: ₹{eventBudget.toFixed(2)}</div>}
                      {event.description && <div className="mb-1"><span className="font-medium">Description:</span> {event.description}</div>}
                      {event.sponsors && <div className="mb-1"><span className="font-medium">Sponsors:</span> {event.sponsors}</div>}
                      {event.collaborators && <div className="mb-1"><span className="font-medium">Collaborators:</span> {event.collaborators}</div>}
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })
      ) : (
        <div>No Events Found <br />Create your first event from the Create Event page to get started.</div>
      )}
    </div>
  );
};

export default Events;
