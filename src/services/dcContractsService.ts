import axios from 'axios';
import { Solicitation, SearchFilters } from '../types';

const DC_CONTRACTS_BASE_URL = 'https://contracts.ocp.dc.gov/api/solicitations';

export class DcContractsService {
  private static instance: DcContractsService;
  
  public static getInstance(): DcContractsService {
    if (!DcContractsService.instance) {
      DcContractsService.instance = new DcContractsService();
    }
    return DcContractsService.instance;
  }

  async searchSolicitations(filters: SearchFilters, page: number = 1, limit: number = 50): Promise<{
    solicitations: Solicitation[];
    totalCount: number;
  }> {
    try {
      const params = this.buildSearchParams(filters, page, limit);
      
      const response = await axios.get(DC_CONTRACTS_BASE_URL, {
        params,
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const solicitations = this.transformDcContractsData(response.data.results || response.data || []);
      const totalCount = response.data.count || response.data.total || solicitations.length;

      return { solicitations, totalCount };
    } catch (error) {
      console.error('Error fetching DC Contracts data:', error);
      // Fallback to web scraping if API fails
      return this.scrapeDcContracts(filters, page, limit);
    }
  }

  private async scrapeDcContracts(filters: SearchFilters, page: number, limit: number): Promise<{
    solicitations: Solicitation[];
    totalCount: number;
  }> {
    try {
      // This would typically be done on the backend due to CORS restrictions
      // For now, we'll return mock data structure
      console.warn('DC Contracts API unavailable, using fallback data structure');
      
      return {
        solicitations: [],
        totalCount: 0
      };
    } catch (error) {
      console.error('Error scraping DC Contracts:', error);
      return {
        solicitations: [],
        totalCount: 0
      };
    }
  }

  private buildSearchParams(filters: SearchFilters, page: number, limit: number) {
    const params: any = {
      limit,
      offset: (page - 1) * limit,
    };

    if (filters.keyword) {
      params.search = filters.keyword;
    }

    if (filters.agency) {
      params.agency = filters.agency;
    }

    if (filters.postedAfter) {
      params.posted_after = filters.postedAfter;
    }

    if (filters.postedBefore) {
      params.posted_before = filters.postedBefore;
    }

    if (filters.active !== undefined) {
      params.status = filters.active ? 'open' : 'closed';
    }

    return params;
  }

  private transformDcContractsData(data: any[]): Solicitation[] {
    return data.map((item: any) => ({
      id: item.id || item.solicitation_number || Math.random().toString(36),
      title: item.title || item.name || 'No Title',
      description: item.description || item.summary || '',
      agency: item.agency || item.department || 'DC Government',
      office: item.office || item.division || 'Unknown Office',
      postedDate: item.posted_date || item.created_at || new Date().toISOString(),
      responseDate: item.response_date || item.due_date || '',
      setAsideCode: item.set_aside || '',
      naicsCode: item.naics_code || '',
      naicsDescription: item.naics_description || '',
      classificationCode: item.classification || '',
      active: item.status === 'open' || item.active !== false,
      pointOfContact: item.contact ? {
        name: item.contact.name || '',
        email: item.contact.email || '',
        phone: item.contact.phone || '',
      } : undefined,
      attachments: item.documents?.map((doc: any) => ({
        name: doc.name || doc.title || 'Document',
        url: doc.url || doc.link,
        type: doc.type || 'pdf',
      })) || [],
      source: 'dc.gov' as const,
      url: item.url || `https://contracts.ocp.dc.gov/solicitations/${item.id}`,
    }));
  }

  async getSolicitationDetails(id: string): Promise<Solicitation | null> {
    try {
      const response = await axios.get(`${DC_CONTRACTS_BASE_URL}/${id}`, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.data) {
        return this.transformDcContractsData([response.data])[0];
      }
      return null;
    } catch (error) {
      console.error('Error fetching DC solicitation details:', error);
      return null;
    }
  }
}
