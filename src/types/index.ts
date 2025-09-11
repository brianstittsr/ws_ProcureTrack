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
  keyword?: string;
  agency?: string;
  naicsCode?: string;
  postedAfter?: string;
  postedBefore?: string;
  responseAfter?: string;
  responseBefore?: string;
  active?: boolean;
  setAside?: string;
  source?: 'sam.gov' | 'dc.gov' | 'both';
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
