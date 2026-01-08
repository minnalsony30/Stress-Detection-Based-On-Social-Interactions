import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, BookOpen, Sparkles, Heart, ArrowRight, RefreshCw } from 'lucide-react';

type Emotion = 'anxious' | 'sad' | 'angry' | 'overwhelmed' | 'lonely' | 'hopeful';

type StoryStep = {
  id: string;
  prompt: string;
  choices: Array<{ id: string; text: string; next: string }>; // next = step id or 'END'
  therapistHint?: string;
};

type SavedProgress = {
  emotion: Emotion;
  path: string[]; // step ids traversed
};

const STORAGE_KEY = 'story_therapy_progress';

const baseSteps: Record<Emotion, StoryStep[]> = {
  anxious: [
    {
      id: 'start',
      prompt: "You're standing at the entrance of a quiet garden. Your chest feels tight, thoughts racing. A sign reads: 'One step at a time.'",
      therapistHint: 'Ground yourself by noticing details around you. Choose the gentlest next step.',
      choices: [
        { id: 'c1', text: 'Notice the sound of leaves', next: 'leaves' },
        { id: 'c2', text: 'Focus on your breath', next: 'breath' }
      ]
    },
    {
      id: 'leaves',
      prompt: 'You hear soft rustling. It reminds you that change can be gentle. A small path opens ahead.',
      therapistHint: 'Anchor to sensory cues when anxiety spikes; it tells your nervous system you are safe.',
      choices: [
        { id: 'c3', text: 'Follow the path slowly', next: 'path' },
        { id: 'c4', text: 'Sit under a tree and rest', next: 'rest' }
      ]
    },
    {
      id: 'breath',
      prompt: 'You place a hand on your chest and breathe in… 4… hold… 4… out… 4… hold… 4. Your mind softens.',
      therapistHint: 'Box breathing can reduce physiological arousal within minutes.',
      choices: [
        { id: 'c5', text: 'Keep breathing and observe thoughts pass', next: 'path' },
        { id: 'c6', text: 'Name 3 things you can see', next: 'rest' }
      ]
    },
    {
      id: 'path',
      prompt: 'The path leads to a pond reflecting the sky. You see a calmer version of yourself looking back.',
      choices: [
        { id: 'c7', text: 'Offer yourself kind words', next: 'affirm' },
        { id: 'c8', text: 'Skim a stone across the water', next: 'release' }
      ]
    },
    {
      id: 'rest',
      prompt: 'You rest in the shade. The ground supports you. Your body remembers safety.',
      choices: [
        { id: 'c9', text: 'Continue when ready', next: 'path' },
        { id: 'c10', text: 'End for today', next: 'END' }
      ]
    },
    {
      id: 'affirm',
      prompt: 'Quietly, you say: "I am safe in this moment. I can take one step at a time."',
      choices: [
        { id: 'c11', text: 'Carry these words with you', next: 'END' }
      ]
    },
    {
      id: 'release',
      prompt: 'The ripple expands then fades. Like thoughts when you let them pass. Your chest feels lighter.',
      choices: [
        { id: 'c12', text: 'Notice this lighter feeling', next: 'END' }
      ]
    }
  ],
  sad: [
    {
      id: 'start',
      prompt: 'Rain taps gently on a window. Inside, a warm lamp is lit for you.',
      therapistHint: 'Sadness asks for softness, warmth, and connection.',
      choices: [
        { id: 'c1', text: 'Wrap yourself in a blanket', next: 'blanket' },
        { id: 'c2', text: 'Write a message to yourself', next: 'letter' }
      ]
    },
    { id: 'blanket', prompt: 'Comfort wraps around you. You remember a time you felt cared for.', choices: [ { id: 'c3', text: 'Hold that memory gently', next: 'END' } ] },
    { id: 'letter', prompt: 'You write: "Dear me, I see your pain. I’m here."', choices: [ { id: 'c4', text: 'Fold the letter close to your heart', next: 'END' } ] }
  ],
  angry: [
    { id: 'start', prompt: 'You stand by a river with strong current. Your fists unclench as you breathe.', choices: [ { id: 'c1', text: 'Place a heavy stone down', next: 'stone' }, { id: 'c2', text: 'Shout into the open air', next: 'voice' } ] },
    { id: 'stone', prompt: 'You set it down. Some weight is not yours to carry forever.', choices: [ { id: 'c3', text: 'Walk lighter', next: 'END' } ] },
    { id: 'voice', prompt: 'Your voice echoes, then quiets. You feel space inside for choice.', choices: [ { id: 'c4', text: 'Breathe into that space', next: 'END' } ] }
  ],
  overwhelmed: [
    { id: 'start', prompt: 'A maze of tasks surrounds you. A soft glow marks just one next step.', therapistHint: 'Choose one small thing. The rest can wait for now.', choices: [ { id: 'c1', text: 'Take the glow-lit step', next: 'one' }, { id: 'c2', text: 'Sit and pause first', next: 'pause' } ] },
    { id: 'one', prompt: 'You do one thing. Relief arrives in small doses.', choices: [ { id: 'c3', text: 'Acknowledge progress', next: 'END' } ] },
    { id: 'pause', prompt: 'You pause, sip water, and breathe. Your system settles.', choices: [ { id: 'c4', text: 'Now one gentle step', next: 'one' } ] }
  ],
  lonely: [
    { id: 'start', prompt: 'You light a lantern. Somewhere, another lantern lights too.', therapistHint: 'Connection can be built in micro-moments.', choices: [ { id: 'c1', text: 'Send a kind thought outward', next: 'out' }, { id: 'c2', text: 'Plan a small reach-out', next: 'reach' } ] },
    { id: 'out', prompt: 'A warmth grows in your chest. You are not invisible here.', choices: [ { id: 'c3', text: 'Hold this warmth', next: 'END' } ] },
    { id: 'reach', prompt: 'You draft a short message: "Thinking of you—no need to reply."', choices: [ { id: 'c4', text: 'Save to send when ready', next: 'END' } ] }
  ],
  hopeful: [
    { id: 'start', prompt: 'Sunlight pours through leaves. You feel a door opening.', choices: [ { id: 'c1', text: 'Step forward with intention', next: 'forward' }, { id: 'c2', text: 'Name a value guiding you', next: 'value' } ] },
    { id: 'forward', prompt: 'With each step, confidence grows from action.', choices: [ { id: 'c3', text: 'Carry this momentum', next: 'END' } ] },
    { id: 'value', prompt: 'You choose: kindness, courage, or curiosity. This becomes your compass.', choices: [ { id: 'c4', text: 'Walk with your compass', next: 'END' } ] }
  ]
};

