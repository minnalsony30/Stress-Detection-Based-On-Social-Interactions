import React, { useEffect, useState } from 'react';

const Settings: React.FC = () => {
  const [theme, setTheme] = useState<string>(localStorage.getItem('theme') || 'light');

  useEffect(() => {
    localStorage.setItem('theme', theme);
  }, [theme]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Settings</h1>
      <div className="bg-white rounded-xl shadow p-6 border border-gray-100 space-y-6">
        <div>
          <label className="block text-sm text-gray-600 mb-2">Theme</label>
          <select value={theme} onChange={(e) => setTheme(e.target.value)} className="px-3 py-2 border rounded-lg">
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default Settings;


