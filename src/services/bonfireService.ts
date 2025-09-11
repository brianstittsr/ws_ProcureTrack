import axios from 'axios';
import { PlatformSolicitation, PlatformCredentials } from '../types/platforms';
import { SearchFilters } from '../types';

export class BonfireService {
  private static instance: BonfireService;
  
  public static getInstance(): BonfireService {
    if (!BonfireService.instance) {
      BonfireService.instance = new BonfireService();
    }
    return BonfireService.instance;
  }

  async login(baseUrl: string, credentials: PlatformCredentials): Promise<string | null> {
    try {
      const loginData = {
        username: credentials.username,
        password: credentials.password
      };

      console.log(`Bonfire login attempt for ${baseUrl}:`, credentials.username);
      
      // In production, this would make actual login requests to Bonfire platforms
      // const response = await axios.post(`${baseUrl}/api/login`, loginData);
      // return response.data.sessionToken;
      
      return `bonfire_session_${baseUrl.split('.')[0]}_${Date.now()}`;
    } catch (error) {
      console.error('Bonfire login error:', error);
      return null;
    }
  }

  async searchSolicitations(
    baseUrl: string,
    filters: SearchFilters,
    credentials: PlatformCredentials | null
  ): Promise<PlatformSolicitation[]> {
    try {
      if (!credentials?.sessionToken) {
        console.warn('Bonfire requires authentication');
        return [];
      }

      const searchParams = this.buildBonfireSearchParams(filters);
      console.log(`Bonfire search on ${baseUrl} with params:`, searchParams);
      
      // Return mock data based on the platform
      if (baseUrl.includes('ccsd')) {
        return this.getMockCCSDSolicitations(filters);
      } else if (baseUrl.includes('mdcourts')) {
        return this.getMockMDCourtsSolicitations(filters);
      }
      
      return [];
    } catch (error) {
      console.error('Bonfire search error:', error);
      return [];
    }
  }

  private buildBonfireSearchParams(filters: SearchFilters) {
    const params: any = {};
    
    if (filters.keyword) params.q = filters.keyword;
    if (filters.postedAfter) params.posted_after = filters.postedAfter;
    if (filters.postedBefore) params.posted_before = filters.postedBefore;
    if (filters.active !== undefined) params.status = filters.active ? 'open' : 'closed';
    
    return params;
  }

  private getMockCCSDSolicitations(filters: SearchFilters): PlatformSolicitation[] {
    const mockSolicitations = [
      {
        id: 'ccsd_001',
        title: 'Technology Infrastructure Upgrade - Network Equipment',
        description: 'Clark County School District seeks vendors for comprehensive network infrastructure upgrade including switches, routers, wireless access points, and related equipment for 350+ schools.',
        agency: 'Clark County School District',
        office: 'Information Technology Services',
        postedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        responseDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString(),
        naicsCode: '541512',
        naicsDescription: 'Computer Systems Design Services',
        active: true,
        source: 'bonfire' as const,
        url: 'https://ccsd.bonfirehub.com/portal/solicitations/ccsd_001',
        platformId: 'ccsd-bonfire',
        platformName: 'CCSD Bonfire Hub',
        submissionUrl: 'https://ccsd.bonfirehub.com/portal/solicitations/ccsd_001/submit',
        loginRequired: true,
        externalId: 'ccsd_001',
        bidDeadline: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString(),
        estimatedValue: '$15,000,000',
        classificationCode: 'IT-INFRA',
        contactInfo: {
          name: 'Jennifer Martinez',
          email: 'jennifer.martinez@nv.ccsd.net',
          phone: '(702) 799-5011'
        }
      },
      {
        id: 'ccsd_002',
        title: 'Student Information System Software License Renewal',
        description: 'Renewal of enterprise student information system software licenses and support services for the 2024-2025 school year serving 320,000+ students.',
        agency: 'Clark County School District',
        office: 'Student Information Systems',
        postedDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        responseDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        naicsCode: '541511',
        naicsDescription: 'Custom Computer Programming Services',
        active: true,
        source: 'bonfire' as const,
        url: 'https://ccsd.bonfirehub.com/portal/solicitations/ccsd_002',
        platformId: 'ccsd-bonfire',
        platformName: 'CCSD Bonfire Hub',
        submissionUrl: 'https://ccsd.bonfirehub.com/portal/solicitations/ccsd_002/submit',
        loginRequired: true,
        externalId: 'ccsd_002',
        bidDeadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        estimatedValue: '$2,500,000',
        classificationCode: 'SW-LIC',
        contactInfo: {
          name: 'Robert Kim',
          email: 'robert.kim@nv.ccsd.net',
          phone: '(702) 799-5025'
        }
      }
    ];

    return this.filterSolicitations(mockSolicitations, filters);
  }