const reflectAI = (freeText: string, emotion: Emotion): string => {
  const text = freeText.toLowerCase();
  const stress = /(stress|anx|panic|overwhelm|worry)/.test(text);
  const sadness = /(sad|down|tired|exhaust|empty|lonely)/.test(text);
  const anger = /(angry|mad|irritat|frustrat|rage)/.test(text);
  const hope = /(hope|better|okay|calm|relief)/.test(text);
  if (stress) return 'I hear tension and worry. Let’s slow down together—try a single gentle breath right now.';
  if (sadness) return 'There’s real heaviness here. Thank you for sharing it. Softness and rest are welcome.';
  if (anger) return 'Your anger makes sense given what you’re carrying. It’s safe to set down a little weight here.';
  if (hope) return 'I notice glimmers of ease. Let’s anchor them—what helped, even a little?';
  // fallback by emotion
  switch (emotion) {
    case 'anxious': return 'Let’s take this one manageable step at a time.';
    case 'sad': return 'Be gentle with yourself—sadness asks for softness.';
    case 'angry': return 'There’s room for your anger here, and for choice too.';
    case 'overwhelmed': return 'One thing at a time is enough for now.';
    case 'lonely': return 'You are seen here. Micro-moments of connection count.';
    case 'hopeful': return 'Let’s align with your values and move with intention.';
  }
};

