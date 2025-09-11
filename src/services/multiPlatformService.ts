import axios from 'axios';
import { PlatformSolicitation, PlatformCredentials } from '../types/platforms';
import { SearchFilters } from '../types';
import { PlatformAuthService } from './platformAuthService';
import { EmmaService } from './emmaService';
import { BonfireService } from './bonfireService';
import { BidNetService } from './bidNetService';
import { MontgomeryCountyService } from './montgomeryCountyService';

export class MultiPlatformService {
  private static instance: MultiPlatformService;
  private authService: PlatformAuthService;
  
  public static getInstance(): MultiPlatformService {
    if (!MultiPlatformService.instance) {
      MultiPlatformService.instance = new MultiPlatformService();
    }
    return MultiPlatformService.instance;
  }

  constructor() {
    this.authService = PlatformAuthService.getInstance();
  }

  private getEmmaService() {
    return EmmaService.getInstance();
  }

  private getBonfireService() {
    return BonfireService.getInstance();
  }

  private getBidNetService() {
    return BidNetService.getInstance();
  }

  private getMontgomeryCountyService() {
    return MontgomeryCountyService.getInstance();
  }

  async searchAllPlatforms(
    userId: string,
    filters: SearchFilters,
    platforms: string[] = ['sam-gov', 'emma', 'ccsd-bonfire', 'md-courts-bonfire', 'bidnet-direct', 'montgomery-county', 'dc-contracts']
  ): Promise<PlatformSolicitation[]> {
    const searchPromises = platforms.map(platformId => 
      this.searchPlatform(userId, platformId, filters)
    );

    try {
      const results = await Promise.allSettled(searchPromises);
      const allSolicitations: PlatformSolicitation[] = [];

      results.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          allSolicitations.push(...result.value);
        } else {
          console.error(`Failed to search ${platforms[index]}:`, result.reason);
        }
      });

      return this.removeDuplicates(allSolicitations);
    } catch (error) {
      console.error('Error searching platforms:', error);
      throw new Error('Failed to search procurement platforms');
    }
  }

  private async searchPlatform(
    userId: string,
    platformId: string,
    filters: SearchFilters
  ): Promise<PlatformSolicitation[]> {
    const credentials = await this.authService.getCredentials(userId, platformId);
    
    switch (platformId) {
      case 'sam-gov':
        return await this.searchSamGov(filters, credentials);
      case 'emma':
        return await this.searchEmma(filters, credentials);
      case 'ccsd-bonfire':
        return await this.searchBonfire('ccsd.bonfirehub.com', filters, credentials);
      case 'md-courts-bonfire':
        return await this.searchBonfire('mdcourts.bonfirehub.com', filters, credentials);
      case 'bidnet-direct':
        return await this.searchBidNetDirect(filters, credentials);
      case 'montgomery-county':
        return await this.searchMontgomeryCounty(filters, credentials);
      case 'dc-contracts':
        return await this.searchDCContracts(filters, credentials);
      default:
        return [];
    }
  }

  private async searchSamGov(filters: SearchFilters, credentials: PlatformCredentials | null): Promise<PlatformSolicitation[]> {
    try {
      if (!credentials?.apiKey) {
        console.warn('SAM.gov API key not found');
        return [];
      }

      const params = this.buildSamGovParams(filters);
      const response = await axios.get('https://api.sam.gov/opportunities/v2/search', {
        params,
        headers: {
          'X-Api-Key': credentials.apiKey,
          'Content-Type': 'application/json',
        },
      });

      return this.transformSamGovData(response.data.opportunitiesData || []);
    } catch (error) {
      console.error('SAM.gov search error:', error);
      return [];
    }
  }

  private async searchEmma(filters: SearchFilters, credentials: PlatformCredentials | null): Promise<PlatformSolicitation[]> {
    return await this.getEmmaService().searchSolicitations(filters, credentials);
  }

  private async searchBonfire(baseUrl: string, filters: SearchFilters, credentials: PlatformCredentials | null): Promise<PlatformSolicitation[]> {
    return await this.getBonfireService().searchSolicitations(baseUrl, filters, credentials);
  }

  private async searchBidNetDirect(filters: SearchFilters, credentials: PlatformCredentials | null): Promise<PlatformSolicitation[]> {
    return await this.getBidNetService().searchSolicitations(filters, credentials);
  }

  private async searchMontgomeryCounty(filters: SearchFilters, credentials: PlatformCredentials | null): Promise<PlatformSolicitation[]> {
    return await this.getMontgomeryCountyService().searchSolicitations(filters, credentials);
  }

  private async searchDCContracts(filters: SearchFilters, credentials: PlatformCredentials | null): Promise<PlatformSolicitation[]> {
    try {
      // Use existing DC Contracts service
      const response = await axios.get('https://contracts.ocp.dc.gov/api/solicitations', {
        params: this.buildDCContractsParams(filters),
        headers: { 'Content-Type': 'application/json' }
      });

      return this.transformDCContractsData(response.data.results || []);
    } catch (error) {
      console.error('DC Contracts search error:', error);
      return [];
    }
  }

  private buildSamGovParams(filters: SearchFilters) {
    const params: any = {
      limit: 50,
      api_key: process.env.REACT_APP_SAM_GOV_API_KEY,
    };

    if (filters.keyword) params.q = filters.keyword;
    if (filters.naicsCode) params.ncode = filters.naicsCode;
    if (filters.postedAfter) params.pdate = filters.postedAfter;
    if (filters.active !== undefined) params.active = filters.active ? 'true' : 'false';

    return params;
  }

  private buildDCContractsParams(filters: SearchFilters) {
    const params: any = { limit: 50 };
    
    if (filters.keyword) params.search = filters.keyword;
    if (filters.agency) params.agency = filters.agency;
    if (filters.postedAfter) params.posted_after = filters.postedAfter;
    if (filters.active !== undefined) params.status = filters.active ? 'open' : 'closed';

    return params;
  }

  private transformSamGovData(data: any[]): PlatformSolicitation[] {
    return data.map((item: any) => ({
      id: item.noticeId || Math.random().toString(36),
      title: item.title || 'No Title',
      description: item.description || item.synopsis || '',
      agency: item.fullParentPathName || 'Unknown Agency',
      office: item.subTier || 'Unknown Office',
      postedDate: item.postedDate || new Date().toISOString(),
      responseDate: item.responseDate || '',
      naicsCode: item.naicsCode || '',
      naicsDescription: item.naicsDescription || '',
      active: item.active !== false,
      source: 'sam.gov' as const,
      url: `https://sam.gov/opp/${item.noticeId}/view`,
      platformId: 'sam-gov',
      platformName: 'SAM.gov',
      submissionUrl: `https://sam.gov/opp/${item.noticeId}/view`,
      loginRequired: true,
      externalId: item.noticeId,
      bidDeadline: item.responseDate,
      estimatedValue: item.awardAmount || '',
      contactInfo: item.pointOfContact?.[0] ? {
        name: item.pointOfContact[0].fullName || '',
        email: item.pointOfContact[0].email || '',
        phone: item.pointOfContact[0].phone || ''
      } : undefined
    }));
  }

  private transformDCContractsData(data: any[]): PlatformSolicitation[] {
    return data.map((item: any) => ({
      id: item.id || Math.random().toString(36),
      title: item.title || 'No Title',
      description: item.description || '',
      agency: 'DC Government',
      office: item.office || 'Unknown Office',
      postedDate: item.posted_date || new Date().toISOString(),
      responseDate: item.response_date || '',
      naicsCode: item.naics_code || '',
      naicsDescription: item.naics_description || '',
      active: item.status === 'open',
      source: 'dc.gov' as const,
      url: `https://contracts.ocp.dc.gov/solicitations/${item.id}`,
      platformId: 'dc-contracts',
      platformName: 'DC Contracts',
      submissionUrl: `https://contracts.ocp.dc.gov/solicitations/${item.id}`,
      loginRequired: false,
      externalId: item.id,
      bidDeadline: item.response_date,
      estimatedValue: item.estimated_value || '',
      contactInfo: item.contact ? {
        name: item.contact.name || '',
        email: item.contact.email || '',
        phone: item.contact.phone || ''
      } : undefined
    }));
  }

  private removeDuplicates(solicitations: PlatformSolicitation[]): PlatformSolicitation[] {
    const seen = new Set<string>();
    return solicitations.filter((solicitation) => {
      const key = `${solicitation.title.toLowerCase()}-${solicitation.agency.toLowerCase()}`;
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }

  // Get direct submission URL for a platform
  getSubmissionUrl(platformId: string, externalId: string): string {
    const platform = this.authService.getPlatform(platformId);
    if (!platform) return '';

    switch (platformId) {
      case 'sam-gov':
        return `https://sam.gov/opp/${externalId}/view`;
      case 'emma':
        return `https://emma.msrb.org/IssueView/Details/${externalId}`;
      case 'ccsd-bonfire':
        return `https://ccsd.bonfirehub.com/portal/solicitations/${externalId}`;
      case 'md-courts-bonfire':
        return `https://mdcourts.bonfirehub.com/portal/solicitations/${externalId}`;
      case 'bidnet-direct':
        return `https://www.bidnetdirect.com/solicitation/${externalId}`;
      case 'montgomery-county':
        return `https://www.montgomerycountymd.gov/PRO/solicitations/solicitation-details.html?id=${externalId}`;
      case 'dc-contracts':
        return `https://contracts.ocp.dc.gov/solicitations/${externalId}`;
      default:
        return platform.baseUrl;
    }
  }

  // Get login URL for a platform
  getLoginUrl(platformId: string): string {
    const platform = this.authService.getPlatform(platformId);
    return platform?.loginUrl || '';
  }
}
