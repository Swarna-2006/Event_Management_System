import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DollarSign, Calendar, Building, ChevronDown, ChevronUp } from 'lucide-react';
import Navbar from '@/components/Navbar';
import EventBudgetDisplay from '@/components/EventBudgetDisplay';
import { useBudget } from '@/hooks/useBudget';
import { useEvents } from '@/hooks/useEvents';

// ✅ New: modal imports
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

const Budget = () => {
  const [selectedEventName, setSelectedEventName] = useState<string | null>(null);
  const { budgetItems, isLoading: budgetLoading, deleteBudgetItem, deleteBudgetsByEvent } = useBudget();
  const { events, isLoading: eventsLoading } = useEvents();

  // ✅ Prepare event budgets (always recomputed when budgetItems/events change)
  const eventBudgets = useMemo(() => {
    if (!events) return [];

    const budgetMap = new Map();
    if (budgetItems) {
      budgetItems.forEach(item => {
        const eventName = item.description?.split(' - ')[0] || 'Unknown Event';
        if (!budgetMap.has(eventName)) {
          budgetMap.set(eventName, {
            eventName,
            totalBudget: 0,
            items: []
          });
        }
        budgetMap.get(eventName).totalBudget += Number(item.amount || 0);
        budgetMap.get(eventName).items.push({
          id: item.id,
          name: item.category,
          category: item.category,
          quantity: 1,
          amount: Number(item.amount || 0)
        });
      });
    }

    return events.map(event => {
      const existingBudget = budgetMap.get(event.title);
      return {
        eventName: event.title,
        totalBudget: existingBudget ? existingBudget.totalBudget : null,
        items: existingBudget ? existingBudget.items : [],
        department: event.department || 'Unknown Department',
        date: event.date || new Date().toISOString().split('T')[0],
        description: event.description || 'No description available'
      };
    });
  }, [budgetItems, events]);

  const selectedEvent = eventBudgets.find(e => e.eventName === selectedEventName) || null;

  const handleEventSelect = (eventName: string) => {
    setSelectedEventName(eventName);
  };

  const handleCloseModal = () => {
    setSelectedEventName(null);
  };

  const handleUpdateEvent = (eventName: string, updatedEvent: any) => {
    console.log('Update event:', eventName, updatedEvent);
  };

  const handleDeleteItem = async (eventName: string, itemId: string) => {
    try {
      await deleteBudgetItem.mutateAsync(itemId);
    } catch (error) {
      console.error('Error deleting budget item:', error);
    }
  };

  const handleDeleteEvent = async (eventName: string) => {
    if (window.confirm('Are you sure you want to delete this entire event budget?')) {
      try {
        await deleteBudgetsByEvent.mutateAsync(eventName);
        setSelectedEventName(null);
      } catch (error) {
        console.error('Error deleting event budget:', error);
      }
    }
  };

  if (budgetLoading || eventsLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Loading budget information...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-6 sm:py-8">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">Budget Management</h1>
          <p className="text-muted-foreground">Manage event budgets and track expenses</p>
        </div>

        {eventBudgets.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <DollarSign className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">No Events Found</h3>
              <p className="text-muted-foreground">
                Create an event from the Create Event page to get started.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {eventBudgets.map((eventBudget) => (
                <Card
                  key={eventBudget.eventName}
                  className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => handleEventSelect(eventBudget.eventName)} // ✅ open modal
                >
                  <CardHeader className="pb-3">
                    <Button
                      variant="ghost"
                      className="justify-between p-0 h-auto font-normal w-full"
                    >
                      <div className="text-left">
                        <CardTitle className="text-lg">{eventBudget.eventName}</CardTitle>
                        <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                          <Building className="h-4 w-4" />
                          <span>{eventBudget.department}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          <span>{new Date(eventBudget.date).toLocaleDateString()}</span>
                        </div>
                      </div>
                      {selectedEventName === eventBudget.eventName ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </Button>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="flex justify-between items-center p-3 bg-muted/20 rounded-md">
                      <span className="font-semibold">Total Budget:</span>
                      {eventBudget.totalBudget !== null ? (
                        <span className="font-bold text-lg text-primary">
                          ₹{eventBudget.totalBudget.toFixed(2)}
                        </span>
                      ) : (
                        <span className="italic text-muted-foreground">Budget Not Defined</span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* ✅ Budget modal (always fresh data) */}
        <Dialog open={!!selectedEvent} onOpenChange={handleCloseModal}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Budget for {selectedEvent?.eventName}</DialogTitle>
            </DialogHeader>
            {selectedEvent && (
              <EventBudgetDisplay
                events={[selectedEvent]} // always recomputed, ensures real-time updates
                onUpdateEvent={handleUpdateEvent}
                onDeleteItem={handleDeleteItem}
                onDeleteEvent={handleDeleteEvent}
               />
            )}
          </DialogContent>
        </Dialog>
      </div>  
    </div>
  );
};

export default Budget;
