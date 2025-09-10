import { SearchFilters } from './index';

export interface NotificationSchedule {
  id: string;
  name: string;
  description: string;
  searchFilters: SearchFilters;
  frequency: 'daily' | 'weekly' | 'monthly';
  dayOfWeek?: number; // 0-6 for weekly
  dayOfMonth?: number; // 1-31 for monthly
  time: string; // HH:MM format
  enabled: boolean;
  emailRecipients: string[];
  lastRun?: string;
  nextRun?: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
}

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  htmlContent: string;
  textContent: string;
  variables: string[]; // Available template variables
}

export interface NotificationHistory {
  id: string;
  scheduleId: string;
  executedAt: string;
  status: 'success' | 'failed' | 'partial';
  solicitationsFound: number;
  emailsSent: number;
  errorMessage?: string;
}

export interface AutomationSettings {
  emailEnabled: boolean;
  smsEnabled: boolean;
  webhookEnabled: boolean;
  maxDailyEmails: number;
  defaultTemplate: string;
  fromEmail: string;
  fromName: string;
}
