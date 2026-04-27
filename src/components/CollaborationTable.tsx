import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { useEvents } from '@/hooks/useEvents';
import CollaborationCard from '@/components/CollaborationCard';
import { useCollaborators } from '@/hooks/useCollaborators';


interface Collaboration {
  id: string;
  event_name: string;
  company_name: string;
  collaboration_type: string;
  has_mou: boolean;
  purpose: string | null;
  proof_file_url: string | null;
  created_at: string;
  created_by: string | null;
  isFromEvent?: boolean;
  moe_status?: boolean;
}

interface CollaborationTableProps {
  refreshTrigger: number;
}

const CollaborationTable: React.FC<CollaborationTableProps> = ({ refreshTrigger }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { events } = useEvents();
  const [collaborations, setCollaborations] = useState<Collaboration[]>([]);
  const [loading, setLoading] = useState(true);
  const { collaborators, isLoading: loadingCollaborators } = useCollaborators();


  const fetchCollaborations = async () => {
    try {
      const { data, error } = await supabase
        .from('collaborations')
        .select('*')
        .order('created_at', { ascending: false });


      if (error) throw error;

      const eventCollaborators = events?.filter(event => event.collaborators && event.collaborators.trim() !== '')
        .flatMap(event => {
          const collaboratorNames = event.collaborators!.split(',').map(name => name.trim());
          return collaboratorNames.map(name => ({
            id: `event-${event.id}-${name}`,
            event_name: event.title,
            company_name: name,
            collaboration_type: 'Event Collaboration',
            has_mou: false,
            purpose: `Collaborator for ${event.title}`,
            proof_file_url: null,
            created_at: event.created_at || new Date().toISOString(),
            created_by: event.created_by,
            isFromEvent: true
          }));
        }) || [];

        const allCollaborations = [...eventCollaborators, ...(data || [])];

        // Enrich with moe_status if we have collaborators loaded
        const enrichedCollaborations = collaborators
          ? allCollaborations.map(collab => {
              const matched = collaborators.find(
                c => c.name.trim().toLowerCase() === collab.company_name.trim().toLowerCase()
              );
              return { ...collab, moe_status: matched?.moe_status };
            })
          : allCollaborations;

        setCollaborations(enrichedCollaborations);

    } catch (error) {
      console.error('Error fetching collaborations:', error);
      toast({
        title: "Error",
        description: "Failed to fetch collaborations",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCollaborations();
  }, [refreshTrigger, events]);

  const handleDelete = async (id: string, createdBy: string | null) => {
    if (id.startsWith('event-')) {
      toast({
        title: "Error",
        description: "Cannot delete collaborators from events. Edit the event to modify collaborators.",
        variant: "destructive",
      });
      return;
    }

    if (!user || user.id !== createdBy) {
      toast({
        title: "Error",
        description: "You can only delete your own collaborations",
        variant: "destructive",
      });
      return;
    }

    if (!confirm('Are you sure you want to delete this collaboration?')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('collaborations')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Collaboration deleted successfully",
      });

      fetchCollaborations();
    } catch (error) {
      console.error('Error deleting collaboration:', error);
      toast({
        title: "Error",
        description: "Failed to delete collaboration",
        variant: "destructive",
      });
    }
  };

  const handleToggleMOU = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('collaborations')
        .update({ has_mou: !currentStatus })
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Success",
        description: `MOU status updated to ${!currentStatus ? 'Signed' : 'Not Signed'}`,
      });

      fetchCollaborations();
    } catch (error) {
      console.error('Error updating MOU status:', error);
      toast({
        title: "Error",
        description: "Failed to update MOU status",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return <div className="text-center py-4">Loading collaborations...</div>;
  }

  if (collaborations.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No collaborations found. Create your first collaboration to get started.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {collaborations.map((collaboration) => (
        <div key={collaboration.id} className="relative">
          <CollaborationCard
            collaboration={collaboration}
            canDelete={user && user.id === collaboration.created_by && !collaboration.isFromEvent}
            onDelete={handleDelete}
          />
          {!collaboration.isFromEvent && user?.id === collaboration.created_by && (
            <div className="absolute top-2 right-2">
              <button
                onClick={() => handleToggleMOU(collaboration.id, collaboration.has_mou)}
                className={`text-xs px-2 py-1 rounded font-semibold shadow-md ${collaboration.has_mou ? 'bg-green-200 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}
              >
                {collaboration.has_mou ? 'MOU Signed' : 'Mark MOU Signed'}
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default CollaborationTable;
