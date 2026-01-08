import React, { useEffect, useState } from 'react';
import { Sun, Moon, LogOut, User as UserIcon, Settings, Bell, Activity, Target } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n';
import { User } from '../types/User';

interface SidebarProps {
  user: User;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [darkMode, setDarkMode] = useState(false);
  const { t } = useI18n();

  useEffect(() => {
    const stored = localStorage.getItem('theme');
    if (stored === 'dark') {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    }
    // language managed by i18n provider
  }, []);

  const toggleTheme = () => {
    const next = !darkMode;
    setDarkMode(next);
    if (next) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };


  const displayName: string = (() => {
    const full = [user.firstName, user.lastName].filter(Boolean).join(' ').trim();
    if (full) return full;
    const anyUser = user as any;
    if (anyUser?.name) return String(anyUser.name);
    return user.email;
  })();

  // Calculate user stats
  const totalAssessments = user.stressHistory?.length || 0;
  const completedChecklists = user.checklists?.filter(c => c.completed).length || 0;

  return (
    <aside className="h-screen w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 p-4 flex flex-col justify-between">
      <div className="space-y-6">
        {/* Brand */}
        <div className="flex items-center">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 mr-3"></div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">{t('app_name')}</h1>
        </div>

        {/* User Info Card */}
        <div className="p-4 rounded-xl bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-800 dark:to-gray-700 border border-gray-200 dark:border-gray-600">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white shadow-lg">
              <UserIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{displayName}</p>
              <p className="text-xs text-gray-600 dark:text-gray-300 truncate">{user.email}</p>
              <div className="flex items-center gap-1 mt-1">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-xs text-green-600 dark:text-green-400 font-medium">Active</span>
              </div>
            </div>
          </div>
          
          {/* User Stats */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="text-center p-2 bg-white dark:bg-gray-800 rounded-lg">
              <div className="flex items-center justify-center mb-1">
                <Activity className="w-3 h-3 text-blue-500 mr-1" />
                <span className="text-xs text-gray-500 dark:text-gray-400">Assessments</span>
              </div>
              <p className="text-lg font-bold text-gray-900 dark:text-white">{totalAssessments}</p>
            </div>
            <div className="text-center p-2 bg-white dark:bg-gray-800 rounded-lg">
              <div className="flex items-center justify-center mb-1">
                <Target className="w-3 h-3 text-green-500 mr-1" />
                <span className="text-xs text-gray-500 dark:text-gray-400">Completed</span>
              </div>
              <p className="text-lg font-bold text-gray-900 dark:text-white">{completedChecklists}</p>
            </div>
          </div>

        </div>


        {/* Theme Toggle */}
        <div>
          <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-2">{t('appearance')}</p>
          <button
            onClick={toggleTheme}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <span className="flex items-center gap-2">{darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />} {darkMode ? t('light_mode') : t('dark_mode')}</span>
            <span className="text-xs opacity-70">{t('toggle')}</span>
          </button>
        </div>


        {/* Account Options */}
        <div>
          <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-2">{t('account')}</p>
          <div className="space-y-2">
            <button onClick={() => navigate('/profile')} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 border border-transparent hover:border-gray-200 dark:hover:border-gray-700">
              <UserIcon className="w-4 h-4" /> {t('profile')}
            </button>
            <button onClick={() => navigate('/settings')} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 border border-transparent hover:border-gray-200 dark:hover:border-gray-700">
              <Settings className="w-4 h-4" /> {t('settings')}
            </button>
            <button onClick={() => navigate('/notifications')} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 border border-transparent hover:border-gray-200 dark:hover:border-gray-700">
              <Bell className="w-4 h-4" /> {t('notifications')}
            </button>
          </div>
        </div>

        {/* Logout */}
        <button onClick={onLogout} className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold text-white bg-red-600 hover:bg-red-700">
          <LogOut className="w-4 h-4" /> {t('logout')}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;


