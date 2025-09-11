import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Eye, EyeOff, CheckCircle, XCircle, Key, Building2, Landmark, GraduationCap, Scale, Network, MapPin, Building } from 'lucide-react';
import { PlatformCredentials, PROCUREMENT_PLATFORMS } from '../../types/platforms';
import { PlatformAuthService } from '../../services/platformAuthService';
import toast from 'react-hot-toast';

interface PlatformCredentialsManagerProps {
  userId: string;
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

export const PlatformCredentialsManager: React.FC<PlatformCredentialsManagerProps> = ({ userId }) => {
  const [credentials, setCredentials] = useState<PlatformCredentials[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingCredential, setEditingCredential] = useState<PlatformCredentials | null>(null);
  const [showPasswords, setShowPasswords] = useState<{ [key: string]: boolean }>({});
  const [testingConnection, setTestingConnection] = useState<{ [key: string]: boolean }>({});
  const [connectionStatus, setConnectionStatus] = useState<{ [key: string]: boolean | null }>({});
  const [loading, setLoading] = useState(true);

  const authService = PlatformAuthService.getInstance();

  useEffect(() => {
    loadCredentials();
  }, [userId]);

  const loadCredentials = async () => {
    try {
      setLoading(true);
      const userCredentials = await authService.getAllUserCredentials(userId);
      setCredentials(userCredentials);
    } catch (error) {
      console.error('Error loading credentials:', error);
      toast.error('Failed to load platform credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCredential = async (credentialData: Omit<PlatformCredentials, 'id'>) => {
    try {
      if (editingCredential) {
        await authService.updateCredentials(editingCredential.id!, credentialData);
        toast.success('Credentials updated successfully');
      } else {
        await authService.saveCredentials(userId, credentialData);
        toast.success('Credentials saved successfully');
      }
      
      await loadCredentials();
      setShowForm(false);
      setEditingCredential(null);
    } catch (error) {
      console.error('Error saving credentials:', error);
      toast.error('Failed to save credentials');
    }
  };

  const handleDeleteCredential = async (credentialId: string) => {
    if (!window.confirm('Are you sure you want to delete these credentials?')) return;

    try {
      await authService.deleteCredentials(credentialId);
      toast.success('Credentials deleted successfully');
      await loadCredentials();
    } catch (error) {
      console.error('Error deleting credentials:', error);
      toast.error('Failed to delete credentials');
    }
  };

  const handleTestConnection = async (credential: PlatformCredentials) => {
    setTestingConnection(prev => ({ ...prev, [credential.platformId]: true }));
    
    try {
      const isConnected = await authService.testConnection(credential.platformId, credential);
      setConnectionStatus(prev => ({ ...prev, [credential.platformId]: isConnected }));
      
      if (isConnected) {
        toast.success('Connection successful!');
        await authService.updateLastLogin(credential.id!);
      } else {
        toast.error('Connection failed. Please check your credentials.');
      }
    } catch (error) {
      console.error('Connection test error:', error);
      setConnectionStatus(prev => ({ ...prev, [credential.platformId]: false }));
      toast.error('Connection test failed');
    } finally {
      setTestingConnection(prev => ({ ...prev, [credential.platformId]: false }));
    }
  };

  const togglePasswordVisibility = (credentialId: string) => {
    setShowPasswords(prev => ({
      ...prev,
      [credentialId]: !prev[credentialId]
    }));
  };

  const getPlatformInfo = (platformId: string) => {
    return PROCUREMENT_PLATFORMS.find(p => p.id === platformId);
  };

  const getAvailablePlatforms = () => {
    const usedPlatformIds = credentials.map(c => c.platformId);
    return PROCUREMENT_PLATFORMS.filter(p => !usedPlatformIds.includes(p.id));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Platform Credentials</h2>
          <p className="text-gray-600">Manage authentication for procurement platforms</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
          disabled={getAvailablePlatforms().length === 0}
        >
          <Plus className="h-4 w-4" />
          Add Platform
        </button>
      </div>

      {/* Credentials List */}
      <div className="grid gap-4">
        {credentials.map((credential) => {
          const platform = getPlatformInfo(credential.platformId);
          const IconComponent = platformIcons[credential.platformId as keyof typeof platformIcons] || Key;
          const status = connectionStatus[credential.platformId];
          
          return (
            <div key={credential.id} className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-lg bg-${platform?.color || 'gray'}-100`}>
                    <IconComponent className={`h-6 w-6 text-${platform?.color || 'gray'}-600`} />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{platform?.name}</h3>
                    <p className="text-gray-600">{platform?.description}</p>
                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                      <span>Username: {credential.username}</span>
                      {credential.lastLogin && (
                        <span>Last login: {new Date(credential.lastLogin).toLocaleDateString()}</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {/* Connection Status */}
                  {status !== null && (
                    <div className="flex items-center gap-1">
                      {status ? (
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-600" />
                      )}
                      <span className={`text-sm ${status ? 'text-green-600' : 'text-red-600'}`}>
                        {status ? 'Connected' : 'Failed'}
                      </span>
                    </div>
                  )}

                  {/* Test Connection Button */}
                  <button
                    onClick={() => handleTestConnection(credential)}
                    disabled={testingConnection[credential.platformId]}
                    className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200 disabled:opacity-50"
                  >
                    {testingConnection[credential.platformId] ? 'Testing...' : 'Test'}
                  </button>

                  {/* Edit Button */}
                  <button
                    onClick={() => {
                      setEditingCredential(credential);
                      setShowForm(true);
                    }}
                    className="p-2 text-gray-600 hover:text-blue-600"
                  >
                    <Edit className="h-4 w-4" />
                  </button>

                  {/* Delete Button */}
                  <button
                    onClick={() => handleDeleteCredential(credential.id!)}
                    className="p-2 text-gray-600 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Password Field */}
              {credential.password && (
                <div className="mt-4 flex items-center gap-2">
                  <span className="text-sm text-gray-600">Password:</span>
                  <div className="flex items-center gap-2">
                    <input
                      type={showPasswords[credential.id!] ? 'text' : 'password'}
                      value={credential.password}
                      readOnly
                      className="text-sm bg-gray-50 border border-gray-200 rounded px-2 py-1 w-32"
                    />
                    <button
                      onClick={() => togglePasswordVisibility(credential.id!)}
                      className="p-1 text-gray-600 hover:text-gray-800"
                    >
                      {showPasswords[credential.id!] ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {credentials.length === 0 && (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <Key className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Platform Credentials</h3>
            <p className="text-gray-600 mb-4">Add credentials to access procurement platforms</p>
            <button
              onClick={() => setShowForm(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              Add Your First Platform
            </button>
          </div>
        )}
      </div>

      {/* Credential Form Modal */}
      {showForm && (
        <CredentialForm
          platforms={getAvailablePlatforms()}
          editingCredential={editingCredential}
          onSave={handleSaveCredential}
          onCancel={() => {
            setShowForm(false);
            setEditingCredential(null);
          }}
        />
      )}
    </div>
  );
};

interface CredentialFormProps {
  platforms: typeof PROCUREMENT_PLATFORMS;
  editingCredential: PlatformCredentials | null;
  onSave: (credential: Omit<PlatformCredentials, 'id'>) => void;
  onCancel: () => void;
}

const CredentialForm: React.FC<CredentialFormProps> = ({
  platforms,
  editingCredential,
  onSave,
  onCancel
}) => {
  const [formData, setFormData] = useState({
    platformId: editingCredential?.platformId || '',
    username: editingCredential?.username || '',
    password: editingCredential?.password || '',
    apiKey: editingCredential?.apiKey || '',
    isActive: editingCredential?.isActive ?? true
  });

  const selectedPlatform = PROCUREMENT_PLATFORMS.find(p => p.id === formData.platformId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.platformId) {
      toast.error('Please select a platform');
      return;
    }

    const platform = PROCUREMENT_PLATFORMS.find(p => p.id === formData.platformId);
    if (!platform) return;

    // Validate required fields based on auth type
    if (platform.authType === 'credentials' && (!formData.username || !formData.password)) {
      toast.error('Username and password are required');
      return;
    }

    if (platform.authType === 'api_key' && !formData.apiKey) {
      toast.error('API key is required');
      return;
    }

    onSave({
      platformId: formData.platformId,
      username: formData.username || undefined,
      password: formData.password || undefined,
      apiKey: formData.apiKey || undefined,
      isActive: formData.isActive
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold mb-4">
          {editingCredential ? 'Edit' : 'Add'} Platform Credentials
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Platform Selection */}
          {!editingCredential && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Platform
              </label>
              <select
                value={formData.platformId}
                onChange={(e) => setFormData(prev => ({ ...prev, platformId: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Select a platform</option>
                {platforms.map((platform) => (
                  <option key={platform.id} value={platform.id}>
                    {platform.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Username (for credentials-based auth) */}
          {selectedPlatform?.authType === 'credentials' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Username
              </label>
              <input
                type="text"
                value={formData.username}
                onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          )}

          {/* Password (for credentials-based auth) */}
          {selectedPlatform?.authType === 'credentials' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          )}

          {/* API Key (for API-based auth) */}
          {selectedPlatform?.authType === 'api_key' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                API Key
              </label>
              <input
                type="password"
                value={formData.apiKey}
                onChange={(e) => setFormData(prev => ({ ...prev, apiKey: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter your API key"
                required
              />
            </div>
          )}

          {/* Active Status */}
          <div className="flex items-center">
            <input
              type="checkbox"
              id="isActive"
              checked={formData.isActive}
              onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label htmlFor="isActive" className="ml-2 block text-sm text-gray-700">
              Active
            </label>
          </div>

          {/* Platform Info */}
          {selectedPlatform && (
            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-sm text-gray-600">{selectedPlatform.description}</p>
              <p className="text-xs text-gray-500 mt-1">
                Auth Type: {selectedPlatform.authType.replace('_', ' ').toUpperCase()}
              </p>
            </div>
          )}

          {/* Form Actions */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              {editingCredential ? 'Update' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
