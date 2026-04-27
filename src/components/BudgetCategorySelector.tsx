
import React, { useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

type BudgetCategory = 'event_kits' | 'external_internal_enumeration' | 'mementos_others' | 'certificates' | 'prizes' | 'event_accessories' | 'others';

interface BudgetCategorySelectorProps {
  selectedCategories: BudgetCategory[];
  onCategoriesChange: (categories: BudgetCategory[]) => void;
  customOthersValue?: string;
  onCustomOthersChange?: (value: string) => void;
}

const BUDGET_CATEGORIES: { value: BudgetCategory; label: string }[] = [
  { value: 'event_kits', label: 'Event Kits' },
  { value: 'external_internal_enumeration', label: 'External and Internal Enumeration' },
  { value: 'mementos_others', label: 'Mementos and Others' },
  { value: 'certificates', label: 'Certificates' },
  { value: 'prizes', label: 'Prizes' },
  { value: 'event_accessories', label: 'Event Accessories (Miscellaneous)' },
  { value: 'others', label: 'Others' }
];

const BudgetCategorySelector: React.FC<BudgetCategorySelectorProps> = ({
  selectedCategories,
  onCategoriesChange,
  customOthersValue = '',
  onCustomOthersChange
}) => {
  const handleCategoryToggle = (category: BudgetCategory, checked: boolean) => {
    if (checked) {
      onCategoriesChange([...selectedCategories, category]);
    } else {
      onCategoriesChange(selectedCategories.filter(c => c !== category));
      // If unchecking "others", clear the custom value
      if (category === 'others' && onCustomOthersChange) {
        onCustomOthersChange('');
      }
    }
  };

  const isOthersSelected = selectedCategories.includes('others');

  return (
    <div className="space-y-2">
      <Label>Select Categories</Label>
      <div className="space-y-2 max-h-40 overflow-y-auto border rounded p-3">
        {BUDGET_CATEGORIES.map(({ value, label }) => (
          <div key={value} className="space-y-2">
            <div className="flex items-center space-x-2">
              <Checkbox
                id={value}
                checked={selectedCategories.includes(value)}
                onCheckedChange={(checked) => handleCategoryToggle(value, !!checked)}
              />
              <Label htmlFor={value} className="text-sm cursor-pointer">
                {label}
              </Label>
            </div>
            {value === 'others' && isOthersSelected && (
              <div className="ml-6">
                <Input
                  placeholder="Enter custom details for others..."
                  value={customOthersValue}
                  onChange={(e) => onCustomOthersChange?.(e.target.value)}
                  className="text-sm"
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default BudgetCategorySelector;
