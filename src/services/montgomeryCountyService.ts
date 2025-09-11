import axios from 'axios';
import { PlatformSolicitation, PlatformCredentials } from '../types/platforms';
import { SearchFilters } from '../types';

export class MontgomeryCountyService {
  private static instance: MontgomeryCountyService;
  
  public static getInstance(): MontgomeryCountyService {
    if (!MontgomeryCountyService.instance) {
      MontgomeryCountyService.instance = new MontgomeryCountyService();
    }
    return MontgomeryCountyService.instance;
  }

  async login(credentials: PlatformCredentials): Promise<string | null> {
    try {
      // Montgomery County vendor registration system login
      const loginData = {
        username: credentials.username,
        password: credentials.password
      };

      console.log('Montgomery County login attempt for:', credentials.username);
      
      // In production, this would authenticate with Montgomery County's CVRS system
      // const response = await axios.post('https://azex32.montgomerycountymd.gov/cvrs/api/login', loginData);
      // return response.data.sessionToken;
      
      return `montgomery_session_${Date.now()}`;
    } catch (error) {
      console.error('Montgomery County login error:', error);
      return null;
    }
  }

  async searchSolicitations(
    filters: SearchFilters,
    credentials: PlatformCredentials | null
  ): Promise<PlatformSolicitation[]> {
    try {
      const searchParams = this.buildMontgomerySearchParams(filters);
      console.log('Montgomery County search with params:', searchParams);
      
      // In production, this would scrape or use Montgomery County's procurement API
      return this.getMockMontgomerySolicitations(filters);
    } catch (error) {
      console.error('Montgomery County search error:', error);
      return [];
    }
  }

  private buildMontgomerySearchParams(filters: SearchFilters) {
    const params: any = {};
    
    if (filters.keyword) params.searchText = filters.keyword;
    if (filters.postedAfter) params.fromDate = filters.postedAfter;
    if (filters.postedBefore) params.toDate = filters.postedBefore;
    
    // Montgomery County specific parameters
    params.solicitationType = 'all'; // formal, informal, emergency
    params.status = filters.active !== false ? 'open' : 'all';
    
    return params;
  }

