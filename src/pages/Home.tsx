import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, MapPin, User, Building, Edit, Trash2, Users, DollarSign, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Navbar from '@/components/Navbar';
import EditEventModal from '@/components/EditEventModal';
import { useEvents } from '@/hooks/useEvents';
import { useBudget } from '@/hooks/useBudget';
import { Skeleton } from '@/components/ui/skeleton';
import SearchFilter, { FilterState } from '@/components/SearchFilter';
import type { Database } from '@/types/database';
import EventDetailsModal from '@/components/EventDetailsModal';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";

type Event = Database['public']['Tables']['events']['Row'];

const Home = () => {
  const { events, isLoading, deleteEvent } = useEvents();
  const { budgetItems } = useBudget();
  const [editEvent, setEditEvent] = useState<Event | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

  const [filters, setFilters] = useState<FilterState>({
    search: '',
    type: '',
    category: '',
    dateFrom: '',
    dateTo: '',
    department: '',
    status: '',
    sortBy: 'date',
    sortOrder: 'desc'
  });

  const getEventBudget = (eventTitle: string) => {
    if (!budgetItems) return 0;
    const eventBudgets = budgetItems.filter(item => 
      item.description?.split(' - ')[0] === eventTitle
    );
    return eventBudgets.reduce((total, item) => total + Number(item.amount || 0), 0);
  };

  const filteredAndSortedEvents = useMemo(() => {
    if (!events) return [];

    let filtered = events.filter(event => {
      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        const matchesSearch = 
          event.title.toLowerCase().includes(searchTerm) ||
          (event.description && event.description.toLowerCase().includes(searchTerm)) ||
          (event.faculty_name && event.faculty_name.toLowerCase().includes(searchTerm));
        if (!matchesSearch) return false;
      }

      if (filters.type && event.type !== filters.type) return false;
      if (filters.category && event.category !== filters.category) return false;
      if (filters.status && event.status !== filters.status) return false;
      if (filters.department && event.department !== filters.department) return false;
      if (filters.dateFrom && event.date < filters.dateFrom) return false;
      if (filters.dateTo && event.date > filters.dateTo) return false;

      return true;
    });

    return filtered.sort((a, b) => {
      let aValue: any;
      let bValue: any;

      switch (filters.sortBy) {
        case 'title':
          aValue = a.title.toLowerCase();
          bValue = b.title.toLowerCase();
          break;
        case 'created_at':
          aValue = new Date(a.created_at || '');
          bValue = new Date(b.created_at || '');
          break;
        case 'type':
          aValue = a.type;
          bValue = b.type;
          break;
        case 'venue':
          aValue = a.venue.toLowerCase();
          bValue = b.venue.toLowerCase();
          break;
        case 'date':
        default:
          aValue = new Date(a.date);
          bValue = new Date(b.date);
          break;
      }

      return filters.sortOrder === 'asc'
        ? aValue > bValue ? 1 : -1
        : aValue < bValue ? 1 : -1;
    });
  }, [events, filters]);

  // ✅ Download CSV
  const handleDownloadCSV = () => {
    if (!filteredAndSortedEvents.length) return;

    const headers = ["Title", "Date", "Time", "Venue", "Faculty", "Department", "Category", "Type", "Status", "Semester", "Sponsors", "Collaborators", "Description"];
    
    const rows = filteredAndSortedEvents.map(event => [
      `"${event.title}"`,
      `"${new Date(event.date).toLocaleDateString()}"`,
      `"${event.time}"`,
      `"${event.venue}"`,
      `"${event.faculty_name || ''}"`,
      `"${event.department || ''}"`,
      `"${event.category}"`,
      `"${event.type}"`,
      `"${event.status}"`,
      `"${event.semester || ''}"`,
      `"${event.sponsors || ''}"`,
      `"${event.collaborators || ''}"`,
      `"${event.description || ''}"`,
    ]);

    const csvContent = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "events.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'ongoing': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'completed': return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'student': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      case 'faculty': return 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200';
      case 'both': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'cultural': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200';
      case 'technical': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'sports': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'academic': return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200';
      case 'workshop': return 'bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200';
    }
  };

  const handleEdit = (e: React.MouseEvent, event: Event) => {
    e.stopPropagation();
    setEditEvent(event);
    setIsEditModalOpen(true);
  };

  const handleEditModalClose = () => {
    setIsEditModalOpen(false);
    setEditEvent(null);
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    deleteEvent.mutate(id);
  };

  const handleFilterChange = (newFilters: FilterState) => {
    setFilters(newFilters);
  };

  const handleCardClick = (event: Event) => {
    setSelectedEvent(event);
    setIsDetailsModalOpen(true);
  };
  const handleDetailsModalClose = () => {
    setIsDetailsModalOpen(false);
    setSelectedEvent(null);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-6 sm:py-8">
          <div className="mb-6 sm:mb-8 flex justify-between items-center">
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">All Events</h1>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {[...Array(8)].map((_, i) => (
              <Card key={i} className="h-80">
                <CardHeader className="pb-3">
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <div className="flex gap-2">
                    <Skeleton className="h-5 w-16" />
                    <Skeleton className="h-5 w-16" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-6 sm:py-8">
        <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">All Events</h1>
            <p className="text-muted-foreground">
              {filteredAndSortedEvents.length} {filteredAndSortedEvents.length === 1 ? 'event' : 'events'} found
              {events && filteredAndSortedEvents.length !== events.length && ` (${events.length} total)`}
            </p>
          </div>

          {/* ✅ Download CSV Button */}
          <Button onClick={handleDownloadCSV} variant="outline" className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            Download CSV
          </Button>
        </div>

        <SearchFilter onFilterChange={handleFilterChange} />

        {/* ✅ Sorting controls */}
        <div className="flex items-center gap-4 mb-6">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Sort by:</span>
            <Select
              value={filters.sortBy}
              onValueChange={(value) => setFilters({ ...filters, sortBy: value as "date" | "title" })}
            >
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="date">Date</SelectItem>
                <SelectItem value="title">Title</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Order:</span>
            <Select
              value={filters.sortOrder}
              onValueChange={(value) => setFilters({ ...filters, sortOrder: value as "asc" | "desc" })}
            >
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="asc">Ascending</SelectItem>
                <SelectItem value="desc">Descending</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* ✅ Event Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
          {filteredAndSortedEvents && filteredAndSortedEvents.length > 0 ? (
            filteredAndSortedEvents.map((event) => {
              const eventBudget = getEventBudget(event.title);
              
              return (
                <Card 
                  key={event.id} 
                  className="hover:shadow-lg transition-all duration-200 cursor-pointer flex flex-col h-80"
                  onClick={() => handleCardClick(event)}
                >
                  <CardHeader className="pb-3 flex-shrink-0">
                    <div className="flex justify-between items-start gap-2">
                      <CardTitle className="text-base sm:text-lg line-clamp-2 flex-1">{event.title}</CardTitle>
                      <div className="flex gap-1 flex-shrink-0">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="h-8 w-8 p-0"
                          onClick={(e) => handleEdit(e, event)}
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={(e) => handleDelete(e, event.id)}
                          disabled={deleteEvent.isPending}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Badge className={`text-xs ${getCategoryColor(event.category)}`}>
                        {event.category}
                      </Badge>
                      <Badge className={`text-xs ${getStatusColor(event.status)}`}>
                        {event.status}
                      </Badge>
                      <Badge className={`text-xs ${getTypeColor(event.type)}`}>
                        {event.type}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3 flex-grow overflow-hidden">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-3 w-3 flex-shrink-0" />
                      <span className="truncate">{new Date(event.date).toLocaleDateString()} at {event.time}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="h-3 w-3 flex-shrink-0" />
                      <span className="truncate">{event.venue}</span>
                    </div>
                    {event.faculty_name && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <User className="h-3 w-3 flex-shrink-0" />
                        <span className="truncate">{event.faculty_name}</span>
                      </div>
                    )}
                    {event.department && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Building className="h-3 w-3 flex-shrink-0" />
                        <span className="truncate">{event.department}</span>
                      </div>
                    )}
                    {event.semester && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Users className="h-3 w-3 flex-shrink-0" />
                        <span className="truncate capitalize">Semester {event.semester}</span>
                      </div>
                    )}
                    {eventBudget > 0 && (
                      <div className="flex items-center gap-2 text-sm font-medium text-green-600 dark:text-green-400">
                        <DollarSign className="h-3 w-3 flex-shrink-0" />
                        <span className="truncate">₹{eventBudget.toFixed(2)}</span>
                      </div>
                    )}
                    {event.sponsors && (
                      <div className="text-xs text-muted-foreground border-t pt-2 truncate">
                        <span className="font-medium text-blue-600 dark:text-blue-400">Sponsors: </span>
                        {event.sponsors}
                      </div>
                    )}
                    {event.collaborators && (
                      <div className="text-xs text-muted-foreground truncate">
                        <span className="font-medium text-purple-600 dark:text-purple-400">Collaborators: </span>
                        {event.collaborators}
                      </div>
                    )}
                    {event.description && (
                      <div className="text-xs text-muted-foreground border-t pt-2 truncate">
                        <span className="font-medium">Description: </span>
                        {event.description}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <div className="col-span-full text-center py-12">
              <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-medium mb-2">
                {events && events.length > 0 ? "No events match your filters" : "No events found"}
              </h3>
              <p className="text-muted-foreground">
                {events && events.length > 0 ? "Try adjusting your search criteria" : "Enter search criteria and click Search to find events"}
              </p>
            </div>
          )}
        </div>

        <EditEventModal
          event={editEvent}
          isOpen={isEditModalOpen}
          onClose={handleEditModalClose}
        />

        <EventDetailsModal
          event={selectedEvent}
          isOpen={isDetailsModalOpen}
          onClose={handleDetailsModalClose}
        />
      </div>
    </div>
  );
};

export default Home;