const StoryTherapy: React.FC = () => {
  const navigate = useNavigate();
  const [emotion, setEmotion] = useState<Emotion>(() => (localStorage.getItem('story_emotion') as Emotion) || 'anxious');
  const [steps, setSteps] = useState<StoryStep[]>(() => baseSteps[emotion]);
  const [currentId, setCurrentId] = useState<string>(() => (JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')?.path?.slice(-1)[0]) || 'start');
  const [freeText, setFreeText] = useState('');
  const [aiNote, setAiNote] = useState('');

  const current = useMemo(() => steps.find(s => s.id === currentId) || steps[0], [steps, currentId]);

  useEffect(() => {
    setSteps(baseSteps[emotion]);
    setCurrentId('start');
    localStorage.setItem('story_emotion', emotion);
  }, [emotion]);

  const saveProgress = (nextId: string) => {
    const saved: SavedProgress = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') || { emotion, path: [] };
    const next = { emotion, path: [...(saved.path || []), nextId] } as SavedProgress;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const choose = (next: string) => {
    if (next === 'END') {
      setAiNote('Session complete. Notice how your body feels now. You can return anytime.');
      saveProgress('END');
      return;
    }
    setCurrentId(next);
    saveProgress(next);
  };

  const reflect = () => {
    if (!freeText.trim()) return;
    const note = reflectAI(freeText, emotion);
    setAiNote(note);
  };

  const resetSession = () => {
    localStorage.removeItem(STORAGE_KEY);
    setCurrentId('start');
    setAiNote('');
    setFreeText('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white shadow-sm border-b border-blue-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <button onClick={() => navigate('/')} className="flex items-center text-gray-600 hover:text-blue-600">
              <Home className="w-5 h-5 mr-2" /> Back to Dashboard
            </button>
            <h1 className="text-xl font-semibold text-gray-900">Interactive Story Therapy</h1>
            <div></div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Emotion Selector */}
        <div className="bg-white rounded-2xl shadow p-6 border border-gray-100 mb-6">
          <div className="flex items-center gap-2 text-gray-700 mb-3">
            <BookOpen className="w-5 h-5" /> Choose your starting emotion
          </div>
          <div className="flex flex-wrap gap-2">
            {(['anxious','sad','angry','overwhelmed','lonely','hopeful'] as Emotion[]).map(e => (
              <button key={e} onClick={() => setEmotion(e)} className={`px-3 py-1.5 rounded-full text-sm font-medium ${emotion === e ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
                {e.charAt(0).toUpperCase() + e.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Story Card */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <div className="text-gray-800 text-lg leading-relaxed">
            {currentId === 'END' ? (
              <div className="text-center">
                <Heart className="w-8 h-8 text-pink-500 mx-auto mb-3" />
                <p>Thank you for taking this time. Your feelings mattered here.</p>
              </div>
            ) : (
              <p>{current.prompt}</p>
            )}
          </div>

          {current.therapistHint && currentId !== 'END' && (
            <div className="mt-3 p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-sm">
              <Sparkles className="w-4 h-4 inline mr-2" /> {current.therapistHint}
            </div>
          )}

          {/* Choices */}
          {currentId !== 'END' && (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-3">
              {current.choices.map(ch => (
                <button key={ch.id} onClick={() => choose(ch.next)} className="px-4 py-3 rounded-lg border border-gray-200 bg-gray-50 hover:bg-gray-100 text-left">
                  <ArrowRight className="w-4 h-4 inline mr-2 text-gray-500" /> {ch.text}
                </button>
              ))}
            </div>
          )}

          {/* Reflection */}
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Share anything that came up for you (optional)</label>
            <textarea
              value={freeText}
              onChange={(e) => setFreeText(e.target.value)}
              rows={4}
              className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Type a few thoughts or feelings..."
            />
            <div className="mt-3 flex items-center gap-2">
              <button onClick={reflect} disabled={!freeText.trim()} className={`px-4 py-2 rounded-lg font-semibold ${freeText.trim() ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}>
                Reflect with AI
              </button>
              <button onClick={resetSession} className="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 flex items-center">
                <RefreshCw className="w-4 h-4 mr-1" /> Reset Session
              </button>
            </div>
            {aiNote && (
              <div className="mt-3 p-3 rounded-lg bg-green-50 border border-green-200 text-green-800 text-sm">
                {aiNote}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default StoryTherapy;






