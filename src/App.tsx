import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Layout from './components/layout/Layout';
import Dashboard from './components/dashboard/Dashboard';
import SearchPage from './pages/SearchPage';
import { EnhancedSearchPage } from './pages/EnhancedSearchPage';
import AutomationDashboard from './components/automation/AutomationDashboard';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="search" element={<EnhancedSearchPage />} />
            <Route path="solicitations" element={<div className="p-6"><h1 className="text-2xl font-bold">All Solicitations</h1><p className="text-gray-600">Coming soon...</p></div>} />
            <Route path="saved" element={<div className="p-6"><h1 className="text-2xl font-bold">Saved Searches</h1><p className="text-gray-600">Coming soon...</p></div>} />
            <Route path="analytics" element={<div className="p-6"><h1 className="text-2xl font-bold">Analytics</h1><p className="text-gray-600">Coming soon...</p></div>} />
            <Route path="data-management" element={<div className="p-6"><h1 className="text-2xl font-bold">Data Management</h1><p className="text-gray-600">Coming soon...</p></div>} />
            <Route path="alerts" element={<AutomationDashboard />} />
            <Route path="settings" element={<div className="p-6"><h1 className="text-2xl font-bold">Settings</h1><p className="text-gray-600">Coming soon...</p></div>} />
          </Route>
        </Routes>
        <Toaster position="top-right" />
      </div>
    </Router>
  );
}

export default App;
