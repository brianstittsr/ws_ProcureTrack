import axios, { AxiosInstance } from 'axios';
import { Solicitation, SearchFilters } from '../types';

export interface SamEntityResponse {
  entityData: {
    entityRegistration: {
      registration: {
        UEI: string;
        entityURL: string;
        legalBusinessName: string;
        entityStructure: string;
        registrationDate: string;
        lastUpdateDate: string;
        expirationDate: string;
        registrationStatus: string;
        businessTypes: {
          businessTypeList: Array<{
            businessType: string;
            businessTypeDesc: string;
          }>;
        };
        businessRegistrationNumber: string;
        dbaName: string;
        physicalAddress: {
          addressLine1: string;
          city: string;
          stateOrProvinceCode: string;
          zipCode: string;
          countryCode: string;
        };
        mailingAddress: {
          addressLine1: string;
          city: string;
          stateOrProvinceCode: string;
          zipCode: string;
          countryCode: string;
        };
        congressionalDistrict: string;
        entityDivisionName: string;
        entityDivisionNumber: string;
      };
    };
  }[];
  totalRecords: number;
  page: {
    size: number;
    totalElements: number;
    totalPages: number;
    number: number;
  };
}

export class SamEntityService {
  private static instance: SamEntityService;
  private api: AxiosInstance;
  private readonly baseUrl = 'https://api.sam.gov/entity-information/v3/entities';
  
  private constructor() {
    this.api = axios.create({
      baseURL: this.baseUrl,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });
  }

  public static getInstance(): SamEntityService {
    if (!SamEntityService.instance) {
      SamEntityService.instance = new SamEntityService();
    }
    return SamEntityService.instance;
  }

  /**
   * Search for entities in SAM.gov
   */
  async searchEntities(filters: SearchFilters, page: number = 0, size: number = 10): Promise<SamEntityResponse> {
    try {
      const params: Record<string, any> = {
        api_key: process.env.REACT_APP_SAM_GOV_API_KEY,
        includeSections: 'registration',
        page: page,
        size: size
      };

      // Add search filters if provided
      if (filters.keyword) {
        params.terms = filters.keyword;
      }
      if (filters.naicsCode) {
        params.naics = filters.naicsCode;
      }
      if (filters.opportunityType) {
        params.opportunityType = filters.opportunityType;
      }

      const response = await this.api.get('', { params });
      return this.transformResponse(response.data);
    } catch (error) {
      console.error('Error searching SAM.gov entities:', error);
      throw error;
    }
  }

  /**
   * Get entity details by UEI (Unique Entity Identifier)
   */
  async getEntityByUei(uei: string): Promise<any> {
    try {
      const response = await this.api.get(`/${uei}`, {
        params: {
          api_key: process.env.REACT_APP_SAM_GOV_API_KEY
        }
      });
      return response.data;
    } catch (error) {
      console.error(`Error fetching entity with UEI ${uei}:`, error);
      throw error;
    }
  }

  /**
   * Transform the API response to a standardized format
   */
  private transformResponse(data: any): SamEntityResponse {
    return {
      entityData: data._embedded?.entityList?.map((entity: any) => ({
        entityRegistration: {
          registration: {
            UEI: entity.ueiSAM,
            entityURL: entity.entityUrl,
            legalBusinessName: entity.legalBusinessName,
            entityStructure: entity.entityStructure,
            registrationDate: entity.registrationDate,
            lastUpdateDate: entity.lastUpdateDate,
            expirationDate: entity.expirationDate,
            registrationStatus: entity.registrationStatus,
            businessTypes: {
              businessTypeList: entity.businessTypes?.map((type: string) => ({
                businessType: type,
                businessTypeDesc: this.getBusinessTypeDescription(type)
              })) || []
            },
            physicalAddress: entity.physicalAddress,
            mailingAddress: entity.mailingAddress,
            congressionalDistrict: entity.congressionalDistrict,
            entityDivisionName: entity.entityDivisionName,
            entityDivisionNumber: entity.entityDivisionNumber,
          }
        }
      })) || [],
      totalRecords: data.page?.totalElements || 0,
      page: {
        size: data.page?.size || 0,
        totalElements: data.page?.totalElements || 0,
        totalPages: data.page?.totalPages || 0,
        number: data.page?.number || 0
      }
    };
  }

  /**
   * Helper function to get business type description
   */
  private getBusinessTypeDescription(type: string): string {
    const descriptions: Record<string, string> = {
      'A': 'Small Business',
      'B': 'Other Than Small Business',
      '2X': 'Section 8(a) Program Participant',
      '2D': 'HUBZone Small Business',
      '2F': 'Service-Disabled Veteran-Owned Small Business',
      '2J': 'Women-Owned Small Business',
      '2W': 'Economically Disadvantaged Women-Owned Small Business',
      '2T': 'Veteran-Owned Small Business'
    };
    
    return descriptions[type] || type;
  }
}

export default SamEntityService.getInstance();
