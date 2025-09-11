import React, { useState } from 'react';
import { Clock, Mail, Search, Plus, X } from 'lucide-react';
import { NotificationSchedule } from '../../types/automation';
import { SearchFilters } from '../../types';

interface NotificationScheduleFormProps {
  schedule?: NotificationSchedule;
  onSave: (schedule: Omit<NotificationSchedule, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => void;
  onCancel: () => void;
}

const NotificationScheduleForm: React.FC<NotificationScheduleFormProps> = ({
  schedule,
  onSave,
  onCancel
}) => {
  const [formData, setFormData] = useState({
    name: schedule?.name || '',
    description: schedule?.description || '',
    frequency: schedule?.frequency || 'daily' as const,
    dayOfWeek: schedule?.dayOfWeek || 1,
    dayOfMonth: schedule?.dayOfMonth || 1,
    time: schedule?.time || '09:00',
    enabled: schedule?.enabled ?? true,
    emailRecipients: schedule?.emailRecipients || [''],
    searchFilters: schedule?.searchFilters || {
      keyword: '',
      active: true,
      source: 'both' as const
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const scheduleData = {
      ...formData,
      searchFilters: formData.searchFilters as SearchFilters,
      emailRecipients: formData.emailRecipients.filter(email => email.trim() !== ''),
      lastRun: schedule?.lastRun,
      nextRun: schedule?.nextRun
    };

    onSave(scheduleData);
  };

  const addEmailRecipient = () => {
    setFormData(prev => ({
      ...prev,
      emailRecipients: [...prev.emailRecipients, '']
    }));
  };

  const removeEmailRecipient = (index: number) => {
    setFormData(prev => ({
      ...prev,
      emailRecipients: prev.emailRecipients.filter((_, i) => i !== index)
    }));
  };

  const updateEmailRecipient = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      emailRecipients: prev.emailRecipients.map((email, i) => i === index ? value : email)
    }));
  };

  const updateSearchFilter = (key: keyof SearchFilters, value: any) => {
    setFormData(prev => ({
      ...prev,
      searchFilters: {
        ...prev.searchFilters,
        [key]: value
      }
    }));
  };

  const frequencyOptions = [
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: 'Weekly' },
    { value: 'monthly', label: 'Monthly' }
  ];

  const dayOfWeekOptions = [
    { value: 1, label: 'Monday' },
    { value: 2, label: 'Tuesday' },
    { value: 3, label: 'Wednesday' },
    { value: 4, label: 'Thursday' },
    { value: 5, label: 'Friday' },
    { value: 6, label: 'Saturday' },
    { value: 0, label: 'Sunday' }
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-gray-900">
          {schedule ? 'Edit' : 'Create'} Notification Schedule
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Schedule Name
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="e.g., Daily IT Opportunities"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div className="flex items-center space-x-3 pt-6">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={formData.enabled}
                onChange={(e) => setFormData(prev => ({ ...prev, enabled: e.target.checked }))}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="ml-2 text-sm text-gray-700">Enable notifications</span>
            </label>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            placeholder="Describe what this notification schedule does..."
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>

        {/* Schedule Settings */}
        <div className="border-t border-gray-200 pt-6">
          <h3 className="text-md font-medium text-gray-900 mb-4 flex items-center">
            <Clock className="w-5 h-5 mr-2" />
            Schedule Settings
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Frequency
              </label>
              <select
                value={formData.frequency}
                onChange={(e) => setFormData(prev => ({ ...prev, frequency: e.target.value as any }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                {frequencyOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {formData.frequency === 'weekly' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Day of Week
                </label>
                <select
                  value={formData.dayOfWeek}
                  onChange={(e) => setFormData(prev => ({ ...prev, dayOfWeek: parseInt(e.target.value) }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  {dayOfWeekOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {formData.frequency === 'monthly' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Day of Month
                </label>
                <input
                  type="number"
                  min="1"
                  max="31"
                  value={formData.dayOfMonth}
                  onChange={(e) => setFormData(prev => ({ ...prev, dayOfMonth: parseInt(e.target.value) }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Time
              </label>
              <input
                type="time"
                value={formData.time}
                onChange={(e) => setFormData(prev => ({ ...prev, time: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* Preset Searches */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            IT Category Presets
          </label>
          <div className="flex flex-wrap gap-2">
            {[
              { name: 'IT Services & Computer Systems', naics: '541511,541512,541513,541519', keywords: 'software development OR custom programming OR application development OR systems design' },
              { name: 'Cybersecurity & Technical Consulting', naics: '541690,541715,541330', keywords: 'cybersecurity OR information security OR cyber defense OR security consulting' },
              { name: 'Data, Cloud, & Hosting', naics: '518210,541614', keywords: 'cloud computing OR AWS OR Azure OR data processing OR web hosting' },
              { name: 'Staffing / IT Personnel', naics: '561311,561320,541612', keywords: 'IT staffing OR staff augmentation OR technical staffing' },
              { name: 'Hardware / Software / Electronics', naics: '334111,334112,334118,423430', keywords: 'computer hardware OR servers OR software licenses' }
            ].map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => {
                  setFormData(prev => ({
                    ...prev,
                    searchFilters: {
                      ...prev.searchFilters,
                      keyword: preset.keywords,
                      naicsCode: preset.naics
                    }
                  }));
                }}
                className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>

        {/* Search Filters */}
        <div className="border-t border-gray-200 pt-6">
          <h3 className="text-md font-medium text-gray-900 mb-4 flex items-center">
            <Search className="w-5 h-5 mr-2" />
            Search Criteria
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Keywords
              </label>
              <input
                type="text"
                value={formData.searchFilters.keyword || ''}
                onChange={(e) => updateSearchFilter('keyword', e.target.value)}
                placeholder="Search keywords..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Source
              </label>
              <select
                value={formData.searchFilters.source || 'both'}
                onChange={(e) => updateSearchFilter('source', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="both">Both Sources</option>
                <option value="sam.gov">SAM.gov</option>
                <option value="dc.gov">DC Contracts</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Agency
              </label>
              <input
                type="text"
                value={formData.searchFilters.agency || ''}
                onChange={(e) => updateSearchFilter('agency', e.target.value)}
                placeholder="Agency name..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                NAICS Code
              </label>
              <input
                type="text"
                value={formData.searchFilters.naicsCode || ''}
                onChange={(e) => updateSearchFilter('naicsCode', e.target.value)}
                placeholder="e.g., 541511, 541512..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={formData.searchFilters.active || false}
                onChange={(e) => updateSearchFilter('active', e.target.checked)}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="ml-2 text-sm text-gray-700">Active solicitations only</span>
            </label>
          </div>
        </div>

        {/* Email Recipients */}
        <div className="border-t border-gray-200 pt-6">
          <h3 className="text-md font-medium text-gray-900 mb-4 flex items-center">
            <Mail className="w-5 h-5 mr-2" />
            Email Recipients
          </h3>

          <div className="space-y-3">
            {formData.emailRecipients.map((email, index) => (
              <div key={index} className="flex items-center space-x-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => updateEmailRecipient(index, e.target.value)}
                  placeholder="email@example.com"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                {formData.emailRecipients.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeEmailRecipient(index)}
                    className="p-2 text-red-600 hover:text-red-800"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
            
            <button
              type="button"
              onClick={addEmailRecipient}
              className="flex items-center text-sm text-primary-600 hover:text-primary-700"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add Email Recipient
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700"
          >
            {schedule ? 'Update' : 'Create'} Schedule
          </button>
        </div>
      </form>
    </div>
  );
};

export default NotificationScheduleForm;
