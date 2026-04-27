
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ChevronDown, ChevronUp, Plus, Trash2, Download, Settings } from 'lucide-react';
import { useBudget } from '@/hooks/useBudget';
import { useBudgetCategories } from '@/hooks/useBudgetCategories';
import BudgetCategoryManager from '@/components/BudgetCategoryManager';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

export interface EventBudget {
  eventName: string;
  department: string;
  date: string;
  description: string;
  totalBudget: number;
  items: BudgetItem[];
}

export interface BudgetItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  amount: number;
  customOthersValue?: string;
}

interface EventBudgetDisplayProps {
  events: EventBudget[];
  onUpdateEvent: (eventName: string, updatedEvent: EventBudget) => void;
  onDeleteItem: (eventName: string, itemId: string) => void;
  onDeleteEvent: (eventName: string) => void;
}

const EventBudgetDisplay: React.FC<EventBudgetDisplayProps> = ({
  events,
  onUpdateEvent,
  onDeleteItem,
  onDeleteEvent
}) => {
  const [expandedEvents, setExpandedEvents] = useState<Set<string>>(new Set());
  const [showAddMore, setShowAddMore] = useState<Set<string>>(new Set());
  const [selectedCategories, setSelectedCategories] = useState<{ [key: string]: string }>({});
  const [customOthersValues, setCustomOthersValues] = useState<{ [key: string]: string }>({});
  const [showCategoryManager, setShowCategoryManager] = useState(false);
  const { createBudgetItem, updateBudgetItem } = useBudget();
  const { categories, isLoading: categoriesLoading } = useBudgetCategories();

  const toggleEvent = (eventName: string) => {
    const newExpanded = new Set(expandedEvents);
    if (newExpanded.has(eventName)) {
      newExpanded.delete(eventName);
    } else {
      newExpanded.add(eventName);
    }
    setExpandedEvents(newExpanded);
  };

  const toggleAddMore = (eventName: string) => {
    const newShowAddMore = new Set(showAddMore);
    if (newShowAddMore.has(eventName)) {
      newShowAddMore.delete(eventName);
    } else {
      newShowAddMore.add(eventName);
    }
    setShowAddMore(newShowAddMore);
    
    // Reset selection when closing
    if (showAddMore.has(eventName)) {
      setSelectedCategories(prev => ({ ...prev, [eventName]: '' }));
      setCustomOthersValues(prev => ({ ...prev, [eventName]: '' }));
    }
  };

  const handleQuantityChange = async (eventName: string, itemId: string, quantity: number) => {
    try {
      await updateBudgetItem.mutateAsync({
        id: itemId,
        amount: quantity // Using quantity as amount for simplicity
      });
    } catch (error) {
      console.error('Error updating quantity:', error);
    }
  };

  const handleAmountChange = async (eventName: string, itemId: string, amount: number) => {
    try {
      await updateBudgetItem.mutateAsync({
        id: itemId,
        amount: amount
      });
    } catch (error) {
      console.error('Error updating amount:', error);
    }
  };

  const handleDeleteItem = (eventName: string, itemId: string) => {
    onDeleteItem(eventName, itemId);
  };

  const handleAddItem = async (eventName: string) => {
    const selectedCategoryId = selectedCategories[eventName];
    if (!selectedCategoryId) return;

    const selectedCategory = categories?.find(cat => cat.id === selectedCategoryId);
    if (!selectedCategory) return;

    let itemName = selectedCategory.display_name;
    const customValue = customOthersValues[eventName];
    
    if (selectedCategory.name === 'others' && customValue?.trim()) {
      itemName = customValue.trim();
    }

    try {
      await createBudgetItem.mutateAsync({
        category: selectedCategory.name, // This is now a string from the dynamic categories
        amount: 0,
        description: `${eventName} - ${itemName}`,
      });

      // Reset form
      setSelectedCategories(prev => ({ ...prev, [eventName]: '' }));
      setCustomOthersValues(prev => ({ ...prev, [eventName]: '' }));
      setShowAddMore(prev => {
        const newSet = new Set(prev);
        newSet.delete(eventName);
        return newSet;
      });
    } catch (error) {
      console.error('Error adding item:', error);
    }
  };

  const handleExportToExcel = (event: EventBudget) => {
    // Create CSV content for Excel export
    const headers = ['Item Name', 'Quantity', 'Unit Amount (₹)', 'Total Amount (₹)'];
    const csvContent = [
      `Event Name: ${event.eventName}`,
      `Department: ${event.department}`,
      `Date: ${event.date}`,
      `Total Budget: ₹${event.totalBudget.toFixed(2)}`,
      `Description: ${event.description}`,
      '', // Empty row
      headers.join(','),
      ...event.items.map(item => [
        `"${item.name}"`,
        item.quantity,
        item.amount.toFixed(2),
        (item.quantity * item.amount).toFixed(2)
      ].join(',')),
      '', // Empty row
      `"Total Calculated Amount","","","₹${calculateTotal(event.items).toFixed(2)}"`
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `${event.eventName.replace(/\s+/g, '_')}_budget_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const calculateTotal = (items: BudgetItem[]): number => {
    return items.reduce((total, item) => total + ((item.quantity || 1) * (item.amount || 0)), 0);
  };

  const handleCategoryChange = (eventName: string, categoryId: string) => {
    setSelectedCategories(prev => ({ ...prev, [eventName]: categoryId }));
  };

  const handleCustomOthersChange = (eventName: string, value: string) => {
    setCustomOthersValues(prev => ({ ...prev, [eventName]: value }));
  };

  if (events.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={showCategoryManager} onOpenChange={setShowCategoryManager}>
          <DialogTrigger asChild>
            <Button variant="outline">
              <Settings className="h-4 w-4 mr-2" />
              Manage Categories
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Budget Category Management</DialogTitle>
            </DialogHeader>
            <BudgetCategoryManager />
          </DialogContent>
        </Dialog>
      </div>

      {events.map((event) => (
        <Card key={event.eventName}>
          <CardHeader className="pb-3">
            <Button
              variant="ghost"
              onClick={() => toggleEvent(event.eventName)}
              className="justify-between p-0 h-auto font-normal"
            >
              <div className="text-left">
                <CardTitle className="text-lg">{event.eventName}</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  {event.department} • {event.date}
                </p>
              </div>
              {expandedEvents.has(event.eventName) ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>
          </CardHeader>

          {expandedEvents.has(event.eventName) && (
            <CardContent className="pt-0">
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">{event.description}</p>
                
                {/* Export to Excel Option */}
                <div className="flex justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleExportToExcel(event)}
                    className="text-sm"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Export as Excel
                  </Button>
                </div>
                
                {event.items.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 p-3 border rounded-md">
                    <div className="flex-1">
                      <p className="font-medium">{item.name}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Label htmlFor={`quantity-${item.id}`} className="text-sm">
                        Quantity:
                      </Label>
                      <Input
                        id={`quantity-${item.id}`}
                        type="number"
                        min="1"
                        value={item.quantity || 1}
                        onChange={(e) => handleQuantityChange(event.eventName, item.id, parseInt(e.target.value) || 1)}
                        className="w-20"
                      />
                      <Label htmlFor={`amount-${item.id}`} className="text-sm">
                        Amount:
                      </Label>
                      <Input
                        id={`amount-${item.id}`}
                        type="number"
                        step="0.01"
                        value={item.amount || ''}
                        onChange={(e) => handleAmountChange(event.eventName, item.id, parseFloat(e.target.value) || 0)}
                        className="w-24"
                        placeholder="0.00"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteItem(event.eventName, item.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}

                {/* Add More Items Section */}
                <div className="border-t pt-3">
                  {!showAddMore.has(event.eventName) ? (
                    <Button
                      variant="outline"
                      onClick={() => toggleAddMore(event.eventName)}
                      className="w-full"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add More Items
                    </Button>
                  ) : (
                    <div className="space-y-3 p-3 border rounded-md bg-muted/50">
                      <div className="space-y-2">
                        <Label>Select Category</Label>
                        <Select
                          value={selectedCategories[event.eventName] || ''}
                          onValueChange={(value: string) => handleCategoryChange(event.eventName, value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select a category" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories?.map((category) => (
                              <SelectItem key={category.id} value={category.id}>
                                {category.display_name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {(() => {
                        const selectedCategory = categories?.find(cat => cat.id === selectedCategories[event.eventName]);
                        return selectedCategory?.name === 'others' && (
                          <div className="space-y-2">
                            <Label>Custom Details for Others</Label>
                            <Input
                              placeholder="Enter custom details..."
                              value={customOthersValues[event.eventName] || ''}
                              onChange={(e) => handleCustomOthersChange(event.eventName, e.target.value)}
                            />
                          </div>
                        );
                      })()}

                      <div className="flex gap-2">
                        <Button
                          onClick={() => handleAddItem(event.eventName)}
                          disabled={!selectedCategories[event.eventName]}
                          size="sm"
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Add Item
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => toggleAddMore(event.eventName)}
                          size="sm"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Total Amount */}
                <div className="flex justify-between items-center pt-3 border-t bg-muted/20 px-3 py-2 rounded-md">
                  <span className="font-semibold">Total Amount:</span>
                  <span className="font-bold text-lg">
                    ₹{calculateTotal(event.items).toFixed(2)}
                  </span>
                </div>
              </div>
            </CardContent>
          )}
        </Card>
      ))}
    </div>
  );
};

export default EventBudgetDisplay;
