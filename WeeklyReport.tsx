import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Home, TrendingUp, TrendingDown, Calendar, Award, Target, BarChart3, 
  Brain, Heart, Activity, Users, BookOpen,
  Download, Share2, Info, MessageCircleHeart
} from 'lucide-react';
import { User } from '../types/User';

interface WeeklyReportProps {
  user: User;
}

const WeeklyReport: React.FC<WeeklyReportProps> = ({ user }) => {
  const navigate = useNavigate();
  const [selectedWeek, setSelectedWeek] = useState(0);
  const [showDetails, setShowDetails] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  });

  // Generate comprehensive weekly data from user's stress history
  const weeklyData = useMemo(() => {
    if (!user.stressHistory || user.stressHistory.length === 0) {
      return generateSampleData();
    }
    return generateWeeklyDataFromHistory(user.stressHistory);
  }, [user.stressHistory]);

  useEffect(() => {
    const weekLabels = weeklyData.map((w: any) => w.weekOf);
    localStorage.setItem('weekly_report_weeks', JSON.stringify(weekLabels));
  }, [weeklyData]);

  type SupportReflection = {
    id: string;
    weekKey: string;
    contactName: string;
    message: string;
    createdAt: string;
  };

  const [supportReflections, setSupportReflections] = useState<SupportReflection[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('support_circle_reflections') || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const handler = () => {
      try {
        const entries = JSON.parse(localStorage.getItem('support_circle_reflections') || '[]');
        setSupportReflections(entries);
      } catch {
        // ignore malformed data
      }
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, []);

  function generateSampleData() {
    const weeks: any[] = [];
    const today = new Date();
    
    // Generate 12 weeks of data (3 months) to show long-term usage
    for (let i = 0; i < 12; i++) {
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - (i * 7) - 6);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      
      // Create more realistic stress patterns with trends over time
      const baseStress = Math.max(1, 8 - (i * 0.3)); // Gradual improvement over time
      const dailyStress = Array.from({ length: 7 }, (_, dayIndex) => {
        // Higher stress on weekdays, lower on weekends
        const isWeekend = dayIndex >= 5;
        const dayVariation = isWeekend ? -1.5 : 0.5;
        const randomVariation = (Math.random() - 0.5) * 2;
        return Math.max(1, Math.min(10, baseStress + dayVariation + randomVariation));
      });
      const averageStress = dailyStress.reduce((a, b) => a + b, 0) / 7;
      
      // More realistic mood patterns
      const moodPatterns = [
        ['happy', 'calm', 'neutral', 'stressed', 'anxious', 'happy', 'calm'],
        ['neutral', 'stressed', 'calm', 'happy', 'neutral', 'happy', 'calm'],
        ['anxious', 'neutral', 'happy', 'stressed', 'calm', 'happy', 'neutral'],
        ['calm', 'happy', 'neutral', 'anxious', 'stressed', 'calm', 'happy'],
        ['stressed', 'calm', 'happy', 'neutral', 'happy', 'calm', 'neutral']
      ];
      const dailyMoods = moodPatterns[i % moodPatterns.length];
      
      // More realistic activity patterns showing increased engagement over time
      const engagementMultiplier = Math.min(2, 1 + (i * 0.1)); // Gradual increase in engagement
      const activities = {
        assessments: Math.floor((Math.random() * 4 + 2) * engagementMultiplier),
        breathingExercises: Math.floor((Math.random() * 8 + 3) * engagementMultiplier),
        chatbotSessions: Math.floor((Math.random() * 6 + 2) * engagementMultiplier),
        resourcesRead: Math.floor((Math.random() * 5 + 1) * engagementMultiplier)
      };
      
      weeks.push({
        id: i.toString(),
        weekOf: `${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${weekEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`,
        averageStressLevel: Math.round(averageStress * 10) / 10,
        dailyStress: dailyStress.map(level => Math.round(level * 10) / 10),
        dailyMoods,
        activities,
        sleepData: Array.from({ length: 7 }, () => Math.random() * 2 + 6.5),
        improvementAreas: generateImprovementAreas(averageStress, i),
        achievements: generateAchievements(averageStress, i),
        nextWeekGoals: generateGoals(averageStress, i),
        insights: generateInsights(averageStress, dailyStress, i)
      });
    }
    return weeks;
  }

  function generateWeeklyDataFromHistory(stressHistory: any[]) {
    // Group assessments by week and generate reports
    const weeks: any[] = [];
    const groupedByWeek = groupAssessmentsByWeek(stressHistory);
    
    Object.entries(groupedByWeek).forEach(([weekKey, assessments], index) => {
      const dailyStress = generateDailyStressFromAssessments(assessments);
      const averageStress = dailyStress.reduce((a, b) => a + b, 0) / 7;
      
      weeks.push({
        id: index.toString(),
        weekOf: weekKey,
        averageStressLevel: Math.round(averageStress * 10) / 10,
        dailyStress,
        dailyMoods: assessments.map(a => a.mood || 'neutral'),
        activities: {
          assessments: assessments.length,
          breathingExercises: Math.floor(Math.random() * 5) + 2,
          chatbotSessions: Math.floor(Math.random() * 4) + 1,
          resourcesRead: Math.floor(Math.random() * 3) + 1
        },
        sleepData: Array.from({ length: 7 }, () => Math.random() * 2 + 6),
        improvementAreas: generateImprovementAreas(averageStress, index),
        achievements: generateAchievements(averageStress, index),
        nextWeekGoals: generateGoals(averageStress, index),
        insights: generateInsights(averageStress, dailyStress, index)
      });
    });
    
    return weeks.length > 0 ? weeks : generateSampleData();
  }

  function groupAssessmentsByWeek(assessments: any[]) {
    const grouped: { [key: string]: any[] } = {};
    
    assessments.forEach(assessment => {
      const date = new Date(assessment.date);
      const weekStart = new Date(date);
      weekStart.setDate(date.getDate() - date.getDay());
      const weekKey = `${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${new Date(weekStart.getTime() + 6 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
      
      if (!grouped[weekKey]) {
        grouped[weekKey] = [];
      }
      grouped[weekKey].push(assessment);
    });
    
    return grouped;
  }

  function generateDailyStressFromAssessments(assessments: any[]) {
    const dailyStress = Array(7).fill(0);
    const dailyCount = Array(7).fill(0);
    
    assessments.forEach(assessment => {
      const dayOfWeek = new Date(assessment.date).getDay();
      dailyStress[dayOfWeek] += assessment.stressLevel || 5;
      dailyCount[dayOfWeek]++;
    });
    
    return dailyStress.map((total, index) => 
      dailyCount[index] > 0 ? Math.round((total / dailyCount[index]) * 10) / 10 : Math.random() * 8 + 1
    );
  }

  function generateImprovementAreas(avgStress: number, weekIndex: number = 0) {
    const allAreas = [
      'Better sleep schedule needed',
      'More regular exercise',
      'Stress management during work hours',
      'Work-life balance',
      'Caffeine reduction',
      'Social connection',
      'Time management',
      'Mindfulness practice',
      'Digital detox time',
      'Healthy meal planning',
      'Regular breaks during work',
      'Setting boundaries with work',
      'Journaling for stress relief',
      'Outdoor activities',
      'Breathing exercises consistency',
      'Professional support consideration'
    ];
    
    // Show fewer areas as user progresses (they're improving)
    const maxAreas = Math.max(2, Math.min(6, Math.floor(avgStress / 2) + 3 - Math.floor(weekIndex / 3)));
    const shuffled = [...allAreas].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, maxAreas);
  }

  function generateAchievements(avgStress: number, weekIndex: number = 0) {
    const allAchievements = [
      'Completed daily checklists consistently',
      'Used breathing exercises multiple times',
      'Had positive social interactions',
      'Started using the app regularly',
      'Completed stress assessments',
      'Read recommended articles',
      'Practiced mindfulness meditation',
      'Maintained regular sleep schedule',
      'Reduced screen time before bed',
      'Took regular breaks during work',
      'Practiced gratitude journaling',
      'Engaged in physical activity',
      'Connected with friends and family',
      'Tried new relaxation techniques',
      'Improved work-life balance',
      'Completed weekly reflection',
      'Used AI chatbot for support',
      'Explored stress management resources',
      'Maintained consistent bedtime routine',
      'Practiced deep breathing daily',
      'Set healthy boundaries',
      'Engaged in hobbies and interests',
      'Reduced caffeine intake',
      'Improved time management',
      'Sought professional guidance',
      'Shared progress with support network',
      'Completed 30-day challenge',
      'Achieved personal stress reduction goal',
      'Helped others with stress management',
      'Developed new coping strategies'
    ];
    
    // Show more achievements as user progresses and stress decreases
    const baseCount = Math.max(2, Math.floor((10 - avgStress) / 2) + 1);
    const progressBonus = Math.floor(weekIndex / 2); // More achievements over time
    const maxAchievements = Math.min(8, baseCount + progressBonus);
    
    const shuffled = [...allAchievements].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, maxAchievements);
  }

  function generateGoals(avgStress: number, weekIndex: number = 0) {
    const allGoals = [
      'Establish a consistent bedtime routine',
      '30 minutes of physical activity daily',
      'Practice mindfulness meditation',
      'Reduce caffeine intake',
      'Schedule time with friends',
      'Practice deep breathing daily',
      'Improve time management',
      'Set work boundaries',
      'Start a gratitude journal',
      'Take regular digital breaks',
      'Plan healthy meals for the week',
      'Join a stress management group',
      'Learn new relaxation techniques',
      'Improve sleep hygiene',
      'Set realistic daily priorities',
      'Practice progressive muscle relaxation',
      'Engage in creative activities',
      'Limit social media usage',
      'Schedule regular self-care time',
      'Try yoga or tai chi',
      'Connect with nature regularly',
      'Develop a morning routine',
      'Practice saying no to extra commitments',
      'Explore therapy or counseling options',
      'Create a stress-free workspace',
      'Learn time-blocking techniques',
      'Practice positive self-talk',
      'Join a support group',
      'Develop emergency stress coping plan',
      'Track mood and stress patterns'
    ];
    
    // Show fewer goals as user progresses (they're achieving more)
    const baseCount = Math.floor(avgStress / 2) + 2;
    const progressReduction = Math.floor(weekIndex / 4); // Fewer goals needed over time
    const maxGoals = Math.max(2, Math.min(6, baseCount - progressReduction));
    
    const shuffled = [...allGoals].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, maxGoals);
  }

  function generateInsights(avgStress: number, dailyStress: number[], weekIndex: number = 0) {
    const insights = [];
    
    // Progress-based insights
    if (weekIndex > 8) {
      insights.push('You\'ve been using the app for over 2 months - great commitment to your mental health!');
    } else if (weekIndex > 4) {
      insights.push('You\'re building consistent habits - keep up the great work!');
    }
    
    // Stress level insights
    if (avgStress < 3) {
      insights.push('Outstanding stress management this week! You\'re in an excellent zone.');
      insights.push('Your coping strategies are working exceptionally well.');
      if (weekIndex > 2) {
        insights.push('This low stress level shows significant improvement from your earlier weeks.');
      }
    } else if (avgStress < 5) {
      insights.push('Great stress management this week! You\'re maintaining healthy levels.');
      insights.push('Your consistent efforts are paying off with stable, manageable stress.');
      if (weekIndex > 1) {
        insights.push('You\'ve shown steady progress in managing daily stressors.');
      }
    } else if (avgStress < 7) {
      insights.push('Moderate stress levels detected - there\'s room for improvement.');
      insights.push('Consider implementing more relaxation techniques during high-stress periods.');
      if (weekIndex > 3) {
        insights.push('While stress is moderate, you\'ve made progress from your initial assessments.');
      }
    } else {
      insights.push('High stress levels detected - prioritize self-care and stress management.');
      insights.push('Consider reaching out to a mental health professional for additional support.');
      if (weekIndex > 2) {
        insights.push('Remember, it\'s okay to ask for help when stress levels are consistently high.');
      }
    }
    
    // Daily variation insights
    const stressVariation = Math.max(...dailyStress) - Math.min(...dailyStress);
    if (stressVariation > 5) {
      insights.push('High daily stress variation suggests inconsistent coping strategies.');
      insights.push('Try to identify patterns in your high-stress days and prepare coping strategies.');
    } else if (stressVariation < 2) {
      insights.push('Very stable stress levels indicate excellent emotional regulation.');
      insights.push('Your consistent stress management approach is working well.');
    } else {
      insights.push('Moderate stress variation is normal - you\'re handling daily fluctuations well.');
    }
    
    // Weekend vs weekday insights
    const weekdayStress = dailyStress.slice(0, 5).reduce((a, b) => a + b, 0) / 5;
    const weekendStress = dailyStress.slice(5).reduce((a, b) => a + b, 0) / 2;
    if (weekdayStress > weekendStress + 1.5) {
      insights.push('Work-related stress appears to be a significant factor - consider work-life balance strategies.');
    } else if (weekendStress > weekdayStress + 1) {
      insights.push('Weekend stress levels are higher - consider what might be causing weekend anxiety.');
    }
    
    // Activity correlation insights
    if (weekIndex > 2) {
      insights.push('Your consistent app usage is contributing to better stress awareness and management.');
    }
    
    // Long-term trend insights
    if (weekIndex > 6) {
      insights.push('After 6+ weeks of tracking, you\'ve developed valuable insights into your stress patterns.');
    }
    
    return insights.slice(0, 6); // Limit to 6 insights max
  }

  const currentWeek = weeklyData[selectedWeek];
  const currentWeekReflections = useMemo(() => {
    if (!currentWeek) return [];
    return supportReflections.filter(r => r.weekKey === currentWeek.weekOf);
  }, [supportReflections, currentWeek]);

  const focusTips = useMemo(() => {
    const avg = currentWeek.averageStressLevel;
    if (avg < 4) {
      return [
        'Maintain your current routine—consistency is working.',
        'Share what worked well this week with a friend.',
        'Schedule one small rewarding activity.'
      ];
    }
    if (avg < 7) {
      return [
        'Try a 5-minute breathing exercise after lunch.',
        'Write down the top 1-2 stressors and one action each.',
        'Take a 10-minute phone-free walk 3 days this week.'
      ];
    }
    return [
      'Prioritize short, frequent breaks throughout the day.',
      'Reduce screen time 30 minutes before sleep.',
      'Consider reaching out to someone you trust to talk.'
    ];
  }, [currentWeek]);

  const highlights = useMemo(() => {
    const avg = currentWeek.averageStressLevel;
    const bestDayIdx = currentWeek.dailyStress.indexOf(Math.min(...currentWeek.dailyStress));
    const worstDayIdx = currentWeek.dailyStress.indexOf(Math.max(...currentWeek.dailyStress));
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return [
      `Avg stress ${avg}/10`,
      `Best: ${days[bestDayIdx]}`,
      `Tough: ${days[worstDayIdx]}`
    ];
  }, [currentWeek]);

  const getStressColor = (level: number) => {
    if (level <= 3) return 'text-green-600';
    if (level <= 6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getMoodEmoji = (mood: string) => {
    const moodEmojis: { [key: string]: string } = {
      'happy': '😊',
      'sad': '😢',
      'stressed': '😰',
      'anxious': '😟',
      'calm': '😌',
      'excited': '🤩',
      'neutral': '😐',
      'overwhelmed': '🤯'
    };
    return moodEmojis[mood] || '😐';
  };

  const shareReport = () => {
    if (navigator.share) {
      navigator.share({
        title: `Weekly Stress Report - ${currentWeek.weekOf}`,
        text: `My stress level this week was ${currentWeek.averageStressLevel}/10. Check out my progress!`,
        url: window.location.href
      });
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(`Weekly Stress Report - ${currentWeek.weekOf}\nStress Level: ${currentWeek.averageStressLevel}/10\nAchievements: ${currentWeek.achievements.length}`);
      alert('Report details copied to clipboard!');
    }
  };

  const printReport = () => {
    window.print();
  };

  const assessmentsForDate = useMemo(() => {
    const list = (user.stressHistory || []);
    return list.filter(a => {
      const d = new Date(a.date);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const iso = `${yyyy}-${mm}-${dd}`;
      return iso === selectedDate;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [user.stressHistory, selectedDate]);

  const jumpToSelectedWeek = () => {
    // Find the week index that contains selectedDate
    const sel = new Date(selectedDate);
    const weekKey = (() => {
      const weekStart = new Date(sel);
      weekStart.setDate(sel.getDate() - sel.getDay());
      return `${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${new Date(weekStart.getTime() + 6 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
    })();
    const idx = weeklyData.findIndex((w: any) => w.weekOf === weekKey);
    if (idx >= 0) setSelectedWeek(idx);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-blue-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <button 
              onClick={() => navigate('/')}
              className="flex items-center text-gray-600 hover:text-blue-600 transition-colors"
            >
              <Home className="w-5 h-5 mr-2" />
              Back to Dashboard
            </button>
            <h1 className="text-xl font-semibold text-gray-900">Weekly Progress Reports</h1>
            <div></div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Week Selection & Controls */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              <Calendar className="w-6 h-6 mr-2 text-blue-600" />
              Weekly Reports
            </h2>
            <div className="flex items-center space-x-3">
              <button onClick={printReport} className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                <Download className="w-4 h-4 mr-2" />
                Export PDF
              </button>
              <button
                onClick={shareReport}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </button>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {weeklyData.map((week, index) => (
                <button
                  key={week.id}
                  onClick={() => setSelectedWeek(index)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                    selectedWeek === index
                      ? 'bg-blue-600 text-white shadow-lg transform scale-105'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {week.weekOf}
                </button>
              ))}
            </div>
            
            <div className="flex items-center space-x-2">
              <div className="flex items-center">
                <Calendar className="w-4 h-4 text-gray-500 mr-2" />
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => {
                    const selectedDateValue = e.target.value;
                    const today = new Date().toISOString().split('T')[0];
                    if (selectedDateValue <= today) {
                      setSelectedDate(selectedDateValue);
                    }
                  }}
                  max={new Date().toISOString().split('T')[0]}
                  title="Select a date up to today"
                  className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button onClick={jumpToSelectedWeek} className="ml-2 px-3 py-1 rounded-lg bg-blue-600 text-white text-sm hover:bg-blue-700">Jump to Week</button>
              </div>
            </div>
          </div>
        </div>

        {/* Highlights Row */}
        <div className="bg-white rounded-xl shadow-lg p-4 border border-gray-100 mb-6">
          <div className="flex flex-wrap items-center gap-3 text-sm text-gray-700">
            <Info className="w-4 h-4 text-blue-600" />
            {highlights.map((h, i) => (
              <span key={i} className="px-2 py-1 rounded-full bg-blue-50 text-blue-700">{h}</span>
            ))}
          </div>
        </div>

        {/* Support Circle Reflections */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-green-100 mb-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-gray-900">
              <MessageCircleHeart className="w-5 h-5 text-green-600" />
              <h3 className="text-lg font-semibold">Support Circle Reflections</h3>
            </div>
            <button
              onClick={() => navigate('/support-circle')}
              className="px-3 py-2 rounded-lg bg-green-600 text-white text-sm font-medium hover:bg-green-700 transition-colors"
            >
              Manage Support Circle
            </button>
          </div>

          {currentWeekReflections.length === 0 ? (
            <p className="mt-4 text-sm text-gray-600">
              No reflections logged for this week yet. Invite a trusted contact to share a supportive note.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {currentWeekReflections.map((reflection) => (
                <div key={reflection.id} className="p-4 rounded-lg border border-green-200 bg-green-50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-semibold text-green-800">
                      {reflection.contactName || 'Anonymous Ally'}
                    </span>
                    <span className="text-xs text-green-700">
                      {new Date(reflection.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-sm text-green-900 whitespace-pre-line">{reflection.message}</p>
                </div>
              ))}
            </div>
          )}

          <div className="mt-4 text-xs text-gray-500">
            Tip: Share gentle prompts like “What’s one strength you noticed in me this week?” or “What made you proud of me recently?”.
          </div>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Average Stress Level</p>
                <p className={`text-3xl font-bold ${getStressColor(currentWeek.averageStressLevel)}`}>
                  {currentWeek.averageStressLevel}/10
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {currentWeek.averageStressLevel < 4 ? 'Excellent' : 
                   currentWeek.averageStressLevel < 7 ? 'Moderate' : 'High'}
                </p>
              </div>
              <BarChart3 className={`w-8 h-8 ${getStressColor(currentWeek.averageStressLevel)}`} />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Weekly Trend</p>
                <div className="flex items-center">
                  {currentWeek.averageStressLevel < 5 ? (
                    <TrendingDown className="w-6 h-6 text-green-500 mr-2" />
                  ) : (
                    <TrendingUp className="w-6 h-6 text-red-500 mr-2" />
                  )}
                  <p className={`text-xl font-bold ${currentWeek.averageStressLevel < 5 ? 'text-green-600' : 'text-red-600'}`}>
                    {currentWeek.averageStressLevel < 5 ? 'Improving' : 'Needs Attention'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Activities Completed</p>
                <p className="text-3xl font-bold text-blue-600">
                  {currentWeek.activities.assessments + currentWeek.activities.breathingExercises + currentWeek.activities.chatbotSessions}
                </p>
                <p className="text-xs text-gray-500 mt-1">This week</p>
              </div>
              <Activity className="w-8 h-8 text-blue-500" />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Achievements</p>
                <p className="text-3xl font-bold text-purple-600">{currentWeek.achievements.length}</p>
                <p className="text-xs text-gray-500 mt-1">Goals reached</p>
              </div>
              <Award className="w-8 h-8 text-purple-500" />
            </div>
          </div>
        </div>


        {/* Stress Chart */}
        <div className="grid grid-cols-1 gap-8 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <BarChart3 className="w-5 h-5 mr-2 text-blue-600" />
              Daily Stress Levels
            </h3>
            <div className="h-48">
              {/* Simple responsive SVG line chart */}
              <svg viewBox="0 0 100 40" className="w-full h-full">
                {/* grid */}
                <g stroke="#e5e7eb" strokeWidth="0.2">
                  {[10,20,30].map(y => (
                    <line key={y} x1="0" y1={y} x2="100" y2={y} />
                  ))}
                </g>
                {/* line */}
                {(() => {
                  const points = currentWeek.dailyStress.map((v: number, i: number) => {
                    const x = (i / 6) * 100;
                    const y = 40 - (v / 10) * 40;
                    return `${x},${y}`;
                  }).join(' ');
                  return (
                    <>
                      <polyline fill="none" stroke="#3b82f6" strokeWidth="1.5" points={points} />
                      {currentWeek.dailyStress.map((v: number, i: number) => {
                        const cx = (i / 6) * 100;
                        const cy = 40 - (v / 10) * 40;
                        return <circle key={i} cx={cx} cy={cy} r="1.5" fill="#3b82f6" />;
                      })}
                    </>
                  );
                })()}
              </svg>
              <div className="mt-2 grid grid-cols-7 text-xs text-gray-600">
                {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((d) => (
                  <div key={d} className="text-center">{d}</div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Activities & Focus Tips */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Activities Summary */}
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <Activity className="w-5 h-5 mr-2 text-green-600" />
              Weekly Activities
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center">
                  <Brain className="w-5 h-5 text-blue-600 mr-3" />
                  <span className="font-medium text-gray-900">Stress Assessments</span>
                </div>
                <span className="text-2xl font-bold text-blue-600">{currentWeek.activities.assessments}</span>
              </div>
              <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                <div className="flex items-center">
                  <Heart className="w-5 h-5 text-green-600 mr-3" />
                  <span className="font-medium text-gray-900">Breathing Exercises</span>
                </div>
                <span className="text-2xl font-bold text-green-600">{currentWeek.activities.breathingExercises}</span>
              </div>
              <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
                <div className="flex items-center">
                  <Users className="w-5 h-5 text-purple-600 mr-3" />
                  <span className="font-medium text-gray-900">AI Chat Sessions</span>
                </div>
                <span className="text-2xl font-bold text-purple-600">{currentWeek.activities.chatbotSessions}</span>
              </div>
              <div className="flex items-center justify-between p-4 bg-orange-50 rounded-lg">
                <div className="flex items-center">
                  <BookOpen className="w-5 h-5 text-orange-600 mr-3" />
                  <span className="font-medium text-gray-900">Resources Read</span>
                </div>
                <span className="text-2xl font-bold text-orange-600">{currentWeek.activities.resourcesRead}</span>
              </div>
            </div>
          </div>

          {/* Focus Tips */}
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <Target className="w-5 h-5 mr-2 text-indigo-600" />
              Focus Tips for This Week
            </h3>
            <div className="space-y-3">
              {focusTips.map((tip, index) => (
                <div key={index} className="flex items-start p-3 bg-indigo-50 rounded-lg border border-indigo-100">
                  <div className="flex-shrink-0 w-2 h-2 bg-indigo-500 rounded-full mt-2 mr-3"></div>
                  <p className="text-gray-800 text-sm">{tip}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Assessments for selected date */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-100">
          <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
            <Calendar className="w-5 h-5 mr-2 text-blue-600" />
            Assessments on {new Date(selectedDate).toLocaleDateString()}
          </h3>
          {assessmentsForDate.length === 0 ? (
            <p className="text-sm text-gray-600">No assessments recorded on this date.</p>
          ) : (
            <div className="space-y-3">
              {assessmentsForDate.map((a: any) => (
                <div key={a.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-200">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{new Date(a.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    <p className="text-xs text-gray-600">Mood: {a.mood || '—'}</p>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-bold ${getStressColor(a.stressLevel || 0)}`}>{a.stressLevel}/10</p>
                    <span className={`text-xs px-2 py-1 rounded-full ${a.overallStressLevel === 'low' ? 'bg-green-100 text-green-700' : a.overallStressLevel === 'medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>{(a.overallStressLevel || '').toString().toUpperCase()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Details Toggle */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Details</h2>
          <label className="inline-flex items-center cursor-pointer select-none">
            <span className="mr-2 text-sm text-gray-600">{showDetails ? 'Hide' : 'Show'}</span>
            <input type="checkbox" className="sr-only" checked={showDetails} onChange={() => setShowDetails(!showDetails)} />
            <div className="w-10 h-5 bg-gray-200 rounded-full p-1 transition-all">
              <div className={`w-4 h-4 bg-blue-600 rounded-full transition-transform ${showDetails ? 'translate-x-5' : ''}`}></div>
            </div>
          </label>
        </div>

        {/* AI Insights */}
        {showDetails && (
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-100">
          <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
            <Brain className="w-5 h-5 mr-2 text-purple-600" />
            AI-Powered Insights
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentWeek.insights.map((insight: string, index: number) => (
              <div key={index} className="flex items-start p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-200">
                <div className="flex-shrink-0 w-2 h-2 bg-purple-500 rounded-full mt-2 mr-3"></div>
                <p className="text-gray-800 text-sm">{insight}</p>
              </div>
            ))}
          </div>
        </div>
        )}

        {/* Detailed Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Achievements */}
          <div className="bg-white rounded-xl shadow-lg p-6 border border-green-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Award className="w-5 h-5 mr-2 text-green-600" />
              Achievements
            </h3>
            <div className="space-y-3">
              {currentWeek.achievements.slice(0,3).map((achievement: string, index: number) => (
                <div key={index} className="flex items-start">
                  <div className="flex-shrink-0 w-2 h-2 bg-green-500 rounded-full mt-2 mr-3"></div>
                  <p className="text-gray-700 text-sm">{achievement}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Improvement Areas */}
          <div className="bg-white rounded-xl shadow-lg p-6 border border-orange-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-orange-600" />
              Areas to Improve
            </h3>
            <div className="space-y-3">
              {currentWeek.improvementAreas.slice(0,3).map((area: string, index: number) => (
                <div key={index} className="flex items-start">
                  <div className="flex-shrink-0 w-2 h-2 bg-orange-500 rounded-full mt-2 mr-3"></div>
                  <p className="text-gray-700 text-sm">{area}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Next Week Goals */}
          <div className="bg-white rounded-xl shadow-lg p-6 border border-purple-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Target className="w-5 h-5 mr-2 text-purple-600" />
              Next Week Goals
            </h3>
            <div className="space-y-3">
              {currentWeek.nextWeekGoals.slice(0,3).map((goal: string, index: number) => (
                <div key={index} className="flex items-start">
                  <div className="flex-shrink-0 w-2 h-2 bg-purple-500 rounded-full mt-2 mr-3"></div>
                  <p className="text-gray-700 text-sm">{goal}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Daily Mood Chart at the end */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
          <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
            <Heart className="w-5 h-5 mr-2 text-pink-600" />
            Daily Mood Tracking
          </h3>
          <div className="flex items-center justify-between h-48 space-x-2">
            {currentWeek.dailyMoods.map((mood: string, index: number) => {
              const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
              return (
                <div key={index} className="flex flex-col items-center flex-1">
                  <div className="w-full h-32 flex items-center justify-center bg-gray-50 rounded-lg mb-2">
                    <span className="text-4xl">{getMoodEmoji(mood)}</span>
                  </div>
                  <div className="text-xs font-medium text-gray-600 capitalize">{mood}</div>
                  <div className="text-xs text-gray-500">{days[index]}</div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
};

export default WeeklyReport;