import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, MapPin, FileText, Users } from 'lucide-react';
import { useEvents } from '@/hooks/useEvents';
import { useAuth } from '@/contexts/AuthContext';
import SponsorsComboBox from './SponsorsComboBox';
import CollaboratorsComboBox from './CollaboratorsComboBox';
import DepartmentSelector from './DepartmentSelector';
import type { Database } from '@/types/database';

type Event = Database['public']['Tables']['events']['Row'];

interface EditEventModalProps {
  event: Event | null;
  isOpen: boolean;
  onClose: () => void;
}

const EditEventModal = ({ event, isOpen, onClose }: EditEventModalProps) => {
  const [eventData, setEventData] = useState({
    title: '',
    type: '',
    venue: '',
    sponsors: '',
    collaborators: '',
    date: '',
    category: '',
    semester: '',
    description: '',
    department: ''
  });
  
  const [originalData, setOriginalData] = useState<typeof eventData | null>(null);
  const { updateEvent } = useEvents();
  const { user } = useAuth();

  useEffect(() => {
    if (event) {
      const initialData = {
        title: event.title || '',
        type: event.type || '',
        venue: event.venue || '',
        sponsors: event.sponsors || '',
        collaborators: event.collaborators || '',
        date: event.date || '',
        category: event.category || '',
        semester: event.semester || '',
        description: event.description || '',
        department: event.department || ''
      };
      setEventData(initialData);
      setOriginalData(initialData);
    }
  }, [event]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!event || !originalData) return;
    
    try {
      // Only include fields that have actually changed
      const updatedFields: any = {};
      
      Object.keys(eventData).forEach((key) => {
        const typedKey = key as keyof typeof eventData;
        if (eventData[typedKey] !== originalData[typedKey]) {
          // Map frontend field names to database field names
          if (key === 'facultyName') {
            updatedFields.faculty_name = eventData[typedKey] || null;
          } else {
            updatedFields[key] = eventData[typedKey] || null;
          }
        }
      });

      // Only proceed with update if there are actual changes
      if (Object.keys(updatedFields).length > 0) {
        await updateEvent.mutateAsync({
          id: event.id,
          ...updatedFields
        });
      }
      
      onClose();
    } catch (error) {
      console.error('Error updating event:', error);
    }
  };

  const handleChange = (field: string, value: string) => {
    setEventData(prev => ({ ...prev, [field]: value }));
  };

  const handleDepartmentChange = (department: string) => {
    setEventData(prev => ({ ...prev, department }));
  };

  if (!event) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Event</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Event Title</Label>
            <Input
              id="title"
              placeholder="Enter event title"
              value={eventData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Event Type</Label>
            <Select value={eventData.type} onValueChange={(value) => handleChange('type', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select event type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cultural">Cultural</SelectItem>
                <SelectItem value="sports">Sports</SelectItem>
                <SelectItem value="workshop">Workshop</SelectItem>
                <SelectItem value="seminar">Seminar</SelectItem>
                <SelectItem value="competition">Competition</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="venue">Venue</Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="venue"
                placeholder="Event venue"
                value={eventData.venue}
                onChange={(e) => handleChange('venue', e.target.value)}
                className="pl-10"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <SponsorsComboBox
              value={eventData.sponsors}
              onChange={(value) => handleChange('sponsors', value)}
            />
          </div>

          <div className="space-y-2">
            <CollaboratorsComboBox
              value={eventData.collaborators}
              onChange={(value) => handleChange('collaborators', value)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">Date</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="date"
                  type="date"
                  value={eventData.date}
                  onChange={(e) => handleChange('date', e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select value={eventData.category} onValueChange={(value) => handleChange('category', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent className="bg-popover border border-border">
                  <SelectItem value="student">Student</SelectItem>
                  <SelectItem value="faculty">Faculty</SelectItem>
                  <SelectItem value="both">Both</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="semester">Semester</Label>
              <Select value={eventData.semester} onValueChange={(value) => handleChange('semester', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select semester" />
                </SelectTrigger>
                <SelectContent className="bg-popover border border-border">
                  <SelectItem value="even">Even Semester</SelectItem>
                  <SelectItem value="odd">Odd Semester</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <DepartmentSelector
              selectedDepartment={eventData.department}
              onDepartmentChange={handleDepartmentChange}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Event description..."
              value={eventData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              rows={4}
            />
          </div>

          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={updateEvent.isPending}
            >
              <FileText className="h-4 w-4 mr-2" />
              {updateEvent.isPending ? 'Updating...' : 'Update Event'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditEventModal;
