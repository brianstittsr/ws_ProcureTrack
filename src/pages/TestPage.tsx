import React from 'react';
import { SamGovTest } from '../components/testing/SamGovTest';
import { PlatformResourceList } from '../components/PlatformResourceList';

export const TestPage: React.FC = () => {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">API Testing Dashboard</h1>
        <p className="text-gray-600">
          Test data extraction from procurement platforms to verify API connections and data quality.
        </p>
      </div>

      <div className="mb-8">
        <PlatformResourceList />
      </div>

      <SamGovTest />
    </div>
  );
};
