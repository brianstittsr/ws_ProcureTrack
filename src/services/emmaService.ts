import axios from 'axios';
import { PlatformSolicitation, PlatformCredentials } from '../types/platforms';
import { SearchFilters } from '../types';

export class EmmaService {
  private static instance: EmmaService;
  
  public static getInstance(): EmmaService {
    if (!EmmaService.instance) {
      EmmaService.instance = new EmmaService();
    }
    return EmmaService.instance;
  }

  async login(credentials: PlatformCredentials): Promise<string | null> {
    try {
      // Emma login simulation - in production, this would handle actual authentication
      const loginData = {
        username: credentials.username,
        password: credentials.password
      };

      // Simulate login request to Emma
      console.log('Emma login attempt for:', credentials.username);
      
      // In production, this would make an actual request to Emma's login endpoint
      // const response = await axios.post('https://emma.msrb.org/api/login', loginData);
      // return response.data.sessionToken;
      
      // For now, return a mock session token
      return `emma_session_${Date.now()}`;
    } catch (error) {
      console.error('Emma login error:', error);
      return null;
    }
  }

  async searchSolicitations(
    filters: SearchFilters,
    credentials: PlatformCredentials | null
  ): Promise<PlatformSolicitation[]> {
    try {
      if (!credentials?.sessionToken) {
        console.warn('Emma requires authentication');
        return [];
      }

      // Emma search parameters
      const searchParams = this.buildEmmaSearchParams(filters);
      
      // In production, this would make actual requests to Emma's API
      console.log('Emma search with params:', searchParams);
      
      // Mock Emma solicitations for demonstration
      return this.getMockEmmaSolicitations(filters);
    } catch (error) {
      console.error('Emma search error:', error);
      return [];
    }
  }

  private buildEmmaSearchParams(filters: SearchFilters) {
    const params: any = {};
    
    if (filters.keyword) params.searchText = filters.keyword;
    if (filters.postedAfter) params.fromDate = filters.postedAfter;
    if (filters.postedBefore) params.toDate = filters.postedBefore;
    
    // Emma-specific parameters
    params.securityType = 'Municipal';
    params.includeActive = filters.active !== false;
    
    return params;
  }

  private getMockEmmaSolicitations(filters: SearchFilters): PlatformSolicitation[] {
    // Mock data for demonstration - in production, this would parse actual Emma data
    const mockSolicitations = [
      {
        id: 'emma_001',
        title: 'Municipal Bond Issuance - Infrastructure Development',
        description: 'Request for proposals for municipal bond underwriting services for city infrastructure projects including road improvements and utility upgrades.',
        agency: 'City of Springfield',
        office: 'Finance Department',
        postedDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        responseDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
        naicsCode: '523110',
        naicsDescription: 'Investment Banking and Securities Dealing',
        active: true,
        source: 'emma' as const,
        url: 'https://emma.msrb.org/IssueView/Details/emma_001',
        platformId: 'emma',
        platformName: 'Emma',
        submissionUrl: 'https://emma.msrb.org/SubmitProposal/emma_001',
        loginRequired: true,
        externalId: 'emma_001',
        bidDeadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
        estimatedValue: '$50,000,000',
        classificationCode: 'MUN-BOND',
        contactInfo: {
          name: 'Sarah Johnson',
          email: 'sjohnson@springfield.gov',
          phone: '(555) 123-4567'
        }
      },
      {
        id: 'emma_002',
        title: 'School District Bond Advisory Services',
        description: 'Seeking financial advisory services for upcoming school district bond issuance to fund new school construction and technology upgrades.',
        agency: 'Springfield School District',
        office: 'Business Services',
        postedDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        responseDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString(),
        naicsCode: '541611',
        naicsDescription: 'Administrative Management and General Management Consulting Services',
        active: true,
        source: 'emma' as const,
        url: 'https://emma.msrb.org/IssueView/Details/emma_002',
        platformId: 'emma',
        platformName: 'Emma',
        submissionUrl: 'https://emma.msrb.org/SubmitProposal/emma_002',
        loginRequired: true,
        externalId: 'emma_002',
        bidDeadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString(),
        estimatedValue: '$25,000,000',
        classificationCode: 'EDU-BOND',
        contactInfo: {
          name: 'Michael Chen',
          email: 'mchen@springfieldschools.edu',
          phone: '(555) 987-6543'
        }
      }
    ];

    // Filter based on search criteria
    return mockSolicitations.filter(solicitation => {
      if (filters.keyword) {
        const keyword = filters.keyword.toLowerCase();
        return solicitation.title.toLowerCase().includes(keyword) ||
               solicitation.description.toLowerCase().includes(keyword);
      }
      return true;
    });
  }

  async getSolicitationDetails(externalId: string, credentials: PlatformCredentials): Promise<PlatformSolicitation | null> {
    try {
      if (!credentials.sessionToken) {
        throw new Error('Authentication required');
      }

      // In production, fetch detailed solicitation data from Emma
      console.log('Fetching Emma solicitation details for:', externalId);
      
      // Return mock detailed data
      const mockSolicitations = this.getMockEmmaSolicitations({});
      return mockSolicitations.find(s => s.externalId === externalId) || null;
    } catch (error) {
      console.error('Error fetching Emma solicitation details:', error);
      return null;
    }
  }

  async submitResponse(
    externalId: string,
    responseData: any,
    credentials: PlatformCredentials
  ): Promise<boolean> {
    try {
      if (!credentials.sessionToken) {
        throw new Error('Authentication required');
      }

      // In production, submit response to Emma
      console.log('Submitting Emma response for:', externalId, responseData);
      
      // Simulate successful submission
      return true;
    } catch (error) {
      console.error('Error submitting Emma response:', error);
      return false;
    }
  }

  getDirectSubmissionUrl(externalId: string): string {
    return `https://emma.msrb.org/SubmitProposal/${externalId}`;
  }

  getLoginUrl(): string {
    return 'https://emma.msrb.org/Login';
  }
}
