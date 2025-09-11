export interface ProcurementPlatform {
  id: string;
  name: string;
  description: string;
  baseUrl: string;
  loginUrl: string;
  searchUrl?: string;
  requiresAuth: boolean;
  authType: 'credentials' | 'api_key' | 'oauth' | 'session';
  icon: string;
  color: string;
  categories: string[];
}

export interface PlatformCredentials {
  id?: string;
  platformId: string;
  username?: string;
  password?: string;
  apiKey?: string;
  sessionToken?: string;
  isActive: boolean;
  lastLogin?: string;
  expiresAt?: string;
}

export interface PlatformSolicitation extends Omit<Solicitation, 'classificationCode'> {
  platformId: string;
  platformName: string;
  submissionUrl: string;
  loginRequired: boolean;
  externalId: string;
  bidDeadline?: string;
  estimatedValue?: string;
  classificationCode?: string;
  contactInfo?: {
    name: string;
    email: string;
    phone?: string;
  };
}

export const PROCUREMENT_PLATFORMS: ProcurementPlatform[] = [
  {
    id: 'sam-gov',
    name: 'SAM.gov',
    description: 'Federal procurement opportunities',
    baseUrl: 'https://sam.gov',
    loginUrl: 'https://sam.gov/content/home',
    searchUrl: 'https://api.sam.gov/opportunities/v2/search',
    requiresAuth: true,
    authType: 'api_key',
    icon: 'Building2',
    color: 'blue',
    categories: ['Federal', 'Government', 'All Categories']
  },
  {
    id: 'emma',
    name: 'Emma',
    description: 'Municipal bond and public finance opportunities',
    baseUrl: 'https://emma.msrb.org',
    loginUrl: 'https://emma.msrb.org/Login',
    requiresAuth: true,
    authType: 'credentials',
    icon: 'Landmark',
    color: 'green',
    categories: ['Municipal', 'Finance', 'Bonds']
  },
  {
    id: 'ccsd-bonfire',
    name: 'CCSD Bonfire Hub',
    description: 'Clark County School District procurement',
    baseUrl: 'https://ccsd.bonfirehub.com',
    loginUrl: 'https://ccsd.bonfirehub.com/login',
    requiresAuth: true,
    authType: 'credentials',
    icon: 'GraduationCap',
    color: 'purple',
    categories: ['Education', 'School District', 'Local Government']
  },
  {
    id: 'md-courts-bonfire',
    name: 'MD Courts Bonfire Hub',
    description: 'Maryland Courts procurement opportunities',
    baseUrl: 'https://mdcourts.bonfirehub.com',
    loginUrl: 'https://mdcourts.bonfirehub.com/login',
    requiresAuth: true,
    authType: 'credentials',
    icon: 'Scale',
    color: 'red',
    categories: ['Judicial', 'State Government', 'Courts']
  },
  {
    id: 'bidnet-direct',
    name: 'BidNet Direct',
    description: 'Government procurement marketplace',
    baseUrl: 'https://bidnetdirect.com',
    loginUrl: 'https://bidnetdirect.com/login',
    requiresAuth: false,
    authType: 'session',
    icon: 'Network',
    color: 'orange',
    categories: ['Government', 'Municipal', 'State', 'Local']
  },
  {
    id: 'montgomery-county',
    name: 'Montgomery County MD',
    description: 'Montgomery County procurement opportunities',
    baseUrl: 'https://www.montgomerycountymd.gov',
    loginUrl: 'https://azex32.montgomerycountymd.gov/cvrs',
    searchUrl: 'https://www.montgomerycountymd.gov/PRO/solicitations/index.html',
    requiresAuth: true,
    authType: 'session',
    icon: 'MapPin',
    color: 'indigo',
    categories: ['County', 'Local Government', 'Maryland']
  },
  {
    id: 'dc-contracts',
    name: 'DC Contracts',
    description: 'Washington DC government contracts',
    baseUrl: 'https://contracts.ocp.dc.gov',
    loginUrl: 'https://contracts.ocp.dc.gov',
    searchUrl: 'https://contracts.ocp.dc.gov/solicitations/search',
    requiresAuth: false,
    authType: 'session',
    icon: 'Building',
    color: 'teal',
    categories: ['District', 'Local Government', 'Washington DC']
  }
];

import { Solicitation } from './index';
