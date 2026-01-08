import React, { useEffect, useMemo, useState } from 'react';
import { Home, RefreshCcw, Laugh } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const jokes = [
  "Why did the developer go broke? Because he used up all his cache!",
  "I would tell you a UDP joke, but you might not get it.",
  "Why do Java developers wear glasses? Because they don't C#.",
  "Debugging: Being the detective in a crime movie where you are also the murderer.",
  "To understand recursion, you must first understand recursion.",
  "A SQL query walks into a bar, walks up to two tables and asks: 'Can I join you?'",
  "There are only 10 kinds of people: those who understand binary and those who don't.",
];

const LaughterTherapy: React.FC = () => {
  const navigate = useNavigate();
  const [current, setCurrent] = useState<string>('');
  const [history, setHistory] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('joke_history') || '[]'); } catch { return []; }
  });
  const [laughs, setLaughs] = useState<number>(() => {
    const v = localStorage.getItem('laugh_points');
    return v ? parseInt(v) : 0;
  });

  const nextJoke = () => {
    const idx = Math.floor(Math.random() * jokes.length);
    const j = jokes[idx];
    setCurrent(j);
    const newHistory = [j, ...history].slice(0, 10);
    setHistory(newHistory);
    localStorage.setItem('joke_history', JSON.stringify(newHistory));
  };

  const award = useMemo(() => {
    if (laughs >= 50) return { label: 'Gold Giggle Guru', color: 'bg-yellow-500' };
    if (laughs >= 25) return { label: 'Silver Smiler', color: 'bg-gray-400' };
    if (laughs >= 10) return { label: 'Bronze Chuckler', color: 'bg-amber-600' };
    return null;
  }, [laughs]);

  useEffect(() => {
    if (!current) nextJoke();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addLaugh = () => {
    const next = laughs + 1;
    setLaughs(next);
    localStorage.setItem('laugh_points', String(next));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white shadow-sm border-b border-blue-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <button onClick={() => navigate('/')} className="flex items-center text-gray-600 hover:text-blue-600">
              <Home className="w-5 h-5 mr-2" /> Back to Dashboard
            </button>
            <h1 className="text-xl font-semibold text-gray-900">Laughter Therapy</h1>
            <div></div>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Laugh className="w-6 h-6 text-pink-600" />
              <span className="text-gray-700 font-medium">Laugh points:</span>
              <span className="px-2 py-1 rounded bg-pink-100 text-pink-700 text-sm font-semibold">{laughs}</span>
            </div>
            {award && (
              <span className={`px-3 py-1 rounded-full text-white text-xs font-semibold ${award.color}`}>{award.label}</span>
            )}
          </div>

          <div className="bg-gradient-to-r from-pink-500 to-purple-600 rounded-xl p-6 text-white mb-6">
            <p className="text-lg leading-relaxed">{current}</p>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={addLaugh} className="px-5 py-3 bg-pink-600 text-white rounded-lg font-semibold hover:bg-pink-700">
              😂 That made me laugh
            </button>
            <button onClick={nextJoke} className="px-5 py-3 bg-gray-100 text-gray-800 rounded-lg font-semibold hover:bg-gray-200 flex items-center">
              <RefreshCcw className="w-4 h-4 mr-2" /> New Joke
            </button>
          </div>
        </div>

        {history.length > 0 && (
          <div className="mt-6 bg-white rounded-xl shadow p-6 border border-gray-100">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Recent Jokes</h3>
            <ul className="space-y-2 text-sm text-gray-700">
              {history.map((h, i) => (
                <li key={i} className="p-3 bg-gray-50 rounded-lg">{h}</li>
              ))}
            </ul>
          </div>
        )}
      </main>
    </div>
  );
};

export default LaughterTherapy;






