import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, Award, Calendar, Smile, Frown, Meh, ThumbsUp } from 'lucide-react';

type MoodValue = 'great' | 'good' | 'okay' | 'low' | 'bad';

type MoodEntry = {
  date: string; // yyyy-mm-dd
  mood: MoodValue;
};

const MOOD_KEY = 'mood_tracker_entries';

const MoodTracker: React.FC = () => {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<MoodValue | ''>('');
  const [entries, setEntries] = useState<MoodEntry[]>(() => {
    try { return JSON.parse(localStorage.getItem(MOOD_KEY) || '[]'); } catch { return []; }
  });

  const today = new Date().toISOString().split('T')[0];
  const todayEntry = entries.find(e => e.date === today);

  const emojis: Record<MoodValue, string> = {
    great: '🤩',
    good: '😊',
    okay: '😐',
    low: '😔',
    bad: '😣'
  };

  const submit = () => {
    if (!selected) return;
    const filtered = entries.filter(e => e.date !== today);
    const next = [{ date: today, mood: selected as MoodValue }, ...filtered].slice(0, 60);
    setEntries(next);
    localStorage.setItem(MOOD_KEY, JSON.stringify(next));
    setSelected('');
  };

  const streak = useMemo(() => {
    let s = 0;
    for (let i = 0; i < 365; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().split('T')[0];
      if (entries.some(e => e.date === iso)) s++; else break;
    }
    return s;
  }, [entries]);

  const improvement = useMemo(() => {
    if (entries.length < 2) return 0;
    const last7 = entries.slice(0, 7);
    const prev7 = entries.slice(7, 14);
    const score = (m: MoodValue) => ({ great: 5, good: 4, okay: 3, low: 2, bad: 1 }[m]);
    const avg = (arr: MoodEntry[]) => arr.length === 0 ? 0 : arr.reduce((a, b) => a + score(b.mood), 0) / arr.length;
    return Math.round((avg(last7) - avg(prev7)) * 10) / 10;
  }, [entries]);

  const badge = useMemo(() => {
    if (streak >= 21) return { name: 'Mind Master', color: 'bg-purple-600' };
    if (streak >= 14) return { name: 'Consistency Champ', color: 'bg-blue-600' };
    if (streak >= 7) return { name: 'Steady Streak', color: 'bg-green-600' };
    return null;
  }, [streak]);

  useEffect(() => {
    // ensure only one entry per day retains most recent
    const byDate: Record<string, MoodEntry> = {};
    for (const e of entries) byDate[e.date] = e;
    const normal = Object.values(byDate).sort((a, b) => b.date.localeCompare(a.date));
    if (normal.length !== entries.length) {
      setEntries(normal);
      localStorage.setItem(MOOD_KEY, JSON.stringify(normal));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const moods: { value: MoodValue; label: string; color: string }[] = [
    { value: 'great', label: 'Great', color: 'bg-green-100 text-green-800' },
    { value: 'good', label: 'Good', color: 'bg-teal-100 text-teal-800' },
    { value: 'okay', label: 'Okay', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'low', label: 'Low', color: 'bg-orange-100 text-orange-800' },
    { value: 'bad', label: 'Bad', color: 'bg-red-100 text-red-800' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white shadow-sm border-b border-blue-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <button onClick={() => navigate('/')} className="flex items-center text-gray-600 hover:text-blue-600">
              <Home className="w-5 h-5 mr-2" /> Back to Dashboard
            </button>
            <h1 className="text-xl font-semibold text-gray-900">Mood Tracker</h1>
            <div></div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-gray-700">
              <Calendar className="w-5 h-5" /> Today: <span className="font-medium">{today}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Streak:</span>
              <span className="px-2 py-1 rounded bg-blue-100 text-blue-700 text-sm font-semibold">{streak} days</span>
              {badge && (
                <span className={`ml-2 px-2 py-1 rounded text-white text-xs font-semibold ${badge.color}`}>
                  <Award className="w-3 h-3 inline mr-1" /> {badge.name}
                </span>
              )}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-5 gap-3">
            {moods.map(m => (
              <button
                key={m.value}
                onClick={() => setSelected(m.value)}
                className={`p-4 rounded-xl border-2 transition-all text-center ${selected === m.value ? 'border-blue-500 scale-105' : 'border-gray-200 hover:border-blue-300'}`}
              >
                <div className="text-3xl mb-2">{emojis[m.value]}</div>
                <div className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${m.color}`}>{m.label}</div>
              </button>
            ))}
          </div>

          <div className="mt-6 flex justify-end">
            <button
              onClick={submit}
              disabled={!selected}
              className={`px-6 py-3 rounded-lg font-semibold ${selected ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}
            >
              <ThumbsUp className="w-5 h-5 inline mr-2" /> Save Today
            </button>
          </div>
        </div>

        <div className="mt-6 bg-white rounded-xl shadow p-6 border border-gray-100">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Recent Entries</h3>
          {entries.length === 0 ? (
            <p className="text-sm text-gray-600">No entries yet. Log your first mood today!</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {entries.slice(0, 14).map((e) => (
                <div key={e.date} className="p-3 rounded-lg bg-gray-50 border border-gray-200 flex items-center justify-between">
                  <span className="text-sm text-gray-700">{e.date}</span>
                  <span className="text-2xl">{emojis[e.mood]}</span>
                </div>
              ))}
            </div>
          )}
          <div className="mt-4 text-xs text-gray-600">
            {improvement > 0 && (
              <div className="text-green-700">Great job! Your last-week average improved by {improvement} points.</div>
            )}
            {improvement < 0 && (
              <div className="text-orange-700">It's okay—this week was tougher by {Math.abs(improvement)}. Be kind to yourself.</div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default MoodTracker;






