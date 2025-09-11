import React from 'react';
import { Monitor, Shield, Cloud, Users, Cpu } from 'lucide-react';
import { IT_CATEGORIES, ProcurementCategory } from '../../types/categories';
import { SearchFilters } from '../../types';

interface CategorySelectorProps {
  onCategorySelect: (filters: SearchFilters) => void;
  selectedCategory?: string;
}

const CategorySelector: React.FC<CategorySelectorProps> = ({ onCategorySelect, selectedCategory }) => {
  const getIcon = (iconName: string) => {
    const icons = {
      Monitor,
      Shield,
      Cloud,
      Users,
      Cpu
    };
    return icons[iconName as keyof typeof icons] || Monitor;
  };

  const getColorClasses = (color: string) => {
    const colorMap = {
      blue: 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100',
      red: 'bg-red-50 border-red-200 text-red-700 hover:bg-red-100',
      indigo: 'bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100',
      green: 'bg-green-50 border-green-200 text-green-700 hover:bg-green-100',
      purple: 'bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100',
      orange: 'bg-orange-50 border-orange-200 text-orange-700 hover:bg-orange-100',
      pink: 'bg-pink-50 border-pink-200 text-pink-700 hover:bg-pink-100',
      yellow: 'bg-yellow-50 border-yellow-200 text-yellow-700 hover:bg-yellow-100'
    };
    return colorMap[color as keyof typeof colorMap] || colorMap.blue;
  };

  const handleCategoryClick = (category: ProcurementCategory) => {
    const naicsCodes = category.naicsCodes.map(n => n.code).join(',');
    const keywords = category.keywords.join(' OR ');
    
    const filters: SearchFilters = {
      keyword: keywords,
      naicsCode: naicsCodes,
      active: true,
      source: 'both'
    };
    
    onCategorySelect(filters);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">IT Categories</h3>
        <p className="text-sm text-gray-600">Select a category to search for specific types of procurement opportunities</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {IT_CATEGORIES.map((category) => {
          const Icon = getIcon(category.icon);
          const isSelected = selectedCategory === category.id;
          
          return (
            <button
              key={category.id}
              onClick={() => handleCategoryClick(category)}
              className={`p-4 rounded-lg border-2 transition-all duration-200 text-left ${
                isSelected 
                  ? `${getColorClasses(category.color)} ring-2 ring-offset-2 ring-${category.color}-500`
                  : `${getColorClasses(category.color)} border-gray-200 hover:border-${category.color}-300`
              }`}
            >
              <div className="flex items-start space-x-3">
                <div className={`p-2 rounded-lg bg-${category.color}-100`}>
                  <Icon className={`w-5 h-5 text-${category.color}-600`} />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-gray-900 mb-1">{category.name}</h4>
                  <p className="text-xs text-gray-600 mb-2 line-clamp-2">{category.description}</p>
                  
                  {/* NAICS Codes */}
                  <div className="flex flex-wrap gap-1 mb-2">
                    {category.naicsCodes.slice(0, 2).map((naics) => (
                      <span
                        key={naics.code}
                        className={`inline-flex px-2 py-1 text-xs font-medium rounded bg-${category.color}-100 text-${category.color}-800`}
                      >
                        {naics.code}
                      </span>
                    ))}
                    {category.naicsCodes.length > 2 && (
                      <span className="text-xs text-gray-500">
                        +{category.naicsCodes.length - 2} more
                      </span>
                    )}
                  </div>
                  
                  {/* Sample Keywords */}
                  <div className="text-xs text-gray-500">
                    {category.keywords.slice(0, 3).join(', ')}...
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* All Categories Button */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <button
          onClick={() => onCategorySelect({
            keyword: IT_CATEGORIES.flatMap(c => c.keywords).join(' OR '),
            naicsCode: IT_CATEGORIES.flatMap(c => c.naicsCodes.map(n => n.code)).join(','),
            active: true,
            source: 'both'
          })}
          className="w-full p-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-gray-400 hover:text-gray-700 transition-colors"
        >
          <div className="flex items-center justify-center space-x-2">
            <Monitor className="w-4 h-4" />
            <span className="font-medium">Search All IT Categories</span>
          </div>
        </button>
      </div>
    </div>
  );
};

export default CategorySelector;
