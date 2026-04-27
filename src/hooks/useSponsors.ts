import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import type { Database } from '@/types/database';

// Ensure this type matches your schema
type Sponsor = Database['public']['Tables']['sponsors']['Row'];
type SponsorInsert = Database['public']['Tables']['sponsors']['Insert'];

export const useSponsors = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch all sponsors
  const {
    data: sponsors,
    isLoading,
    error
  } = useQuery({
    queryKey: ['sponsors'],
    queryFn: async (): Promise<Sponsor[]> => {
      const { data, error } = await supabase
        .from('sponsors')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  // Create sponsor
  const createSponsor = useMutation({
    mutationFn: async (payload: Omit<SponsorInsert, 'id'>): Promise<Sponsor> => {
      const { data, error } = await supabase
        .from('sponsors')
        .insert(payload)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sponsors'] });
      toast({ title: 'Sponsor created', description: 'Sponsor has been added.' });
    },
    onError: (err: any) => {
      toast({ title: 'Error creating sponsor', description: err.message, variant: 'destructive' });
    }
  });

  // Update sponsor (for proof_file_path or any other field)
  const updateSponsor = useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<Sponsor> }): Promise<Sponsor> => {
      const { data, error } = await supabase
        .from('sponsors')
        .update(patch)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sponsors'] });
      toast({ title: 'Sponsor updated', description: 'Sponsor details updated successfully.' });
    },
    onError: (err: any) => {
      toast({ title: 'Update failed', description: err.message, variant: 'destructive' });
    }
  });

  // Delete sponsor
  const deleteSponsor = useMutation({
    mutationFn: async (id: string): Promise<void> => {
      const { error } = await supabase.from('sponsors').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sponsors'] });
      toast({ title: 'Sponsor deleted' });
    },
    onError: (err: any) => {
      toast({ title: 'Delete failed', description: err.message, variant: 'destructive' });
    }
  });

  return {
    sponsors,
    isLoading,
    error,
    createSponsor,
    updateSponsor,
    deleteSponsor
  };
};
