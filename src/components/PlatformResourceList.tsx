import React from 'react';
import { PROCUREMENT_PLATFORMS } from '../types/platforms';

export const PlatformResourceList: React.FC = () => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">Procurement Platform Resources</h2>
      <div className="space-y-3">
        {PROCUREMENT_PLATFORMS.map((platform) => (
          <div key={platform.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div>
              <h3 className="font-medium text-gray-900">{platform.name}</h3>
              <p className="text-sm text-gray-600">{platform.description}</p>
            </div>
            <a
              href={platform.baseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-800 underline text-sm"
            >
              {platform.baseUrl}
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};
