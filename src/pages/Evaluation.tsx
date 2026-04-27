// src/pages/Evaluation.tsx

import React, { useMemo, useState } from 'react';
import Navbar from '@/components/Navbar';
import { useEvents } from '@/hooks/useEvents';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Award } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

// Points based on event type
const typePoints: Record<string, number> = {
  technical: 10,
  cultural: 8,
  sports: 6,
  workshop: 12,
  academic: 5,
};

// Bonus points based on category
const categoryBonus: Record<string, number> = {
  student: 2,
  faculty: 1,
  both: 3,
};

const Evaluation = () => {
  const { events, isLoading } = useEvents();
  const [selectedEvent, setSelectedEvent] = useState<any | null>(null);

  // Compute evaluation points dynamically
  const evaluatedEvents = useMemo(() => {
    if (!events) return [];

    return events.map(event => {
      const basePoints = typePoints[event.type] || 0;
      const bonus = categoryBonus[event.category] || 0;
      return {
        ...event,
        basePoints,
        bonus,
        points: basePoints + bonus,
      };
    });
  }, [events]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="w-full max-w-3xl mx-auto p-6 mt-6 text-center">
          <p className="text-gray-600">Loading evaluations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ✅ Navbar */}
      <Navbar />

      <div className="container mx-auto px-4 py-6 sm:py-8">
        <div className="mb-6 sm:mb-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
            Event Evaluation Points
          </h2>
          <p className="text-muted-foreground">
            Activity points based on event type and category
          </p>
        </div>

        {/* ✅ Events Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
          {evaluatedEvents.length > 0 ? (
            evaluatedEvents.map(event => (
              <Card
                key={event.id}
                className="hover:shadow-lg transition-all duration-200 cursor-pointer flex flex-col h-full"
                onClick={() => setSelectedEvent(event)}
              >
                <CardHeader>
                  <CardTitle className="text-base sm:text-lg line-clamp-2">
                    {event.title}
                  </CardTitle>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <Badge variant="outline" className="capitalize">{event.type}</Badge>
                    <Badge variant="outline" className="capitalize">{event.category}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="mt-auto">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    <span>{new Date(event.date).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 mt-2">
                    <Award className="h-3 w-3" />
                    <span>{event.points} points</span>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <p className="text-gray-600">No events found for evaluation.</p>
            </div>
          )}
        </div>

        {/* ✅ Modal for breakdown */}
        <Dialog open={!!selectedEvent} onOpenChange={() => setSelectedEvent(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                Points Breakdown - {selectedEvent?.title}
              </DialogTitle>
            </DialogHeader>
            {selectedEvent && (
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="font-medium">Base Points ({selectedEvent.type})</span>
                  <span>{selectedEvent.basePoints}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Bonus ({selectedEvent.category})</span>
                  <span>+{selectedEvent.bonus}</span>
                </div>
                <hr />
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>{selectedEvent.points} points</span>
                </div>
                <div className="text-right">
                  <Button onClick={() => setSelectedEvent(null)}>Close</Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default Evaluation;
