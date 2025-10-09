import React, { useState, useEffect } from 'react';
import { Key, Eye, EyeOff, Save, Trash2, TestTube, CheckCircle, XCircle } from 'lucide-react';
import { PlatformAuthService } from '../../services/platformAuthService';
import { PlatformCredentials, PROCUREMENT_PLATFORMS } from '../../types/platforms';

interface CredentialManagementProps {
  userId: string;
  selectedPlatform?: string | null;
  onCredentialSaved: () => void;
  onPlatformSelect: (platformId: string) => void;
}

export const CredentialManagement: React.FC<CredentialManagementProps> = ({
  userId,
  selectedPlatform,
  onCredentialSaved,
  onPlatformSelect
}) => {
  const [credentials, setCredentials] = useState<PlatformCredentials[]>([]);
  const [editingCredential, setEditingCredential] = useState<PlatformCredentials | null>(null);
  const [showPassword, setShowPassword] = useState<Record<string, boolean>>({});
  const [testResults, setTestResults] = useState<Record<string, 'testing' | 'success' | 'failed'>>({});
  const [loading, setLoading] = useState(true);

  const authService = PlatformAuthService.getInstance();

  useEffect(() => {
    loadCredentials();
  }, [userId]);

  useEffect(() => {
    if (selectedPlatform) {
      const existingCredential = credentials.find(c => c.platformId === selectedPlatform);
      if (existingCredential) {
        setEditingCredential({ ...existingCredential });
      } else {
        // Create new credential for selected platform
        const platform = PROCUREMENT_PLATFORMS.find(p => p.id === selectedPlatform);
        if (platform) {
          setEditingCredential({
            platformId: selectedPlatform,
            username: '',
            password: '',
            apiKey: '',
            isActive: true
          });
        }
      }
    }
  }, [selectedPlatform, credentials]);

  const loadCredentials = async () => {
    try {
      const userCredentials = await authService.getAllUserCredentials(userId);
      setCredentials(userCredentials);
    } catch (error) {
      console.error('Error loading credentials:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!editingCredential) return;

    try {
      if (editingCredential.id) {
        // Update existing credential
        await authService.updateCredentials(editingCredential.id, editingCredential);
      } else {
        // Create new credential
        await authService.saveCredentials(userId, editingCredential);
      }

      setEditingCredential(null);
      await loadCredentials();
      onCredentialSaved();
    } catch (error) {
      console.error('Error saving credentials:', error);
    }
  };

  const handleDelete = async (credentialId: string) => {
    if (!window.confirm('Are you sure you want to delete these credentials?')) return;

    try {
      await authService.deleteCredentials(credentialId);
      await loadCredentials();
      onCredentialSaved();
    } catch (error) {
      console.error('Error deleting credentials:', error);
    }
  };

  const handleTest = async (credential: PlatformCredentials) => {
    const key = credential.id || credential.platformId;
    setTestResults(prev => ({ ...prev, [key]: 'testing' }));

    try {
      const isConnected = await authService.testConnection(credential.platformId, credential);
      setTestResults(prev => ({ 
        ...prev, 
        [key]: isConnected ? 'success' : 'failed' 
      }));

      // Clear test result after 3 seconds
      setTimeout(() => {
        setTestResults(prev => {
          const newResults = { ...prev };
          delete newResults[key];
          return newResults;
        });
      }, 3000);
    } catch (error) {
      setTestResults(prev => ({ ...prev, [key]: 'failed' }));
    }
  };

  const togglePasswordVisibility = (credentialId: string) => {
    setShowPassword(prev => ({
      ...prev,
      [credentialId]: !prev[credentialId]
    }));
  };

  const getPlatformName = (platformId: string) => {
    const platform = PROCUREMENT_PLATFORMS.find(p => p.id === platformId);
    return platform?.name || platformId;
  };

  const getPlatformAuthType = (platformId: string) => {
    const platform = PROCUREMENT_PLATFORMS.find(p => p.id === platformId);
    return platform?.authType || 'credentials';
  };

  const getTestResultIcon = (key: string) => {
    const result = testResults[key];
    switch (result) {
      case 'testing':
        return <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500" />;
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <TestTube className="w-4 h-4 text-gray-400" />;
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-24 bg-gray-200 rounded-lg"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Platform Selection */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Platform</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {PROCUREMENT_PLATFORMS.map((platform) => {
            const hasCredentials = credentials.some(c => c.platformId === platform.id);
            return (
              <button
                key={platform.id}
                onClick={() => onPlatformSelect(platform.id)}
                className={`p-4 border rounded-lg text-left transition-colors ${
                  selectedPlatform === platform.id
                    ? 'border-blue-500 bg-blue-50'
                    : hasCredentials
                    ? 'border-green-300 bg-green-50 hover:border-green-400'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-900">{platform.name}</h4>
                  {hasCredentials && <CheckCircle className="w-4 h-4 text-green-500" />}
                </div>
                <p className="text-sm text-gray-600">{platform.description}</p>
                <div className="mt-2">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    platform.authType === 'api_key' ? 'bg-blue-100 text-blue-800' :
                    platform.authType === 'credentials' ? 'bg-purple-100 text-purple-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {platform.authType === 'api_key' ? 'API Key' :
                     platform.authType === 'credentials' ? 'Login' :
                     platform.authType}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Credential Form */}
      {editingCredential && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">
              {editingCredential.id ? 'Edit' : 'Add'} Credentials - {getPlatformName(editingCredential.platformId)}
            </h3>
            <button
              onClick={() => setEditingCredential(null)}
              className="text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          </div>

          <div className="space-y-4">
            {getPlatformAuthType(editingCredential.platformId) === 'api_key' ? (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  API Key
                </label>
                <div className="relative">
                  <input
                    type={showPassword[editingCredential.platformId] ? 'text' : 'password'}
                    value={editingCredential.apiKey || ''}
                    onChange={(e) => setEditingCredential(prev => prev ? { ...prev, apiKey: e.target.value } : null)}
                    className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter your API key"
                  />
                  <button
                    type="button"
                    onClick={() => togglePasswordVisibility(editingCredential.platformId)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    {showPassword[editingCredential.platformId] ? 
                      <EyeOff className="w-4 h-4 text-gray-400" /> : 
                      <Eye className="w-4 h-4 text-gray-400" />
                    }
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Username
                  </label>
                  <input
                    type="text"
                    value={editingCredential.username || ''}
                    onChange={(e) => setEditingCredential(prev => prev ? { ...prev, username: e.target.value } : null)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter your username"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword[editingCredential.platformId] ? 'text' : 'password'}
                      value={editingCredential.password || ''}
                      onChange={(e) => setEditingCredential(prev => prev ? { ...prev, password: e.target.value } : null)}
                      className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter your password"
                    />
                    <button
                      type="button"
                      onClick={() => togglePasswordVisibility(editingCredential.platformId)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    >
                      {showPassword[editingCredential.platformId] ? 
                        <EyeOff className="w-4 h-4 text-gray-400" /> : 
                        <Eye className="w-4 h-4 text-gray-400" />
                      }
                    </button>
                  </div>
                </div>
              </>
            )}

            <div className="flex items-center">
              <input
                type="checkbox"
                id="isActive"
                checked={editingCredential.isActive}
                onChange={(e) => setEditingCredential(prev => prev ? { ...prev, isActive: e.target.checked } : null)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="isActive" className="ml-2 block text-sm text-gray-700">
                Active credentials
              </label>
            </div>

            <div className="flex justify-between pt-4">
              <button
                onClick={() => handleTest(editingCredential)}
                className="flex items-center px-4 py-2 text-blue-600 bg-blue-50 rounded-md hover:bg-blue-100 transition-colors"
              >
                {getTestResultIcon(editingCredential.id || editingCredential.platformId)}
                <span className="ml-2">Test Connection</span>
              </button>

              <div className="flex space-x-3">
                <button
                  onClick={() => setEditingCredential(null)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Existing Credentials */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Saved Credentials</h3>
        
        {credentials.length === 0 ? (
          <div className="text-center py-8">
            <Key className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No credentials saved yet</p>
            <p className="text-sm text-gray-400">Select a platform above to add credentials</p>
          </div>
        ) : (
          <div className="space-y-4">
            {credentials.map((credential) => (
              <div key={credential.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">
                      {getPlatformName(credential.platformId)}
                    </h4>
                    <div className="flex items-center space-x-4 mt-1">
                      <span className="text-sm text-gray-600">
                        {getPlatformAuthType(credential.platformId) === 'api_key' ? 
                          'API Key configured' : 
                          `Username: ${credential.username}`
                        }
                      </span>
                      {credential.lastLogin && (
                        <span className="text-xs text-gray-400">
                          Last used: {new Date(credential.lastLogin).toLocaleDateString()}
                        </span>
                      )}
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        credential.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {credential.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleTest(credential)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                      title="Test connection"
                    >
                      {getTestResultIcon(credential.id!)}
                    </button>
                    <button
                      onClick={() => setEditingCredential({ ...credential })}
                      className="p-2 text-gray-600 hover:bg-gray-50 rounded-md transition-colors"
                      title="Edit credentials"
                    >
                      <Key className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(credential.id!)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-md transition-colors"
                      title="Delete credentials"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CredentialManagement;
