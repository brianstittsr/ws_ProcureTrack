export interface Solicitation {
  id: string;
  title: string;
  description: string;
  agency: string;
  office: string;
  postedDate: string;
  responseDate: string;
  setAsideCode?: string;
  naicsCode: string;
  naicsDescription: string;
  classificationCode: string;
  active: boolean;
  award?: {
    date: string;
    amount: number;
    awardee: string;
  };
  pointOfContact?: {
    name: string;
    email: string;
    phone: string;
  };
  attachments?: Array<{
    name: string;
    url: string;
    type: string;
  }>;
  source: 'sam.gov' | 'dc.gov' | 'emma' | 'bonfire' | 'bidnet' | 'montgomery';
  url: string;
}

export interface SearchFilters {
  // Basic search
  keyword?: string;
  agency?: string;
  office?: string;
  
  // SAM.gov specific
  solNumber?: string;
  noticeId?: string;
  opportunityType?: string;
  
  // Common filters
  naicsCode?: string;
  postedAfter?: string;
  postedBefore?: string;
  responseAfter?: string;
  responseBefore?: string;
  postedFrom?: string; // Alias for postedAfter for SAM.gov API
  postedTo?: string;   // Alias for postedBefore for SAM.gov API
  
  // Status filters
  active?: boolean;
  activeOnly?: boolean; // SAM.gov specific
  
  // Set-aside filters
  setAside?: string;
  setAsideCode?: string; // SAM.gov specific
  
  // Source filtering
  source?: 'sam.gov' | 'dc.gov' | 'both' | 'sam.gov/entity';
  
  // Pagination
  page?: number;
  limit?: number;
}

export interface SearchResult {
  solicitations: Solicitation[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
}

export interface DashboardStats {
  totalSolicitations: number;
  activeSolicitations: number;
  itSolicitations: number;
  recentSolicitations: number;
  averageResponseTime: number;
}

export interface User {
  uid: string;
  email: string;
  displayName?: string;
  savedSearches: SavedSearch[];
  preferences: UserPreferences;
}

export interface SavedSearch {
  id: string;
  name: string;
  filters: SearchFilters;
  createdAt: string;
  lastRun?: string;
  alertEnabled: boolean;
}

export interface UserPreferences {
  emailAlerts: boolean;
  defaultSource: 'sam.gov' | 'dc.gov' | 'both';
  itemsPerPage: number;
  theme: 'light' | 'dark';
}
