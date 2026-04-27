
import React from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';

interface BudgetWarningProps {
  isVisible: boolean;
  totalAmount: number;
  budgetAmount: number;
}

const BudgetWarning: React.FC<BudgetWarningProps> = ({ 
  isVisible, 
  totalAmount, 
  budgetAmount 
}) => {
  if (!isVisible) return null;

  return (
    <div className="fixed top-4 right-4 z-50 w-80">
      <Alert className="border-red-500 bg-red-50 text-red-800">
        <AlertTriangle className="h-4 w-4 text-red-500" />
        <AlertDescription className="font-semibold text-red-800">
          Exceeding the Budget
          <div className="text-sm mt-1">
            Total: ₹{totalAmount.toFixed(2)} exceeds Budget: ₹{budgetAmount.toFixed(2)}
          </div>
        </AlertDescription>
      </Alert>
    </div>
  );
};

export default BudgetWarning;
