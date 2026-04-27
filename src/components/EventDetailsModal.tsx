
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Calendar, MapPin, User, Building, DollarSign } from 'lucide-react';
import { useBudget } from '@/hooks/useBudget';
import type { Database } from '@/types/database';

type Event = Database['public']['Tables']['events']['Row'];

interface EventDetailsModalProps {
  event: Event | null;
  isOpen: boolean;
  onClose: () => void;
}

const EventDetailsModal = ({ event, isOpen, onClose }: EventDetailsModalProps) => {
  const { budgetItems } = useBudget();

  // Always call useMemo, but handle null event inside the calculation
  const eventBudgetTotal = React.useMemo(() => {
    if (!budgetItems || !event) return 0;
    
    const eventBudgets = budgetItems.filter(item => 
      item.description?.split(' - ')[0] === event.title
    );
    
    return eventBudgets.reduce((total, item) => total + Number(item.amount || 0), 0);
  }, [budgetItems, event?.title]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'ongoing':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'completed':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'student':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      case 'faculty':
        return 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200';
      case 'both':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200';
    }
  };

  // Handle the null event case after all hooks have been called
  if (!event) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>No Event Selected</DialogTitle>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">{event.title}</DialogTitle>
          <div className="flex flex-wrap gap-2 mt-2">
            <Badge className={`text-xs ${getCategoryColor(event.category)}`}>
              {event.category}
            </Badge>
            <Badge className={`text-xs ${getStatusColor(event.status)}`}>
              {event.status}
            </Badge>
            <Badge variant="outline" className="text-xs capitalize">
              {event.type}
            </Badge>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Event Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Date:</span>
                <span>{new Date(event.date).toLocaleDateString()}</span>
              </div>
              
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Venue:</span>
                <span>{event.venue}</span>
              </div>
            </div>

            <div className="space-y-3">
              {event.faculty_name && (
                <div className="flex items-center gap-2 text-sm">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Faculty:</span>
                  <span>{event.faculty_name}</span>
                </div>
              )}
              
              {event.department && (
                <div className="flex items-center gap-2 text-sm">
                  <Building className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Department:</span>
                  <span>{event.department}</span>
                </div>
              )}

              {eventBudgetTotal > 0 && (
                <div className="flex items-center gap-2 text-sm">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Budget:</span>
                  <span className="font-semibold text-primary">₹{eventBudgetTotal.toFixed(2)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          {event.description && (
            <div className="space-y-2">
              <h3 className="text-sm font-medium">Description</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {event.description}
              </p>
            </div>
          )}

          {/* Sponsors */}
          {event.sponsors && (
            <div className="space-y-2">
              <h3 className="text-sm font-medium">Sponsors</h3>
              <p className="text-sm text-muted-foreground">
                {event.sponsors}
              </p>
            </div>
          )}

          {/* Collaborators */}
          {event.collaborators && (
            <div className="space-y-2">
              <h3 className="text-sm font-medium">Collaborators</h3>
              <p className="text-sm text-muted-foreground">
                {event.collaborators}
              </p>
            </div>
          )}

          {/* Semester */}
          {event.semester && (
            <div className="space-y-2">
              <h3 className="text-sm font-medium">Target Semester</h3>
              <p className="text-sm text-muted-foreground capitalize">
                {event.semester}
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EventDetailsModal;
