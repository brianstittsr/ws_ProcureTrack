import axios from 'axios';
import { Solicitation, SearchFilters } from '../types';
import { SamEntityService } from './samEntityService';

const SAM_GOV_OPPORTUNITIES_URL = 'https://api.sam.gov/opportunities/v2/search';
const SAM_GOV_ENTITY_URL = 'https://api.sam.gov/entity-information/v3/entities';

export class SamGovService {
  private static instance: SamGovService;
  private entityService: SamEntityService;
  private apiKey: string;
  
  constructor() {
    this.entityService = SamEntityService.getInstance();
    this.apiKey = process.env.REACT_APP_SAM_GOV_API_KEY || '';
  }
  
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
      // First try the Opportunities API
      try {
        const params = this.buildSearchParams(filters, page, limit);
        const response = await axios.get(SAM_GOV_OPPORTUNITIES_URL, {
          params: {
            ...params,
            api_key: this.apiKey,
            limit,
            offset: (page - 1) * limit,
            format: 'json',
          },
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
          },
        });

        const solicitations = this.transformOpportunityData(response.data.opportunitiesData || []);
        const totalCount = response.data.totalRecords || 0;

        return { solicitations, totalCount };
      } catch (apiError) {
        console.warn('Opportunities API failed, trying Entity API', apiError);
        
        // Fall back to Entity API if Opportunities API fails
        const entityResponse = await this.searchEntities(filters, page - 1, limit);
        const solicitations = this.transformEntityData(entityResponse.entityData);
        
        return {
          solicitations,
          totalCount: entityResponse.totalRecords
        };
      }
    } catch (error) {
      console.error('Error fetching SAM.gov data:', error);
      console.log('Falling back to mock SAM.gov data for demonstration');
      
      // Fallback to mock data if all else fails
      return this.getMockSamGovData(filters, page, limit);
    }
  }

  /**
   * Search for entities using the Entity API
   */
  private async searchEntities(filters: SearchFilters, page: number = 0, size: number = 10) {
    return this.entityService.searchEntities(filters, page, size);
  }

  /**
   * Transform Entity API response to Solicitation format
   */
  private transformEntityData(entities: any[]): Solicitation[] {
    return entities.map(entity => {
      const reg = entity.entityRegistration.registration;
      return {
        id: reg.UEI,
        title: reg.legalBusinessName,
        description: `Entity Type: ${reg.entityStructure} | Status: ${reg.registrationStatus}`,
        agency: 'SAM Entity',
        office: reg.entityDivisionName || 'N/A',
        postedDate: reg.registrationDate,
        responseDate: reg.expirationDate,
        setAsideCode: this.getSetAsideCode(reg.businessTypes?.businessTypeList || []),
        naicsCode: '', // Will be populated if available in the future
        naicsDescription: '', // Will be populated if available in the future
        classificationCode: 'ENTITY',
        pointOfContact: {
          name: reg.legalBusinessName,
          email: '', // Not available in basic entity data
          phone: ''  // Not available in basic entity data
        },
        attachments: [],
        source: 'sam.gov', // Using 'sam.gov' instead of 'sam.gov/entity' to match the type
        url: reg.entityURL,
        active: reg.registrationStatus === 'ACTIVE'
      };
    });
  }

  private getMockSamGovData(filters: SearchFilters, page: number, limit: number): {
    solicitations: Solicitation[];
    totalCount: number;
  } {
    const mockData: Solicitation[] = [
      {
        id: 'SAM-001',
        title: 'Information Technology Services - Cloud Infrastructure',
        description: 'The Department of Defense seeks comprehensive cloud infrastructure services including AWS, Azure, and hybrid cloud solutions for enterprise applications.',
        agency: 'Department of Defense',
        office: 'Defense Information Systems Agency',
        postedDate: new Date().toISOString(),
        responseDate: new Date().toISOString(),
        setAsideCode: 'SB',
        naicsCode: '541512',
        naicsDescription: 'Computer Systems Design Services',
        classificationCode: 'IT',
        pointOfContact: {
          name: 'John Smith',
          email: 'contracting.officer@disa.mil',
          phone: '(555) 123-4567'
        },
        attachments: [],
        source: 'sam.gov',
        url: 'https://sam.gov/opp/mock-001',
        active: true
      },
      {
        id: 'SAM-002',
        title: 'Cybersecurity Assessment and Monitoring Services',
        description: 'GSA requires comprehensive cybersecurity assessment, continuous monitoring, and incident response services for federal agencies.',
        agency: 'General Services Administration',
        office: 'Federal Acquisition Service',
        postedDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        responseDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        setAsideCode: 'NONE',
        naicsCode: '541690',
        naicsDescription: 'Other Scientific and Technical Consulting Services',
        classificationCode: 'CY',
        pointOfContact: {
          name: 'Jane Doe',
          email: 'cyber.contracting@gsa.gov',
          phone: '(555) 234-5678'
        },
        attachments: [],
        source: 'sam.gov',
        url: 'https://sam.gov/opp/mock-002',
        active: true
      },
      {
        id: 'SAM-003',
        title: 'Enterprise Software Development and Maintenance',
        description: 'Department of Veterans Affairs seeks software development services for custom applications, legacy system modernization, and ongoing maintenance.',
        agency: 'Department of Veterans Affairs',
        office: 'Office of Information and Technology',
        postedDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        responseDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        setAsideCode: 'SDVOSB',
        naicsCode: '541511',
        naicsDescription: 'Custom Computer Programming Services',
        classificationCode: 'SD',
        pointOfContact: {
          name: 'Mike Johnson',
          email: 'it.contracting@va.gov',
          phone: '(555) 345-6789'
        },
        attachments: [],
        source: 'sam.gov',
        url: 'https://sam.gov/opp/mock-003',
        active: true
      }
    ];

    // Filter mock data based on search criteria
    let filteredData = mockData;
    
    if (filters.keyword) {
      const keyword = filters.keyword.toLowerCase();
      filteredData = filteredData.filter(item => 
        item.title.toLowerCase().includes(keyword) ||
        item.description.toLowerCase().includes(keyword) ||
        item.naicsDescription.toLowerCase().includes(keyword)
      );
    }

    if (filters.naicsCode) {
      filteredData = filteredData.filter(item => 
        item.naicsCode.includes(filters.naicsCode!)
      );
    }

    // Simulate pagination
    const startIndex = (page - 1) * limit;
    const paginatedData = filteredData.slice(startIndex, startIndex + limit);

    return {
      solicitations: paginatedData,
      totalCount: filteredData.length
    };
  }

  private buildSearchParams(filters: SearchFilters, page: number, limit: number): Record<string, any> {
    const params: Record<string, any> = {
      q: filters.keyword || '',
      page,
      limit,
      api_key: this.apiKey,
      postedFrom: filters.postedFrom || this.getDefaultDateRange().from,
      postedTo: filters.postedTo || this.getDefaultDateRange().to,
      sort: '-modifiedDate',
    };

    if (filters.naicsCode) {
      params.naics = filters.naicsCode;
    }
    if (filters.opportunityType) {
      params.noticeType = filters.opportunityType;
    }
    if (filters.setAside) {
      params.setAside = filters.setAside;
    }
    if (filters.activeOnly) {
      params.active = 'Y';
    }

    // Add additional filters based on SAM.gov API requirements
    if (filters.agency) {
      params.organization = filters.agency;
    }
    if (filters.solNumber) {
      params.solNumber = filters.solNumber;
    }

    return params;
  }

  private getDefaultDateRange() {
    const to = new Date();
    const from = new Date();
    from.setMonth(from.getMonth() - 3); // Default to last 3 months
    
    return {
      from: from.toISOString().split('T')[0],
      to: to.toISOString().split('T')[0]
    };
  }

  private getSetAsideCode(businessTypes: Array<{businessType: string}>): string {
    if (!businessTypes || !businessTypes.length) return 'N/A';
    
    // Map business types to set-aside codes
    const typeMap: Record<string, string> = {
      '2X': '8A',
      '2D': 'HZC',
      '2F': 'SDVOSBC',
      '2J': 'WOSB',
      '2W': 'EDWOSB',
      '2T': 'VOSB',
      'A': 'SBSA',
    };

    // Return the first matching set-aside code
    for (const type of businessTypes) {
      if (type.businessType in typeMap) {
        return typeMap[type.businessType];
      }
    }
    
    return 'N/A';
  }

  private transformOpportunityData(opportunities: any[]): Solicitation[] {
    return opportunities.map(opp => ({
      id: opp.noticeId || opp.solicitationNumber || `SAM-${Math.random().toString(36).substr(2, 9)}`,
      title: opp.title || 'Untitled Solicitation',
      description: opp.description || 'No description available.',
      agency: opp.organization || 'Unknown Agency',
      office: opp.office || 'Unknown Office',
      postedDate: opp.postedDate || new Date().toISOString(),
      responseDate: opp.responseDate || null,
      setAsideCode: opp.setAsideCode || 'N/A',
      naicsCode: opp.naicsCode || '',
      naicsDescription: opp.naicsDescription || '',
      classificationCode: opp.classificationCode || 'UNSPECIFIED',
      pointOfContact: {
        name: opp.contact?.name || 'Not specified',
        email: opp.contact?.email || '',
        phone: opp.contact?.phone || ''
      },
      attachments: opp.attachments || [],
      source: 'sam.gov',
      url: opp.url || `https://sam.gov/opp/${opp.noticeId}/view`,
      active: opp.active !== false
    }));
  }
  async getSolicitationDetails(id: string): Promise<Solicitation | null> {
    try {
      const response = await axios.get(`https://api.sam.gov/opportunities/v2/search`, {
        params: {
          noticeid: id,
          api_key: this.apiKey,
        }
      });
      
      const data = response.data.opportunitiesData?.[0];
      if (!data) return null;
      
      return this.transformOpportunityData([data])[0];
    } catch (error) {
      console.error('Error fetching solicitation details:', error);
      // Fall back to mock data if API call fails
      const mockData = this.getMockSamGovData({}, 1, 1);
      return mockData.solicitations[0] || null;
    }
  }
}
