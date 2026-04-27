import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Trash2 } from 'lucide-react';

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

interface CollaborationCardProps {
  collaboration: Collaboration;
  canDelete: boolean;
  onDelete: (id: string, createdBy: string | null) => void;
}

const CollaborationCard: React.FC<CollaborationCardProps> = ({
  collaboration,
  canDelete,
  onDelete
}) => {
  // Show MOE status as Yes, No, or N/A if undefined
  let moeStatusLabel = 'N/A';
  if (collaboration.moe_status === true) moeStatusLabel = 'Yes';
  else if (collaboration.moe_status === false) moeStatusLabel = 'No';

  return (
    <Card className="h-full">
      <CardContent className="p-6">
        <div className="flex flex-col h-full">
          <div className="flex items-start justify-between mb-3">
            <h3 className="font-semibold text-lg truncate pr-2">
              {collaboration.event_name}
            </h3>
            <div className="flex gap-2 flex-shrink-0">
              {collaboration.isFromEvent && (
                <Badge variant="outline" className="text-xs bg-blue-100 text-blue-800">
                  From Event
                </Badge>
              )}
              {canDelete && (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => onDelete(collaboration.id, collaboration.created_by)}
                  className="flex-shrink-0"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>

          <div className="space-y-3 flex-grow">
            <div>
              <p className="text-sm text-muted-foreground">Collaborator</p>
              <h1 className="font-bold text-lg truncate pr-2">
                {collaboration.company_name}
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant="secondary">{collaboration.collaboration_type}</Badge>
              <Badge variant={collaboration.moe_status === true ? 'default' : collaboration.moe_status === false ? 'outline' : 'secondary'}>
                MOE: {moeStatusLabel}
              </Badge>
            </div>

            {collaboration.purpose && (
              <div>
                <p className="text-sm text-muted-foreground">Purpose</p>
                <p className="text-sm line-clamp-3">{collaboration.purpose}</p>
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t">
            <p className="text-xs text-muted-foreground">
              Created: {new Date(collaboration.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default CollaborationCard;