  private getMockMontgomerySolicitations(filters: SearchFilters): PlatformSolicitation[] {
    const mockSolicitations = [
      {
        id: 'montgomery_001',
        title: 'Enterprise Resource Planning (ERP) System Implementation',
        description: 'Montgomery County seeks qualified vendors for comprehensive ERP system implementation including financial management, human resources, and procurement modules with full integration capabilities.',
        agency: 'Montgomery County',
        office: 'Department of Technology and Enterprise Business Solutions',
        postedDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
        responseDate: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000).toISOString(),
        naicsCode: '541511',
        naicsDescription: 'Custom Computer Programming Services',
        active: true,
        source: 'montgomery' as const,
        url: 'https://www.montgomerycountymd.gov/PRO/solicitations/solicitation-details.html?id=montgomery_001',
        platformId: 'montgomery-county',
        platformName: 'Montgomery County MD',
        submissionUrl: 'https://azex32.montgomerycountymd.gov/cvrs/solicitation/montgomery_001',
        loginRequired: true,
        externalId: 'montgomery_001',
        bidDeadline: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000).toISOString(),
        estimatedValue: '$12,000,000',
        classificationCode: 'ERP-IMPL',
        contactInfo: {
          name: 'Karen Davis',
          email: 'karen.davis@montgomerycountymd.gov',
          phone: '(240) 777-2800'
        }
      },
      {
        id: 'montgomery_002',
        title: 'Network Security Infrastructure Upgrade',
        description: 'Request for proposals to upgrade network security infrastructure including firewalls, intrusion detection systems, and security monitoring tools for county-wide operations.',
        agency: 'Montgomery County',
        office: 'Department of Technology Services',
        postedDate: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(),
        responseDate: new Date(Date.now() + 22 * 24 * 60 * 60 * 1000).toISOString(),
        naicsCode: '541512',
        naicsDescription: 'Computer Systems Design Services',
        active: true,
        source: 'montgomery' as const,
        url: 'https://www.montgomerycountymd.gov/PRO/solicitations/solicitation-details.html?id=montgomery_002',
        platformId: 'montgomery-county',
        platformName: 'Montgomery County MD',
        submissionUrl: 'https://azex32.montgomerycountymd.gov/cvrs/solicitation/montgomery_002',
        loginRequired: true,
        externalId: 'montgomery_002',
        bidDeadline: new Date(Date.now() + 22 * 24 * 60 * 60 * 1000).toISOString(),
        estimatedValue: '$3,500,000',
        classificationCode: 'NET-SEC',
        contactInfo: {
          name: 'Michael Chang',
          email: 'michael.chang@montgomerycountymd.gov',
          phone: '(240) 777-2850'
        }
      },
      {
        id: 'montgomery_003',
        title: 'Data Analytics and Business Intelligence Platform',
        description: 'Montgomery County Department of Finance seeks vendors for implementation of comprehensive data analytics and business intelligence platform to support county-wide decision making and reporting.',
        agency: 'Montgomery County',
        office: 'Department of Finance',
        postedDate: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
        responseDate: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000).toISOString(),
        naicsCode: '541511',
        naicsDescription: 'Custom Computer Programming Services',
        active: true,
        source: 'montgomery' as const,
        url: 'https://www.montgomerycountymd.gov/PRO/solicitations/solicitation-details.html?id=montgomery_003',
        platformId: 'montgomery-county',
        platformName: 'Montgomery County MD',
        submissionUrl: 'https://azex32.montgomerycountymd.gov/cvrs/solicitation/montgomery_003',
        loginRequired: true,
        externalId: 'montgomery_003',
        bidDeadline: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000).toISOString(),
        estimatedValue: '$1,800,000',
        classificationCode: 'DATA-BI',
        contactInfo: {
          name: 'Susan Lee',
          email: 'susan.lee@montgomerycountymd.gov',
          phone: '(240) 777-8860'
        }
      },
      {
        id: 'montgomery_004',
        title: 'IT Staff Augmentation Services - Software Development',
        description: 'Seeking qualified IT professionals for staff augmentation including software developers, system analysts, and project managers to support various county technology initiatives.',
        agency: 'Montgomery County',
        office: 'Department of Technology and Enterprise Business Solutions',
        postedDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        responseDate: new Date(Date.now() + 19 * 24 * 60 * 60 * 1000).toISOString(),
        naicsCode: '541511',
        naicsDescription: 'Custom Computer Programming Services',
        active: true,
        source: 'montgomery' as const,
        url: 'https://www.montgomerycountymd.gov/PRO/solicitations/solicitation-details.html?id=montgomery_004',
        platformId: 'montgomery-county',
        platformName: 'Montgomery County MD',
        submissionUrl: 'https://azex32.montgomerycountymd.gov/cvrs/solicitation/montgomery_004',
        loginRequired: true,
        externalId: 'montgomery_004',
        bidDeadline: new Date(Date.now() + 19 * 24 * 60 * 60 * 1000).toISOString(),
        estimatedValue: '$2,400,000 annually',
        classificationCode: 'IT-STAFF',
        contactInfo: {
          name: 'Robert Martinez',
          email: 'robert.martinez@montgomerycountymd.gov',
          phone: '(240) 777-2825'
        }
      }
    ];

    return this.filterSolicitations(mockSolicitations, filters);
  }

  private filterSolicitations(solicitations: PlatformSolicitation[], filters: SearchFilters): PlatformSolicitation[] {
    return solicitations.filter(solicitation => {
      if (filters.keyword) {
        const keyword = filters.keyword.toLowerCase();
        const matchesKeyword = solicitation.title.toLowerCase().includes(keyword) ||
                              solicitation.description.toLowerCase().includes(keyword) ||
                              solicitation.office.toLowerCase().includes(keyword);
        if (!matchesKeyword) return false;
      }
      
      if (filters.naicsCode) {
        if (solicitation.naicsCode !== filters.naicsCode) return false;
      }
      
      return true;
    });
  }

  async getSolicitationDetails(externalId: string, credentials: PlatformCredentials): Promise<PlatformSolicitation | null> {
    try {
      if (!credentials.sessionToken) {
        throw new Error('Authentication required');
      }

      console.log('Fetching Montgomery County solicitation details for:', externalId);
      
      const mockSolicitations = this.getMockMontgomerySolicitations({});
      return mockSolicitations.find(s => s.externalId === externalId) || null;
    } catch (error) {
      console.error('Error fetching Montgomery County solicitation details:', error);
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

      console.log('Submitting Montgomery County response for:', externalId, responseData);
      
      // In production, this would submit through the CVRS system
      return true;
    } catch (error) {
      console.error('Error submitting Montgomery County response:', error);
      return false;
    }
  }

  getDirectSubmissionUrl(externalId: string): string {
    return `https://azex32.montgomerycountymd.gov/cvrs/solicitation/${externalId}`;
  }

  getLoginUrl(): string {
    return 'https://azex32.montgomerycountymd.gov/cvrs';
  }

  // Montgomery County specific methods
  async getDepartmentList(): Promise<string[]> {
    return [
      'Department of Technology and Enterprise Business Solutions',
      'Department of Finance',
      'Department of Transportation',
      'Department of Environmental Protection',
      'Department of Health and Human Services',
      'Department of Recreation',
      'Department of Public Works and Transportation',
      'Fire and Rescue Service'
    ];
  }

  async getSolicitationTypes(): Promise<string[]> {
    return [
      'Request for Proposals (RFP)',
      'Invitation for Bids (IFB)',
      'Request for Qualifications (RFQ)',
      'Sole Source',
      'Emergency Procurement',
      'Small Purchase',
      'Cooperative Purchase'
    ];
  }

  async getVendorRegistrationInfo(): Promise<any> {
    return {
      registrationUrl: 'https://azex32.montgomerycountymd.gov/cvrs',
      requirements: [
        'Valid business license',
        'Tax identification number',
        'Insurance certificates',
        'Financial statements (for large contracts)',
        'Minority/Women/Disadvantaged Business Enterprise certification (if applicable)'
      ],
      contacts: {
        procurement: {
          name: 'Procurement Office',
          email: 'procurement@montgomerycountymd.gov',
          phone: '(240) 777-2800'
        },
        vendor_registration: {
          name: 'Vendor Registration',
          email: 'vendorregistration@montgomerycountymd.gov',
          phone: '(240) 777-2810'
        }
      }
    };
  }
}
