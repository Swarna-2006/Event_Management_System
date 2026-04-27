
import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, Calendar, Users, DollarSign } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { formatDistanceToNow } from 'date-fns';

interface Activity {
  id: string;
  type: 'event' | 'sponsor' | 'budget';
  title: string;
  created_at: string;
}

const RecentActivities = () => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchRecentActivities();
  }, []);

  const fetchRecentActivities = async () => {
    try {
      // Fetch recent events
      const { data: events } = await supabase
        .from('events')
        .select('id, title, created_at')
        .order('created_at', { ascending: false })
        .limit(3);

      // Fetch recent sponsors
      const { data: sponsors } = await supabase
        .from('sponsors')
        .select('id, company_name, created_at')
        .order('created_at', { ascending: false })
        .limit(3);

      // Fetch recent budget items
      const { data: budgetItems } = await supabase
        .from('budget')
        .select('id, description, created_at')
        .order('created_at', { ascending: false })
        .limit(3);

      // Combine and format activities
      const allActivities: Activity[] = [];

      events?.forEach(event => {
        allActivities.push({
          id: event.id,
          type: 'event',
          title: `${event.title} event added`,
          created_at: event.created_at
        });
      });

      sponsors?.forEach(sponsor => {
        allActivities.push({
          id: sponsor.id,
          type: 'sponsor',
          title: `${sponsor.company_name} sponsor added`,
          created_at: sponsor.created_at
        });
      });

      budgetItems?.forEach(item => {
        allActivities.push({
          id: item.id,
          type: 'budget',
          title: `Budget item: ${item.description || 'New item'} added`,
          created_at: item.created_at
        });
      });

      // Sort by created_at and take top 5
      allActivities.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      setActivities(allActivities.slice(0, 5));
    } catch (error) {
      console.error('Error fetching recent activities:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getActivityIcon = (type: Activity['type']) => {
    switch (type) {
      case 'event':
        return Calendar;
      case 'sponsor':
        return Users;
      case 'budget':
        return DollarSign;
      default:
        return TrendingUp;
    }
  };

  const getActivityColor = (type: Activity['type']) => {
    switch (type) {
      case 'event':
        return 'bg-primary';
      case 'sponsor':
        return 'bg-secondary';
      case 'budget':
        return 'bg-accent';
      default:
        return 'bg-primary';
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3].map((index) => (
              <div key={index} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <div className="w-2 h-2 bg-muted rounded-full flex-shrink-0"></div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">Loading...</p>
                  <p className="text-xs text-muted-foreground">Loading...</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {activities.length === 0 ? (
            <div className="text-center py-4">
              <p className="text-sm text-muted-foreground">No recent activities</p>
            </div>
          ) : (
            activities.map((activity) => {
              const Icon = getActivityIcon(activity.type);
              return (
                <div key={activity.id} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                  <div className={`w-2 h-2 ${getActivityColor(activity.type)} rounded-full flex-shrink-0`}></div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{activity.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default RecentActivities;
