import React, { useState, useEffect } from 'react';
import { FileText, Clock, TrendingUp, AlertCircle, Calendar, Building } from 'lucide-react';
import StatsCard from './StatsCard';
import CategoryBreakdown from './CategoryBreakdown';
import { ProcurementService } from '../../services/procurementService';
import { Solicitation, DashboardStats } from '../../types';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalSolicitations: 0,
    activeSolicitations: 0,
    itSolicitations: 0,
    recentSolicitations: 0,
    averageResponseTime: 0,
  });
  const [recentSolicitations, setRecentSolicitations] = useState<Solicitation[]>([]);
  const [loading, setLoading] = useState(true);

  const procurementService = new ProcurementService();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load recent IT solicitations
      const itFilters = procurementService.buildITSearchFilters({
        postedAfter: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      });
      
      const result = await procurementService.searchAllSources(itFilters, 1, 10);
      
      setRecentSolicitations(result.solicitations);
      
      // Calculate stats
      const now = new Date();
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      
      const recentCount = result.solicitations.filter(s => 
        new Date(s.postedDate) > thirtyDaysAgo
      ).length;
      
      const activeCount = result.solicitations.filter(s => s.active).length;
      
      const avgResponseTime = result.solicitations
        .filter(s => s.responseDate)
        .reduce((acc, s) => {
          const posted = new Date(s.postedDate);
          const response = new Date(s.responseDate!);
          return acc + (response.getTime() - posted.getTime()) / (1000 * 60 * 60 * 24);
        }, 0) / result.solicitations.filter(s => s.responseDate).length || 0;

      setStats({
        totalSolicitations: result.totalCount,
        activeSolicitations: activeCount,
        itSolicitations: result.solicitations.length,
        recentSolicitations: recentCount,
        averageResponseTime: Math.round(avgResponseTime),
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Overview of procurement opportunities</p>
        </div>
        <button
          onClick={loadDashboardData}
          className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
        >
          Refresh Data
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Solicitations"
          value={stats.totalSolicitations.toLocaleString()}
          icon={FileText}
          color="blue"
          change={{ value: 12, type: 'increase' }}
        />
        <StatsCard
          title="Active Opportunities"
          value={stats.activeSolicitations.toLocaleString()}
          icon={TrendingUp}
          color="green"
          change={{ value: 8, type: 'increase' }}
        />
        <StatsCard
          title="IT Solicitations"
          value={stats.itSolicitations.toLocaleString()}
          icon={AlertCircle}
          color="purple"
          change={{ value: 15, type: 'increase' }}
        />
        <StatsCard
          title="Avg Response Time"
          value={`${stats.averageResponseTime} days`}
          icon={Clock}
          color="yellow"
          change={{ value: 3, type: 'decrease' }}
        />
      </div>

      {/* Category Breakdown */}
      <CategoryBreakdown solicitations={recentSolicitations} />

      {/* Recent Solicitations */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Recent IT Solicitations</h2>
          <p className="text-sm text-gray-600">Latest procurement opportunities in Information Technology</p>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Title
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Agency
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Posted Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Response Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Source
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {recentSolicitations.map((solicitation) => (
                <tr key={solicitation.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900 truncate max-w-xs">
                      {solicitation.title}
                    </div>
                    <div className="text-sm text-gray-500 truncate max-w-xs">
                      {solicitation.naicsDescription}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <Building className="w-4 h-4 text-gray-400 mr-2" />
                      <div className="text-sm text-gray-900">{solicitation.agency}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                      <div className="text-sm text-gray-900">{formatDate(solicitation.postedDate)}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">
                      {solicitation.responseDate ? formatDate(solicitation.responseDate) : 'N/A'}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      solicitation.source === 'sam.gov' 
                        ? 'bg-blue-100 text-blue-800' 
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {solicitation.source}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      solicitation.active 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {solicitation.active ? 'Active' : 'Closed'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {recentSolicitations.length === 0 && (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No recent solicitations found</p>
            <p className="text-sm text-gray-400">Try refreshing the data or check your search filters</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
