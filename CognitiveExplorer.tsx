import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Home,
  Brain,
  AlertTriangle,
  Lightbulb,
  NotebookPen,
  Check,
  Sparkles,
} from 'lucide-react';

type DistortionKey =
  | 'allOrNothing'
  | 'overgeneralization'
  | 'catastrophizing'
  | 'mindReading'
  | 'shouldStatements'
  | 'personalization'
  | 'mentalFilter';

type Distortion = {
  key: DistortionKey;
  name: string;
  description: string;
  example: string;
  reframes: string[];
  questions: string[];
};

const distortions: Distortion[] = [
  {
    key: 'allOrNothing',
    name: 'All-or-Nothing Thinking',
    description:
      'Seeing situations in black-or-white categories. If something isn’t perfect, you see it as a total failure.',
    example: '“If I don’t handle this meeting flawlessly, I’m a terrible employee.”',
    reframes: [
      'What would a more balanced outcome look like?',
      'Progress counts, even if the result isn’t perfect.',
    ],
    questions: [
      'What evidence do I have that shows a partial success?',
      'How would I talk to a friend who said this about themselves?',
    ],
  },
  {
    key: 'overgeneralization',
    name: 'Overgeneralization',
    description:
      'Taking one negative event and assuming it will always repeat. Words like “always” or “never” appear.',
    example: '“I got tongue-tied once—public speaking never works for me.”',
    reframes: [
      'One event doesn’t define my entire track record.',
      'I can notice patterns without assuming they are permanent.',
    ],
    questions: [
      'What recent moments disprove this “always/never” thought?',
      'If history changes slowly, what single action could I take today?',
    ],
  },
  {
    key: 'catastrophizing',
    name: 'Catastrophizing',
    description:
      'Expecting the worst possible outcome, even when evidence points elsewhere.',
    example: '“If I miss this deadline, I’ll lose my job and never recover.”',
    reframes: [
      'What is the most likely outcome based on facts?',
      'Even if the worst happened, I would still have options.',
    ],
    questions: [
      'How have I handled tough situations before?',
      'What resources or people could support me if things got hard?',
    ],
  },
  {
    key: 'mindReading',
    name: 'Mind Reading',
    description:
      'Assuming you know what others are thinking, often assuming the worst without checking.',
    example: '“They didn’t text back—they must be upset with me.”',
    reframes: [
      'I can’t know what others think without asking.',
      'There are many neutral reasons for delays or silence.',
    ],
    questions: [
      'What facts do I actually have?',
      'What would it look like to check in gently instead of assuming?',
    ],
  },
  {
    key: 'shouldStatements',
    name: '“Should” Statements',
    description:
      'Applying rigid rules to yourself or others (“I should do this”). Creates guilt or resentment when reality differs.',
    example: '“I should always be calm—any stress means I’m failing.”',
    reframes: [
      'Preferences and goals help more than harsh rules.',
      'I can trade “should” for “could” or “I’d like to.”',
    ],
    questions: [
      'Whose standards am I following?',
      'What happens if I replace “should” with a kinder phrase?',
    ],
  },
  {
    key: 'personalization',
    name: 'Personalization',
    description:
      'Assuming responsibility for things outside your control, or taking neutral events personally.',
    example: '“The team was quiet—maybe I ruined the vibe.”',
    reframes: [
      'Many factors influence a situation beyond me.',
      'I can own my part without owning the entire event.',
    ],
    questions: [
      'What part of this is truly mine to carry?',
      'Could there be other explanations unrelated to me?',
    ],
  },
  {
    key: 'mentalFilter',
    name: 'Mental Filter',
    description:
      'Focusing only on the negative details while ignoring positive information.',
    example: '“Nine people appreciated my work, but I focus on the one critique.”',
    reframes: [
      'I can notice the full picture, including what went well.',
      'Constructive feedback can coexist with positive outcomes.',
    ],
    questions: [
      'What did go well, even if small?',
      'How can I use the critique without dismissing the compliments?',
    ],
  },
];

type JournalEntry = {
  id: string;
  distortionKey: DistortionKey;
  originalThought: string;
  reframe: string;
  createdAt: string;
};

const JOURNAL_KEY = 'cognitive_explorer_entries';

