
import React, { useState, useEffect } from 'react';
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { CalendarIcon } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from '@/contexts/AuthContext';
import DepartmentSelector from './DepartmentSelector';
import SponsorsComboBox from './SponsorsComboBox';
import CollaboratorsComboBox from './CollaboratorsComboBox';

interface EventFormProps {
  onSubmit: (data: any) => Promise<void>;
  initialData?: any;
  isEditing?: boolean;
}

const EventForm: React.FC<EventFormProps> = ({ onSubmit, initialData, isEditing = false }) => {
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    description: initialData?.description || '',
    date: initialData?.date || '',
    venue: initialData?.venue || '',
    category: initialData?.category || 'student' as const,
    type: initialData?.type || 'cultural' as const,
    customType: initialData?.customType || '',
    department: initialData?.department || '',
    facultyName: initialData?.faculty_name || '',
    semester: initialData?.semester || 'even' as const,
    sponsors: initialData?.sponsors || '',
    collaborators: initialData?.collaborators || '',
    budget: initialData?.budget || 0
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isValid, setIsValid] = useState(true);
  const { toast } = useToast();
  const { user } = useAuth();

  useEffect(() => {
    // Check if all required fields are filled
    const requiredFields = ['title', 'date', 'venue', 'category', 'type'];
    const allFieldsFilled = requiredFields.every(field => {
      if (field === 'type' && formData.type === 'other') {
        return formData.customType.trim() !== '';
      }
      return formData[field as keyof typeof formData] !== '';
    });
    setIsValid(allFieldsFilled);
  }, [formData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'budget' ? Number(value) : value
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDateChange = (date: Date | undefined) => {
    if (date) {
      setFormData(prev => ({
        ...prev,
        date: format(date, 'yyyy-MM-dd')
      }));
    }
  };

  const handleDepartmentChange = (department: string) => {
    setFormData(prev => ({
      ...prev,
      department
    }));
  };

  const handleSponsorsChange = (value: string) => {
    setFormData(prev => ({
      ...prev,
      sponsors: value
    }));
  };

  const handleCollaboratorsChange = (value: string) => {
    setFormData(prev => ({
      ...prev,
      collaborators: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Event form submitted');
    
    if (!isValid) {
      console.log('Form validation failed');
      toast({
        title: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    if (isSubmitting) {
      console.log('Form already submitting, preventing duplicate submission');
      return;
    }

    if (!user?.id) {
      console.log('No user found');
      toast({
        title: "Authentication required",
        description: "Please log in to create events",
        variant: "destructive"
      });
      return;
    }

    console.log('Starting form submission');
    setIsSubmitting(true);

    try {
      const eventData = {
        title: formData.title,
        description: formData.description || null,
        date: formData.date,
        venue: formData.venue,
        category: formData.category,
        type: formData.type === 'other' ? formData.customType : formData.type,
        department: formData.department || null,
        faculty_name: formData.facultyName || null,
        semester: formData.semester,
        sponsors: formData.sponsors || null,
        collaborators: formData.collaborators || null,
        created_by: user.id,
        budget: formData.budget
      };

      console.log('Submitting event data:', eventData);
      await onSubmit(eventData);
      console.log('Event submission successful');

      // Reset form only if not editing
      if (!isEditing) {
        setFormData({
          title: '',
          description: '',
          date: '',
          venue: '',
          category: 'student',
          type: 'cultural',
          customType: '',
          department: '',
          facultyName: '',
          semester: 'even',
          sponsors: '',
          collaborators: '',
          budget: 0
        });
      }

    } catch (error) {
      console.error('Form submission error:', error);
      toast({
        title: "Error saving event",
        description: error instanceof Error ? error.message : "An unexpected error occurred",
        variant: "destructive"
      });
    } finally {
      console.log('Resetting isSubmitting state');
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="title">Event Title</Label>
        <Input
          type="text"
          id="title"
          name="title"
          value={formData.title}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Write a detailed description about the event"
        />
      </div>
      <div>
        <Label>Date</Label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant={"outline"}
              className={cn(
                "w-full justify-start text-left font-normal",
                !formData.date && "text-muted-foreground"
              )}
            >
              {formData.date ? (
                format(new Date(formData.date), "yyyy-MM-dd")
              ) : (
                <span>Pick a date</span>
              )}
              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={formData.date ? new Date(formData.date) : undefined}
              onSelect={handleDateChange}
              initialFocus
              className="pointer-events-auto"
            />
          </PopoverContent>
        </Popover>
      </div>
      <div>
        <Label htmlFor="venue">Venue</Label>
        <Input
          type="text"
          id="venue"
          name="venue"
          value={formData.venue}
          onChange={handleChange}
          required
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="category">Category</Label>
          <Select onValueChange={(value) => handleSelectChange('category', value)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select a category" defaultValue={formData.category} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="student">Student</SelectItem>
              <SelectItem value="faculty">Faculty</SelectItem>
              <SelectItem value="both">Both</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="type">Type</Label>
          <Select onValueChange={(value) => handleSelectChange('type', value)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select event type" defaultValue={formData.type} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="workshop">Workshop</SelectItem>
              <SelectItem value="seminar">Seminar</SelectItem>
              <SelectItem value="competition">Competition</SelectItem>
              <SelectItem value="cultural">Cultural</SelectItem>
              <SelectItem value="sports">Sports</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      {formData.type === 'other' && (
        <div>
          <Label htmlFor="customType">Custom Type</Label>
          <Input
            type="text"
            id="customType"
            name="customType"
            value={formData.customType}
            onChange={handleChange}
            placeholder="Enter custom event type"
            required
          />
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <DepartmentSelector
          selectedDepartment={formData.department}
          onDepartmentChange={handleDepartmentChange}
        />
        <div>
          <Label htmlFor="facultyName">Faculty Name (Optional)</Label>
          <Input
            type="text"
            id="facultyName"
            name="facultyName"
            value={formData.facultyName}
            onChange={handleChange}
          />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="semester">Semester (Optional)</Label>
          <Select onValueChange={(value) => handleSelectChange('semester', value)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select semester" defaultValue={formData.semester} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="even">Even</SelectItem>
              <SelectItem value="odd">Odd</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="budget">Budget (₹)</Label>
          <Input
            type="number"
            id="budget"
            name="budget"
            value={formData.budget}
            onChange={handleChange}
            min="0"
            step="1"
            placeholder="0.00"
          />
        </div>
      </div>
      <SponsorsComboBox
        value={formData.sponsors}
        onChange={handleSponsorsChange}
      />
      <CollaboratorsComboBox
        value={formData.collaborators}
        onChange={handleCollaboratorsChange}
      />
      <div>
        <Button 
          type="submit" 
          disabled={!isValid || isSubmitting}
        >
          {isSubmitting 
            ? (isEditing ? 'Updating...' : 'Creating...') 
            : (isEditing ? 'Update Event' : 'Create Event')
          }
        </Button>
      </div>
    </form>
  );
};

export default EventForm;
