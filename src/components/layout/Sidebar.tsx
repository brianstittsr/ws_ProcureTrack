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
  Database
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
    <div className={`bg-sidebar-bg min-h-screen transition-all duration-300 ${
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
      <nav className="mt-4">
        <div className="px-3">
          {!isCollapsed && (
            <div className="sidebar-heading text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">
              Core
            </div>
          )}
          
          {menuItems.slice(0, 4).map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path, item.exact);
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-link flex items-center px-3 py-2 mb-1 rounded-lg transition-colors ${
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

        <div className="sidebar-divider my-4"></div>

        <div className="px-3">
          {!isCollapsed && (
            <div className="sidebar-heading text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">
              Tools
            </div>
          )}
          
          {menuItems.slice(4).map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path, item.exact);
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-link flex items-center px-3 py-2 mb-1 rounded-lg transition-colors ${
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
      </nav>

      {/* Footer */}
      {!isCollapsed && (
        <div className="absolute bottom-4 left-4 right-4">
          <div className="bg-gray-800 rounded-lg p-3 text-center">
            <p className="text-gray-400 text-xs mb-2">
              Procurement Tracker v1.0
            </p>
            <p className="text-gray-500 text-xs">
              Built with React & Firebase
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sidebar;
