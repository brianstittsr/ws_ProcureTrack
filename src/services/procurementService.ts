import { SamGovService } from './samGovService';
import { DcContractsService } from './dcContractsService';
import { Solicitation, SearchFilters, SearchResult } from '../types';

export class ProcurementService {
  private samGovService: SamGovService;
  private dcContractsService: DcContractsService;

  constructor() {
    this.samGovService = SamGovService.getInstance();
    this.dcContractsService = DcContractsService.getInstance();
  }

  async searchAllSources(
    filters: SearchFilters,
    page: number = 1,
    limit: number = 50
  ): Promise<SearchResult> {
    const promises: Promise<{ solicitations: Solicitation[]; totalCount: number }>[] = [];

    if (!filters.source || filters.source === 'both' || filters.source === 'sam.gov') {
      promises.push(this.samGovService.searchSolicitations(filters, page, limit));
    }

    if (!filters.source || filters.source === 'both' || filters.source === 'dc.gov') {
      promises.push(this.dcContractsService.searchSolicitations(filters, page, limit));
    }

    try {
      const results = await Promise.allSettled(promises);
      
      let allSolicitations: Solicitation[] = [];
      let totalCount = 0;

      results.forEach((result) => {
        if (result.status === 'fulfilled') {
          allSolicitations = [...allSolicitations, ...result.value.solicitations];
          totalCount += result.value.totalCount;
        }
      });

      // Sort by posted date (newest first)
      allSolicitations.sort((a, b) => 
        new Date(b.postedDate).getTime() - new Date(a.postedDate).getTime()
      );

      // Remove duplicates based on title and agency
      const uniqueSolicitations = this.removeDuplicates(allSolicitations);

      const totalPages = Math.ceil(totalCount / limit);

      return {
        solicitations: uniqueSolicitations,
        totalCount,
        currentPage: page,
        totalPages,
      };
    } catch (error) {
      console.error('Error searching solicitations:', error);
      throw new Error('Failed to search solicitations');
    }
  }

  async searchBySource(
    source: 'sam.gov' | 'dc.gov',
    filters: SearchFilters,
    page: number = 1,
    limit: number = 50
  ): Promise<SearchResult> {
    try {
      let result;
      
      if (source === 'sam.gov') {
        result = await this.samGovService.searchSolicitations(filters, page, limit);
      } else {
        result = await this.dcContractsService.searchSolicitations(filters, page, limit);
      }

      const totalPages = Math.ceil(result.totalCount / limit);

      return {
        solicitations: result.solicitations,
        totalCount: result.totalCount,
        currentPage: page,
        totalPages,
      };
    } catch (error) {
      console.error(`Error searching ${source}:`, error);
      throw new Error(`Failed to search ${source}`);
    }
  }

  async getSolicitationDetails(id: string, source: 'sam.gov' | 'dc.gov'): Promise<Solicitation | null> {
    try {
      if (source === 'sam.gov') {
        return await this.samGovService.getSolicitationDetails(id);
      } else {
        return await this.dcContractsService.getSolicitationDetails(id);
      }
    } catch (error) {
      console.error('Error fetching solicitation details:', error);
      return null;
    }
  }

  private removeDuplicates(solicitations: Solicitation[]): Solicitation[] {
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

  // Utility method to get IT-related NAICS codes
  getITNaicsCodes(): string[] {
    return [
      '541511', // Custom Computer Programming Services
      '541512', // Computer Systems Design Services
      '541513', // Computer Facilities Management Services
      '541519', // Other Computer Related Services
      '518210', // Data Processing, Hosting, and Related Services
      '334111', // Electronic Computer Manufacturing
      '423430', // Computer and Computer Peripheral Equipment and Software Merchant Wholesalers
      '443142', // Electronics Stores
      '611420', // Computer Training
    ];
  }

  // Utility method to build IT-focused search filters
  buildITSearchFilters(additionalFilters: Partial<SearchFilters> = {}): SearchFilters {
    return {
      keyword: 'information technology OR software OR IT OR computer OR digital OR technology',
      naicsCode: this.getITNaicsCodes().join(','),
      active: true,
      ...additionalFilters,
    };
  }
}
