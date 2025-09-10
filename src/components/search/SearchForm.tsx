import React, { useState } from 'react';
import { Search, Filter, Calendar, Building, Tag } from 'lucide-react';
import { SearchFilters } from '../../types';

interface SearchFormProps {
  onSearch: (filters: SearchFilters) => void;
  loading?: boolean;
}

const SearchForm: React.FC<SearchFormProps> = ({ onSearch, loading = false }) => {
  const [filters, setFilters] = useState<SearchFilters>({
    keyword: '',
    agency: '',
    naicsCode: '',
    postedAfter: '',
    postedBefore: '',
    responseAfter: '',
    responseBefore: '',
    active: true,
    setAside: '',
    source: 'both',
  });

  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(filters);
  };

  const handleInputChange = (field: keyof SearchFilters, value: any) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const clearFilters = () => {
    setFilters({
      keyword: '',
      agency: '',
      naicsCode: '',
      postedAfter: '',
      postedBefore: '',
      responseAfter: '',
      responseBefore: '',
      active: true,
      setAside: '',
      source: 'both',
    });
  };

  const presetSearches = [
    {
      name: 'IT Services',
      filters: {
        keyword: 'information technology OR software OR IT services',
        naicsCode: '541511,541512,541513,541519',
        active: true,
      }
    },
    {
      name: 'Cloud Computing',
      filters: {
        keyword: 'cloud computing OR AWS OR Azure OR cloud services',
        active: true,
      }
    },
    {
      name: 'Cybersecurity',
      filters: {
        keyword: 'cybersecurity OR security OR FISMA OR cyber',
        active: true,
      }
    },
    {
      name: 'Software Development',
      filters: {
        keyword: 'software development OR application development OR custom software',
        naicsCode: '541511',
        active: true,
      }
    }
  ];

  const applyPreset = (preset: any) => {
    setFilters(prev => ({ ...prev, ...preset.filters }));
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-gray-900">Search Solicitations</h2>
        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="flex items-center text-sm text-primary-600 hover:text-primary-700"
        >
          <Filter className="w-4 h-4 mr-1" />
          {showAdvanced ? 'Hide' : 'Show'} Advanced Filters
        </button>
      </div>

      {/* Preset Searches */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Quick Searches
        </label>
        <div className="flex flex-wrap gap-2">
          {presetSearches.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => applyPreset(preset)}
              className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Basic Search */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Keywords
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                value={filters.keyword || ''}
                onChange={(e) => handleInputChange('keyword', e.target.value)}
                placeholder="Search by title, description, or keywords..."
                className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Source
            </label>
            <select
              value={filters.source || 'both'}
              onChange={(e) => handleInputChange('source', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="both">Both Sources</option>
              <option value="sam.gov">SAM.gov</option>
              <option value="dc.gov">DC Contracts</option>
            </select>
          </div>
        </div>

        {/* Advanced Filters */}
        {showAdvanced && (
          <div className="border-t border-gray-200 pt-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <Building className="inline w-4 h-4 mr-1" />
                  Agency
                </label>
                <input
                  type="text"
                  value={filters.agency || ''}
                  onChange={(e) => handleInputChange('agency', e.target.value)}
                  placeholder="Department or agency name..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <Tag className="inline w-4 h-4 mr-1" />
                  NAICS Code
                </label>
                <input
                  type="text"
                  value={filters.naicsCode || ''}
                  onChange={(e) => handleInputChange('naicsCode', e.target.value)}
                  placeholder="e.g., 541511, 541512..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <Calendar className="inline w-4 h-4 mr-1" />
                  Posted After
                </label>
                <input
                  type="date"
                  value={filters.postedAfter || ''}
                  onChange={(e) => handleInputChange('postedAfter', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <Calendar className="inline w-4 h-4 mr-1" />
                  Response Due After
                </label>
                <input
                  type="date"
                  value={filters.responseAfter || ''}
                  onChange={(e) => handleInputChange('responseAfter', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Set-Aside Type
                </label>
                <select
                  value={filters.setAside || ''}
                  onChange={(e) => handleInputChange('setAside', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="">All Types</option>
                  <option value="SBA">Small Business</option>
                  <option value="8A">8(a) Business Development</option>
                  <option value="SDVOSB">Service-Disabled Veteran-Owned</option>
                  <option value="WOSB">Women-Owned Small Business</option>
                  <option value="HUBZone">HUBZone</option>
                </select>
              </div>

              <div className="flex items-center space-x-4 pt-6">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={filters.active || false}
                    onChange={(e) => handleInputChange('active', e.target.checked)}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Active only</span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-200">
          <button
            type="button"
            onClick={clearFilters}
            className="text-sm text-gray-600 hover:text-gray-800"
          >
            Clear All Filters
          </button>
          
          <div className="flex space-x-3">
            <button
              type="submit"
              disabled={loading}
              className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Searching...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4 mr-2" />
                  Search
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default SearchForm;
