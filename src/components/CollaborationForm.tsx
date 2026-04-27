
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { X } from 'lucide-react';

const collaborationSchema = z.object({
  eventName: z.string().min(1, 'Event name is required'),
  companyName: z.string().min(1, 'Company name is required'),
  collaborationType: z.string().min(1, 'Collaboration type is required'),
  collaborationTypeOther: z.string().optional(),
  hasMou: z.boolean(),
  purpose: z.string().optional(),
  proofFile: z.any().optional(),
});

type CollaborationFormData = z.infer<typeof collaborationSchema>;

interface CollaborationFormProps {
  onClose: () => void;
  onSuccess: () => void;
}

const CollaborationForm: React.FC<CollaborationFormProps> = ({ onClose, onSuccess }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showOtherInput, setShowOtherInput] = useState(false);

  const form = useForm<CollaborationFormData>({
    resolver: zodResolver(collaborationSchema),
    defaultValues: {
      eventName: '',
      companyName: '',
      collaborationType: '',
      collaborationTypeOther: '',
      hasMou: false,
      purpose: '',
    },
  });

  const handleCollaborationTypeChange = (value: string) => {
    form.setValue('collaborationType', value);
    setShowOtherInput(value === 'other');
    if (value !== 'other') {
      form.setValue('collaborationTypeOther', '');
    }
  };

  const onSubmit = async (data: CollaborationFormData) => {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to create a collaboration",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const collaborationType = data.collaborationType === 'other' 
        ? data.collaborationTypeOther || 'Other'
        : data.collaborationType;

      const { error } = await supabase
        .from('collaborations')
        .insert({
          event_name: data.eventName,
          company_name: data.companyName,
          collaboration_type: collaborationType,
          has_mou: data.hasMou,
          purpose: data.purpose || null,
          proof_file_url: null, // TODO: Implement file upload
          created_by: user.id,
        });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Collaboration created successfully",
      });

      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error creating collaboration:', error);
      toast({
        title: "Error",
        description: "Failed to create collaboration",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const collaborationTypes = [
    { value: 'ds-club', label: 'DS club' },
    { value: 'ai-club', label: 'AI club' },
    { value: 'aws-club', label: 'AWS club' },
    { value: 'arvr-club', label: 'ARVR club' },
    { value: 'placement-drive', label: 'Placement drive' },
    { value: 'abroad-studies', label: 'Abroad studies' },
    { value: 'other', label: 'Other' },
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Add New Collaboration</CardTitle>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-6 w-6"
          >
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="eventName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Event Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter event name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="companyName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Company Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter company name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="collaborationType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Collaboration Type</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={handleCollaborationTypeChange}
                        value={field.value}
                        className="flex flex-col space-y-2"
                      >
                        {collaborationTypes.map((type) => (
                          <div key={type.value} className="flex items-center space-x-2">
                            <RadioGroupItem value={type.value} id={type.value} />
                            <Label htmlFor={type.value}>{type.label}</Label>
                          </div>
                        ))}
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {showOtherInput && (
                <FormField
                  control={form.control}
                  name="collaborationTypeOther"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Please specify</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter collaboration type" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="hasMou"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>MOU Status</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={(value) => field.onChange(value === 'true')}
                        value={field.value ? 'true' : 'false'}
                        className="flex flex-col space-y-2"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="true" id="mou-yes" />
                          <Label htmlFor="mou-yes">Yes</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="false" id="mou-no" />
                          <Label htmlFor="mou-no">No</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="purpose"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Purpose</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Describe the purpose of this collaboration"
                        className="min-h-[100px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="proofFile"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Proof Upload</FormLabel>
                    <FormControl>
                      <Input
                        type="file"
                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                        onChange={(e) => field.onChange(e.target.files?.[0])}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex gap-2 justify-end">
                <Button type="button" variant="outline" onClick={onClose}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Creating...' : 'Create Collaboration'}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};

export default CollaborationForm;
