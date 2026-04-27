
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

export interface BudgetCategory {
  id: string;
  name: string;
  display_name: string;
  is_system: boolean;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export const useBudgetCategories = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const {
    data: categories,
    isLoading,
    error
  } = useQuery({
    queryKey: ['budget-categories'],
    queryFn: async (): Promise<BudgetCategory[]> => {
      const { data, error } = await supabase
        .from('budget_categories')
        .select('*')
        .order('is_system', { ascending: false })
        .order('display_name', { ascending: true });
      
      if (error) throw error;
      return data || [];
    },
  });

  const createCategory = useMutation({
    mutationFn: async (categoryData: { name: string; display_name: string }): Promise<BudgetCategory> => {
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('budget_categories')
        .insert({
          ...categoryData,
          is_system: false,
          created_by: user.id,
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budget-categories'] });
      toast({
        title: "Category created successfully",
        description: "The new budget category has been added.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error creating category",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const updateCategory = useMutation({
    mutationFn: async ({ id, ...updateData }: { id: string; display_name: string }): Promise<BudgetCategory> => {
      const { data, error } = await supabase
        .from('budget_categories')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budget-categories'] });
      toast({
        title: "Category updated successfully",
        description: "The budget category has been updated.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error updating category",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const deleteCategory = useMutation({
    mutationFn: async (id: string): Promise<void> => {
      const { error } = await supabase
        .from('budget_categories')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budget-categories'] });
      toast({
        title: "Category deleted successfully",
        description: "The budget category has been removed.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error deleting category",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  return {
    categories,
    isLoading,
    error,
    createCategory,
    updateCategory,
    deleteCategory
  };
};
