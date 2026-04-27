
// Database type definitions
export interface Database {
  public: {
    Tables: {
      events: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          date: string;
          time: string;
          venue: string;
          category: 'student' | 'faculty' | 'both';
          type: 'workshop' | 'seminar' | 'competition' | 'cultural' | 'sports';
          status: 'upcoming' | 'ongoing' | 'completed';
          department: string | null;
          faculty_name: string | null;
          semester: 'even' | 'odd' | null;
          sponsors: string | null;
          collaborators: string | null;
          created_by: string | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string | null;
          date: string;
          time: string;
          venue: string;
          category: 'student' | 'faculty' | 'both';
          type: 'workshop' | 'seminar' | 'competition' | 'cultural' | 'sports';
          status?: 'upcoming' | 'ongoing' | 'completed';
          department?: string | null;
          faculty_name?: string | null;
          semester?: 'even' | 'odd' | null;
          sponsors?: string | null;
          collaborators?: string | null;
          created_by?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string | null;
          date?: string;
          time?: string;
          venue?: string;
          category?: 'student' | 'faculty' | 'both';
          type?: 'workshop' | 'seminar' | 'competition' | 'cultural' | 'sports';
          status?: 'upcoming' | 'ongoing' | 'completed';
          department?: string | null;
          faculty_name?: string | null;
          semester?: 'even' | 'odd' | null;
          sponsors?: string | null;
          collaborators?: string | null;
          created_by?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
      };
      budget: {
        Row: {
          id: string;
          category: string; // Changed from enum to string to support dynamic categories
          amount: number;
          description: string | null;
          event_id: string | null;
          created_by: string | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          category: string; // Changed from enum to string to support dynamic categories
          amount: number;
          description?: string | null;
          event_id?: string | null;
          created_by?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          category?: string; // Changed from enum to string to support dynamic categories
          amount?: number;
          description?: string | null;
          event_id?: string | null;
          created_by?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
      };
      sponsors: {
        Row: {
          id: string;
          company_name: string;
          event_sponsored: string;
          department: string | null;
          date: string;
          amount: number;
          type: 'platinum' | 'gold' | 'silver';
          goodies_count: number | null;
          goodies_list: string | null;
          proof_file_path: string | null;
          created_by: string | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          company_name: string;
          event_sponsored: string;
          department?: string | null;
          date: string;
          amount: number;
          type: 'platinum' | 'gold' | 'silver';
          goodies_count?: number | null;
          goodies_list?: string | null;
          proof_file_url?: string | null;
          created_by?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          company_name?: string;
          event_sponsored?: string;
          department?: string | null;
          date?: string;
          amount?: number;
          type?: 'platinum' | 'gold' | 'silver';
          goodies_count?: number | null;
          goodies_list?: string | null;
          proof_file_url?: string | null;
          created_by?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
      };
    };
  };
}
