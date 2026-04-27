import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { HandHeart } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { useSponsors } from '@/hooks/useSponsors';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/utils/supabaseClient';
import type { Database } from '@/types/database';

type Sponsor = Database['public']['Tables']['sponsors']['Row'];

const Sponsors = () => {
  const { sponsors: fetchedSponsors, isLoading: sponsorsLoading } = useSponsors();
  const [sponsorsList, setSponsorsList] = useState<Sponsor[]>([]);
  const [uploadedProofs, setUploadedProofs] = useState<{ [key: string]: File | null }>({});
  const [uploadStatus, setUploadStatus] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (fetchedSponsors) {
      setSponsorsList(fetchedSponsors);
    }
  }, [fetchedSponsors]);

  const handleFileChange = (sponsorId: string, file: File | null) => {
    if (file && file.type !== 'application/pdf') {
      alert('Only PDF files are allowed');
      return;
    }
    setUploadedProofs(prev => ({ ...prev, [sponsorId]: file }));
  };

  const handleUploadToSupabase = async (sponsorId: string) => {
    const file = uploadedProofs[sponsorId];
    if (!file) {
      alert('Please select a PDF first.');
      return;
    }

    const filePath = `sponsor-proofs/${sponsorId}-${Date.now()}-${file.name}`;
    setUploadStatus(prev => ({ ...prev, [sponsorId]: 'Uploading to storage...' }));

    const { error: uploadError } = await supabase.storage
      .from('sponsors')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true,
        contentType: 'application/pdf'
      });

    if (uploadError) {
      console.error('Storage Upload Error:', uploadError);
      setUploadStatus(prev => ({ ...prev, [sponsorId]: `Upload failed: ${uploadError.message}` }));
      return;
    }

    const { data: publicUrlData } = supabase.storage.from('sponsors').getPublicUrl(filePath);
    const publicUrl = publicUrlData?.publicUrl || '';

    if (!publicUrl) {
      console.error('Error retrieving public URL for file:', filePath);
      setUploadStatus(prev => ({ ...prev, [sponsorId]: 'Failed to get public URL' }));
      return;
    }

    setUploadStatus(prev => ({ ...prev, [sponsorId]: 'Saving URL to database...' }));

    const { error: dbError } = await supabase
      .from('sponsors')
      .update({ proof_file_path: publicUrl })
      .eq('id', sponsorId);

    if (dbError) {
      console.error('DB Update Error:', dbError);
      setUploadStatus(prev => ({ ...prev, [sponsorId]: `DB update failed: ${dbError.message}` }));
      return;
    }

    setSponsorsList(prev =>
      prev.map(s => (s.id === sponsorId ? { ...s, proof_file_path: publicUrl } : s))
    );

    setUploadStatus(prev => ({ ...prev, [sponsorId]: 'Uploaded & saved successfully' }));
  };

  const handleRemoveProof = async (sponsorId: string) => {
    const sponsor = sponsorsList.find(s => s.id === sponsorId);
    if (!sponsor || !sponsor.proof_file_path) return;

    // Extract file path from the public URL
    const filePath = sponsor.proof_file_path.split('/').slice(-1)[0];
    const fullStoragePath = `sponsor-proofs/${filePath}`;

    setUploadStatus(prev => ({ ...prev, [sponsorId]: 'Removing proof...' }));

    // 1. Delete from storage
    const { error: storageError } = await supabase.storage
      .from('sponsors')
      .remove([fullStoragePath]);

    if (storageError) {
      console.error('Storage Delete Error:', storageError);
      setUploadStatus(prev => ({ ...prev, [sponsorId]: `Remove failed: ${storageError.message}` }));
      return;
    }

    // 2. Set proof_file_path to null in DB
    const { error: dbError } = await supabase
      .from('sponsors')
      .update({ proof_file_path: null })
      .eq('id', sponsorId);

    if (dbError) {
      console.error('DB Update Error:', dbError);
      setUploadStatus(prev => ({ ...prev, [sponsorId]: `DB update failed: ${dbError.message}` }));
      return;
    }

    // 3. Update UI immediately
    setSponsorsList(prev =>
      prev.map(s => (s.id === sponsorId ? { ...s, proof_file_path: null } : s))
    );

    setUploadStatus(prev => ({ ...prev, [sponsorId]: 'Proof removed successfully' }));
  };

  if (sponsorsLoading) {
    return (
      <div className="p-4">
        <Navbar />
        <Skeleton className="w-full h-40" />
      </div>
    );
  }

  return (
    <div className="p-4">
      <Navbar />
      <h1 className="text-3xl font-bold mb-6 flex items-center">
        <HandHeart className="mr-2" /> Sponsors
      </h1>

      {sponsorsList && sponsorsList.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sponsorsList.map((sponsor: Sponsor) => (
            <Card key={sponsor.id}>
              <CardHeader>
                <CardTitle>{sponsor.company_name}</CardTitle>
              </CardHeader>
              <CardContent>
                <p>Event: {sponsor.event_sponsored}</p>
                <p>Date: {sponsor.date ? new Date(sponsor.date).toLocaleDateString() : 'N/A'}</p>
                <p>Type: {sponsor.type}</p>

                <label htmlFor={`proof-upload-${sponsor.id}`} className="block mb-1 font-medium">
                  Upload PDF Proof
                </label>
                <input
                  id={`proof-upload-${sponsor.id}`}
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => handleFileChange(sponsor.id, e.target.files?.[0] || null)}
                />

                <button
                  className="mt-2 px-4 py-1 bg-blue-500 text-white rounded"
                  onClick={() => handleUploadToSupabase(sponsor.id)}
                  disabled={uploadStatus[sponsor.id] === 'Uploading to storage...'}
                >
                  Upload Proof
                </button>

                {uploadStatus[sponsor.id] && (
                  <p className="mt-2">{uploadStatus[sponsor.id]}</p>
                )}

                {sponsor.proof_file_path ? (
                  <div className="mt-4">
                    <iframe
                      src={sponsor.proof_file_path}
                      width="100%"
                      height="300px"
                      title={`Proof for ${sponsor.company_name}`}
                    />
                    <div className="flex gap-2 mt-2">
                      <a
                        href={sponsor.proof_file_path}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 underline"
                      >
                        Download PDF
                      </a>
                      <button
                        className="px-3 py-1 bg-red-500 text-white rounded"
                        onClick={() => handleRemoveProof(sponsor.id)}
                      >
                        Remove Proof
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="mt-4 text-gray-500">No proof uploaded yet.</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <p>No sponsors found.</p>
      )}
    </div>
  );
};

export default Sponsors;
