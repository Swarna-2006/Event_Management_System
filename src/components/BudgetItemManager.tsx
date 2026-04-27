
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Trash2, Package } from 'lucide-react';

export interface BudgetItem {
  id: string;
  name: string;
  quantity: number;
  budgetSplit: number;
  completed: boolean;
}

interface BudgetItemManagerProps {
  items: BudgetItem[];
  totalBudget: number;
  onQuantityChange: (id: string, quantity: number) => void;
  onBudgetSplitChange: (id: string, budgetSplit: number) => void;
  onCompletedChange: (id: string, completed: boolean) => void;
  onDeleteItem: (id: string) => void;
}

const BudgetItemManager: React.FC<BudgetItemManagerProps> = ({
  items,
  totalBudget,
  onQuantityChange,
  onBudgetSplitChange,
  onCompletedChange,
  onDeleteItem
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Package className="h-5 w-5" />
          Budget Items
        </CardTitle>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No budget items added. Create your first budget item to get started.
          </div>
        ) : (
          <div className="space-y-2">
            {/* Header */}
            <div className="grid grid-cols-12 gap-2 font-semibold text-sm border-b pb-2">
              <div className="col-span-4">Item</div>
              <div className="col-span-2">Quantity</div>
              <div className="col-span-3">Budget Split (₹)</div>
              <div className="col-span-2">Status</div>
              <div className="col-span-1">Action</div>
            </div>
            
            {/* Items */}
            {items.map((item) => (
              <div key={item.id} className="grid grid-cols-12 gap-2 items-center p-2 bg-muted/30 rounded">
                <div className="col-span-4 text-sm font-medium">{item.name}</div>
                
                <div className="col-span-2">
                  <Input
                    type="number"
                    min="0"
                    value={item.quantity}
                    onChange={(e) => onQuantityChange(item.id, parseInt(e.target.value) || 0)}
                    className="h-8 text-sm"
                  />
                </div>
                
                <div className="col-span-3">
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.budgetSplit || ''}
                    onChange={(e) => onBudgetSplitChange(item.id, parseFloat(e.target.value) || 0)}
                    className="h-8 text-sm"
                    placeholder="Enter amount"
                  />
                </div>
                
                <div className="col-span-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      checked={item.completed}
                      onCheckedChange={(checked) => onCompletedChange(item.id, !!checked)}
                    />
                    <span className="text-xs">{item.completed ? 'Done' : 'Pending'}</span>
                  </div>
                </div>
                
                <div className="col-span-1">
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => onDeleteItem(item.id)}
                    className="h-8 w-8 p-0"
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}
            
            {/* Total Event Budget Display */}
            <div className="border-t pt-2 mt-4">
              <div className="grid grid-cols-12 gap-2 items-center p-2 bg-primary/10 rounded font-semibold">
                <div className="col-span-6 text-sm">Total Event Budget</div>
                <div className="col-span-3 text-sm">₹{totalBudget.toFixed(2)}</div>
                <div className="col-span-3"></div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default BudgetItemManager;
