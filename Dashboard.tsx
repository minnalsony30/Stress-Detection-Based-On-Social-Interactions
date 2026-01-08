import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Brain, 
  MessageCircle, 
  FileText, 
  CheckSquare, 
  BookOpen, 
  Music,
  LogOut,
  TrendingUp,
  TrendingDown,
  Activity,
  Heart,
  Target,
  Calendar,
  Zap,
  Award,
  Users,
  AlertTriangle
} from 'lucide-react';
import { User } from '../types/User';
import Sidebar from './Sidebar';
import { useI18n } from '../i18n';

interface DashboardProps {
  user: User;
  onLogout: () => void;
  onRefreshUser?: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, onLogout, onRefreshUser }) => {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [localUser, setLocalUser] = useState<User>(user);

  // Update local user when prop changes
  useEffect(() => {
    setLocalUser(user);
  }, [user]);

  // Check if profile is complete
  useEffect(() => {
    if (!localUser.firstName || !localUser.lastName || !localUser.age || !localUser.gender || !localUser.occupation) {
      // Use navigate instead of window.location for better UX
      navigate('/personal-info');
    }
  }, [localUser, navigate]);

  // Calculate dynamic stats from user data
  const quickStats = useMemo(() => {
    // Current Stress Level (from most recent assessment)
    const latestAssessment = localUser.stressHistory?.[localUser.stressHistory.length - 1];
    const currentStressLevel = latestAssessment?.overallStressLevel || 'Unknown';
    
    // Weekly Average (from last 7 days of assessments)
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    
    const recentAssessments = localUser.stressHistory?.filter(assessment => 
      new Date(assessment.date) >= oneWeekAgo
    ) || [];
    
    const weeklyAverage = recentAssessments.length > 0 
      ? (recentAssessments.reduce((sum, assessment) => sum + (assessment.stressLevel || 0), 0) / recentAssessments.length)
      : 0;
    
    // Previous week average for trend calculation
    const twoWeeksAgo = new Date();
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);
    
    const previousWeekAssessments = localUser.stressHistory?.filter(assessment => {
      const assessmentDate = new Date(assessment.date);
      return assessmentDate >= twoWeeksAgo && assessmentDate < oneWeekAgo;
    }) || [];
    
    const previousWeekAverage = previousWeekAssessments.length > 0 
      ? (previousWeekAssessments.reduce((sum, assessment) => sum + (assessment.stressLevel || 0), 0) / previousWeekAssessments.length)
      : 0;
    
    const weeklyTrend = weeklyAverage - previousWeekAverage;
    
    // Checklist Completion (from today's checklists)
    const today = new Date().toISOString().split('T')[0];
    const todayChecklists = localUser.checklists?.filter(checklist => checklist.date === today) || [];
    const completedToday = todayChecklists.filter(checklist => checklist.completed).length;
    const checklistCompletion = todayChecklists.length > 0 
      ? Math.round((completedToday / todayChecklists.length) * 100)
      : 0;
    
    // Sessions This Week (count of assessments in last 7 days)
    const sessionsThisWeek = recentAssessments.length;
    
    // Calculate streak (consecutive days with assessments)
    let currentStreak = 0;
    if (localUser.stressHistory && localUser.stressHistory.length > 0) {
      const sortedAssessments = [...localUser.stressHistory].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      const uniqueDates = [...new Set(sortedAssessments.map(a => a.date.split('T')[0]))];
      
      let checkDate = new Date();
      for (const dateStr of uniqueDates) {
        const assessmentDate = new Date(dateStr);
        const diffTime = checkDate.getTime() - assessmentDate.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays <= 1) {
          currentStreak++;
          checkDate = new Date(assessmentDate);
          checkDate.setDate(checkDate.getDate() - 1);
        } else {
          break;
        }
      }
    }
    
    return {
      currentStressLevel: latestAssessment?.stressLevel ? `${latestAssessment.stressLevel}/10` : 'No data',
      currentStressLevelText: currentStressLevel.charAt(0).toUpperCase() + currentStressLevel.slice(1),
      weeklyAverage: Math.round(weeklyAverage * 10) / 10,
      weeklyTrend,
      checklistCompletion,
      checklistCompleted: completedToday,
      checklistTotal: todayChecklists.length,
      sessionsThisWeek,
      currentStreak,
      lastAssessmentDate: latestAssessment?.date
    };
  }, [localUser.stressHistory, localUser.checklists]);

  const menuItems = [
    { 
      icon: Brain, 
      title: 'Stress Assessment', 
      description: 'Analyze your current mental state',
      color: 'from-blue-500 to-blue-600',
      route: '/assessment'
    },
    {
      icon: Music,
      title: 'Relaxation Rooms',
      description: 'Ambient scenes and calming sounds',
      color: 'from-cyan-500 to-teal-600',
      route: '/relaxation'
    },
    {
      icon: Activity,
      title: 'Mood Tracker',
      description: 'Daily mood log with rewards',
      color: 'from-emerald-500 to-green-600',
      route: '/mood-tracker'
    },
    {
      icon: Heart,
      title: 'Laughter Therapy',
      description: 'Quick joke generator to lift mood',
      color: 'from-pink-500 to-rose-600',
      route: '/laughter'
    },
    {
      icon: BookOpen,
      title: 'Creative Studio',
      description: 'Draw and journal your feelings',
      color: 'from-indigo-500 to-purple-600',
      route: '/creative'
    },
    {
      icon: MessageCircle,
      title: 'Story Therapy',
      description: 'Interactive therapeutic storytelling',
      color: 'from-sky-500 to-blue-600',
      route: '/story'
    },
    {
      icon: Users,
      title: 'Support Circle',
      description: 'Invite trusted reflections',
      color: 'from-lime-500 to-green-600',
      route: '/support-circle'
    },
    {
      icon: AlertTriangle,
      title: 'Cognitive Explorer',
      description: 'Spot distortions and reframe thoughts',
      color: 'from-amber-500 to-orange-600',
      route: '/cognitive-explorer'
    },
    { 
      icon: MessageCircle, 
      title: 'AI Counselor', 
      description: 'Chat with our mental health bot',
      color: 'from-green-500 to-green-600',
      route: '/chatbot'
    },
    { 
      icon: FileText, 
      title: 'Weekly Reports', 
      description: 'Track your progress over time',
      color: 'from-purple-500 to-purple-600',
      route: '/reports'
    },
    { 
      icon: CheckSquare, 
      title: 'Daily Checklist', 
      description: 'Complete wellness activities',
      color: 'from-orange-500 to-orange-600',
      route: '/checklist'
    },
    { 
      icon: BookOpen, 
      title: 'Resources', 
      description: 'Books, music, and wellness content',
      color: 'from-teal-500 to-teal-600',
      route: '/resources'
    },
    { 
      icon: Heart, 
      title: 'Feedback', 
      description: 'Share your experience with us',
      color: 'from-pink-500 to-pink-600',
      route: '/feedback'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-950 dark:to-gray-900">
      <div className="flex">
        <Sidebar user={localUser} onLogout={onLogout} />
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl p-8 text-white mb-8">
          <h2 className="text-3xl font-bold mb-2">{t('good_morning', { name: localUser.firstName })}</h2>
          <p className="text-blue-100 text-lg">{t('how_feeling')}</p>
          <button
            onClick={() => navigate('/assessment')}
            className="mt-4 bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-all duration-200 transform hover:scale-105"
          >
            {t('checkin_cta')}
          </button>
        </div>

        {/* Enhanced Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Current Stress Card */}
          <div className={`group relative overflow-hidden rounded-2xl p-6 shadow-lg border-2 transition-all duration-300 hover:shadow-xl hover:scale-105 cursor-pointer ${
            quickStats.currentStressLevelText === 'Low' ? 'bg-gradient-to-br from-green-50 to-emerald-100 border-green-200' :
            quickStats.currentStressLevelText === 'Medium' ? 'bg-gradient-to-br from-yellow-50 to-amber-100 border-yellow-200' :
            quickStats.currentStressLevelText === 'High' ? 'bg-gradient-to-br from-red-50 to-rose-100 border-red-200' : 'bg-gradient-to-br from-gray-50 to-slate-100 border-gray-200'
          }`} onClick={() => navigate('/assessment')}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className={`p-3 rounded-xl ${
                  quickStats.currentStressLevelText === 'Low' ? 'bg-green-500' :
                  quickStats.currentStressLevelText === 'Medium' ? 'bg-yellow-500' :
                  quickStats.currentStressLevelText === 'High' ? 'bg-red-500' : 'bg-gray-500'
                }`}>
                  <Activity className="w-6 h-6 text-white" />
                </div>
              <div>
                  <p className="text-sm font-medium text-gray-600">{t('current_stress')}</p>
                  <p className={`text-2xl font-bold ${
                    quickStats.currentStressLevelText === 'Low' ? 'text-green-700' :
                    quickStats.currentStressLevelText === 'Medium' ? 'text-yellow-700' :
                    quickStats.currentStressLevelText === 'High' ? 'text-red-700' : 'text-gray-700'
                  }`}>{quickStats.currentStressLevel}</p>
                </div>
              </div>
            </div>
            
            {/* Progress Bar */}
            <div className="w-full bg-white/50 rounded-full h-2 mb-2">
              <div 
                className={`h-2 rounded-full transition-all duration-500 ${
                  quickStats.currentStressLevelText === 'Low' ? 'bg-green-500' :
                  quickStats.currentStressLevelText === 'Medium' ? 'bg-yellow-500' :
                  quickStats.currentStressLevelText === 'High' ? 'bg-red-500' : 'bg-gray-500'
                }`}
                style={{ 
                  width: quickStats.currentStressLevel !== 'No data' 
                    ? `${(parseFloat(quickStats.currentStressLevel) / 10) * 100}%` 
                    : '0%' 
                }}
              />
            </div>
            
            <p className="text-xs text-gray-500">
              {quickStats.lastAssessmentDate 
                ? `Last check: ${new Date(quickStats.lastAssessmentDate).toLocaleDateString()}`
                : 'No assessments yet'
              }
            </p>
            
            {/* Hover Effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>

          {/* Weekly Average Card */}
          <div className="group relative overflow-hidden rounded-2xl p-6 shadow-lg border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-100 transition-all duration-300 hover:shadow-xl hover:scale-105 cursor-pointer" onClick={() => navigate('/reports')}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="p-3 rounded-xl bg-blue-500">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
              <div>
                  <p className="text-sm font-medium text-gray-600">{t('weekly_average')}</p>
                  <p className="text-2xl font-bold text-blue-700">{quickStats.weeklyAverage}/10</p>
                </div>
              </div>
            </div>
            
            {/* Trend Indicator */}
            <div className="flex items-center space-x-2 mb-3">
              {quickStats.weeklyTrend > 0 ? (
                <div className="flex items-center text-red-600">
                  <TrendingUp className="w-4 h-4 mr-1" />
                  <span className="text-sm font-medium">+{Math.abs(quickStats.weeklyTrend).toFixed(1)}</span>
                </div>
              ) : quickStats.weeklyTrend < 0 ? (
                <div className="flex items-center text-green-600">
                  <TrendingDown className="w-4 h-4 mr-1" />
                  <span className="text-sm font-medium">-{Math.abs(quickStats.weeklyTrend).toFixed(1)}</span>
                </div>
              ) : (
                <div className="flex items-center text-gray-600">
                  <span className="text-sm font-medium">No change</span>
                </div>
              )}
            </div>
            
            <p className="text-xs text-gray-500">
              {quickStats.sessionsThisWeek} assessments this week
            </p>
            
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>

          {/* Checklist Card */}
          <div className="group relative overflow-hidden rounded-2xl p-6 shadow-lg border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-violet-100 transition-all duration-300 hover:shadow-xl hover:scale-105 cursor-pointer" onClick={() => navigate('/checklist')}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="p-3 rounded-xl bg-purple-500">
                  <CheckSquare className="w-6 h-6 text-white" />
                </div>
              <div>
                  <p className="text-sm font-medium text-gray-600">{t('checklist')}</p>
                  <p className="text-2xl font-bold text-purple-700">{quickStats.checklistCompletion}%</p>
                </div>
              </div>
            </div>
            
            {/* Progress Circle */}
            <div className="relative w-16 h-16 mb-3">
              <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-purple-200"
                  stroke="currentColor"
                  strokeWidth="3"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-purple-600"
                  stroke="currentColor"
                  strokeWidth="3"
                  fill="none"
                  strokeDasharray={`${quickStats.checklistCompletion}, 100`}
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <Target className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            
            <p className="text-xs text-gray-500">
              {quickStats.checklistCompleted}/{quickStats.checklistTotal} tasks completed
            </p>
            
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>

          {/* Sessions Card */}
          <div className="group relative overflow-hidden rounded-2xl p-6 shadow-lg border-2 border-orange-200 bg-gradient-to-br from-orange-50 to-amber-100 transition-all duration-300 hover:shadow-xl hover:scale-105 cursor-pointer" onClick={() => navigate('/assessment')}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="p-3 rounded-xl bg-orange-500">
                  <Brain className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">{t('sessions')}</p>
                  <p className="text-2xl font-bold text-orange-700">{quickStats.sessionsThisWeek}</p>
                </div>
              </div>
            </div>
            
            {/* Streak Indicator */}
            <div className="flex items-center space-x-2 mb-3">
              <div className="flex items-center text-orange-600">
                <Zap className="w-4 h-4 mr-1" />
                <span className="text-sm font-medium">{quickStats.currentStreak} day streak</span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <p className="text-xs text-gray-500">This week</p>
              {quickStats.currentStreak > 0 && (
                <div className="flex items-center text-orange-600">
                  <Award className="w-4 h-4 mr-1" />
                  <span className="text-xs font-medium">Active</span>
              </div>
              )}
            </div>
            
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>
        </div>

        {/* Menu Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {menuItems.map((item, index) => {
            const IconComponent = item.icon;
            return (
              <div
                key={index}
                onClick={() => navigate(item.route)}
                className="bg-white rounded-xl p-6 shadow-lg border border-gray-100 cursor-pointer transform hover:scale-105 transition-all duration-200 hover:shadow-xl group"
              >
                <div className={`inline-flex items-center justify-center w-12 h-12 bg-gradient-to-r ${item.color} rounded-lg mb-4 group-hover:scale-110 transition-transform duration-200`}>
                  <IconComponent className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-600">{item.description}</p>
              </div>
            );
          })}
        </div>

        {/* Daily Tip */}
        <div className="mt-8 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-2xl p-8 text-white">
          <h3 className="text-2xl font-bold mb-4">{t('stress_tip_title')}</h3>
          <p className="text-lg text-yellow-100">"{t('stress_tip_text')}"</p>
        </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;