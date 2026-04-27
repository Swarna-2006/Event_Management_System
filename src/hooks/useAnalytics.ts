import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useEvents } from '@/hooks/useEvents';
import { useBudget } from '@/hooks/useBudget';
import { useSponsors } from '@/hooks/useSponsors';

export const useAnalytics = () => {
  const { events } = useEvents();
  const { budgetItems } = useBudget();
  const { sponsors } = useSponsors();

  const analyticsData = useQuery({
    queryKey: ['analytics', events, budgetItems, sponsors],
    queryFn: () => {
      if (!events || !budgetItems || !sponsors) return null;

      // Events per department
      const departmentCounts = events.reduce((acc, event) => {
        const dept = event.department || 'Unknown';
        acc[dept] = (acc[dept] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const eventsPerDepartment = Object.entries(departmentCounts).map(([name, eventCount]) => {
        // Calculate budget per department
        const deptEvents = events.filter(e => e.department === name);
        const deptBudget = deptEvents.reduce((total, event) => {
          const eventBudgets = budgetItems.filter(item => 
            item.description?.split(' - ')[0] === event.title
          );
          return total + eventBudgets.reduce((sum, item) => sum + Number(item.amount || 0), 0);
        }, 0);
        
        return { name, events: eventCount, budget: deptBudget };
      });

      // Events by type
      const typeCounts = events.reduce((acc, event) => {
        const type = event.type || 'unknown';
        acc[type] = (acc[type] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const eventsByType = Object.entries(typeCounts).map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value,
        color: getTypeColor(name)
      }));

      // Budget vs Actual by category
      const categorySpending = budgetItems.reduce((acc, item) => {
        const category = item.category || 'Other';
        if (!acc[category]) {
          acc[category] = { budget: 0, actual: 0 };
        }
        acc[category].actual += Number(item.amount || 0);
        return acc;
      }, {} as Record<string, { budget: number; actual: number }>);

      // Set realistic budget targets (1.2x actual spending)
      Object.keys(categorySpending).forEach(category => {
        categorySpending[category].budget = Math.ceil(categorySpending[category].actual * 1.2);
      });

      const budgetVsActual = Object.entries(categorySpending).map(([category, data]) => ({
        category,
        budget: data.budget,
        actual: data.actual
      }));

      // Events per year (based on created dates)
      const yearCounts = events.reduce((acc, event) => {
        const year = new Date(event.date).getFullYear().toString(); // ✅ only use event.date
        acc[year] = (acc[year] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);


      const eventsPerYear = Object.entries(yearCounts)
        .sort(([a], [b]) => parseInt(a) - parseInt(b))
        .map(([year, events]) => ({ year, events }));

      // Calculate totals
      const totalEvents = events.length;
      const totalBudget = budgetItems.reduce((sum, item) => sum + Number(item.amount || 0), 0);
      const activeSponsors = sponsors.length;
      const currentMonth = new Date().getMonth() + 1;
      const currentYear = new Date().getFullYear();
      const thisMonthEvents = events.filter(event => {
        const eventDate = new Date(event.date);
        return eventDate.getMonth() + 1 === currentMonth && eventDate.getFullYear() === currentYear;
      }).length;
      
      // Calculate success rate (completed events / total events)
      const completedEvents = events.filter(event => event.status === 'completed').length;
      const successRate = totalEvents > 0 ? Math.round((completedEvents / totalEvents) * 100) : 0;

      return {
        eventsPerDepartment,
        eventsByType,
        budgetVsActual,
        eventsPerYear,
        summary: {
          totalEvents,
          totalBudget,
          activeSponsors,
          thisMonthEvents,
          successRate
        }
      };
    },
    enabled: !!events && !!budgetItems && !!sponsors
  });

  return {
    data: analyticsData.data,
    isLoading: analyticsData.isLoading,
    error: analyticsData.error
  };
};

const getTypeColor = (type: string): string => {
  switch (type) {
    case 'technical':
      return '#8884d8';
    case 'cultural':
      return '#82ca9d';
    case 'sports':
      return '#ffc658';
    case 'academic':
      return '#ff7300';
    case 'workshop':
      return '#00ff00';
    default:
      return '#999999';
  }
};
