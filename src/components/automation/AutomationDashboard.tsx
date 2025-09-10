import React, { useState, useEffect } from 'react';
import { Plus, Play, Pause, Edit, Trash2, Clock, Mail, Calendar, TrendingUp } from 'lucide-react';
import { NotificationSchedule, NotificationHistory } from '../../types/automation';
import NotificationScheduleForm from './NotificationScheduleForm';

const AutomationDashboard: React.FC = () => {
  const [schedules, setSchedules] = useState<NotificationSchedule[]>([]);
  const [history, setHistory] = useState<NotificationHistory[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<NotificationSchedule | null>(null);
  const [, setLoading] = useState(true);

  useEffect(() => {
    loadSchedules();
    loadHistory();
  }, []);

  const loadSchedules = async () => {
    // TODO: Load from Firebase
    setLoading(false);
    // Mock data for now
    const mockSchedules: NotificationSchedule[] = [
      {
        id: '1',
        name: 'Daily IT Opportunities',
        description: 'Daily digest of new IT solicitations',
        searchFilters: {
          keyword: 'information technology OR software OR IT',
          active: true,
          source: 'both'
        },
        frequency: 'daily',
        time: '09:00',
        enabled: true,
        emailRecipients: ['user@example.com'],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        userId: 'user1',
        nextRun: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
      }
    ];
    setSchedules(mockSchedules);
  };

  const loadHistory = async () => {
    // TODO: Load from Firebase
    const mockHistory: NotificationHistory[] = [
      {
        id: '1',
        scheduleId: '1',
        executedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        status: 'success',
        solicitationsFound: 15,
        emailsSent: 1
      }
    ];
    setHistory(mockHistory);
  };

  const handleCreateSchedule = async (scheduleData: Omit<NotificationSchedule, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => {
    // TODO: Save to Firebase
    const newSchedule: NotificationSchedule = {
      ...scheduleData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      userId: 'user1'
    };
    
    setSchedules(prev => [...prev, newSchedule]);
    setShowForm(false);
  };

  const handleUpdateSchedule = async (scheduleData: Omit<NotificationSchedule, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => {
    if (!editingSchedule) return;
    
    // TODO: Update in Firebase
    const updatedSchedule: NotificationSchedule = {
      ...scheduleData,
      id: editingSchedule.id,
      createdAt: editingSchedule.createdAt,
      updatedAt: new Date().toISOString(),
      userId: editingSchedule.userId
    };
    
    setSchedules(prev => prev.map(s => s.id === editingSchedule.id ? updatedSchedule : s));
    setEditingSchedule(null);
    setShowForm(false);
  };

  const toggleSchedule = async (id: string) => {
    // TODO: Update in Firebase
    setSchedules(prev => prev.map(s => 
      s.id === id ? { ...s, enabled: !s.enabled, updatedAt: new Date().toISOString() } : s
    ));
  };

  const deleteSchedule = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this schedule?')) return;
    
    // TODO: Delete from Firebase
    setSchedules(prev => prev.filter(s => s.id !== id));
  };

  const runScheduleNow = async (id: string) => {
    // TODO: Trigger immediate execution
    console.log('Running schedule:', id);
  };

  const formatNextRun = (nextRun?: string) => {
    if (!nextRun) return 'Not scheduled';
    const date = new Date(nextRun);
    return date.toLocaleDateString() + ' at ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getFrequencyDisplay = (schedule: NotificationSchedule) => {
    switch (schedule.frequency) {
      case 'daily':
        return `Daily at ${schedule.time}`;
      case 'weekly':
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        return `Weekly on ${days[schedule.dayOfWeek || 1]} at ${schedule.time}`;
      case 'monthly':
        return `Monthly on day ${schedule.dayOfMonth} at ${schedule.time}`;
      default:
        return 'Unknown frequency';
    }
  };

  const stats = {
    totalSchedules: schedules.length,
    activeSchedules: schedules.filter(s => s.enabled).length,
    totalExecutions: history.length,
    successRate: history.length > 0 ? (history.filter(h => h.status === 'success').length / history.length) * 100 : 0
  };

  if (showForm) {
    return (
      <NotificationScheduleForm
        schedule={editingSchedule || undefined}
        onSave={editingSchedule ? handleUpdateSchedule : handleCreateSchedule}
        onCancel={() => {
          setShowForm(false);
          setEditingSchedule(null);
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Email Automations</h1>
          <p className="text-gray-600 mt-1">Manage scheduled email notifications for new solicitations</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 flex items-center"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Schedule
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Total Schedules</p>
              <p className="text-3xl font-bold text-gray-900">{stats.totalSchedules}</p>
            </div>
            <div className="p-3 rounded-full bg-blue-50">
              <Calendar className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Active Schedules</p>
              <p className="text-3xl font-bold text-gray-900">{stats.activeSchedules}</p>
            </div>
            <div className="p-3 rounded-full bg-green-50">
              <Play className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Total Executions</p>
              <p className="text-3xl font-bold text-gray-900">{stats.totalExecutions}</p>
            </div>
            <div className="p-3 rounded-full bg-purple-50">
              <Mail className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Success Rate</p>
              <p className="text-3xl font-bold text-gray-900">{stats.successRate.toFixed(0)}%</p>
            </div>
            <div className="p-3 rounded-full bg-yellow-50">
              <TrendingUp className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Schedules List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Notification Schedules</h2>
        </div>

        {schedules.length === 0 ? (
          <div className="text-center py-12">
            <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 mb-2">No notification schedules created yet</p>
            <p className="text-sm text-gray-400">Create your first schedule to get started with automated notifications</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {schedules.map((schedule) => (
              <div key={schedule.id} className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-medium text-gray-900">{schedule.name}</h3>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        schedule.enabled 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {schedule.enabled ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    
                    <p className="text-gray-600 mb-3">{schedule.description}</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div className="flex items-center text-gray-600">
                        <Clock className="w-4 h-4 mr-2" />
                        <span>{getFrequencyDisplay(schedule)}</span>
                      </div>
                      
                      <div className="flex items-center text-gray-600">
                        <Mail className="w-4 h-4 mr-2" />
                        <span>{schedule.emailRecipients.length} recipient{schedule.emailRecipients.length > 1 ? 's' : ''}</span>
                      </div>
                      
                      <div className="flex items-center text-gray-600">
                        <Calendar className="w-4 h-4 mr-2" />
                        <span>Next: {formatNextRun(schedule.nextRun)}</span>
                      </div>
                    </div>

                    {/* Search Filters Preview */}
                    <div className="mt-3 flex flex-wrap gap-2">
                      {schedule.searchFilters.keyword && (
                        <span className="inline-flex px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                          Keywords: {schedule.searchFilters.keyword.substring(0, 30)}...
                        </span>
                      )}
                      {schedule.searchFilters.source && schedule.searchFilters.source !== 'both' && (
                        <span className="inline-flex px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">
                          Source: {schedule.searchFilters.source}
                        </span>
                      )}
                      {schedule.searchFilters.agency && (
                        <span className="inline-flex px-2 py-1 text-xs bg-purple-100 text-purple-800 rounded-full">
                          Agency: {schedule.searchFilters.agency}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-2 ml-4">
                    <button
                      onClick={() => runScheduleNow(schedule.id)}
                      className="p-2 text-gray-400 hover:text-primary-600"
                      title="Run now"
                    >
                      <Play className="w-4 h-4" />
                    </button>
                    
                    <button
                      onClick={() => toggleSchedule(schedule.id)}
                      className="p-2 text-gray-400 hover:text-yellow-600"
                      title={schedule.enabled ? 'Pause' : 'Resume'}
                    >
                      {schedule.enabled ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </button>
                    
                    <button
                      onClick={() => {
                        setEditingSchedule(schedule);
                        setShowForm(true);
                      }}
                      className="p-2 text-gray-400 hover:text-blue-600"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    
                    <button
                      onClick={() => deleteSchedule(schedule.id)}
                      className="p-2 text-gray-400 hover:text-red-600"
                      title="Delete"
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

      {/* Recent Execution History */}
      {history.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Recent Executions</h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Schedule
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Executed At
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Results
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {history.slice(0, 10).map((execution) => {
                  const schedule = schedules.find(s => s.id === execution.scheduleId);
                  return (
                    <tr key={execution.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {schedule?.name || 'Unknown Schedule'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(execution.executedAt).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          execution.status === 'success' 
                            ? 'bg-green-100 text-green-800'
                            : execution.status === 'failed'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {execution.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {execution.solicitationsFound} found, {execution.emailsSent} sent
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AutomationDashboard;
