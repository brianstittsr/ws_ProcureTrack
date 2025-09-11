import React, { useState, useEffect } from 'react';
import SearchForm from '../components/search/SearchForm';
import CategorySelector from '../components/search/CategorySelector';
import { EnhancedSearchResults } from '../components/search/EnhancedSearchResults';
import { PlatformCredentialsManager } from '../components/platforms/PlatformCredentialsManager';
import { PlatformStatusDashboard } from '../components/platforms/PlatformStatusDashboard';
import { SearchFilters } from '../types';
import { PlatformSolicitation, PROCUREMENT_PLATFORMS } from '../types/platforms';
import { MultiPlatformService } from '../services/multiPlatformService';
import { PlatformAuthService } from '../services/platformAuthService';
import { Settings, Search, Key } from 'lucide-react';
import toast from 'react-hot-toast';

export const EnhancedSearchPage: React.FC = () => {
  const [solicitations, setSolicitations] = useState<PlatformSolicitation[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [activeTab, setActiveTab] = useState<'search' | 'credentials' | 'status'>('search');
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([
    'sam-gov', 'dc-contracts', 'emma', 'ccsd-bonfire', 'md-courts-bonfire', 'bidnet-direct', 'montgomery-county'
  ]);
  const [userCredentials, setUserCredentials] = useState<any[]>([]);

  const multiPlatformService = MultiPlatformService.getInstance();
  const authService = PlatformAuthService.getInstance();
  const userId = 'demo-user'; // In production, get from auth context

  useEffect(() => {
    loadUserCredentials();
  }, []);

  const loadUserCredentials = async () => {
    try {
      const credentials = await authService.getAllUserCredentials(userId);
      setUserCredentials(credentials);
    } catch (error) {
      console.error('Error loading credentials:', error);
    }
  };

  const handleSearch = async (filters: SearchFilters) => {
    setLoading(true);
    try {
      const results = await multiPlatformService.searchAllPlatforms(
        userId,
        filters,
        selectedPlatforms
      );
      
      setSolicitations(results);
      setCurrentPage(1);
      setTotalPages(Math.ceil(results.length / 10));
      
      toast.success(`Found ${results.length} solicitations across ${selectedPlatforms.length} platforms`);
    } catch (error) {
      console.error('Search error:', error);
      toast.error('Failed to search procurement platforms');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSolicitation = async (solicitation: PlatformSolicitation) => {
    // In production, save to Firebase
    toast.success('Solicitation saved successfully');
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePlatformToggle = (platformId: string) => {
    setSelectedPlatforms(prev => 
      prev.includes(platformId)
        ? prev.filter(id => id !== platformId)
        : [...prev, platformId]
    );
  };

  const getAvailablePlatforms = () => {
    const credentialPlatforms = userCredentials.map(c => c.platformId);
    return PROCUREMENT_PLATFORMS.filter(p => 
      !p.requiresAuth || credentialPlatforms.includes(p.id)
    );
  };

  const getMissingCredentials = () => {
    const credentialPlatforms = userCredentials.map(c => c.platformId);
    return PROCUREMENT_PLATFORMS.filter(p => 
      p.requiresAuth && !credentialPlatforms.includes(p.id)
    );
  };

  const paginatedSolicitations = solicitations.slice(
    (currentPage - 1) * 10,
    currentPage * 10
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Multi-Platform Search</h1>
          <p className="text-gray-600">Search across multiple procurement platforms</p>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('search')}
            className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
              activeTab === 'search'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Search className="h-4 w-4" />
            Search
          </button>
          <button
            onClick={() => setActiveTab('credentials')}
            className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
              activeTab === 'credentials'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Key className="h-4 w-4" />
            Credentials
          </button>
          <button
            onClick={() => setActiveTab('status')}
            className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
              activeTab === 'status'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Settings className="h-4 w-4" />
            Status
          </button>
        </div>
      </div>

      {activeTab === 'credentials' ? (
        <PlatformCredentialsManager userId={userId} />
      ) : activeTab === 'status' ? (
        <PlatformStatusDashboard userId={userId} />
      ) : (
        <>
          {/* Platform Selection */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Platforms to Search</h3>
            
            {/* Missing Credentials Warning */}
            {getMissingCredentials().length > 0 && (
              <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-center gap-2 text-yellow-800 mb-2">
                  <Settings className="h-4 w-4" />
                  <span className="font-medium">Missing Credentials</span>
                </div>
                <p className="text-yellow-700 text-sm mb-2">
                  The following platforms require authentication. Add credentials to search them:
                </p>
                <div className="flex flex-wrap gap-2">
                  {getMissingCredentials().map(platform => (
                    <span key={platform.id} className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-sm">
                      {platform.name}
                    </span>
                  ))}
                </div>
                <button
                  onClick={() => setActiveTab('credentials')}
                  className="mt-2 text-sm text-yellow-800 hover:text-yellow-900 underline"
                >
                  Add credentials →
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {getAvailablePlatforms().map((platform) => {
                const isSelected = selectedPlatforms.includes(platform.id);
                const hasCredentials = userCredentials.some(c => c.platformId === platform.id);
                
                return (
                  <div
                    key={platform.id}
                    className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                      isSelected
                        ? `border-${platform.color}-500 bg-${platform.color}-50`
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => handlePlatformToggle(platform.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg bg-${platform.color}-100`}>
                          <div className={`h-4 w-4 text-${platform.color}-600`}>
                            {/* Platform icon would go here */}
                          </div>
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">{platform.name}</h4>
                          <p className="text-sm text-gray-600">{platform.description}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handlePlatformToggle(platform.id)}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        {platform.requiresAuth && (
                          <span className={`text-xs px-2 py-1 rounded ${
                            hasCredentials 
                              ? 'bg-green-100 text-green-700' 
                              : 'bg-red-100 text-red-700'
                          }`}>
                            {hasCredentials ? 'Authenticated' : 'Auth Required'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Category Selector */}
          <CategorySelector onCategorySelect={(category: any) => {
            // Auto-populate search form with category filters
            const searchEvent = new CustomEvent('categorySelected', { detail: category });
            window.dispatchEvent(searchEvent);
          }} />

          {/* Search Form */}
          <SearchForm onSearch={handleSearch} />

          {/* Search Results */}
          <EnhancedSearchResults
            solicitations={paginatedSolicitations}
            loading={loading}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            onSave={handleSaveSolicitation}
          />
        </>
      )}
    </div>
  );
};
