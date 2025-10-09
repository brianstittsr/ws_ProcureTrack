import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Home, 
  Search, 
  FileText, 
  BarChart3, 
  Settings, 
  Bell,
  Bookmark,
  Database,
  Globe,
  TestTube
} from 'lucide-react';

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, onToggle }) => {
  const location = useLocation();

  const menuItems = [
    { path: '/', icon: Home, label: 'Dashboard', exact: true },
    { path: '/search', icon: Search, label: 'Search Solicitations' },
    { path: '/solicitations', icon: FileText, label: 'All Solicitations' },
    { path: '/saved', icon: Bookmark, label: 'Saved Searches' },
    { path: '/analytics', icon: BarChart3, label: 'Analytics' },
    { path: '/data-management', icon: Database, label: 'Data Management' },
    { path: '/platform-management', icon: Globe, label: 'Platform Management' },
    { path: '/test', icon: TestTube, label: 'API Testing' },
    { path: '/alerts', icon: Bell, label: 'Alerts' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ];

  const isActive = (path: string, exact: boolean = false) => {
    if (exact) {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className={`bg-sidebar-bg flex flex-col h-screen transition-all duration-300 ${
      isCollapsed ? 'w-16' : 'w-64'
    }`}>
      {/* Sidebar Brand */}
      <div className="flex items-center justify-between p-4 border-b border-gray-700">
        {!isCollapsed && (
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <span className="text-white font-bold text-lg">ProcureTrack</span>
          </Link>
        )}
        <button
          onClick={onToggle}
          className="text-gray-400 hover:text-white p-1 rounded"
        >
          <div className="w-6 h-6 flex flex-col justify-center space-y-1">
            <div className="w-full h-0.5 bg-current"></div>
            <div className="w-full h-0.5 bg-current"></div>
            <div className="w-full h-0.5 bg-current"></div>
          </div>
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4">
        {/* Core Section */}
        <div className="px-3 mb-4">
          {!isCollapsed && (
            <div className="sidebar-heading text-gray-400 text-xs font-bold uppercase tracking-wider mb-2 px-3">
              Core
            </div>
          )}
          <div className="space-y-1">
            {menuItems.slice(0, 4).map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path, item.exact);
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`nav-link flex items-center px-3 py-2 rounded-lg transition-colors ${
                    active
                      ? 'bg-primary-600 text-white font-semibold'
                      : 'text-gray-300 hover:bg-sidebar-hover hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  {!isCollapsed && (
                    <span className="ml-3 text-sm">{item.label}</span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="sidebar-divider my-4"></div>

        {/* Tools Section */}
        <div className="px-3 mb-4">
          {!isCollapsed && (
            <div className="sidebar-heading text-gray-400 text-xs font-bold uppercase tracking-wider mb-2 px-3">
              Tools
            </div>
          )}
          <div className="space-y-1">
            {menuItems.slice(4, -2).map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path, item.exact);
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`nav-link flex items-center px-3 py-2 rounded-lg transition-colors ${
                    active
                      ? 'bg-primary-600 text-white font-semibold'
                      : 'text-gray-300 hover:bg-sidebar-hover hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  {!isCollapsed && (
                    <span className="ml-3 text-sm">{item.label}</span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="sidebar-divider my-4"></div>

        {/* System Section */}
        <div className="px-3 mb-4">
          {!isCollapsed && (
            <div className="sidebar-heading text-gray-400 text-xs font-bold uppercase tracking-wider mb-2 px-3">
              System
            </div>
          )}
          <div className="space-y-1">
            {menuItems.slice(-2).map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path, item.exact);
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`nav-link flex items-center px-3 py-2 rounded-lg transition-colors ${
                    active
                      ? 'bg-primary-600 text-white font-semibold'
                      : 'text-gray-300 hover:bg-sidebar-hover hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  {!isCollapsed && (
                    <span className="ml-3 text-sm">{item.label}</span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
      
      {/* Bottom padding */}
      <div className="p-4 border-t border-gray-700">
        <div className="text-xs text-gray-400 text-center">
          v{process.env.REACT_APP_VERSION || '1.0.0'}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
