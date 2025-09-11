export interface NAICSCode {
  code: string;
  title: string;
  description: string;
}

export interface ProcurementCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  naicsCodes: NAICSCode[];
  keywords: string[];
  color: 'blue' | 'green' | 'purple' | 'orange' | 'red' | 'indigo' | 'pink' | 'yellow';
}

export const IT_CATEGORIES: ProcurementCategory[] = [
  {
    id: 'it-services',
    name: 'IT Services & Computer Systems',
    description: 'Custom programming, systems design, facilities management, and computer-related services',
    icon: 'Monitor',
    color: 'blue',
    naicsCodes: [
      {
        code: '541511',
        title: 'Custom Computer Programming Services',
        description: 'Writing, modifying, testing, and supporting software to meet the needs of a particular customer'
      },
      {
        code: '541512',
        title: 'Computer Systems Design Services',
        description: 'Planning and designing computer systems that integrate computer hardware, software, and communication technologies'
      },
      {
        code: '541513',
        title: 'Computer Facilities Management Services',
        description: 'Providing on-site management and operation of clients\' computer systems and/or data processing facilities'
      },
      {
        code: '541519',
        title: 'Other Computer Related Services',
        description: 'Computer-related services not elsewhere classified, including computer disaster recovery services'
      }
    ],
    keywords: [
      'software development', 'custom programming', 'application development',
      'systems design', 'computer systems', 'IT consulting', 'software engineering',
      'facilities management', 'data center', 'computer services', 'IT support',
      'system integration', 'enterprise software', 'web development'
    ]
  },
  {
    id: 'cybersecurity',
    name: 'Cybersecurity & Technical Consulting',
    description: 'Security consulting, R&D, and engineering services for cyber and IT programs',
    icon: 'Shield',
    color: 'red',
    naicsCodes: [
      {
        code: '541690',
        title: 'Other Scientific and Technical Consulting Services',
        description: 'Scientific and technical consulting services including cybersecurity consulting'
      },
      {
        code: '541715',
        title: 'Research and Development in Physical, Engineering, and Life Sciences',
        description: 'R&D services including IT and cybersecurity research and development contracts'
      },
      {
        code: '541330',
        title: 'Engineering Services',
        description: 'Engineering services including systems engineering for cyber and IT programs'
      }
    ],
    keywords: [
      'cybersecurity', 'information security', 'cyber defense', 'security consulting',
      'penetration testing', 'vulnerability assessment', 'security audit',
      'FISMA', 'compliance', 'risk assessment', 'security architecture',
      'incident response', 'threat analysis', 'security operations',
      'cyber threat intelligence', 'security engineering'
    ]
  },
  {
    id: 'data-cloud',
    name: 'Data, Cloud, & Hosting',
    description: 'Cloud infrastructure, data processing, web hosting, and related computing services',
    icon: 'Cloud',
    color: 'indigo',
    naicsCodes: [
      {
        code: '518210',
        title: 'Computing Infrastructure Providers, Data Processing, Web Hosting',
        description: 'Data processing, web hosting, and related services including cloud computing'
      },
      {
        code: '541614',
        title: 'Process, Physical Distribution, and Logistics Consulting Services',
        description: 'Consulting services including IT and data logistics consulting'
      }
    ],
    keywords: [
      'cloud computing', 'AWS', 'Azure', 'Google Cloud', 'cloud services',
      'data processing', 'web hosting', 'cloud infrastructure', 'SaaS',
      'PaaS', 'IaaS', 'cloud migration', 'data analytics', 'big data',
      'data management', 'database services', 'cloud storage',
      'serverless', 'microservices', 'containerization'
    ]
  },
  {
    id: 'staffing',
    name: 'Staffing / IT Personnel',
    description: 'IT staffing, temporary help services, and human resources consulting for technology roles',
    icon: 'Users',
    color: 'green',
    naicsCodes: [
      {
        code: '561311',
        title: 'Employment Placement Agencies',
        description: 'Agencies providing employment placement services including IT recruitment'
      },
      {
        code: '561320',
        title: 'Temporary Help Services',
        description: 'Temporary help services commonly used in IT staffing contracts'
      },
      {
        code: '541612',
        title: 'Human Resources Consulting Services',
        description: 'HR consulting including IT staffing augmentation services'
      }
    ],
    keywords: [
      'IT staffing', 'staff augmentation', 'contract personnel', 'temporary staff',
      'IT recruitment', 'technical staffing', 'software developers',
      'system administrators', 'network engineers', 'cybersecurity specialists',
      'data analysts', 'project managers', 'IT consultants',
      'technical writers', 'quality assurance', 'DevOps engineers'
    ]
  },
  {
    id: 'hardware-software',
    name: 'Hardware / Software / Electronics',
    description: 'Computer manufacturing, peripherals, software, and electronic equipment',
    icon: 'Cpu',
    color: 'purple',
    naicsCodes: [
      {
        code: '334111',
        title: 'Electronic Computer Manufacturing',
        description: 'Manufacturing electronic computers and computer peripheral equipment'
      },
      {
        code: '334112',
        title: 'Computer Storage Device Manufacturing',
        description: 'Manufacturing computer storage devices and related equipment'
      },
      {
        code: '334118',
        title: 'Computer Terminal & Other Computer Peripheral Equipment Manufacturing',
        description: 'Manufacturing computer terminals and other computer peripheral equipment'
      },
      {
        code: '423430',
        title: 'Computer and Computer Peripheral Equipment and Software Merchant Wholesalers',
        description: 'Wholesale distribution of computers, computer peripherals, and software'
      }
    ],
    keywords: [
      'computer hardware', 'servers', 'workstations', 'laptops', 'desktops',
      'storage devices', 'hard drives', 'SSD', 'network equipment',
      'routers', 'switches', 'firewalls', 'computer peripherals',
      'monitors', 'printers', 'software licenses', 'operating systems',
      'enterprise software', 'security software', 'productivity software'
    ]
  }
];

export const getAllNAICSCodes = (): string[] => {
  return IT_CATEGORIES.flatMap(category => 
    category.naicsCodes.map(naics => naics.code)
  );
};

export const getAllKeywords = (): string[] => {
  return IT_CATEGORIES.flatMap(category => category.keywords);
};

export const getCategoryByNAICS = (naicsCode: string): ProcurementCategory | undefined => {
  return IT_CATEGORIES.find(category => 
    category.naicsCodes.some(naics => naics.code === naicsCode)
  );
};

export const getCategoryById = (id: string): ProcurementCategory | undefined => {
  return IT_CATEGORIES.find(category => category.id === id);
};