  private getMockMDCourtsSolicitations(filters: SearchFilters): PlatformSolicitation[] {
    const mockSolicitations = [
      {
        id: 'mdcourts_001',
        title: 'Case Management System Modernization',
        description: 'Maryland Courts seeking vendors for comprehensive case management system modernization including software development, data migration, and training services.',
        agency: 'Maryland Judiciary',
        office: 'Administrative Office of the Courts',
        postedDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        responseDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        naicsCode: '541511',
        naicsDescription: 'Custom Computer Programming Services',
        active: true,
        source: 'bonfire' as const,
        url: 'https://mdcourts.bonfirehub.com/portal/solicitations/mdcourts_001',
        platformId: 'md-courts-bonfire',
        platformName: 'MD Courts Bonfire Hub',
        submissionUrl: 'https://mdcourts.bonfirehub.com/portal/solicitations/mdcourts_001/submit',
        loginRequired: true,
        externalId: 'mdcourts_001',
        bidDeadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        estimatedValue: '$8,500,000',
        classificationCode: 'CMS-MOD',
        contactInfo: {
          name: 'Patricia Williams',
          email: 'patricia.williams@mdcourts.gov',
          phone: '(410) 260-1400'
        }
      },
      {
        id: 'mdcourts_002',
        title: 'Cybersecurity Assessment and Implementation Services',
        description: 'Request for cybersecurity assessment, vulnerability testing, and security implementation services for Maryland court systems statewide.',
        agency: 'Maryland Judiciary',
        office: 'Information Technology Division',
        postedDate: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
        responseDate: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000).toISOString(),
        naicsCode: '541512',
        naicsDescription: 'Computer Systems Design Services',
        active: true,
        source: 'bonfire' as const,
        url: 'https://mdcourts.bonfirehub.com/portal/solicitations/mdcourts_002',
        platformId: 'md-courts-bonfire',
        platformName: 'MD Courts Bonfire Hub',
        submissionUrl: 'https://mdcourts.bonfirehub.com/portal/solicitations/mdcourts_002/submit',
        loginRequired: true,
        externalId: 'mdcourts_002',
        bidDeadline: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000).toISOString(),
        estimatedValue: '$1,200,000',
        classificationCode: 'CYBER-SEC',
        contactInfo: {
          name: 'David Thompson',
          email: 'david.thompson@mdcourts.gov',
          phone: '(410) 260-1425'
        }
      }
    ];

    return this.filterSolicitations(mockSolicitations, filters);
  }

  private filterSolicitations(solicitations: PlatformSolicitation[], filters: SearchFilters): PlatformSolicitation[] {
    return solicitations.filter(solicitation => {
      if (filters.keyword) {
        const keyword = filters.keyword.toLowerCase();
        return solicitation.title.toLowerCase().includes(keyword) ||
               solicitation.description.toLowerCase().includes(keyword);
      }
      return true;
    });
  }

  async getSolicitationDetails(
    baseUrl: string,
    externalId: string,
    credentials: PlatformCredentials
  ): Promise<PlatformSolicitation | null> {
    try {
      if (!credentials.sessionToken) {
        throw new Error('Authentication required');
      }

      console.log(`Fetching Bonfire solicitation details from ${baseUrl} for:`, externalId);
      
      // Return mock detailed data based on platform
      const mockSolicitations = baseUrl.includes('ccsd') 
        ? this.getMockCCSDSolicitations({})
        : this.getMockMDCourtsSolicitations({});
        
      return mockSolicitations.find(s => s.externalId === externalId) || null;
    } catch (error) {
      console.error('Error fetching Bonfire solicitation details:', error);
      return null;
    }
  }

  async submitResponse(
    baseUrl: string,
    externalId: string,
    responseData: any,
    credentials: PlatformCredentials
  ): Promise<boolean> {
    try {
      if (!credentials.sessionToken) {
        throw new Error('Authentication required');
      }

      console.log(`Submitting Bonfire response to ${baseUrl} for:`, externalId, responseData);
      
      // Simulate successful submission
      return true;
    } catch (error) {
      console.error('Error submitting Bonfire response:', error);
      return false;
    }
  }

  getDirectSubmissionUrl(baseUrl: string, externalId: string): string {
    return `${baseUrl}/portal/solicitations/${externalId}/submit`;
  }

  getLoginUrl(baseUrl: string): string {
    return `${baseUrl}/login`;
  }
}