const CognitiveExplorer: React.FC = () => {
  const navigate = useNavigate();
  const [selectedKey, setSelectedKey] = useState<DistortionKey>('allOrNothing');
  const [originalThought, setOriginalThought] = useState('');
  const [reframe, setReframe] = useState('');
  const [entries, setEntries] = useState<JournalEntry[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(JOURNAL_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const selectedDistortion = useMemo(
    () => distortions.find((item) => item.key === selectedKey) ?? distortions[0],
    [selectedKey],
  );

  const saveEntry = () => {
    if (!originalThought.trim() || !reframe.trim()) return;
    const entry: JournalEntry = {
      id: Math.random().toString(36).slice(2),
      distortionKey: selectedKey,
      originalThought: originalThought.trim(),
      reframe: reframe.trim(),
      createdAt: new Date().toISOString(),
    };
    setEntries((prev) => {
      const next = [entry, ...prev];
      localStorage.setItem(JOURNAL_KEY, JSON.stringify(next));
      return next;
    });
    setOriginalThought('');
    setReframe('');
  };

  const recentEntries = entries.slice(0, 6);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white shadow-sm border-b border-blue-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <button
              onClick={() => navigate('/')}
              className="flex items-center text-gray-600 hover:text-blue-600 transition-colors"
            >
              <Home className="w-5 h-5 mr-2" />
              Back to Dashboard
            </button>
            <h1 className="text-xl font-semibold text-gray-900">Cognitive Distortion Explorer</h1>
            <div></div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Intro */}
        <section className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <div className="flex items-center gap-3 text-gray-800 mb-3">
            <Brain className="w-6 h-6 text-indigo-600" />
            <h2 className="text-2xl font-bold">Name it, then reframe it.</h2>
          </div>
          <p className="text-sm text-gray-600">
            Cognitive distortions are unhelpful thought patterns that can amplify stress and anxiety.
            Explore each pattern, notice when it shows up, and practice a compassionate reframe.
          </p>
        </section>

        {/* Distortion selector */}
        <section className="bg-white rounded-2xl shadow-lg p-6 border border-blue-100">
          <div className="flex items-center gap-2 text-gray-900 mb-4">
            <AlertTriangle className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-semibold">Choose a thought pattern</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {distortions.map((item) => (
              <button
                key={item.key}
                onClick={() => setSelectedKey(item.key)}
                className={`p-4 rounded-xl border-2 text-left transition-all ${
                  selectedKey === item.key
                    ? 'border-blue-500 bg-blue-50 shadow-md'
                    : 'border-gray-200 bg-gray-50 hover:border-blue-300'
                }`}
              >
                <p className="text-sm font-semibold text-gray-900">{item.name}</p>
                <p className="text-xs text-gray-600 mt-1 line-clamp-2">{item.description}</p>
              </button>
            ))}
          </div>
        </section>

        {/* Details */}
        <section className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <div className="flex items-center gap-2 text-gray-900 mb-3">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            <h3 className="text-lg font-semibold">{selectedDistortion.name}</h3>
          </div>
          <p className="text-sm text-gray-700">{selectedDistortion.description}</p>
          <div className="mt-4 p-4 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-900 text-sm">
            Example: {selectedDistortion.example}
          </div>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-4 rounded-lg bg-green-50 border border-green-200">
              <p className="text-xs font-semibold text-green-700 mb-2">Try these reframes:</p>
              <ul className="space-y-1 text-sm text-green-900">
                {selectedDistortion.reframes.map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <Check className="w-4 h-4 mt-0.5 text-green-600" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="p-4 rounded-lg bg-yellow-50 border border-yellow-200">
              <p className="text-xs font-semibold text-yellow-700 mb-2">Gentle questions:</p>
              <ul className="space-y-1 text-sm text-yellow-900">
                {selectedDistortion.questions.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Journal */}
        <section className="bg-white rounded-2xl shadow-lg p-6 border border-purple-100">
          <div className="flex items-center gap-2 text-gray-900 mb-3">
            <NotebookPen className="w-5 h-5 text-purple-600" />
            <h3 className="text-lg font-semibold">Shadow Work Journal</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Original thought</label>
              <textarea
                value={originalThought}
                onChange={(e) => setOriginalThought(e.target.value)}
                rows={4}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Write the thought exactly as it appears..."
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Compassionate reframe</label>
              <textarea
                value={reframe}
                onChange={(e) => setReframe(e.target.value)}
                rows={4}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Offer yourself a kinder, balanced response..."
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <button
              onClick={saveEntry}
              disabled={!originalThought.trim() || !reframe.trim()}
              className={`px-4 py-2 rounded-lg font-semibold flex items-center ${
                originalThought.trim() && reframe.trim()
                  ? 'bg-purple-600 text-white hover:bg-purple-700'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Save Reflection
            </button>
          </div>
        </section>

        {/* Recent entries */}
        <section className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <div className="flex items-center gap-2 text-gray-900 mb-3">
            <Lightbulb className="w-5 h-5 text-blue-500" />
            <h3 className="text-lg font-semibold">Recent insights</h3>
          </div>
          {recentEntries.length === 0 ? (
            <p className="text-sm text-gray-600">
              Your reframes will appear here. Each entry is saved locally on this device for privacy.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {recentEntries.map((entry) => {
                const profile = distortions.find((item) => item.key === entry.distortionKey);
                return (
                  <div key={entry.id} className="p-4 border border-blue-100 rounded-lg bg-blue-50">
                    <p className="text-xs uppercase tracking-wide text-blue-600 font-semibold">
                      {profile?.name ?? 'Distortion'}
                    </p>
                    <p className="text-xs text-blue-500 mb-2">
                      {new Date(entry.createdAt).toLocaleString()}
                    </p>
                    <p className="text-sm text-blue-900 italic">“{entry.originalThought}”</p>
                    <p className="text-sm text-blue-900 mt-2">
                      Reframe: <span className="font-medium">{entry.reframe}</span>
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default CognitiveExplorer;





