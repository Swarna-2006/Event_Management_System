import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Navbar from '@/components/Navbar';
import CollaborationForm from '@/components/CollaborationForm';
import CollaborationTable from '@/components/CollaborationTable';

const Collaboration = () => {
  const [showForm, setShowForm] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleFormSuccess = () => {
    setRefreshTrigger(prev => prev + 1);
    setShowForm(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Collaboration</h1>
          <p className="text-muted-foreground">Manage collaborations with companies and organizations</p>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-xl">All Collaborations</CardTitle>
          </CardHeader>
          <CardContent>
            <CollaborationTable refreshTrigger={refreshTrigger} />
          </CardContent>
        </Card>

        {showForm && (
          <CollaborationForm
            onClose={() => setShowForm(false)}
            onSuccess={handleFormSuccess}
          />
        )}
      </div>
    </div>
  );
};

export default Collaboration;