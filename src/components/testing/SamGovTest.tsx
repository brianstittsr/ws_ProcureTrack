import React, { useState } from 'react';
import { Play, Download, CheckCircle, XCircle, Loader } from 'lucide-react';
import { SamGovService } from '../../services/samGovService';
import { SearchFilters } from '../../types';

export const SamGovTest: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [testFilters, setTestFilters] = useState<SearchFilters>({
    keyword: 'information technology',
    active: true
  });

  const samGovService = SamGovService.getInstance();

  // Debug environment variables
  React.useEffect(() => {
    console.log('Environment variables check:');
    console.log('REACT_APP_SAM_GOV_API_KEY:', process.env.REACT_APP_SAM_GOV_API_KEY);
    console.log('All REACT_APP_ vars:', Object.keys(process.env).filter(key => key.startsWith('REACT_APP_')));
  }, []);

  const runTest = async () => {
    setIsLoading(true);
    setError(null);
    setResults(null);

    try {
      console.log('Testing SAM.gov API with filters:', testFilters);
      
      const result = await samGovService.searchSolicitations(testFilters, 1, 10);
      
      console.log('SAM.gov API Response:', result);
      setResults(result);
      
    } catch (err: any) {
      console.error('SAM.gov API Error:', err);
      setError(err.message || 'Failed to fetch data from SAM.gov');
    } finally {
      setIsLoading(false);
    }
  };

  const testConnection = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Test basic API connectivity through proxy
      const response = await fetch('/api/sam-gov?limit=1', {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setResults({ 
          connectionTest: 'SUCCESS', 
          status: response.status,
          message: 'Proxy connection working',
          recordCount: data.totalRecords || 0
        });
      } else {
        setError(`Connection failed: ${response.status} ${response.statusText}`);
      }
    } catch (err: any) {
      setError(`Connection error: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">SAM.gov API Test</h2>
        <div className="flex space-x-3">
          <button
            onClick={testConnection}
            disabled={isLoading}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {isLoading ? <Loader className="w-4 h-4 mr-2 animate-spin" /> : <CheckCircle className="w-4 h-4 mr-2" />}
            Test Connection
          </button>
          <button
            onClick={runTest}
            disabled={isLoading}
            className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 transition-colors"
          >
            {isLoading ? <Loader className="w-4 h-4 mr-2 animate-spin" /> : <Play className="w-4 h-4 mr-2" />}
            Run Data Test
          </button>
        </div>
      </div>

      {/* Test Configuration */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <h3 className="text-lg font-semibold mb-3">Test Configuration</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search Keyword
            </label>
            <input
              type="text"
              value={testFilters.keyword || ''}
              onChange={(e) => setTestFilters(prev => ({ ...prev, keyword: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., information technology"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              NAICS Code (Optional)
            </label>
            <input
              type="text"
              value={testFilters.naicsCode || ''}
              onChange={(e) => setTestFilters(prev => ({ ...prev, naicsCode: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., 541512"
            />
          </div>
        </div>
        <div className="mt-4">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={testFilters.active}
              onChange={(e) => setTestFilters(prev => ({ ...prev, active: e.target.checked }))}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="ml-2 text-sm text-gray-700">Active solicitations only</span>
          </label>
        </div>
      </div>

      {/* API Key Status */}
      <div className="mb-6 p-4 bg-blue-50 rounded-lg">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            {process.env.REACT_APP_SAM_GOV_API_KEY ? 
              <CheckCircle className="w-5 h-5 text-green-500" /> : 
              <XCircle className="w-5 h-5 text-red-500" />
            }
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium text-gray-900">
              API Key Status: {process.env.REACT_APP_SAM_GOV_API_KEY ? 'Configured' : 'Missing'}
            </p>
            {process.env.REACT_APP_SAM_GOV_API_KEY && (
              <p className="text-sm text-gray-600">
                Key: {process.env.REACT_APP_SAM_GOV_API_KEY.substring(0, 8)}...
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Results */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center">
            <XCircle className="w-5 h-5 text-red-500 mr-2" />
            <h3 className="text-lg font-semibold text-red-800">Error</h3>
          </div>
          <p className="mt-2 text-red-700">{error}</p>
        </div>
      )}

      {results && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
              <h3 className="text-lg font-semibold text-green-800">Results</h3>
            </div>
            <button
              onClick={() => {
                const dataStr = JSON.stringify(results, null, 2);
                const dataBlob = new Blob([dataStr], { type: 'application/json' });
                const url = URL.createObjectURL(dataBlob);
                const link = document.createElement('a');
                link.href = url;
                link.download = 'samgov-test-results.json';
                link.click();
              }}
              className="flex items-center px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700"
            >
              <Download className="w-4 h-4 mr-1" />
              Download JSON
            </button>
          </div>

          {results.connectionTest ? (
            <div>
              <p className="text-green-700">
                <strong>Connection Status:</strong> {results.connectionTest}
              </p>
              <p className="text-green-700">
                <strong>HTTP Status:</strong> {results.status}
              </p>
            </div>
          ) : (
            <div>
              <p className="text-green-700 mb-2">
                <strong>Total Records:</strong> {results.totalCount || 0}
              </p>
              <p className="text-green-700 mb-4">
                <strong>Solicitations Retrieved:</strong> {results.solicitations?.length || 0}
              </p>

              {results.solicitations && results.solicitations.length > 0 && (
                <div className="mt-4">
                  <h4 className="font-semibold text-gray-900 mb-2">Sample Solicitations:</h4>
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {results.solicitations.slice(0, 3).map((solicitation: any, index: number) => (
                      <div key={index} className="p-3 bg-white border border-gray-200 rounded">
                        <h5 className="font-medium text-gray-900">{solicitation.title}</h5>
                        <p className="text-sm text-gray-600 mt-1">{solicitation.agency}</p>
                        <p className="text-sm text-gray-500 mt-1">
                          Posted: {new Date(solicitation.postedDate).toLocaleDateString()}
                        </p>
                        {solicitation.naicsCode && (
                          <p className="text-sm text-gray-500">
                            NAICS: {solicitation.naicsCode} - {solicitation.naicsDescription}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <details className="mt-4">
            <summary className="cursor-pointer text-sm font-medium text-gray-700 hover:text-gray-900">
              View Raw Response
            </summary>
            <pre className="mt-2 p-3 bg-gray-100 rounded text-xs overflow-auto max-h-64">
              {JSON.stringify(results, null, 2)}
            </pre>
          </details>
        </div>
      )}
    </div>
  );
};
