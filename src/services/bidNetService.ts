import axios from 'axios';
import { PlatformSolicitation, PlatformCredentials } from '../types/platforms';
import { SearchFilters } from '../types';

export class BidNetService {
  private static instance: BidNetService;
  
  public static getInstance(): BidNetService {
    if (!BidNetService.instance) {
      BidNetService.instance = new BidNetService();
    }
    return BidNetService.instance;
  }

  async searchSolicitations(
    filters: SearchFilters,
    credentials?: PlatformCredentials | null
  ): Promise<PlatformSolicitation[]> {
    try {
      // BidNet Direct allows public access for basic searches
      const searchParams = this.buildBidNetSearchParams(filters);
      console.log('BidNet Direct search with params:', searchParams);
      
      // In production, this would scrape or use BidNet's API if available
      return this.getMockBidNetSolicitations(filters);
    } catch (error) {
      console.error('BidNet Direct search error:', error);
      return [];
    }
  }

  private buildBidNetSearchParams(filters: SearchFilters) {
    const params: any = {};
    
    if (filters.keyword) params.keywords = filters.keyword;
    if (filters.agency) params.agency = filters.agency;
    if (filters.postedAfter) params.posted_from = filters.postedAfter;
    if (filters.postedBefore) params.posted_to = filters.postedBefore;
    if (filters.naicsCode) params.naics = filters.naicsCode;
    
    // BidNet specific parameters
    params.status = filters.active !== false ? 'open' : 'all';
    params.location = 'all'; // Could be filtered by state/region
    
    return params;
  }

  private getMockBidNetSolicitations(filters: SearchFilters): PlatformSolicitation[] {
    const mockSolicitations = [
      {
        id: 'bidnet_001',
        title: 'IT Support Services - Multi-Year Contract',
        description: 'City of Phoenix seeks qualified vendors to provide comprehensive IT support services including help desk, network maintenance, and system administration for municipal operations.',
        agency: 'City of Phoenix',
        office: 'Information Technology Department',
        postedDate: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
        responseDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000).toISOString(),
        naicsCode: '541512',
        naicsDescription: 'Computer Systems Design Services',
        active: true,
        source: 'bidnet' as const,
        url: 'https://www.bidnetdirect.com/solicitation/bidnet_001',
        platformId: 'bidnet-direct',
        platformName: 'BidNet Direct',
        submissionUrl: 'https://www.bidnetdirect.com/solicitation/bidnet_001/submit',
        loginRequired: false,
        externalId: 'bidnet_001',
        bidDeadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000).toISOString(),
        estimatedValue: '$750,000 annually',
        classificationCode: 'IT-SUPP',
        contactInfo: {
          name: 'Lisa Rodriguez',
          email: 'lisa.rodriguez@phoenix.gov',
          phone: '(602) 262-6011'
        }
      },
      {
        id: 'bidnet_002',
        title: 'Cloud Infrastructure Migration Services',
        description: 'Harris County requires cloud migration services to transition legacy systems to modern cloud infrastructure including AWS/Azure implementation and data migration.',
        agency: 'Harris County',
        office: 'Information Technology Services',
        postedDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        responseDate: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000).toISOString(),
        naicsCode: '518210',
        naicsDescription: 'Data Processing, Hosting, and Related Services',
        active: true,
        source: 'bidnet' as const,
        url: 'https://www.bidnetdirect.com/solicitation/bidnet_002',
        platformId: 'bidnet-direct',
        platformName: 'BidNet Direct',
        submissionUrl: 'https://www.bidnetdirect.com/solicitation/bidnet_002/submit',
        loginRequired: false,
        externalId: 'bidnet_002',
        bidDeadline: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000).toISOString(),
        estimatedValue: '$2,100,000',
        classificationCode: 'CLOUD-MIG',
        contactInfo: {
          name: 'James Wilson',
          email: 'james.wilson@hctx.net',
          phone: '(713) 755-5000'
        }
      },
      {
        id: 'bidnet_003',
        title: 'Cybersecurity Consulting and Penetration Testing',
        description: 'State of Nevada Department of Administration seeks cybersecurity consulting services including vulnerability assessments, penetration testing, and security policy development.',
        agency: 'State of Nevada',
        office: 'Department of Administration',
        postedDate: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
        responseDate: new Date(Date.now() + 16 * 24 * 60 * 60 * 1000).toISOString(),
        naicsCode: '541690',
        naicsDescription: 'Other Scientific and Technical Consulting Services',
        active: true,
        source: 'bidnet' as const,
        url: 'https://www.bidnetdirect.com/solicitation/bidnet_003',
        platformId: 'bidnet-direct',
        platformName: 'BidNet Direct',
        submissionUrl: 'https://www.bidnetdirect.com/solicitation/bidnet_003/submit',
        loginRequired: false,
        externalId: 'bidnet_003',
        bidDeadline: new Date(Date.now() + 16 * 24 * 60 * 60 * 1000).toISOString(),
        estimatedValue: '$450,000',
        classificationCode: 'CYBER-CONS',
        contactInfo: {
          name: 'Amanda Foster',
          email: 'afoster@admin.nv.gov',
          phone: '(775) 684-0222'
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
                              solicitation.agency.toLowerCase().includes(keyword);
        if (!matchesKeyword) return false;
      }
      
      if (filters.agency) {
        const agencyFilter = filters.agency.toLowerCase();
        if (!solicitation.agency.toLowerCase().includes(agencyFilter)) return false;
      }
      
      if (filters.naicsCode) {
        if (solicitation.naicsCode !== filters.naicsCode) return false;
      }
      
      return true;
    });
  }

  async getSolicitationDetails(externalId: string): Promise<PlatformSolicitation | null> {
    try {
      console.log('Fetching BidNet solicitation details for:', externalId);
      
      // Return mock detailed data
      const mockSolicitations = this.getMockBidNetSolicitations({});
      return mockSolicitations.find(s => s.externalId === externalId) || null;
    } catch (error) {
      console.error('Error fetching BidNet solicitation details:', error);
      return null;
    }
  }

  async submitResponse(externalId: string, responseData: any): Promise<boolean> {
    try {
      console.log('Submitting BidNet response for:', externalId, responseData);
      
      // In production, this would handle the actual submission process
      // BidNet may require registration but not necessarily login for viewing
      return true;
    } catch (error) {
      console.error('Error submitting BidNet response:', error);
      return false;
    }
  }

  getDirectSubmissionUrl(externalId: string): string {
    return `https://www.bidnetdirect.com/solicitation/${externalId}/submit`;
  }

  getLoginUrl(): string {
    return 'https://www.bidnetdirect.com/login';
  }

  // BidNet specific methods
  async getAgencyList(): Promise<string[]> {
    // In production, this would fetch the list of agencies from BidNet
    return [
      'City of Phoenix',
      'Harris County',
      'State of Nevada',
      'City of Austin',
      'Maricopa County',
      'City of San Antonio',
      'Travis County',
      'City of Las Vegas'
    ];
  }

  async getCategoryList(): Promise<string[]> {
    // In production, this would fetch available categories from BidNet
    return [
      'Information Technology',
      'Professional Services',
      'Construction',
      'Maintenance Services',
      'Equipment & Supplies',
      'Transportation',
      'Healthcare Services',
      'Environmental Services'
    ];
  }
}
