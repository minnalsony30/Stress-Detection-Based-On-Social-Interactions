import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, PenTool, Eraser, Save, BookOpen, Image as ImageIcon, Sparkles } from 'lucide-react';

type JournalEntry = {
  id: string;
  date: string;
  prompt?: string;
  text: string;
};

const JOURNAL_KEY = 'creative_journal_entries';

const prompts = [
  'Draw how your stress feels today.',
  'Write about one small win this week.',
  'Create a mood collage: colors, shapes, words.',
  'Sketch a place where you feel safe.',
  'Write a message to your future self.'
];

const CreativeStudio: React.FC = () => {
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#2563eb');
  const [size, setSize] = useState(4);
  const [prompt, setPrompt] = useState<string>('');
  const [text, setText] = useState('');
  const [entries, setEntries] = useState<JournalEntry[]>(() => {
    try { return JSON.parse(localStorage.getItem(JOURNAL_KEY) || '[]'); } catch { return []; }
  });

  useEffect(() => {
    if (!prompt) setPrompt(prompts[Math.floor(Math.random() * prompts.length)]);
  }, [prompt]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const onDown = (e: React.MouseEvent) => {
    setIsDrawing(true);
    draw(e);
  };
  const onUp = () => setIsDrawing(false);
  const onMove = (e: React.MouseEvent) => isDrawing && draw(e);

  const draw = (e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  };

  const erase = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const saveEntry = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const id = Math.random().toString(36).slice(2);
    const date = new Date().toISOString();
    const entry: JournalEntry = { id, date, prompt, text };
    const next = [entry, ...entries].slice(0, 30);
    setEntries(next);
    localStorage.setItem(JOURNAL_KEY, JSON.stringify(next));
    // also store image
    localStorage.setItem(`creative_image_${id}`, dataUrl);
  };

  const openImage = (id: string) => {
    const url = localStorage.getItem(`creative_image_${id}`);
    if (url) window.open(url, '_blank');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white shadow-sm border-b border-blue-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <button onClick={() => navigate('/')} className="flex items-center text-gray-600 hover:text-blue-600">
              <Home className="w-5 h-5 mr-2" /> Back to Dashboard
            </button>
            <h1 className="text-xl font-semibold text-gray-900">Creative Studio</h1>
            <div></div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Canvas */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <label className="text-sm text-gray-700">Color</label>
              <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
              <label className="text-sm text-gray-700">Size</label>
              <input type="range" min={2} max={16} value={size} onChange={(e) => setSize(parseInt(e.target.value))} />
              <button onClick={erase} className="ml-auto px-3 py-2 bg-gray-100 rounded-lg text-gray-700 hover:bg-gray-200 flex items-center">
                <Eraser className="w-4 h-4 mr-2" /> Clear
              </button>
            </div>

            <div className="relative border-2 border-dashed border-gray-200 rounded-xl overflow-hidden">
              <canvas
                ref={canvasRef}
                width={800}
                height={480}
                onMouseDown={onDown}
                onMouseUp={onUp}
                onMouseLeave={onUp}
                onMouseMove={onMove}
                className="w-full h-[320px] md:h-[420px] bg-white cursor-crosshair"
              />
            </div>
          </div>

          {/* Journal */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center gap-2 mb-3 text-gray-700">
              <Sparkles className="w-5 h-5" /> Prompt
            </div>
            <div className="p-4 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-900 mb-4">
              {prompt}
            </div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Write about your feelings or your drawing
            </label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={8}
              className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Express yourself..."
            />
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setPrompt(prompts[Math.floor(Math.random() * prompts.length)])} className="px-4 py-2 bg-gray-100 rounded-lg text-gray-700 hover:bg-gray-200">
                New Prompt
              </button>
              <button onClick={saveEntry} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center">
                <Save className="w-4 h-4 mr-2" /> Save Entry
              </button>
            </div>
          </div>
        </div>

        {/* Gallery */}
        <div className="mt-6 bg-white rounded-2xl shadow p-6 border border-gray-100">
          <div className="flex items-center gap-2 mb-4 text-gray-800">
            <BookOpen className="w-5 h-5" /> Recent Journal & Art
          </div>
          {entries.length === 0 ? (
            <p className="text-sm text-gray-600">No entries yet. Save your first creation!</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {entries.slice(0, 9).map((e) => (
                <div key={e.id} className="border border-gray-200 rounded-lg overflow-hidden bg-gray-50">
                  <div className="h-32 bg-white flex items-center justify-center overflow-hidden">
                    <button onClick={() => openImage(e.id)} className="w-full h-full flex items-center justify-center hover:bg-gray-50">
                      <ImageIcon className="w-6 h-6 text-gray-400" />
                    </button>
                  </div>
                  <div className="p-3 text-sm">
                    <div className="text-gray-900 font-medium mb-1">{new Date(e.date).toLocaleString()}</div>
                    {e.prompt && <div className="text-gray-600 line-clamp-2 mb-1">{e.prompt}</div>}
                    {e.text && <div className="text-gray-700 line-clamp-3">{e.text}</div>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default CreativeStudio;






