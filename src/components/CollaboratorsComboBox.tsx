import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Users, Plus } from 'lucide-react';
import { useCollaborators } from '@/hooks/useCollaborators';

interface CollaboratorsComboBoxProps {
  value: string; // This is now the name of the collaborator
  onChange: (value: string) => void;
}

const CollaboratorsComboBox = ({ value, onChange }: CollaboratorsComboBoxProps) => {
  const [isCustom, setIsCustom] = useState(false);
  const [customName, setCustomName] = useState('');
  const { collaborators, isLoading, createCollaborator, updateCollaborator } = useCollaborators();

  const handleSelectChange = (selectedValue: string) => {
    if (selectedValue === 'custom') {
      setIsCustom(true);
      setCustomName('');
    } else {
      setIsCustom(false);
      onChange(selectedValue); // Save collaborator name
    }
  };

  const handleCreate = () => {
    if (customName.trim() === '') return;
    createCollaborator.mutate(
      { name: customName },
      {
        onSuccess: (newCollaborator) => {
          onChange(newCollaborator.name); // Save name instead of ID
          setIsCustom(false);
        },
      }
    );
  };

  const selectedCollaborator = collaborators?.find((c) => c.name === value);

  return (
    <div className="space-y-2">
      <Label htmlFor="collaborator">Collaborator</Label>
      <Select onValueChange={handleSelectChange} value={value}>
        <SelectTrigger>
          <SelectValue placeholder="Select collaborator" />
        </SelectTrigger>
        <SelectContent>
          {collaborators?.map((collab) => (
            <SelectItem key={collab.id} value={collab.name}>
              {collab.name}
            </SelectItem>
          ))}
          <SelectItem value="custom">+ Add new</SelectItem>
        </SelectContent>
      </Select>

      {isCustom && (
        <div className="flex space-x-2 mt-2">
          <Input
            type="text"
            placeholder="Enter collaborator name"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
          />
          <Button onClick={handleCreate} variant="outline">
            <Plus className="w-4 h-4" />
          </Button>
        </div>
      )}

      {selectedCollaborator && (
        <div className="mt-4 space-y-2">
          <Label htmlFor="moe-status">MOE Status</Label>
          <Select
            onValueChange={(newStatus) =>
              updateCollaborator.mutate({
                id: selectedCollaborator.id,
                moe_status: newStatus === 'TRUE',
              })
            }
            value={
              selectedCollaborator.moe_status === true
                ? 'TRUE'
                : selectedCollaborator.moe_status === false
                ? 'False'
                : ''
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Set MOE Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="TRUE">YES</SelectItem>
              <SelectItem value="False">NO</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}
    </div>
  );
};

export default CollaboratorsComboBox;
