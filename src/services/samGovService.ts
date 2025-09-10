import axios from 'axios';
import { Solicitation, SearchFilters } from '../types';

const SAM_GOV_BASE_URL = 'https://api.sam.gov/opportunities/v2/search';
const API_KEY = process.env.REACT_APP_SAM_GOV_API_KEY;

export class SamGovService {
  private static instance: SamGovService;
  
  public static getInstance(): SamGovService {
    if (!SamGovService.instance) {
      SamGovService.instance = new SamGovService();
    }
    return SamGovService.instance;
  }

  async searchSolicitations(filters: SearchFilters, page: number = 1, limit: number = 50): Promise<{
    solicitations: Solicitation[];
    totalCount: number;
  }> {
    try {
      const params = this.buildSearchParams(filters, page, limit);
      
      const response = await axios.get(SAM_GOV_BASE_URL, {
        params,
        headers: {
          'X-Api-Key': API_KEY,
          'Content-Type': 'application/json',
        },
      });

      const solicitations = this.transformSamGovData(response.data.opportunitiesData || []);
      const totalCount = response.data.totalRecords || 0;

      return { solicitations, totalCount };
    } catch (error) {
      console.error('Error fetching SAM.gov data:', error);
      throw new Error('Failed to fetch data from SAM.gov');
    }
  }

  private buildSearchParams(filters: SearchFilters, page: number, limit: number) {
    const params: any = {
      limit,
      offset: (page - 1) * limit,
      api_key: API_KEY,
    };

    if (filters.keyword) {
      params.q = filters.keyword;
    }

    if (filters.naicsCode) {
      params.ncode = filters.naicsCode;
    }

    if (filters.postedAfter) {
      params.ptype = 'p';
      params.pdate = filters.postedAfter;
    }

    if (filters.responseAfter) {
      params.rtype = 'r';
      params.rdate = filters.responseAfter;
    }

    if (filters.active !== undefined) {
      params.active = filters.active ? 'true' : 'false';
    }

    // Default to IT-related NAICS codes if no specific code provided
    if (!filters.naicsCode && filters.keyword?.toLowerCase().includes('information technology')) {
      params.ncode = '541511,541512,541513,541519,518210,541511';
    }

    return params;
  }

  private transformSamGovData(data: any[]): Solicitation[] {
    return data.map((item: any) => ({
      id: item.noticeId || item.solicitationNumber || Math.random().toString(36),
      title: item.title || 'No Title',
      description: item.description || item.synopsis || '',
      agency: item.fullParentPathName || item.department || 'Unknown Agency',
      office: item.subTier || item.office || 'Unknown Office',
      postedDate: item.postedDate || item.publishDate || new Date().toISOString(),
      responseDate: item.responseDate || item.archiveDate || '',
      setAsideCode: item.typeOfSetAsideDescription || item.setAside,
      naicsCode: item.naicsCode || '',
      naicsDescription: item.naicsDescription || '',
      classificationCode: item.classificationCode || '',
      active: item.active !== false,
      pointOfContact: item.pointOfContact ? {
        name: item.pointOfContact[0]?.fullName || '',
        email: item.pointOfContact[0]?.email || '',
        phone: item.pointOfContact[0]?.phone || '',
      } : undefined,
      attachments: item.resourceLinks?.map((link: any) => ({
        name: link.description || 'Document',
        url: link.url,
        type: link.type || 'pdf',
      })) || [],
      source: 'sam.gov' as const,
      url: `https://sam.gov/opp/${item.noticeId}/view`,
    }));
  }

  async getSolicitationDetails(id: string): Promise<Solicitation | null> {
    try {
      const response = await axios.get(`https://api.sam.gov/opportunities/v2/search`, {
        params: {
          noticeid: id,
          api_key: API_KEY,
        },
        headers: {
          'X-Api-Key': API_KEY,
          'Content-Type': 'application/json',
        },
      });

      if (response.data.opportunitiesData?.length > 0) {
        return this.transformSamGovData(response.data.opportunitiesData)[0];
      }
      return null;
    } catch (error) {
      console.error('Error fetching solicitation details:', error);
      return null;
    }
  }
}
