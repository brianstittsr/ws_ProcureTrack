import React, { useState, useEffect } from 'react';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  AlertTriangle, 
  RefreshCw,
  Building2,
  Landmark,
  GraduationCap,
  Scale,
  Network,
  MapPin,
  Building,
  Key
} from 'lucide-react';
import { PROCUREMENT_PLATFORMS, PlatformCredentials } from '../../types/platforms';
import { PlatformAuthService } from '../../services/platformAuthService';
import { MultiPlatformService } from '../../services/multiPlatformService';
import toast from 'react-hot-toast';

interface PlatformStatusDashboardProps {
  userId: string;
}

interface PlatformStatus {
  platformId: string;
  name: string;
  status: 'connected' | 'disconnected' | 'error' | 'testing';
  lastChecked?: string;
  hasCredentials: boolean;
  requiresAuth: boolean;
  solicitations: number;
  lastSync?: string;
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

export const PlatformStatusDashboard: React.FC<PlatformStatusDashboardProps> = ({ userId }) => {
  const [platformStatuses, setPlatformStatuses] = useState<PlatformStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const authService = PlatformAuthService.getInstance();
  const multiPlatformService = MultiPlatformService.getInstance();

  useEffect(() => {
    loadPlatformStatuses();
  }, [userId]);

  const loadPlatformStatuses = async () => {
    try {
      setLoading(true);
      const credentials = await authService.getAllUserCredentials(userId);
      const credentialMap = new Map(credentials.map(c => [c.platformId, c]));

      const statuses: PlatformStatus[] = await Promise.all(
        PROCUREMENT_PLATFORMS.map(async (platform) => {
          const credential = credentialMap.get(platform.id);
          const hasCredentials = !!credential;
          
          let status: PlatformStatus['status'] = 'disconnected';
          let solicitations = 0;

          if (!platform.requiresAuth || hasCredentials) {
            try {
              // Test connection and get solicitation count
              if (hasCredentials) {
                const isConnected = await authService.testConnection(platform.id, credential);
                status = isConnected ? 'connected' : 'error';
              } else {
                status = 'connected'; // For platforms that don't require auth
              }

              // Get recent solicitation count (mock data for now)
              solicitations = await getMockSolicitationCount(platform.id);
            } catch (error) {
              status = 'error';
            }
          }

          return {
            platformId: platform.id,
            name: platform.name,
            status,
            lastChecked: new Date().toISOString(),
            hasCredentials,
            requiresAuth: platform.requiresAuth,
            solicitations,
            lastSync: hasCredentials ? new Date().toISOString() : undefined
          };
        })
      );

      setPlatformStatuses(statuses);
    } catch (error) {
      console.error('Error loading platform statuses:', error);
      toast.error('Failed to load platform statuses');
    } finally {
      setLoading(false);
    }
  };

  const getMockSolicitationCount = async (platformId: string): Promise<number> => {
    // Mock solicitation counts - in production, this would query actual data
    const counts = {
      'sam-gov': 1247,
      'emma': 89,
      'ccsd-bonfire': 23,
      'md-courts-bonfire': 12,
      'bidnet-direct': 456,
      'montgomery-county': 34,
      'dc-contracts': 178
    };
    return counts[platformId as keyof typeof counts] || 0;
  };

  const refreshPlatformStatus = async (platformId: string) => {
    try {
      setRefreshing(true);
      const platform = PROCUREMENT_PLATFORMS.find(p => p.id === platformId);
      if (!platform) return;

      const credentials = await authService.getCredentials(userId, platformId);
      let status: PlatformStatus['status'] = 'testing';
      
      // Update status to show testing
      setPlatformStatuses(prev => 
        prev.map(p => p.platformId === platformId ? { ...p, status: 'testing' } : p)
      );

      if (platform.requiresAuth && !credentials) {
        status = 'disconnected';
      } else if (credentials) {
        const isConnected = await authService.testConnection(platformId, credentials);
        status = isConnected ? 'connected' : 'error';
        
        if (isConnected) {
          await authService.updateLastLogin(credentials.id!);
        }
      } else {
        status = 'connected';
      }

      const solicitations = await getMockSolicitationCount(platformId);

      setPlatformStatuses(prev =>
        prev.map(p =>
          p.platformId === platformId
            ? {
                ...p,
                status,
                lastChecked: new Date().toISOString(),
                solicitations,
                lastSync: status === 'connected' ? new Date().toISOString() : p.lastSync
              }
            : p
        )
      );

      toast.success(`${platform.name} status updated`);
    } catch (error) {
      console.error('Error refreshing platform status:', error);
      toast.error('Failed to refresh platform status');
    } finally {
      setRefreshing(false);
    }
  };

  const refreshAllPlatforms = async () => {
    setRefreshing(true);
    for (const status of platformStatuses) {
      await refreshPlatformStatus(status.platformId);
    }
    setRefreshing(false);
  };

  const getStatusIcon = (status: PlatformStatus['status']) => {
    switch (status) {
      case 'connected':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'disconnected':
        return <XCircle className="h-5 w-5 text-gray-400" />;
      case 'error':
        return <AlertTriangle className="h-5 w-5 text-red-600" />;
      case 'testing':
        return <Clock className="h-5 w-5 text-yellow-600 animate-spin" />;
      default:
        return <XCircle className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStatusText = (status: PlatformStatus['status']) => {
    switch (status) {
      case 'connected':
        return 'Connected';
      case 'disconnected':
        return 'Not Connected';
      case 'error':
        return 'Connection Error';
      case 'testing':
        return 'Testing...';
      default:
        return 'Unknown';
    }
  };

  const getStatusColor = (status: PlatformStatus['status']) => {
    switch (status) {
      case 'connected':
        return 'text-green-600';
      case 'disconnected':
        return 'text-gray-500';
      case 'error':
        return 'text-red-600';
      case 'testing':
        return 'text-yellow-600';
      default:
        return 'text-gray-500';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const connectedCount = platformStatuses.filter(p => p.status === 'connected').length;
  const totalSolicitations = platformStatuses.reduce((sum, p) => sum + p.solicitations, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Platform Status</h2>
          <p className="text-gray-600">Monitor connection status across all procurement platforms</p>
        </div>
        <button
          onClick={refreshAllPlatforms}
          disabled={refreshing}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2 disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh All
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Connected Platforms</p>
              <p className="text-2xl font-bold text-gray-900">{connectedCount}/{platformStatuses.length}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Solicitations</p>
              <p className="text-2xl font-bold text-gray-900">{totalSolicitations.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <Building2 className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Platforms Needing Auth</p>
              <p className="text-2xl font-bold text-gray-900">
                {platformStatuses.filter(p => p.requiresAuth && !p.hasCredentials).length}
              </p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-lg">
              <Key className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Platform Status Cards */}
      <div className="grid gap-4">
        {platformStatuses.map((platformStatus) => {
          const platform = PROCUREMENT_PLATFORMS.find(p => p.id === platformStatus.platformId);
          const IconComponent = platformIcons[platformStatus.platformId as keyof typeof platformIcons] || Building;
          const color = platformColors[platformStatus.platformId as keyof typeof platformColors] || 'gray';

          return (
            <div key={platformStatus.platformId} className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-lg bg-${color}-100`}>
                    <IconComponent className={`h-6 w-6 text-${color}-600`} />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{platformStatus.name}</h3>
                    <p className="text-gray-600">{platform?.description}</p>
                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                      <span>Solicitations: {platformStatus.solicitations.toLocaleString()}</span>
                      {platformStatus.lastSync && (
                        <span>Last sync: {new Date(platformStatus.lastSync).toLocaleString()}</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {/* Status */}
                  <div className="flex items-center gap-2">
                    {getStatusIcon(platformStatus.status)}
                    <span className={`text-sm font-medium ${getStatusColor(platformStatus.status)}`}>
                      {getStatusText(platformStatus.status)}
                    </span>
                  </div>

                  {/* Auth Status */}
                  {platformStatus.requiresAuth && (
                    <div className="flex items-center gap-1">
                      {platformStatus.hasCredentials ? (
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-600" />
                      )}
                      <span className={`text-xs ${platformStatus.hasCredentials ? 'text-green-600' : 'text-red-600'}`}>
                        {platformStatus.hasCredentials ? 'Authenticated' : 'No Credentials'}
                      </span>
                    </div>
                  )}

                  {/* Refresh Button */}
                  <button
                    onClick={() => refreshPlatformStatus(platformStatus.platformId)}
                    disabled={refreshing || platformStatus.status === 'testing'}
                    className="p-2 text-gray-600 hover:text-blue-600 disabled:opacity-50"
                  >
                    <RefreshCw className={`h-4 w-4 ${platformStatus.status === 'testing' ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </div>

              {/* Additional Info */}
              {platformStatus.requiresAuth && !platformStatus.hasCredentials && (
                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-sm text-yellow-800">
                    This platform requires authentication. Add credentials to enable searching.
                  </p>
                </div>
              )}

              {platformStatus.status === 'error' && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-800">
                    Connection failed. Please check your credentials and try again.
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
