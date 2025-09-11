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

  // Utility method to get all IT-related NAICS codes
  getITNaicsCodes(): string[] {
    return [
      // IT Services & Computer Systems
      '541511', // Custom Computer Programming Services
      '541512', // Computer Systems Design Services
      '541513', // Computer Facilities Management Services
      '541519', // Other Computer Related Services
      
      // Cybersecurity & Technical Consulting
      '541690', // Other Scientific and Technical Consulting Services
      '541715', // Research and Development in Physical, Engineering, and Life Sciences
      '541330', // Engineering Services
      
      // Data, Cloud, & Hosting
      '518210', // Computing Infrastructure Providers, Data Processing, Web Hosting
      '541614', // Process, Physical Distribution, and Logistics Consulting Services
      
      // Staffing / IT Personnel
      '561311', // Employment Placement Agencies
      '561320', // Temporary Help Services
      '541612', // Human Resources Consulting Services
      
      // Hardware / Software / Electronics
      '334111', // Electronic Computer Manufacturing
      '334112', // Computer Storage Device Manufacturing
      '334118', // Computer Terminal & Other Computer Peripheral Equipment Manufacturing
      '423430', // Computer and Computer Peripheral Equipment and Software Merchant Wholesalers
    ];
  }

  // Utility method to get NAICS codes by category
  getCategoryNaicsCodes(category: string): string[] {
    const categoryMap: { [key: string]: string[] } = {
      'it-services': ['541511', '541512', '541513', '541519'],
      'cybersecurity': ['541690', '541715', '541330'],
      'data-cloud': ['518210', '541614'],
      'staffing': ['561311', '561320', '541612'],
      'hardware-software': ['334111', '334112', '334118', '423430']
    };
    return categoryMap[category] || [];
  }

  // Utility method to build category-specific search filters
  buildCategorySearchFilters(category: string, additionalFilters: Partial<SearchFilters> = {}): SearchFilters {
    const categoryKeywords: { [key: string]: string } = {
      'it-services': 'software development OR custom programming OR application development OR systems design OR computer systems OR IT consulting OR software engineering OR facilities management OR data center OR computer services OR IT support OR system integration OR enterprise software OR web development',
      'cybersecurity': 'cybersecurity OR information security OR cyber defense OR security consulting OR penetration testing OR vulnerability assessment OR security audit OR FISMA OR compliance OR risk assessment OR security architecture OR incident response OR threat analysis OR security operations OR cyber threat intelligence OR security engineering',
      'data-cloud': 'cloud computing OR AWS OR Azure OR Google Cloud OR cloud services OR data processing OR web hosting OR cloud infrastructure OR SaaS OR PaaS OR IaaS OR cloud migration OR data analytics OR big data OR data management OR database services OR cloud storage OR serverless OR microservices OR containerization',
      'staffing': 'IT staffing OR staff augmentation OR contract personnel OR temporary staff OR IT recruitment OR technical staffing OR software developers OR system administrators OR network engineers OR cybersecurity specialists OR data analysts OR project managers OR IT consultants OR technical writers OR quality assurance OR DevOps engineers',
      'hardware-software': 'computer hardware OR servers OR workstations OR laptops OR desktops OR storage devices OR hard drives OR SSD OR network equipment OR routers OR switches OR firewalls OR computer peripherals OR monitors OR printers OR software licenses OR operating systems OR enterprise software OR security software OR productivity software'
    };

    return {
      keyword: categoryKeywords[category] || 'information technology OR software OR IT OR computer OR digital OR technology',
      naicsCode: this.getCategoryNaicsCodes(category).join(','),
      active: true,
      ...additionalFilters,
    };
  }

  // Utility method to build IT-focused search filters (all categories)
  buildITSearchFilters(additionalFilters: Partial<SearchFilters> = {}): SearchFilters {
    const allKeywords = Object.values({
      'it-services': 'software development OR custom programming OR application development OR systems design OR computer systems OR IT consulting OR software engineering OR facilities management OR data center OR computer services OR IT support OR system integration OR enterprise software OR web development',
      'cybersecurity': 'cybersecurity OR information security OR cyber defense OR security consulting OR penetration testing OR vulnerability assessment OR security audit OR FISMA OR compliance OR risk assessment OR security architecture OR incident response OR threat analysis OR security operations OR cyber threat intelligence OR security engineering',
      'data-cloud': 'cloud computing OR AWS OR Azure OR Google Cloud OR cloud services OR data processing OR web hosting OR cloud infrastructure OR SaaS OR PaaS OR IaaS OR cloud migration OR data analytics OR big data OR data management OR database services OR cloud storage OR serverless OR microservices OR containerization',
      'staffing': 'IT staffing OR staff augmentation OR contract personnel OR temporary staff OR IT recruitment OR technical staffing OR software developers OR system administrators OR network engineers OR cybersecurity specialists OR data analysts OR project managers OR IT consultants OR technical writers OR quality assurance OR DevOps engineers',
      'hardware-software': 'computer hardware OR servers OR workstations OR laptops OR desktops OR storage devices OR hard drives OR SSD OR network equipment OR routers OR switches OR firewalls OR computer peripherals OR monitors OR printers OR software licenses OR operating systems OR enterprise software OR security software OR productivity software'
    }).join(' OR ');

    return {
      keyword: allKeywords,
      naicsCode: this.getITNaicsCodes().join(','),
      active: true,
      ...additionalFilters,
    };
  }
}
