import React, { useState } from 'react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, Download, FileText, Check, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

import { useToast } from '@/hooks/use-toast';
import Navbar from '@/components/Navbar';
import EventForm from '@/components/EventForm';
import { useEvents } from '@/hooks/useEvents';

// Import PapaParse for CSV parsing
import Papa from 'papaparse';

const Dashboard = () => {

  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const { toast } = useToast();
  const { createEvent } = useEvents();

  // Handle file input change
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files && e.target.files[0];
    if (selectedFile && selectedFile.type === 'text/csv') {
      setFile(selectedFile);
    } else {
      toast({
        title: "Invalid File",
        description: "Please select a CSV file",
        variant: "destructive",
      });
      setFile(null);
    }
  };

  // Format the date from DD-MM-YY or DD-MM-YYYY to YYYY-MM-DD
  const formatCSVDate = (dateStr: string) => {
    // Example: 10-09-25 -> 2025-09-10
    // Handles 2-digit or 4-digit year
    const parts = dateStr.split('-');

    if (parts.length !== 3) return '';

    let year = parts[2];
    if (year.length === 2) {
      // Assume 20xx for simplicity, adjust as needed
      year = '20' + year;
    }
    return `${year}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
  };

  // Handle CSV upload
  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async function(results: Papa.ParseResult<any>) {
        try {
          const eventsData = results.data.map((row: any) => ({
            title: row['title'],
            description: row['description'],
            category: row['category'],
            venue: row['venue'],
            date: formatCSVDate(row['date']),
            semester: row['semester'],
            faculty_name: row['faculty_name'],
            department: row['department'],
            sponsors: row['sponsors'],
            type: row['type'],
            collaborators: row['collaborators'],
          }));

          // Upload each event one by one
          for (const event of eventsData) {
            // Only insert if required fields are present
            if (event.title && event.date) {
              await createEvent.mutateAsync(event);
            }
          }

          toast({
            title: "Upload Successful",
            description: `Events have been imported successfully`,
          });
        } catch (err: any) {
          toast({
            title: "Upload Failed",
            description: err.message || "An error occurred while uploading events",
            variant: "destructive",
          });
        } finally {
          setIsUploading(false);
          setFile(null);
        }
      },
      error: (err) => {
        toast({
          title: "Parsing Error",
          description: "Could not read CSV file",
          variant: "destructive",
        });
        setIsUploading(false);
      },
    });
  };

  // Download current template (matches your CSV structure!)
  const downloadTemplate = () => {
    const csvContent =
      "title,description,category,venue,date,semester,faculty_name,department,sponsors,type,collaborators\n" +
      "AI Workshop,A workshop on Artificial Intelligence basics.,Workshop,Auditorium A,10-09-25,odd,Dr. S. Kumar,Computer Science,TechCorp,Technical,ABC Technologies\n" +
      "Design Thinking Seminar,Seminar focusing on design thinking methods.,Seminar,Room B204,05-10-25,even,Prof. L. Mehta,Information Technology,InnovateX,Non-Technical,XYZ Solutions";
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "event_template.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Handle single event submit (manual form)
  const handleEventSubmit = async (data: any) => {
    await createEvent.mutateAsync(data);
  };

  return (
    <>
      <Navbar />
      <div className="container mx-auto py-10 px-4 bg-gray-50 min-h-screen">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>
                <Calendar className="inline mb-1 mr-2" /> Create Event
              </CardTitle>
              <div className="text-muted-foreground">Add a new event to the college event management system</div>
            </CardHeader>
            <CardContent>
              <EventForm onSubmit={handleEventSubmit} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>
                <Upload className="inline mb-1 mr-2" /> Bulk Upload
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-4">
                <Label htmlFor="upload-csv" className="font-semibold">Choose CSV File</Label>
                <Input
                  id="upload-csv"
                  type="file"
                  accept=".csv"
                  onChange={handleFileChange}
                  disabled={isUploading}
                />
                {file && (
                  <div className="flex items-center gap-2">
                    <FileText className="mr-1 h-4 w-4" />
                    <span>{file.name}</span>
                  </div>
                )}
                <Button
                  onClick={handleUpload}
                  disabled={!file || isUploading}
                  className="w-fit"
                >
                  {isUploading ? (
                    <>
                      <Upload className="inline h-4 w-4 mr-1 animate-spin" /> Uploading...
                    </>
                  ) : (
                    <>
                      <Check className="inline h-4 w-4 mr-1" /> Upload Events
                    </>
                  )}
                </Button>
                <Button variant="outline" onClick={downloadTemplate}>
                  <Download className="inline h-4 w-4 mr-1" /> Download Template
                </Button>
                <div className="mt-4">
                  <h4 className="font-bold mb-2">CSV Format Guide</h4>
                  <div className="text-sm">
                    <div>
                      <span className="font-semibold">Required Columns:</span>
                      <ul className="ml-4 list-disc">
                        <li>title</li>
                        <li>description</li>
                        <li>category</li>
                        <li>venue</li>
                        <li>date <span className="text-xs">(DD-MM-YY or DD-MM-YYYY)</span></li>
                        <li>semester</li>
                        <li>faculty_name</li>
                        <li>department</li>
                        <li>sponsors</li>
                        <li>type</li>
                        <li>collaborators</li>
                      </ul>
                    </div>
                    <div className="mt-2">
                      <span className="font-semibold">Format Guidelines:</span>
                      <ul className="ml-4 list-disc">
                        <li>Comma-separated values</li>
                        <li>Headers in first row</li>
                        <li>Date format: <span className="font-mono">DD-MM-YY</span> or <span className="font-mono">DD-MM-YYYY</span></li>
                        <li>Category examples: Student, Faculty, Both</li>
                        <li>Type examples: Workshop, Seminar, Competition, Cultural, Sports</li>
                        <li>Semester: odd, even, etc.</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>       
    </>
  );
};

export default Dashboard;
