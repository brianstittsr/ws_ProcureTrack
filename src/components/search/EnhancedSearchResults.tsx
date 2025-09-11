import React, { useState } from 'react';
import { 
  ExternalLink, 
  Calendar, 
  Building, 
  Clock, 
  DollarSign, 
  User, 
  Phone, 
  Mail, 
  AlertTriangle,
  CheckCircle,
  Building2,
  Landmark,
  GraduationCap,
  Scale,
  Network,
  MapPin
} from 'lucide-react';
import { PlatformSolicitation } from '../../types/platforms';
import { MultiPlatformService } from '../../services/multiPlatformService';

interface EnhancedSearchResultsProps {
  solicitations: PlatformSolicitation[];
  loading: boolean;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onSave?: (solicitation: PlatformSolicitation) => void;
}

const platformIcons = {
  'sam-gov': Building2,
  'emma': Landmark,
  'ccsd-bonfire': GraduationCap,
  'md-courts-bonfire': Scale,
  'bidnet-direct': Network,
  'montgomery-county': MapPin,
  'dc-contracts': Building
};

const platformColors = {
  'sam-gov': 'blue',
  'emma': 'green',
  'ccsd-bonfire': 'purple',
  'md-courts-bonfire': 'red',
  'bidnet-direct': 'orange',
  'montgomery-county': 'indigo',
  'dc-contracts': 'teal'
};

