
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import type { Database } from '@/types/database';

type BudgetItem = Database['public']['Tables']['budget']['Row'];
type BudgetInsert = Database['public']['Tables']['budget']['Insert'];
type BudgetUpdate = Database['public']['Tables']['budget']['Update'];

export interface BudgetFormData {
  eventName: string;
  department: string;
  date: string;
  totalBudget: number;
  description: string;
  categories: string[];
  customOthersValue?: string;
}

export const useBudget = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const {
    data: budgetItems,
    isLoading,
    error
  } = useQuery({
    queryKey: ['budget'],
    queryFn: async (): Promise<BudgetItem[]> => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from('budget')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!user
  });

  const createBudgetItems = useMutation({
    mutationFn: async (formData: BudgetFormData): Promise<BudgetItem[]> => {
      if (!user) throw new Error('User not authenticated');

      const budgetInsert: BudgetInsert = {
        category: 'others',
        amount: formData.totalBudget,
        description: `${formData.eventName} - ${formData.description}`,
        created_by: user.id,
        event_id: null
      };

      const { data, error } = await supabase
        .from('budget')
        .insert([budgetInsert])
        .select();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budget'] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
      toast({
        title: "Budget created successfully",
        description: "The event budget has been added.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error creating budget",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const updateBudgetItem = useMutation({
    mutationFn: async ({ id, ...updateData }: BudgetUpdate & { id: string }): Promise<BudgetItem> => {
      const { data, error } = await supabase
        .from('budget')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budget'] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
      toast({
        title: "Budget item updated successfully",
        description: "The budget item has been updated.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error updating budget item",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const createBudgetItem = useMutation({
    mutationFn: async (itemData: BudgetInsert): Promise<BudgetItem> => {
      if (!user) throw new Error('User not authenticated');

      const budgetInsert: BudgetInsert = {
        ...itemData,
        created_by: user.id,
      };

      const { data, error } = await supabase
        .from('budget')
        .insert([budgetInsert])
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budget'] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
      toast({
        title: "Budget item added successfully",
        description: "The new budget item has been added.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error adding budget item",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const deleteBudgetItem = useMutation({
    mutationFn: async (id: string): Promise<void> => {
      const { error } = await supabase
        .from('budget')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budget'] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
      toast({
        title: "Budget item deleted successfully",
        description: "The budget item has been removed.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error deleting budget item",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const deleteBudgetsByEvent = useMutation({
    mutationFn: async (eventName: string): Promise<void> => {
      const { error } = await supabase
        .from('budget')
        .delete()
        .ilike('description', `${eventName}%`);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budget'] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
      toast({
        title: "Event budget deleted successfully",
        description: "All budget items for the event have been removed.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error deleting event budget",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  return {
    budgetItems,
    isLoading,
    error,
    createBudgetItems,
    updateBudgetItem,
    createBudgetItem,
    deleteBudgetItem,
    deleteBudgetsByEvent
  };
};
