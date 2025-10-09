import React, { useState } from 'react';
import { Plus, Save, X, AlertCircle, Globe, Key, User, Lock } from 'lucide-react';
import { ProcurementPlatform } from '../../types/platforms';

interface PlatformConfigFormProps {
  onPlatformAdded: () => void;
}

export const PlatformConfigForm: React.FC<PlatformConfigFormProps> = ({ onPlatformAdded }) => {
  const [formData, setFormData] = useState<Partial<ProcurementPlatform>>({
    name: '',
    description: '',
    baseUrl: '',
    loginUrl: '',
    searchUrl: '',
    requiresAuth: true,
    authType: 'credentials',
    icon: 'Globe',
    color: 'blue',
    categories: []
  });
  const [newCategory, setNewCategory] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const authTypes = [
    { value: 'credentials', label: 'Username/Password', icon: User },
    { value: 'api_key', label: 'API Key', icon: Key },
    { value: 'oauth', label: 'OAuth', icon: Lock },
    { value: 'session', label: 'Session-based', icon: Globe }
  ];

  const colors = [
    'blue', 'green', 'purple', 'red', 'orange', 'indigo', 'teal', 'pink', 'yellow', 'gray'
  ];

  const icons = [
    'Globe', 'Building', 'Building2', 'Landmark', 'GraduationCap', 
    'Scale', 'Network', 'MapPin', 'Shield', 'Server'
  ];

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name?.trim()) {
      newErrors.name = 'Platform name is required';
    }

    if (!formData.baseUrl?.trim()) {
      newErrors.baseUrl = 'Base URL is required';
    } else if (!isValidUrl(formData.baseUrl)) {
      newErrors.baseUrl = 'Please enter a valid URL';
    }

    if (formData.requiresAuth && !formData.loginUrl?.trim()) {
      newErrors.loginUrl = 'Login URL is required for authenticated platforms';
    } else if (formData.loginUrl && !isValidUrl(formData.loginUrl)) {
      newErrors.loginUrl = 'Please enter a valid login URL';
    }

    if (formData.searchUrl && !isValidUrl(formData.searchUrl)) {
      newErrors.searchUrl = 'Please enter a valid search URL';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidUrl = (url: string): boolean => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Generate a unique ID for the platform
      const platformId = formData.name?.toLowerCase().replace(/[^a-z0-9]/g, '-') || 'custom-platform';
      
      const newPlatform: ProcurementPlatform = {
        id: `${platformId}-${Date.now()}`,
        name: formData.name!,
        description: formData.description || '',
        baseUrl: formData.baseUrl!,
        loginUrl: formData.loginUrl || formData.baseUrl!,
        searchUrl: formData.searchUrl,
        requiresAuth: formData.requiresAuth!,
        authType: formData.authType!,
        icon: formData.icon!,
        color: formData.color!,
        categories: formData.categories || []
      };

      // In production, this would save to a backend service
      // For now, we'll store in localStorage for demo purposes
      const existingPlatforms = JSON.parse(localStorage.getItem('customPlatforms') || '[]');
      existingPlatforms.push(newPlatform);
      localStorage.setItem('customPlatforms', JSON.stringify(existingPlatforms));

      // Reset form
      setFormData({
        name: '',
        description: '',
        baseUrl: '',
        loginUrl: '',
        searchUrl: '',
        requiresAuth: true,
        authType: 'credentials',
        icon: 'Globe',
        color: 'blue',
        categories: []
      });

      onPlatformAdded();
    } catch (error) {
      console.error('Error adding platform:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const addCategory = () => {
    if (newCategory.trim() && !formData.categories?.includes(newCategory.trim())) {
      setFormData(prev => ({
        ...prev,
        categories: [...(prev.categories || []), newCategory.trim()]
      }));
      setNewCategory('');
    }
  };

  const removeCategory = (category: string) => {
    setFormData(prev => ({
      ...prev,
      categories: prev.categories?.filter(c => c !== category) || []
    }));
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center mb-6">
          <Plus className="w-6 h-6 text-blue-500 mr-3" />
          <h2 className="text-2xl font-bold text-gray-900">Add New Platform</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Platform Name *
              </label>
              <input
                type="text"
                value={formData.name || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.name ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="e.g., City of Austin Procurement"
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-600 flex items-center">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <input
                type="text"
                value={formData.description || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Brief description of the platform"
              />
            </div>
          </div>

          {/* URLs */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Base URL *
              </label>
              <input
                type="url"
                value={formData.baseUrl || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, baseUrl: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.baseUrl ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="https://example.gov"
              />
              {errors.baseUrl && (
                <p className="mt-1 text-sm text-red-600 flex items-center">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.baseUrl}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Login URL {formData.requiresAuth && '*'}
                </label>
                <input
                  type="url"
                  value={formData.loginUrl || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, loginUrl: e.target.value }))}
                  className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.loginUrl ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="https://example.gov/login"
                  disabled={!formData.requiresAuth}
                />
                {errors.loginUrl && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <AlertCircle className="w-4 h-4 mr-1" />
                    {errors.loginUrl}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Search URL (Optional)
                </label>
                <input
                  type="url"
                  value={formData.searchUrl || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, searchUrl: e.target.value }))}
                  className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.searchUrl ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="https://example.gov/search"
                />
                {errors.searchUrl && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <AlertCircle className="w-4 h-4 mr-1" />
                    {errors.searchUrl}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Authentication Settings */}
          <div className="space-y-4">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="requiresAuth"
                checked={formData.requiresAuth}
                onChange={(e) => setFormData(prev => ({ ...prev, requiresAuth: e.target.checked }))}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="requiresAuth" className="ml-2 block text-sm text-gray-700">
                Platform requires authentication
              </label>
            </div>

            {formData.requiresAuth && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Authentication Type
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {authTypes.map((type) => {
                    const IconComponent = type.icon;
                    return (
                      <button
                        key={type.value}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, authType: type.value as any }))}
                        className={`p-3 border rounded-lg text-center transition-colors ${
                          formData.authType === type.value
                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                      >
                        <IconComponent className="w-5 h-5 mx-auto mb-1" />
                        <div className="text-xs font-medium">{type.label}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Visual Settings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Icon
              </label>
              <select
                value={formData.icon}
                onChange={(e) => setFormData(prev => ({ ...prev, icon: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {icons.map(icon => (
                  <option key={icon} value={icon}>{icon}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Color Theme
              </label>
              <div className="flex flex-wrap gap-2">
                {colors.map(color => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, color }))}
                    className={`w-8 h-8 rounded-full border-2 ${
                      formData.color === color ? 'border-gray-800' : 'border-gray-300'
                    } bg-${color}-500`}
                    title={color}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Categories */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Categories
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {formData.categories?.map((category) => (
                <span
                  key={category}
                  className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
                >
                  {category}
                  <button
                    type="button"
                    onClick={() => removeCategory(category)}
                    className="ml-2 text-blue-600 hover:text-blue-800"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addCategory())}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Add category..."
              />
              <button
                type="button"
                onClick={addCategory}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
              >
                Add
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={() => onPlatformAdded()}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Adding...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Add Platform
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PlatformConfigForm;
