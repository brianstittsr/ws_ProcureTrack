import React from 'react';
import { ExternalLink, Calendar, Building, Tag, Clock, FileText, Bookmark } from 'lucide-react';
import { Solicitation } from '../../types';

interface SearchResultsProps {
  solicitations: Solicitation[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
  loading: boolean;
  onPageChange: (page: number) => void;
  onSave?: (solicitation: Solicitation) => void;
}

const SearchResults: React.FC<SearchResultsProps> = ({
  solicitations,
  totalCount,
  currentPage,
  totalPages,
  loading,
  onPageChange,
  onSave
}) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getDaysUntilResponse = (responseDate: string) => {
    if (!responseDate) return null;
    const today = new Date();
    const response = new Date(responseDate);
    const diffTime = response.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getUrgencyColor = (days: number | null) => {
    if (days === null) return 'text-gray-500';
    if (days <= 7) return 'text-red-600';
    if (days <= 14) return 'text-yellow-600';
    return 'text-green-600';
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          <span className="ml-3 text-gray-600">Searching solicitations...</span>
        </div>
      </div>
    );
  }

  if (solicitations.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
        <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No solicitations found</h3>
        <p className="text-gray-600">Try adjusting your search criteria or filters</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Results Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Search Results
            </h3>
            <p className="text-sm text-gray-600">
              Found {totalCount.toLocaleString()} solicitations
            </p>
          </div>
          <div className="text-sm text-gray-500">
            Page {currentPage} of {totalPages}
          </div>
        </div>
      </div>

      {/* Results List */}
      <div className="space-y-4">
        {solicitations.map((solicitation) => {
          const daysUntilResponse = getDaysUntilResponse(solicitation.responseDate);
          
          return (
            <div key={solicitation.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  {/* Title and Source */}
                  <div className="flex items-start justify-between mb-3">
                    <h4 className="text-lg font-semibold text-gray-900 flex-1 pr-4">
                      {solicitation.title}
                    </h4>
                    <div className="flex items-center space-x-2">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        solicitation.source === 'sam.gov' 
                          ? 'bg-blue-100 text-blue-800' 
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {solicitation.source}
                      </span>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        solicitation.active 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {solicitation.active ? 'Active' : 'Closed'}
                      </span>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-gray-600 mb-4 line-clamp-3">
                    {solicitation.description}
                  </p>

                  {/* Metadata Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                    <div className="flex items-center text-sm text-gray-600">
                      <Building className="w-4 h-4 mr-2" />
                      <div>
                        <div className="font-medium">{solicitation.agency}</div>
                        <div className="text-xs text-gray-500">{solicitation.office}</div>
                      </div>
                    </div>

                    <div className="flex items-center text-sm text-gray-600">
                      <Calendar className="w-4 h-4 mr-2" />
                      <div>
                        <div className="font-medium">Posted</div>
                        <div className="text-xs">{formatDate(solicitation.postedDate)}</div>
                      </div>
                    </div>

                    {solicitation.responseDate && (
                      <div className="flex items-center text-sm">
                        <Clock className="w-4 h-4 mr-2 text-gray-400" />
                        <div>
                          <div className="font-medium text-gray-600">Response Due</div>
                          <div className={`text-xs font-medium ${getUrgencyColor(daysUntilResponse)}`}>
                            {formatDate(solicitation.responseDate)}
                            {daysUntilResponse !== null && (
                              <span className="ml-1">
                                ({daysUntilResponse > 0 ? `${daysUntilResponse} days left` : 'Overdue'})
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {solicitation.naicsCode && (
                      <div className="flex items-center text-sm text-gray-600">
                        <Tag className="w-4 h-4 mr-2" />
                        <div>
                          <div className="font-medium">NAICS</div>
                          <div className="text-xs">{solicitation.naicsCode}</div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Set-Aside and NAICS Description */}
                  {(solicitation.setAsideCode || solicitation.naicsDescription) && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {solicitation.setAsideCode && (
                        <span className="inline-flex px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded-full">
                          {solicitation.setAsideCode}
                        </span>
                      )}
                      {solicitation.naicsDescription && (
                        <span className="inline-flex px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded-full">
                          {solicitation.naicsDescription}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <a
                        href={solicitation.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center text-sm text-primary-600 hover:text-primary-700"
                      >
                        <ExternalLink className="w-4 h-4 mr-1" />
                        View Details
                      </a>
                      
                      {solicitation.attachments && solicitation.attachments.length > 0 && (
                        <span className="text-sm text-gray-500">
                          {solicitation.attachments.length} attachment{solicitation.attachments.length > 1 ? 's' : ''}
                        </span>
                      )}
                    </div>

                    {onSave && (
                      <button
                        onClick={() => onSave(solicitation)}
                        className="inline-flex items-center text-sm text-gray-600 hover:text-gray-800"
                      >
                        <Bookmark className="w-4 h-4 mr-1" />
                        Save
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Showing {((currentPage - 1) * 50) + 1} to {Math.min(currentPage * 50, totalCount)} of {totalCount} results
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage <= 1}
                className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              
              {/* Page Numbers */}
              <div className="flex items-center space-x-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const pageNum = Math.max(1, currentPage - 2) + i;
                  if (pageNum > totalPages) return null;
                  
                  return (
                    <button
                      key={pageNum}
                      onClick={() => onPageChange(pageNum)}
                      className={`px-3 py-1 text-sm rounded ${
                        pageNum === currentPage
                          ? 'bg-primary-600 text-white'
                          : 'border border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>
              
              <button
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage >= totalPages}
                className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchResults;
