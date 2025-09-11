import React from 'react';
import { Monitor, Shield, Cloud, Users, Cpu } from 'lucide-react';
import { IT_CATEGORIES } from '../../types/categories';
import { Solicitation } from '../../types';

interface CategoryBreakdownProps {
  solicitations: Solicitation[];
}

const CategoryBreakdown: React.FC<CategoryBreakdownProps> = ({ solicitations }) => {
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
      blue: 'bg-blue-50 text-blue-600 border-blue-200',
      red: 'bg-red-50 text-red-600 border-red-200',
      indigo: 'bg-indigo-50 text-indigo-600 border-indigo-200',
      green: 'bg-green-50 text-green-600 border-green-200',
      purple: 'bg-purple-50 text-purple-600 border-purple-200',
      orange: 'bg-orange-50 text-orange-600 border-orange-200',
      pink: 'bg-pink-50 text-pink-600 border-pink-200',
      yellow: 'bg-yellow-50 text-yellow-600 border-yellow-200'
    };
    return colorMap[color as keyof typeof colorMap] || colorMap.blue;
  };

  const categorizeSolicitations = () => {
    const categoryStats = IT_CATEGORIES.map(category => {
      const categoryNaics = category.naicsCodes.map(n => n.code);
      const categoryKeywords = category.keywords.map(k => k.toLowerCase());
      
      const matchingSolicitations = solicitations.filter(solicitation => {
        // Check NAICS code match
        const naicsMatch = solicitation.naicsCode && 
          categoryNaics.includes(solicitation.naicsCode);
        
        // Check keyword match in title or description
        const titleDesc = `${solicitation.title} ${solicitation.description}`.toLowerCase();
        const keywordMatch = categoryKeywords.some(keyword => 
          titleDesc.includes(keyword.toLowerCase())
        );
        
        return naicsMatch || keywordMatch;
      });

      return {
        category,
        count: matchingSolicitations.length,
        percentage: solicitations.length > 0 ? 
          Math.round((matchingSolicitations.length / solicitations.length) * 100) : 0
      };
    });

    return categoryStats.sort((a, b) => b.count - a.count);
  };

  const categoryStats = categorizeSolicitations();
  const totalCategorized = categoryStats.reduce((sum, stat) => sum + stat.count, 0);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Category Breakdown</h3>
          <p className="text-sm text-gray-600">
            Distribution of solicitations across IT categories
          </p>
        </div>
        <div className="text-sm text-gray-500">
          {totalCategorized} of {solicitations.length} categorized
        </div>
      </div>

      <div className="space-y-4">
        {categoryStats.map(({ category, count, percentage }) => {
          const Icon = getIcon(category.icon);
          const colorClasses = getColorClasses(category.color);
          
          return (
            <div key={category.id} className="flex items-center justify-between p-4 rounded-lg border border-gray-200 hover:bg-gray-50">
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg ${colorClasses}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">{category.name}</h4>
                  <p className="text-sm text-gray-600">{category.description}</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <div className="text-lg font-semibold text-gray-900">{count}</div>
                  <div className="text-sm text-gray-500">{percentage}%</div>
                </div>
                
                {/* Progress Bar */}
                <div className="w-20 bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full bg-${category.color}-500`}
                    style={{ width: `${Math.min(percentage, 100)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">
            Most common category: <span className="font-medium text-gray-900">
              {categoryStats[0]?.category.name || 'None'}
            </span>
          </span>
          <span className="text-gray-600">
            Uncategorized: {solicitations.length - totalCategorized} solicitations
          </span>
        </div>
      </div>
    </div>
  );
};

export default CategoryBreakdown;
