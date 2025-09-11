import React, { useState } from 'react';
import SearchForm from '../components/search/SearchForm';
import SearchResults from '../components/search/SearchResults';
import CategorySelector from '../components/search/CategorySelector';
import { ProcurementService } from '../services/procurementService';
import { SearchFilters, SearchResult, Solicitation } from '../types';
import toast from 'react-hot-toast';

const SearchPage: React.FC = () => {
  const [searchResult, setSearchResult] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [currentFilters, setCurrentFilters] = useState<SearchFilters>({});

  const procurementService = new ProcurementService();

  const handleSearch = async (filters: SearchFilters) => {
    try {
      setLoading(true);
      setCurrentFilters(filters);
      
      const result = await procurementService.searchAllSources(filters, 1, 50);
      setSearchResult(result);
      
      toast.success(`Found ${result.totalCount} solicitations`);
    } catch (error) {
      console.error('Search error:', error);
      toast.error('Failed to search solicitations. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = async (page: number) => {
    if (!currentFilters) return;
    
    try {
      setLoading(true);
      const result = await procurementService.searchAllSources(currentFilters, page, 50);
      setSearchResult(result);
    } catch (error) {
      console.error('Page change error:', error);
      toast.error('Failed to load page. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSolicitation = (solicitation: Solicitation) => {
    // TODO: Implement save to Firebase
    toast.success('Solicitation saved!');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Search Solicitations</h1>
        <p className="text-gray-600 mt-1">
          Search for procurement opportunities from SAM.gov and DC Contracts
        </p>
      </div>

      <CategorySelector onCategorySelect={handleSearch} />

      <SearchForm onSearch={handleSearch} loading={loading} />

      {searchResult && (
        <SearchResults
          solicitations={searchResult.solicitations}
          totalCount={searchResult.totalCount}
          currentPage={searchResult.currentPage}
          totalPages={searchResult.totalPages}
          loading={loading}
          onPageChange={handlePageChange}
          onSave={handleSaveSolicitation}
        />
      )}
    </div>
  );
};

export default SearchPage;
