import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Home, 
  CheckSquare, 
  Square, 
  Plus, 
  Trash2,
  Wind,
  Activity,
  Users,
  Palette,
  Brain,
  Calendar,
  RotateCcw
} from 'lucide-react';
import { User, ChecklistItem } from '../types/User';

interface ChecklistProps {
  user: User;
}

const Checklist: React.FC<ChecklistProps> = ({ user }) => {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [tasks, setTasks] = useState<ChecklistItem[]>([
    {
      id: '1',
      task: 'Practice 5-minute deep breathing exercise',
      completed: true,
      date: new Date().toISOString().split('T')[0],
      category: 'breathing'
    },
    {
      id: '2',
      task: 'Take a 15-minute walk outside',
      completed: false,
      date: new Date().toISOString().split('T')[0],
      category: 'exercise'
    },
    {
      id: '3',
      task: 'Call or text a friend or family member',
      completed: false,
      date: new Date().toISOString().split('T')[0],
      category: 'social'
    },
    {
      id: '4',
      task: 'Listen to calming music for 10 minutes',
      completed: true,
      date: new Date().toISOString().split('T')[0],
      category: 'hobby'
    },
    {
      id: '5',
      task: 'Write 3 things you\'re grateful for',
      completed: false,
      date: new Date().toISOString().split('T')[0],
      category: 'meditation'
    }
  ]);

  const [newTask, setNewTask] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ChecklistItem['category']>('breathing');

  const categories = {
    breathing: { icon: Wind, color: 'blue', label: 'Breathing' },
    exercise: { icon: Activity, color: 'green', label: 'Exercise' },
    social: { icon: Users, color: 'purple', label: 'Social' },
    hobby: { icon: Palette, color: 'orange', label: 'Hobby' },
    meditation: { icon: Brain, color: 'indigo', label: 'Meditation' }
  };

  const storageKey = (date: string) => `checklist_${date}`;

  useEffect(() => {
    const saved = localStorage.getItem(storageKey(selectedDate));
    if (saved) {
      try { setTasks(JSON.parse(saved)); } catch {}
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate]);

  useEffect(() => {
    localStorage.setItem(storageKey(selectedDate), JSON.stringify(tasks));
    
    // Also update the user's checklist data in localStorage
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      const userData = JSON.parse(savedUser);
      const updatedUser = {
        ...userData,
        checklists: tasks
      };
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
  }, [tasks, selectedDate]);

  const toggleTask = (taskId: string) => {
    setTasks(prev => prev.map(task => 
      task.id === taskId ? { ...task, completed: !task.completed } : task
    ));
  };

  const addTask = () => {
    if (!newTask.trim()) return;

    const task: ChecklistItem = {
      id: Date.now().toString(),
      task: newTask,
      completed: false,
      date: selectedDate,
      category: selectedCategory
    };

    setTasks(prev => [...prev, task]);
    setNewTask('');
  };

  const deleteTask = (taskId: string) => {
    setTasks(prev => prev.filter(task => task.id !== taskId));
  };

  const clearCompleted = () => {
    setTasks(prev => prev.filter(t => !t.completed));
  };

  const quickTemplates: Array<{label: string, items: Array<Omit<ChecklistItem, 'id'|'completed'|'date'>>}> = [
    {
      label: 'Calm Start',
      items: [
        { task: '3-minute breathing', category: 'breathing' },
        { task: '2-min gratitude note', category: 'meditation' }
      ]
    },
    {
      label: 'Active Reset',
      items: [
        { task: '10-min walk', category: 'exercise' },
        { task: 'Message a friend', category: 'social' }
      ]
    }
  ];

  const addTemplate = (tplIndex: number) => {
    const tpl = quickTemplates[tplIndex];
    if (!tpl) return;
    const newItems: ChecklistItem[] = tpl.items.map(it => ({
      id: Math.random().toString(36).slice(2),
      task: it.task,
      completed: false,
      date: selectedDate,
      category: it.category as ChecklistItem['category']
    }));
    setTasks(prev => [...prev, ...newItems]);
  };

  const completionStreak = useMemo(() => {
    // naive 7-day streak calculation using localStorage sets
    let streak = 0;
    for (let i = 0; i < 7; i++) {
      const d = new Date(selectedDate);
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().split('T')[0];
      const dayList = localStorage.getItem(storageKey(iso));
      if (!dayList) break;
      try {
        const arr: ChecklistItem[] = JSON.parse(dayList);
        const completed = arr.length > 0 && arr.every(t => t.completed) ? true : arr.some(t => t.completed);
        if (completed) streak += 1; else break;
      } catch { break; }
    }
    return streak;
  }, [selectedDate, tasks]);

  const completedTasks = tasks.filter(task => task.completed).length;
  const completionPercentage = Math.round((completedTasks / tasks.length) * 100);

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
            <h1 className="text-xl font-semibold text-gray-900">Daily Wellness Checklist</h1>
            <div className="flex items-center text-blue-600">
              <Calendar className="w-5 h-5 mr-2" />
              <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="px-2 py-1 border border-blue-200 rounded" />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Overview */}
        <div className="bg-gradient-to-r from-green-500 to-teal-600 rounded-2xl p-8 text-white mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold mb-2">Today's Progress</h2>
              <p className="text-green-100 text-lg">
                {completedTasks} of {tasks.length} tasks completed
              </p>
              {completionStreak > 0 && (
                <div className="mt-2 inline-flex items-center px-3 py-1 rounded-full bg-white/20 text-white text-sm">
                  🔥 {completionStreak}-day streak
                </div>
              )}
            </div>
            <div className="text-center">
              <div className="text-5xl font-bold">{completionPercentage}%</div>
              <div className="text-green-100">Complete</div>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-6 bg-white bg-opacity-20 rounded-full h-4 overflow-hidden">
            <div 
              className="bg-white h-full transition-all duration-500 ease-out"
              style={{ width: `${completionPercentage}%` }}
            ></div>
          </div>
        </div>

        {/* Add New Task */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New Task</h3>
          <div className="flex flex-col sm:flex-row gap-4">
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder="Enter a new wellness task..."
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              onKeyPress={(e) => e.key === 'Enter' && addTask()}
            />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as ChecklistItem['category'])}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            >
              {Object.entries(categories).map(([key, cat]) => (
                <option key={key} value={key}>{cat.label}</option>
              ))}
            </select>
            <button
              onClick={addTask}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all duration-200 flex items-center"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add Task
            </button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {quickTemplates.map((tpl, idx) => (
              <button key={idx} onClick={() => addTemplate(idx)} className="px-3 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-sm">
                + {tpl.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tasks List */}
        <div className="space-y-4">
          {tasks.map((task) => {
            const categoryConfig = categories[task.category];
            const IconComponent = categoryConfig.icon;
            
            return (
              <div
                key={task.id}
                className={`bg-white rounded-xl shadow-lg p-6 border transition-all duration-200 hover:shadow-xl ${
                  task.completed ? 'border-green-200 bg-green-50' : 'border-gray-100'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center flex-1">
                    <button
                      onClick={() => toggleTask(task.id)}
                      className={`flex-shrink-0 mr-4 transition-all duration-200 hover:scale-110 ${
                        task.completed ? 'text-green-600' : 'text-gray-400 hover:text-green-500'
                      }`}
                    >
                      {task.completed ? (
                        <CheckSquare className="w-6 h-6" />
                      ) : (
                        <Square className="w-6 h-6" />
                      )}
                    </button>
                    
                    <div className={`flex items-center px-3 py-1 rounded-full text-xs font-medium mr-4 ${
                      categoryConfig.color === 'blue' ? 'bg-blue-100 text-blue-800' :
                      categoryConfig.color === 'green' ? 'bg-green-100 text-green-800' :
                      categoryConfig.color === 'purple' ? 'bg-purple-100 text-purple-800' :
                      categoryConfig.color === 'orange' ? 'bg-orange-100 text-orange-800' :
                      'bg-indigo-100 text-indigo-800'
                    }`}>
                      <IconComponent className="w-3 h-3 mr-1" />
                      {categoryConfig.label}
                    </div>

                    <p className={`text-lg ${task.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                      {task.task}
                    </p>
                  </div>

                  <button
                    onClick={() => deleteTask(task.id)}
                    className="text-gray-400 hover:text-red-500 transition-colors p-2"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Controls */}
        <div className="mt-4 flex items-center justify-between">
          <button onClick={clearCompleted} className="inline-flex items-center px-3 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-sm">
            <RotateCcw className="w-4 h-4 mr-2" /> Clear Completed
          </button>
          <div className="text-xs text-gray-500">Saved for {selectedDate}</div>
        </div>

        {/* Encouragement Message */}
        {completionPercentage >= 80 && (
          <div className="mt-8 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-2xl p-6 text-white text-center">
            <h3 className="text-2xl font-bold mb-2">🎉 Great Job!</h3>
            <p className="text-lg opacity-90">
              You're doing amazing with your wellness routine. Keep up the excellent work!
            </p>
          </div>
        )}

        {/* Wellness Tips */}
        <div className="mt-8 bg-white rounded-xl shadow-lg p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">💡 Daily Wellness Tips</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <h4 className="font-medium text-blue-900 mb-2">Morning Routine</h4>
              <p className="text-blue-700 text-sm">Start your day with 3 deep breaths and set a positive intention.</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <h4 className="font-medium text-green-900 mb-2">Midday Break</h4>
              <p className="text-green-700 text-sm">Take a 5-minute break every hour to reset your mind and body.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Checklist;