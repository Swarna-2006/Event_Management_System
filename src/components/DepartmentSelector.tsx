
import React from 'react';
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Building } from 'lucide-react';

interface DepartmentSelectorProps {
  selectedDepartment: string;
  onDepartmentChange: (department: string) => void;
}

const DEPARTMENTS = [
  { value: 'CSE', label: 'CSE' },
  { value: 'IT', label: 'IT' },
  { value: 'AI & DS', label: 'AI & DS' },
  { value: 'AI & ML', label: 'AI & ML' },
  { value: 'EEE', label: 'EEE' },
  { value: 'ECE', label: 'ECE' },
  { value: 'CSBS', label: 'CSBS' }
];

const DepartmentSelector: React.FC<DepartmentSelectorProps> = ({
  selectedDepartment,
  onDepartmentChange
}) => {
  return (
    <div className="space-y-2">
      <Label htmlFor="department">Department</Label>
      <div className="relative">
        <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
        <Select value={selectedDepartment} onValueChange={onDepartmentChange}>
          <SelectTrigger className="pl-10">
            <SelectValue placeholder="Select department" />
          </SelectTrigger>
          <SelectContent className="bg-popover border border-border">
            {DEPARTMENTS.map((dept) => (
              <SelectItem key={dept.value} value={dept.value}>
                {dept.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};

export default DepartmentSelector;
