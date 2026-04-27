import React, { useState, useMemo } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent
} from '@/components/ui/chart';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
  Cell
} from 'recharts';
import { BarChart3, Download, Filter, TrendingUp } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import Navbar from '@/components/Navbar';
import { useAnalytics } from '@/hooks/useAnalytics';
import * as XLSX from 'xlsx';

const departmentColors = [
  '#8884d8', '#82ca9d', '#ffc658', '#ff7f50',
  '#a29bfe', '#fd79a8', '#00cec9', '#fab1a0'
];

const Analytics = () => {
  const { data: analyticsData, isLoading, error } = useAnalytics();

  const [filters, setFilters] = useState({
    department: 'all',
    semester: 'all'
  });

  const chartConfig = {
    events: {
      label: 'Events',
      color: 'hsl(var(--primary))'
    },
    budget: {
      label: 'Budget',
      color: 'hsl(var(--secondary))'
    },
    actual: {
      label: 'Actual',
      color: 'hsl(var(--accent))'
    }
  };

  const handleFilterChange = (field: string, value: string) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const generateReport = () => {
    const wb = XLSX.utils.book_new();
    const departmentSheet = XLSX.utils.json_to_sheet(filteredData.eventsPerDepartment);
    const yearSheet = XLSX.utils.json_to_sheet(analyticsData?.eventsPerYear || []);
    XLSX.utils.book_append_sheet(wb, departmentSheet, 'Events Per Department');
    XLSX.utils.book_append_sheet(wb, yearSheet, 'Events Per Year');
    XLSX.writeFile(wb, 'Analytics_Report.xlsx');
  };

  const filteredData = useMemo(() => {
    const departmentFilter = filters.department === 'all' ? null : filters.department;

    const eventsPerDepartment = analyticsData?.eventsPerDepartment || [];
    const eventsPerYearRaw = analyticsData?.eventsPerYear || [];

    const eventsPerYear = eventsPerYearRaw
      .map((item) => ({ ...item, year: Number(item.year) }))
      .sort((a, b) => a.year - b.year);

    const filteredDepartments = departmentFilter
      ? eventsPerDepartment.filter(
          (d) => d.name.toLowerCase().replace(/\s+/g, '-') === departmentFilter
        )
      : eventsPerDepartment;

    return {
      eventsPerDepartment: filteredDepartments,
      eventsPerYear
    };
  }, [analyticsData, filters]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Visual Analytics Dashboard
            </h1>
            <p className="text-muted-foreground">
              Analyze event data with interactive charts and reports
            </p>
          </div>
          <div className="grid grid-cols-1 gap-8">
            {[...Array(4)].map((_, i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-6 w-48 mx-auto" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-80 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !analyticsData) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Visual Analytics Dashboard
            </h1>
            <p className="text-muted-foreground">
              Analyze event data with interactive charts and reports
            </p>
          </div>
          <Card>
            <CardContent className="py-8">
              <div className="text-center">
                <p className="text-muted-foreground">
                  No data available for analytics. Please add some events, budget items, or sponsors first.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Visual Analytics Dashboard
          </h1>
          <p className="text-muted-foreground">
            Analyze event data with interactive charts and reports
          </p>
        </div>

        {/* Filters */}
        <Card className="mb-8">
          <CardHeader className="text-center">
            <CardTitle className="flex justify-center items-center gap-2">
              <Filter className="h-5 w-5" />
              Filters (for Bar Chart only)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row justify-center items-center gap-4">
              <Select
                value={filters.department}
                onValueChange={(value) => handleFilterChange('department', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {analyticsData.eventsPerDepartment.map((dept) => (
                    <SelectItem
                      key={dept.name}
                      value={dept.name.toLowerCase().replace(/\s+/g, '-')}
                    >
                      {dept.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button onClick={generateReport}>
                <Download className="h-4 w-4 mr-2" />
                Generate Report
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Events Per Department (Bar Chart) */}
        <Card className="mb-8">
          <CardHeader className="text-center">
            <CardTitle className="flex justify-center items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Events Per Department
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-80 w-full">
              <BarChart
                data={filteredData.eventsPerDepartment}
                width={window.innerWidth - 100}
                height={360}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="events">
                  {filteredData.eventsPerDepartment.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={departmentColors[index % departmentColors.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Events Per Year (Line Chart) */}
        <Card className="mb-8">
          <CardHeader className="text-center">
            <CardTitle className="flex justify-center items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Events Per Year
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-96 w-full">
              <LineChart
                data={filteredData.eventsPerYear}
                width={window.innerWidth - 100}
                height={360}
                margin={{ top: 20, right: 30, left: 40, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="year"
                  stroke="#444"
                  tick={{ fontSize: 12 }}
                  padding={{ left: 30, right: 30 }}
                />
                <YAxis
                  stroke="#444"
                  tick={{ fontSize: 12 }}
                  allowDecimals={false}
                  domain={['dataMin - 1', 'dataMax + 1']}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line
                  type="monotone"
                  dataKey="events"
                  stroke="#0984e3"
                  strokeWidth={3}
                  activeDot={{
                    r: 8,
                    stroke: '#0984e3',
                    strokeWidth: 2,
                    fill: '#fff'
                  }}
                />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Summary Stats */}
        <Card className="mt-8">
          <CardHeader className="text-center">
            <CardTitle>Summary Statistics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap justify-center gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-primary">
                  {analyticsData.summary.totalEvents}
                </div>
                <div className="text-sm text-muted-foreground">Total Events</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary">
                  ₹{analyticsData.summary.totalBudget.toLocaleString()}
                </div>
                <div className="text-sm text-muted-foreground">Total Budget</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary">
                  {analyticsData.summary.activeSponsors}
                </div>
                <div className="text-sm text-muted-foreground">Active Sponsors</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary">
                  {analyticsData.summary.thisMonthEvents}
                </div>
                <div className="text-sm text-muted-foreground">This Month</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Analytics;
