import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, Music, Droplet, Sun, Moon, Image as ImageIcon } from 'lucide-react';

type Scene = 'ocean' | 'forest' | 'mountain' | 'night';

const scenes: Record<Scene, { name: string; image: string; audio: string; tint: string }> = {
  ocean: {
    name: 'Ocean Waves',
    image: 'https://images.pexels.com/photos/533923/pexels-photo-533923.jpeg?auto=compress&cs=tinysrgb&w=1280',
    audio: 'https://www.bensound.com/bensound-music/bensound-relaxing.mp3',
    tint: 'bg-blue-500/30'
  },
  forest: {
    name: 'Forest Morning',
    image: 'https://images.pexels.com/photos/4827/nature-forest-trees-fog.jpeg?auto=compress&cs=tinysrgb&w=1280',
    audio: 'https://www.bensound.com/bensound-music/bensound-sunny.mp3',
    tint: 'bg-green-500/30'
  },
  mountain: {
    name: 'Calm Mountains',
    image: 'https://images.pexels.com/photos/417173/pexels-photo-417173.jpeg?auto=compress&cs=tinysrgb&w=1280',
    audio: 'https://www.bensound.com/bensound-music/bensound-pianomoment.mp3',
    tint: 'bg-purple-500/30'
  },
  night: {
    name: 'Starry Night',
    image: 'https://images.pexels.com/photos/1252869/pexels-photo-1252869.jpeg?auto=compress&cs=tinysrgb&w=1280',
    audio: 'https://www.bensound.com/bensound-music/bensound-slowmotion.mp3',
    tint: 'bg-indigo-700/30'
  }
};

const RelaxationRooms: React.FC = () => {
  const navigate = useNavigate();
  const [scene, setScene] = useState<Scene>(() => (localStorage.getItem('relax_scene') as Scene) || 'ocean');
  const [lighting, setLighting] = useState<'day' | 'night'>(() => (localStorage.getItem('relax_light') as any) || 'day');
  const [musicOn, setMusicOn] = useState<boolean>(() => localStorage.getItem('relax_music') !== 'off');
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    localStorage.setItem('relax_scene', scene);
    localStorage.setItem('relax_light', lighting);
    localStorage.setItem('relax_music', musicOn ? 'on' : 'off');
  }, [scene, lighting, musicOn]);

  useEffect(() => {
    if (!audioRef.current) return;
    if (musicOn) {
      audioRef.current.src = scenes[scene].audio;
      audioRef.current.volume = 0.4;
      audioRef.current.loop = true;
      audioRef.current.play().catch(() => {});
    } else {
      audioRef.current.pause();
    }
  }, [scene, musicOn]);

  const bgFilter = useMemo(() => (lighting === 'day' ? 'brightness-100' : 'brightness-75'), [lighting]);

  return (
    <div className="min-h-screen bg-black">
      <header className="bg-white shadow-sm border-b border-blue-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <button onClick={() => navigate('/')} className="flex items-center text-gray-600 hover:text-blue-600">
              <Home className="w-5 h-5 mr-2" /> Back to Dashboard
            </button>
            <h1 className="text-xl font-semibold text-gray-900">Virtual Relaxation Rooms</h1>
            <div></div>
          </div>
        </div>
      </header>

      <main className="relative min-h-[calc(100vh-64px)]">
        <img src={scenes[scene].image} alt={scenes[scene].name} className={`absolute inset-0 w-full h-full object-cover ${bgFilter}`} />
        <div className={`absolute inset-0 ${scenes[scene].tint}`}></div>

        <div className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-white/80 shadow flex items-center gap-2">
          <ImageIcon className="w-4 h-4 text-gray-600" />
          <span className="text-sm font-medium text-gray-800">{scenes[scene].name}</span>
        </div>

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur rounded-2xl shadow-xl p-4 w-[95%] max-w-3xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-700">Scene</span>
              {Object.keys(scenes).map((key) => (
                <button
                  key={key}
                  onClick={() => setScene(key as Scene)}
                  className={`px-3 py-1 rounded-full text-sm font-medium ${scene === key ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                >
                  {(scenes as any)[key].name}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-700">Lighting</span>
              <button onClick={() => setLighting('day')} className={`px-3 py-1 rounded-full text-sm font-medium ${lighting === 'day' ? 'bg-yellow-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
                <Sun className="w-4 h-4 inline mr-1" /> Day
              </button>
              <button onClick={() => setLighting('night')} className={`px-3 py-1 rounded-full text-sm font-medium ${lighting === 'night' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
                <Moon className="w-4 h-4 inline mr-1" /> Night
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-700">Ambient</span>
              <button onClick={() => setMusicOn(!musicOn)} className={`px-3 py-1 rounded-full text-sm font-medium ${musicOn ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
                {musicOn ? <Music className="w-4 h-4 inline mr-1" /> : <Droplet className="w-4 h-4 inline mr-1" />} {musicOn ? 'On' : 'Off'}
              </button>
            </div>
          </div>
        </div>

        <audio ref={audioRef} />
      </main>
    </div>
  );
};

export default RelaxationRooms;






