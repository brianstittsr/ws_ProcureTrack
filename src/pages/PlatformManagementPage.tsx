import React, { useState, useEffect } from 'react';
import { Shield, Globe, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { PlatformAuthService } from '../services/platformAuthService';
import { PlatformCredentials, PROCUREMENT_PLATFORMS } from '../types/platforms';
import PlatformConfigForm from '../components/platforms/PlatformConfigForm';
import CredentialManagement from '../components/platforms/CredentialManagement';
import PlatformStatusCard from '../components/platforms/PlatformStatusCard';

export const PlatformManagementPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'credentials' | 'add-platform'>('overview');
  const [userCredentials, setUserCredentials] = useState<PlatformCredentials[]>([]);
  const [platformStatuses, setPlatformStatuses] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null);

  const authService = PlatformAuthService.getInstance();
  const userId = 'demo-user'; // In production, get from auth context

  useEffect(() => {
    const loadData = async () => {
      await loadUserCredentials();
      await checkPlatformStatuses();
    };
    loadData();
  }, []);

  const loadUserCredentials = async () => {
    try {
      const credentials = await authService.getAllUserCredentials(userId);
      setUserCredentials(credentials);
    } catch (error) {
      console.error('Error loading credentials:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkPlatformStatuses = async () => {
    const statuses: Record<string, boolean> = {};
    
    for (const platform of PROCUREMENT_PLATFORMS) {
      try {
        const credentials = await authService.getCredentials(userId, platform.id);
        if (credentials) {
          const isConnected = await authService.testConnection(platform.id, credentials);
          statuses[platform.id] = isConnected;
        } else {
          statuses[platform.id] = false;
        }
      } catch (error) {
        statuses[platform.id] = false;
      }
    }
    
    setPlatformStatuses(statuses);
  };

  const handleCredentialSaved = () => {
    loadUserCredentials();
    checkPlatformStatuses();
  };

  const getStatusIcon = (platformId: string) => {
    const hasCredentials = userCredentials.some(c => c.platformId === platformId);
    const isConnected = platformStatuses[platformId];

    if (!hasCredentials) {
      return <AlertCircle className="w-5 h-5 text-yellow-500" />;
    }
    
    return isConnected ? 
      <CheckCircle className="w-5 h-5 text-green-500" /> : 
      <XCircle className="w-5 h-5 text-red-500" />;
  };

  const getStatusText = (platformId: string) => {
    const hasCredentials = userCredentials.some(c => c.platformId === platformId);
    const isConnected = platformStatuses[platformId];

    if (!hasCredentials) return 'Not Configured';
    return isConnected ? 'Connected' : 'Connection Failed';
  };

  const connectedCount = Object.values(platformStatuses).filter(Boolean).length;
  const totalPlatforms = PROCUREMENT_PLATFORMS.length;

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Platform Management</h1>
        <p className="text-gray-600">
          Manage procurement platform connections and credentials in one central location.
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Connected Platforms</p>
              <p className="text-3xl font-bold text-gray-900">{connectedCount}/{totalPlatforms}</p>
            </div>
            <Globe className="w-8 h-8 text-blue-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Stored Credentials</p>
              <p className="text-3xl font-bold text-gray-900">{userCredentials.length}</p>
            </div>
            <Shield className="w-8 h-8 text-green-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Platforms</p>
              <p className="text-3xl font-bold text-gray-900">{connectedCount}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-purple-500" />
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'overview'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Platform Overview
          </button>
          <button
            onClick={() => setActiveTab('credentials')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'credentials'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Manage Credentials
          </button>
          <button
            onClick={() => setActiveTab('add-platform')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'add-platform'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Add Platform
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PROCUREMENT_PLATFORMS.map((platform) => (
            <PlatformStatusCard
              key={platform.id}
              platform={platform}
              status={getStatusText(platform.id)}
              statusIcon={getStatusIcon(platform.id)}
              onConfigure={() => {
                setSelectedPlatform(platform.id);
                setActiveTab('credentials');
              }}
              onTest={() => checkPlatformStatuses()}
            />
          ))}
        </div>
      )}

      {activeTab === 'credentials' && (
        <CredentialManagement
          userId={userId}
          selectedPlatform={selectedPlatform}
          onCredentialSaved={handleCredentialSaved}
          onPlatformSelect={setSelectedPlatform}
        />
      )}

      {activeTab === 'add-platform' && (
        <PlatformConfigForm
          onPlatformAdded={() => {
            // Refresh platform list and switch to overview
            setActiveTab('overview');
            checkPlatformStatuses();
          }}
        />
      )}
    </div>
  );
};