export const EnhancedSearchResults: React.FC<EnhancedSearchResultsProps> = ({
  solicitations,
  loading,
  currentPage,
  totalPages,
  onPageChange,
  onSave
}) => {
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());
  const multiPlatformService = MultiPlatformService.getInstance();

  const toggleExpanded = (id: string) => {
    const newExpanded = new Set(expandedCards);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedCards(newExpanded);
  };

  const getUrgencyLevel = (responseDate: string) => {
    if (!responseDate) return 'unknown';
    
    const daysUntilDue = Math.ceil(
      (new Date(responseDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
    );
    
    if (daysUntilDue < 0) return 'expired';
    if (daysUntilDue <= 3) return 'urgent';
    if (daysUntilDue <= 7) return 'moderate';
    return 'low';
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'expired': return 'bg-gray-100 text-gray-600';
      case 'urgent': return 'bg-red-100 text-red-800';
      case 'moderate': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const handleDirectSubmission = (solicitation: PlatformSolicitation) => {
    const submissionUrl = multiPlatformService.getSubmissionUrl(solicitation.platformId, solicitation.externalId);
    if (solicitation.loginRequired) {
      const loginUrl = multiPlatformService.getLoginUrl(solicitation.platformId);
      window.open(loginUrl, '_blank');
    } else {
      window.open(submissionUrl, '_blank');
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="bg-white rounded-lg border border-gray-200 p-6 animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-1/2 mb-4"></div>
            <div className="space-y-2">
              <div className="h-3 bg-gray-200 rounded"></div>
              <div className="h-3 bg-gray-200 rounded w-5/6"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (solicitations.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg">
        <Building className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No solicitations found</h3>
        <p className="text-gray-600">Try adjusting your search criteria or check different platforms</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Results Summary */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              {solicitations.length} Solicitations Found
            </h3>
            <p className="text-gray-600">
              Showing results from {new Set(solicitations.map(s => s.platformName)).size} platforms
            </p>
          </div>
          <div className="flex gap-2">
            {Array.from(new Set(solicitations.map(s => s.platformId))).map(platformId => {
              const count = solicitations.filter(s => s.platformId === platformId).length;
              const IconComponent = platformIcons[platformId as keyof typeof platformIcons] || Building;
              const color = platformColors[platformId as keyof typeof platformColors] || 'gray';
              
              return (
                <div key={platformId} className={`flex items-center gap-1 px-2 py-1 rounded-full bg-${color}-100 text-${color}-700 text-sm`}>
                  <IconComponent className="h-3 w-3" />
                  <span>{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Solicitation Cards */}
      <div className="space-y-4">
        {solicitations.map((solicitation) => {
          const urgency = getUrgencyLevel(solicitation.responseDate);
          const isExpanded = expandedCards.has(solicitation.id);
          const IconComponent = platformIcons[solicitation.platformId as keyof typeof platformIcons] || Building;
          const platformColor = platformColors[solicitation.platformId as keyof typeof platformColors] || 'gray';

          return (
            <div key={solicitation.id} className="bg-white rounded-lg border border-gray-200 hover:shadow-md transition-shadow">
              {/* Card Header */}
              <div className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className={`p-2 rounded-lg bg-${platformColor}-100`}>
                        <IconComponent className={`h-4 w-4 text-${platformColor}-600`} />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 hover:text-blue-600 cursor-pointer">
                          {solicitation.title}
                        </h3>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <span className={`px-2 py-1 rounded-full bg-${platformColor}-100 text-${platformColor}-700`}>
                            {solicitation.platformName}
                          </span>
                          {solicitation.loginRequired && (
                            <span className="px-2 py-1 rounded-full bg-orange-100 text-orange-700 flex items-center gap-1">
                              <AlertTriangle className="h-3 w-3" />
                              Login Required
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Building className="h-4 w-4" />
                        <span>{solicitation.agency}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Calendar className="h-4 w-4" />
                        <span>Posted: {new Date(solicitation.postedDate).toLocaleDateString()}</span>
                      </div>
                      {solicitation.responseDate && (
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="h-4 w-4" />
                          <span className={`px-2 py-1 rounded-full text-xs ${getUrgencyColor(urgency)}`}>
                            Due: {new Date(solicitation.responseDate).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>

                    {solicitation.description && (
                      <p className="text-gray-700 mb-4 line-clamp-3">
                        {solicitation.description}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-2 ml-4">
                    {/* Direct Submission Button */}
                    <button
                      onClick={() => handleDirectSubmission(solicitation)}
                      className={`px-4 py-2 bg-${platformColor}-600 text-white rounded-lg hover:bg-${platformColor}-700 flex items-center gap-2 text-sm`}
                    >
                      <ExternalLink className="h-4 w-4" />
                      {solicitation.loginRequired ? 'Login & Submit' : 'Submit Response'}
                    </button>

                    {/* Save Button */}
                    {onSave && (
                      <button
                        onClick={() => onSave(solicitation)}
                        className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center gap-2 text-sm"
                      >
                        <CheckCircle className="h-4 w-4" />
                        Save
                      </button>
                    )}

                    {/* Expand/Collapse Button */}
                    <button
                      onClick={() => toggleExpanded(solicitation.id)}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm"
                    >
                      {isExpanded ? 'Less Info' : 'More Info'}
                    </button>
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="mt-6 pt-6 border-t border-gray-200 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Left Column */}
                      <div className="space-y-4">
                        {solicitation.naicsCode && (
                          <div>
                            <h4 className="font-medium text-gray-900 mb-1">NAICS Code</h4>
                            <p className="text-gray-700">{solicitation.naicsCode}</p>
                            {solicitation.naicsDescription && (
                              <p className="text-sm text-gray-600">{solicitation.naicsDescription}</p>
                            )}
                          </div>
                        )}

                        {solicitation.estimatedValue && (
                          <div>
                            <h4 className="font-medium text-gray-900 mb-1 flex items-center gap-2">
                              <DollarSign className="h-4 w-4" />
                              Estimated Value
                            </h4>
                            <p className="text-gray-700">{solicitation.estimatedValue}</p>
                          </div>
                        )}

                        <div>
                          <h4 className="font-medium text-gray-900 mb-1">Office</h4>
                          <p className="text-gray-700">{solicitation.office}</p>
                        </div>
                      </div>

                      {/* Right Column */}
                      <div className="space-y-4">
                        {solicitation.contactInfo && (
                          <div>
                            <h4 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
                              <User className="h-4 w-4" />
                              Contact Information
                            </h4>
                            <div className="space-y-2">
                              <p className="text-gray-700">{solicitation.contactInfo.name}</p>
                              {solicitation.contactInfo.email && (
                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                  <Mail className="h-4 w-4" />
                                  <a 
                                    href={`mailto:${solicitation.contactInfo.email}`}
                                    className="text-blue-600 hover:underline"
                                  >
                                    {solicitation.contactInfo.email}
                                  </a>
                                </div>
                              )}
                              {solicitation.contactInfo.phone && (
                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                  <Phone className="h-4 w-4" />
                                  <span>{solicitation.contactInfo.phone}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        <div>
                          <h4 className="font-medium text-gray-900 mb-1">External ID</h4>
                          <p className="text-gray-700 font-mono text-sm">{solicitation.externalId}</p>
                        </div>

                        <div>
                          <h4 className="font-medium text-gray-900 mb-1">Direct Links</h4>
                          <div className="space-y-2">
                            <a
                              href={solicitation.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block text-blue-600 hover:underline text-sm"
                            >
                              View Original Posting
                            </a>
                            <a
                              href={solicitation.submissionUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block text-blue-600 hover:underline text-sm"
                            >
                              Direct Submission Link
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white rounded-lg border border-gray-200 px-6 py-3">
          <div className="text-sm text-gray-700">
            Page {currentPage} of {totalPages}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-3 py-1 border border-gray-300 rounded text-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            {[...Array(Math.min(5, totalPages))].map((_, i) => {
              const page = i + 1;
              return (
                <button
                  key={page}
                  onClick={() => onPageChange(page)}
                  className={`px-3 py-1 border rounded text-sm ${
                    currentPage === page
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {page}
                </button>
              );
            })}
            <button
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-3 py-1 border border-gray-300 rounded text-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
