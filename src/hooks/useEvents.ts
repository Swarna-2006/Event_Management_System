
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import type { Database } from '@/types/database';

type Event = Database['public']['Tables']['events']['Row'];
type EventInsert = Database['public']['Tables']['events']['Insert'];
type EventUpdate = Database['public']['Tables']['events']['Update'];

interface EventFormData extends EventInsert {
  budget?: number;
}

const getEventStatus = (eventDate: string): 'upcoming' | 'ongoing' | 'completed' => {
  const today = new Date();
  const event = new Date(eventDate);
  
  today.setHours(0, 0, 0, 0);
  event.setHours(0, 0, 0, 0);
  
  if (event > today) {
    return 'upcoming';
  } else if (event < today) {
    return 'completed';
  } else {
    return 'ongoing';
  }
};

export const useEvents = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const {
    data: events,
    isLoading,
    error
  } = useQuery({
    queryKey: ['events'],
    queryFn: async (): Promise<Event[]> => {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .order('date', { ascending: false });
      
      if (error) throw error;
      
      // Update status based on current date
      const eventsWithUpdatedStatus = data?.map(event => ({
        ...event,
        status: getEventStatus(event.date)
      })) || [];
      
      return eventsWithUpdatedStatus;
    },
  });

  const createEvent = useMutation({
    mutationFn: async (eventData: EventFormData): Promise<Event> => {
      const { budget, ...eventInsertData } = eventData;
      const status = getEventStatus(eventInsertData.date);
      
      // Create the event first
      const { data: eventResult, error: eventError } = await supabase
        .from('events')
        .insert({...eventInsertData, status})
        .select()
        .single();
      
      if (eventError) throw eventError;

      // Create budget entry if budget is provided and greater than 0
      if (budget && budget > 0) {
        const { error: budgetError } = await supabase
          .from('budget')
          .insert({
            category: 'event-budget',
            amount: budget,
            description: `${eventResult.title} - Event Budget`,
            created_by: eventInsertData.created_by,
            event_id: eventResult.id
          });
        
        if (budgetError) {
          console.error('Error creating budget entry:', budgetError);
          // Don't throw error here as event was successfully created
        }
      }
      
      return eventResult;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['budget'] });
      queryClient.invalidateQueries({ queryKey: ['sponsors'] });
      toast({
        title: "Event created successfully",
        description: "The event has been added to your calendar.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error creating event",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const updateEvent = useMutation({
    mutationFn: async ({ id, ...eventData }: EventUpdate & { id: string }): Promise<Event> => {
      let updateData = { ...eventData };
      
      // Update status if date is being changed
      if (eventData.date) {
        updateData.status = getEventStatus(eventData.date);
      }
      
      const { data, error } = await supabase
        .from('events')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['budget'] });
      queryClient.invalidateQueries({ queryKey: ['sponsors'] });
      toast({
        title: "Event updated successfully",
        description: "The event has been updated.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error updating event",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const deleteEvent = useMutation({
    mutationFn: async (id: string): Promise<void> => {
      // First get the event details
      const { data: eventData, error: eventError } = await supabase
        .from('events')
        .select('title, sponsors')
        .eq('id', id)
        .single();
      
      if (eventError) throw eventError;
      
      // Delete associated budget items first
      if (eventData?.title) {
        const { error: budgetError } = await supabase
          .from('budget')
          .delete()
          .ilike('description', `${eventData.title}%`);
        
        if (budgetError) {
          console.error('Error deleting associated budget items:', budgetError);
        }
      }

      // Delete sponsors that are associated with this event
      if (eventData?.sponsors) {
        const { error: sponsorError } = await supabase
          .from('sponsors')
          .delete()
          .eq('event_sponsored', eventData.title);
        
        if (sponsorError) {
          console.error('Error deleting associated sponsors:', sponsorError);
        }
      }
      
      // Then delete the event
      const { error } = await supabase
        .from('events')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['budget'] });
      queryClient.invalidateQueries({ queryKey: ['sponsors'] });
      toast({
        title: "Event deleted successfully",
        description: "The event and all associated data have been removed.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error deleting event",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  return {
    events,
    isLoading,
    error,
    createEvent,
    updateEvent,
    deleteEvent
  };
};
