
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Building, Plus } from 'lucide-react';
import { useSponsors } from '@/hooks/useSponsors';

interface SponsorsComboBoxProps {
  value: string;
  onChange: (value: string) => void;
}

const SponsorsComboBox = ({ value, onChange }: SponsorsComboBoxProps) => {
  const [isCustom, setIsCustom] = useState(false);
  const [customName, setCustomName] = useState('');
  const { sponsors, isLoading, createSponsor } = useSponsors();

  const handleSelectChange = (selectedValue: string) => {
    if (selectedValue === 'custom') {
      setIsCustom(true);
      setCustomName('');
    } else {
      setIsCustom(false);
      onChange(selectedValue);
    }
  };

  const handleCustomInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setCustomName(newValue);
    onChange(newValue);
  };

  const handleAddCustom = async () => {
    if (customName.trim()) {
      try {
        await createSponsor.mutateAsync({
          company_name: customName.trim(),
          event_sponsored: 'General',
          date: new Date().toISOString().split('T')[0],
          amount: 0,
          type: 'silver'
        });
        setIsCustom(false);
        onChange(customName.trim());
      } catch (error) {
        console.error('Failed to add sponsor:', error);
      }
    }
  };

  return (
    <div className="space-y-2">
      <Label htmlFor="sponsors">Sponsors</Label>
      <div className="relative">
        <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
        {!isCustom ? (
          <Select value={value} onValueChange={handleSelectChange}>
            <SelectTrigger className="pl-10">
              <SelectValue placeholder="Select sponsor or add new" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="custom">
                <div className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Add New Sponsor
                </div>
              </SelectItem>
              {!isLoading && sponsors && sponsors.map((sponsor) => (
                <SelectItem key={sponsor.id} value={sponsor.company_name}>
                  {sponsor.company_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <div className="flex gap-2">
            <Input
              placeholder="Enter sponsor name"
              value={customName}
              onChange={handleCustomInput}
              className="pl-10"
            />
            <Button
              type="button"
              variant="default"
              size="sm"
              onClick={handleAddCustom}
              disabled={createSponsor.isPending || !customName.trim()}
            >
              Add
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setIsCustom(false);
                setCustomName('');
                onChange('');
              }}
            >
              Cancel
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SponsorsComboBox;
