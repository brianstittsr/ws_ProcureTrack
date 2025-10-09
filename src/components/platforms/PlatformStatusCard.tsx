import React from 'react';
import { Settings, TestTube, ExternalLink } from 'lucide-react';
import { ProcurementPlatform } from '../../types/platforms';

interface PlatformStatusCardProps {
  platform: ProcurementPlatform;
  status: string;
  statusIcon: React.ReactNode;
  onConfigure: () => void;
  onTest: () => void;
}

export const PlatformStatusCard: React.FC<PlatformStatusCardProps> = ({
  platform,
  status,
  statusIcon,
  onConfigure,
  onTest
}) => {
  const getStatusColor = () => {
    if (status === 'Connected') return 'text-green-600 bg-green-50 border-green-200';
    if (status === 'Connection Failed') return 'text-red-600 bg-red-50 border-red-200';
    return 'text-yellow-600 bg-yellow-50 border-yellow-200';
  };

  const getColorClasses = (color: string) => {
    const colorMap: Record<string, string> = {
      blue: 'bg-blue-500',
      green: 'bg-green-500',
      purple: 'bg-purple-500',
      red: 'bg-red-500',
      orange: 'bg-orange-500',
      indigo: 'bg-indigo-500',
      teal: 'bg-teal-500',
      pink: 'bg-pink-500',
      yellow: 'bg-yellow-500',
      gray: 'bg-gray-500'
    };
    return colorMap[color] || 'bg-blue-500';
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center">
          <div className={`w-10 h-10 rounded-lg ${getColorClasses(platform.color)} flex items-center justify-center text-white mr-3`}>
            <span className="text-lg font-semibold">
              {platform.name.charAt(0)}
            </span>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{platform.name}</h3>
            <p className="text-sm text-gray-600">{platform.description}</p>
          </div>
        </div>
        {statusIcon}
      </div>

      <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor()} mb-4`}>
        {status}
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center text-sm text-gray-600">
          <span className="font-medium mr-2">Auth Type:</span>
          <span className="capitalize">{platform.authType.replace('_', ' ')}</span>
        </div>
        <div className="flex items-center text-sm text-gray-600">
          <span className="font-medium mr-2">Categories:</span>
          <span>{platform.categories.slice(0, 2).join(', ')}</span>
          {platform.categories.length > 2 && (
            <span className="text-gray-400"> +{platform.categories.length - 2} more</span>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <div className="flex space-x-2">
          <button
            onClick={onConfigure}
            className="flex items-center px-3 py-1.5 text-sm text-blue-600 bg-blue-50 rounded-md hover:bg-blue-100 transition-colors"
          >
            <Settings className="w-4 h-4 mr-1" />
            Configure
          </button>
          <button
            onClick={onTest}
            className="flex items-center px-3 py-1.5 text-sm text-gray-600 bg-gray-50 rounded-md hover:bg-gray-100 transition-colors"
          >
            <TestTube className="w-4 h-4 mr-1" />
            Test
          </button>
        </div>
        <a
          href={platform.baseUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center text-sm text-gray-500 hover:text-gray-700 transition-colors"
        >
          <ExternalLink className="w-4 h-4 mr-1" />
          Visit
        </a>
      </div>
    </div>
  );
};

export default PlatformStatusCard;
