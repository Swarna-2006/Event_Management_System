
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

export interface Collaborator {
  id: string;
  name: string;
  contact_info?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
  moe_status?: boolean;
}

export const useCollaborators = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const {
    data: collaborators,
    isLoading,
    error
  } = useQuery({
    queryKey: ['collaborators'],
    queryFn: async (): Promise<Collaborator[]> => {
      const { data, error } = await supabase
        .from('collaborators')
        .select('*')
        .order('name', { ascending: true });

      if (error) throw error;
      // Ensure moe_status is always boolean or undefined
      return (data || []).map((collab) => ({
        ...collab,
        moe_status:
          collab.moe_status === true || collab.moe_status === 'TRUE' ? true :
          collab.moe_status === false || collab.moe_status === 'False' ? false : undefined,
      }));
    },
  });

  const createCollaborator = useMutation({
    mutationFn: async (collaboratorData: { name: string; contact_info?: string }): Promise<Collaborator> => {
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('collaborators')
        .insert({
          ...collaboratorData,
          created_by: user.id,
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collaborators'] });
      toast({
        title: "Collaborator added successfully",
        description: "The new collaborator has been added to the list.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error adding collaborator",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const updateCollaborator = useMutation({
    mutationFn: async (updates: { id: string; moe_status: boolean }) => {
      const { error } = await supabase
        .from('collaborators')
        .update({ moe_status: updates.moe_status, updated_at: new Date().toISOString() })
        .eq('id', updates.id);

      if (error) throw error;
      return updates;
    },
    onSuccess: () => {
      toast({ title: 'Collaborator updated successfully!' });
      queryClient.invalidateQueries({ queryKey: ['collaborators'] });
    },
    onError: () => {
      toast({ title: 'Failed to update collaborator', variant: 'destructive' });
    },
  });


  const deleteCollaborator = useMutation({
    mutationFn: async (id: string): Promise<void> => {
      const { error } = await supabase
        .from('collaborators')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collaborators'] });
      toast({
        title: "Collaborator deleted successfully",
        description: "The collaborator has been removed.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error deleting collaborator",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  return {
    collaborators,
    isLoading,
    error,
    createCollaborator,
    updateCollaborator,
    deleteCollaborator
  };
};
