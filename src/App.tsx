import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Layout from './components/layout/Layout';
import SearchPage from './pages/SearchPage';
import { EnhancedSearchPage } from './pages/EnhancedSearchPage';
import { PlatformManagementPage } from './pages/PlatformManagementPage';
import { TestPage } from './pages/TestPage';
import AutomationDashboard from './components/automation/AutomationDashboard';
import { DemoModeNotification } from './components/common/DemoModeNotification';
import { db } from './firebase/config';

function App() {
  const [showDemoNotification, setShowDemoNotification] = useState(!db);

  return (
    <Router>
      <div className="App">
        {showDemoNotification && (
          <div className="fixed top-0 left-0 right-0 z-50 p-4">
            <DemoModeNotification onDismiss={() => setShowDemoNotification(false)} />
          </div>
        )}
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<SearchPage />} />
            <Route path="search" element={<EnhancedSearchPage />} />
            <Route path="solicitations" element={<div className="p-6"><h1 className="text-2xl font-bold">All Solicitations</h1><p className="text-gray-600">Coming soon...</p></div>} />
            <Route path="saved" element={<div className="p-6"><h1 className="text-2xl font-bold">Saved Searches</h1><p className="text-gray-600">Coming soon...</p></div>} />
            <Route path="analytics" element={<div className="p-6"><h1 className="text-2xl font-bold">Analytics</h1><p className="text-gray-600">Coming soon...</p></div>} />
            <Route path="data-management" element={<div className="p-6"><h1 className="text-2xl font-bold">Data Management</h1><p className="text-gray-600">Coming soon...</p></div>} />
            <Route path="platform-management" element={<PlatformManagementPage />} />
            <Route path="test" element={<TestPage />} />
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
