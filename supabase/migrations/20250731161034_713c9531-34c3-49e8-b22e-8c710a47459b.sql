
-- Create a table for collaborations
CREATE TABLE public.collaborations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  event_name TEXT NOT NULL,
  company_name TEXT NOT NULL,
  collaboration_type TEXT NOT NULL,
  has_mou BOOLEAN NOT NULL DEFAULT false,
  purpose TEXT,
  proof_file_url TEXT,
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add Row Level Security (RLS)
ALTER TABLE public.collaborations ENABLE ROW LEVEL SECURITY;

-- Create policies for RLS
CREATE POLICY "Anyone can view collaborations" 
  ON public.collaborations 
  FOR SELECT 
  USING (true);

CREATE POLICY "Authenticated users can create collaborations" 
  ON public.collaborations 
  FOR INSERT 
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update their own collaborations" 
  ON public.collaborations 
  FOR UPDATE 
  USING (auth.uid() = created_by);

CREATE POLICY "Users can delete their own collaborations" 
  ON public.collaborations 
  FOR DELETE 
  USING (auth.uid() = created_by);
