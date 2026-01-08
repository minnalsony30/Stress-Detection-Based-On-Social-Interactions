import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Home, 
  Book, 
  Music, 
  Play, 
  Pause, 
  Volume2,
  Star,
  Clock,
  BookOpen,
  Headphones,
  Video as VideoIcon,
  Search
} from 'lucide-react';
import { User as UserType } from '../types/User';

interface ResourcesProps {
  user: UserType;
}

const Resources: React.FC<ResourcesProps> = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'books' | 'music' | 'videos'>('books');
  const [playingMusic, setPlayingMusic] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);
  const [selectedEbook, setSelectedEbook] = useState<any>(null);
  const [availableVideos, setAvailableVideos] = useState<typeof videos | null>(null);

  const books = [
    {
      id: '1',
      title: 'The Power of Now',
      author: 'Eckhart Tolle',
      description: 'A spiritual guide to living in the present moment and overcoming anxiety.',
      rating: 4.6,
      readTime: '6 hours',
      category: 'Mindfulness',
      cover: 'https://images.pexels.com/photos/159711/books-bookstore-book-reading-159711.jpeg?auto=compress&cs=tinysrgb&w=300&h=400',
      link: 'https://www.amazon.com/Power-Now-Guide-Spiritual-Enlightenment/dp/1577314808',
      ebook: true,
      ebookContent: `Chapter 1: You Are Not Your Mind

The beginning of freedom is the realization that you are not the possessing entity - the thinker. Knowing this enables you to observe the thinker. The moment you start watching the thinker, a higher level of consciousness becomes activated.

You then begin to realize that there is a vast realm of intelligence beyond thought, that thought is only a tiny aspect of that intelligence. You also realize that all the things that truly matter - beauty, love, creativity, joy, inner peace - arise from beyond the mind.

The mind is a superb instrument if used correctly. Used incorrectly, however, it becomes very destructive. To put it more accurately, it is not so much that you use your mind wrongly - you usually don't use it at all. It uses you. This is the disease. You believe you are your mind. This is the delusion. The instrument has taken you over.

Chapter 2: Consciousness: The Way Out of Pain

Most people are in love with their particular life drama. Their story is their identity. The ego runs their life. They have their whole sense of self invested in it. Even their - usually unsuccessful - search for an answer, a solution, or for healing becomes part of it. What they don't realize is that their mind is keeping the pain alive, not the situation.

The mind, in its attempt to understand and solve the pain, keeps looking for answers, explanations, and solutions. But since the mind itself is the very structure of egoic consciousness, the very thing that created the pain in the first place, it cannot find the solution. It can only keep the pain going.

So whatever you fight, you strengthen, and what you resist, persists.`
    },
    {
      id: '2',
      title: 'Atomic Habits',
      author: 'James Clear',
      description: 'Build better habits and break bad ones with proven strategies.',
      rating: 4.8,
      readTime: '5 hours',
      category: 'Self-Improvement',
      cover: 'https://images.pexels.com/photos/256520/pexels-photo-256520.jpeg?auto=compress&cs=tinysrgb&w=300&h=400',
      link: 'https://www.amazon.com/Atomic-Habits-Proven-Build-Break/dp/0735211299',
      ebook: true,
      ebookContent: `Chapter 1: The Surprising Power of Atomic Habits

Small changes often appear to make no difference until you cross a critical threshold. The most powerful outcomes of any compounding process are delayed. You need to be patient.

An atomic habit is a little habit that is part of a larger system. Just as atoms are the building blocks of molecules, atomic habits are the building blocks of remarkable results.

If you want better results, then forget about setting goals. Focus on your system instead. What do I mean by this? If you're a coach, your goal might be to win a championship. Your system is the way you recruit players, manage your assistant coaches, and conduct practice.

If you're an entrepreneur, your goal might be to build a million-dollar business. Your system is how you test product ideas, hire employees, and run marketing campaigns.

If you're a musician, your goal might be to play a new piece. Your system is how often you practice, how you break down and tackle difficult measures, and your method for receiving feedback from your instructor.

Chapter 2: How Your Habits Shape Your Identity (and Vice Versa)

There are three levels of change: outcome change, process change, and identity change.

The most effective way to change your habits is to focus not on what you want to achieve, but on who you wish to become. Your identity emerges out of your habits. Every action is a vote for the type of person you wish to become.`
    },
    {
      id: '3',
      title: 'The Anxiety and Worry Workbook',
      author: 'David A. Clark',
      description: 'Cognitive behavioral techniques for managing anxiety and worry.',
      rating: 4.5,
      readTime: '8 hours',
      category: 'Anxiety Management',
      cover: 'https://images.pexels.com/photos/1029141/pexels-photo-1029141.jpeg?auto=compress&cs=tinysrgb&w=300&h=400',
      link: 'https://www.amazon.com/Anxiety-Worry-Workbook-Cognitive-Behavioral/dp/1572249530',
      ebook: true,
      ebookContent: `Chapter 1: Understanding Anxiety and Worry

Anxiety is a normal human emotion that everyone experiences at times. It's our body's natural response to stress, alerting us to potential danger and helping us prepare for action. However, when anxiety becomes excessive, persistent, and interferes with daily life, it may indicate an anxiety disorder.

Worry is the cognitive component of anxiety - it's the mental process of thinking about potential problems or threats. While some worry can be helpful in planning and problem-solving, excessive worry can become a cycle that feeds anxiety and makes it worse.

The good news is that anxiety and worry are highly treatable. Cognitive Behavioral Therapy (CBT) has been shown to be one of the most effective treatments for anxiety disorders.

Chapter 2: The Cognitive Model of Anxiety

The way we think about situations directly affects how we feel and behave. In anxiety, our thoughts often focus on threat, danger, and worst-case scenarios. These thoughts trigger physical symptoms of anxiety, which in turn reinforce our anxious thoughts, creating a vicious cycle.

The cognitive model helps us understand that by changing our thoughts, we can change our feelings and behaviors. This workbook will teach you practical techniques to identify and challenge anxious thoughts, break the worry cycle, and develop more balanced ways of thinking.`
    },
    {
      id: '4',
      title: 'Mindful Self-Compassion',
      author: 'Kristin Neff',
      description: 'Learn to treat yourself with kindness and understanding.',
      rating: 4.7,
      readTime: '7 hours',
      category: 'Self-Compassion',
      cover: 'https://images.pexels.com/photos/1319854/pexels-photo-1319854.jpeg?auto=compress&cs=tinysrgb&w=300&h=400',
      link: 'https://www.amazon.com/Mindful-Self-Compassion-Workbook-Kristin-Neff/dp/1462526782',
      ebook: true,
      ebookContent: `Chapter 1: What is Self-Compassion?

Self-compassion involves treating yourself with the same kindness, concern, and support you'd show to a good friend. When we're going through a difficult time, we often treat ourselves harshly, criticizing ourselves for our mistakes and shortcomings. Self-compassion offers an alternative approach.

Self-compassion has three main components:

1. Self-kindness: Being warm and understanding toward ourselves when we suffer, fail, or feel inadequate, rather than ignoring our pain or flagellating ourselves with self-criticism.

2. Common humanity: Recognizing that suffering and personal inadequacy is part of the shared human experience - something that we all go through rather than being something that happens to "me" alone.

3. Mindfulness: Taking a balanced approach to negative emotions so that feelings are neither suppressed nor exaggerated. We cannot ignore our pain and feel compassion for it at the same time.

Chapter 2: The Benefits of Self-Compassion

Research has shown that self-compassion is strongly associated with psychological well-being. People who are more self-compassionate tend to be happier, more optimistic, and less anxious and depressed. They also have better relationships and are more resilient in the face of stress and adversity.

Self-compassion is not the same as self-esteem. While self-esteem is based on evaluations of self-worth and can fluctuate depending on our performance, self-compassion is a way of relating to ourselves that doesn't depend on being better than others or meeting certain standards.`
    }
  ];

  const musicTracks = [
    {
      id: '1',
      title: 'Ocean Waves & Rain',
      artist: 'Nature Sounds',
      duration: '15:30',
      category: 'Nature',
      description: 'Calming ocean waves with gentle rain sounds for deep relaxation.',
      audioUrl: 'https://www.bensound.com/bensound-music/bensound-relaxing.mp3'
    },
    {
      id: '2',
      title: 'Forest Morning',
      artist: 'Peaceful Minds',
      duration: '12:45',
      category: 'Nature',
      description: 'Birds chirping in a serene forest setting.',
      audioUrl: 'https://www.bensound.com/bensound-music/bensound-sunny.mp3'
    },
    {
      id: '3',
      title: 'Meditation Bell',
      artist: 'Zen Studio',
      duration: '20:00',
      category: 'Meditation',
      description: 'Tibetan singing bowls for meditation and mindfulness.',
      audioUrl: 'https://www.bensound.com/bensound-music/bensound-memories.mp3'
    },
    {
      id: '4',
      title: 'Gentle Piano',
      artist: 'Calm Music Co.',
      duration: '18:20',
      category: 'Instrumental',
      description: 'Soft piano melodies for stress relief and focus.',
      audioUrl: 'https://www.bensound.com/bensound-music/bensound-pianomoment.mp3'
    },
    {
      id: '5',
      title: 'Guided Breathing',
      artist: 'Dr. Wellness',
      duration: '10:00',
      category: 'Guided',
      description: 'Professional guided breathing exercise for anxiety relief.',
      audioUrl: 'https://www.bensound.com/bensound-music/bensound-slowmotion.mp3'
    }
  ];

  const videos = [
    {
      id: 'v1',
      title: '10-Minute Meditation for Beginners',
      channel: 'Headspace',
      duration: '10:00',
      category: 'Meditation',
      description: 'A simple guided meditation perfect for beginners.',
      youtubeId: 'inpok4MKVLM',
      thumb: 'https://img.youtube.com/vi/inpok4MKVLM/hqdefault.jpg'
    },
    {
      id: 'v2',
      title: '5-Minute Breathing Exercise',
      channel: 'Calm',
      duration: '5:00',
      category: 'Breathing',
      description: 'Quick breathing technique to reduce stress.',
      youtubeId: 'tybOi4hjZFQ',
      thumb: 'https://img.youtube.com/vi/tybOi4hjZFQ/hqdefault.jpg'
    },
    {
      id: 'v3',
      title: 'Body Scan Meditation',
      channel: 'Mindfulness Exercises',
      duration: '15:00',
      category: 'Meditation',
      description: 'Progressive body scan to release tension.',
      youtubeId: 'hJbRpHZr_d0',
      thumb: 'https://img.youtube.com/vi/hJbRpHZr_d0/hqdefault.jpg'
    },
    {
      id: 'v4',
      title: 'Gentle Yoga for Stress Relief',
      channel: 'Yoga with Adriene',
      duration: '20:00',
      category: 'Yoga',
      description: 'Relaxing yoga poses to calm the mind.',
      youtubeId: 'hJbRpHZr_d0',
      thumb: 'https://img.youtube.com/vi/hJbRpHZr_d0/hqdefault.jpg'
    }
  ];

  const filteredBooks = useMemo(() => {
    if (!searchTerm.trim()) return books;
    return books.filter(b => b.title.toLowerCase().includes(searchTerm.toLowerCase()) || b.author.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [books, searchTerm]);

  const filteredMusic = useMemo(() => {
    if (!searchTerm.trim()) return musicTracks;
    return musicTracks.filter(t => t.title.toLowerCase().includes(searchTerm.toLowerCase()) || t.artist.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [musicTracks, searchTerm]);

  const filteredVideos = useMemo(() => {
    const source = availableVideos ?? videos;
    if (!searchTerm.trim()) return source;
    return source.filter(v => v.title.toLowerCase().includes(searchTerm.toLowerCase()) || v.channel.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [videos, availableVideos, searchTerm]);

  // Validate video availability by checking if thumbnails load
  useEffect(() => {
    let isActive = true;
    const checks = videos.map(v => new Promise<typeof v | null>(resolve => {
      const img = new Image();
      img.onload = () => resolve(v);
      img.onerror = () => resolve(null);
      img.src = v.thumb;
    }));
    Promise.all(checks).then(results => {
      if (!isActive) return;
      const valid = results.filter((r): r is typeof videos[number] => r !== null);
      setAvailableVideos(valid);
      if (selectedVideo && !valid.find(v => v.youtubeId === selectedVideo)) {
        setSelectedVideo(null);
      }
    });
    return () => { isActive = false; };
  }, [videos, selectedVideo]);

  const toggleMusic = (trackId: string) => {
    const track = musicTracks.find(t => t.id === trackId);
    if (!track) return;

    if (playingMusic === trackId) {
      // Pause current track
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setPlayingMusic(null);
    } else {
      // Stop any currently playing track
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      
      // Start new track
      setPlayingMusic(trackId);
      
      // Create new audio element
      const audio = new Audio(track.audioUrl);
      audioRef.current = audio;
      
      audio.addEventListener('loadedmetadata', () => {
        setDuration(audio.duration);
      });
      
      audio.addEventListener('timeupdate', () => {
        setCurrentTime(audio.currentTime);
      });
      
      audio.addEventListener('ended', () => {
        setPlayingMusic(null);
        setCurrentTime(0);
      });
      
      audio.play().catch(error => {
        console.error('Error playing audio:', error);
        setPlayingMusic(null);
      });
    }
  };

  // Cleanup audio when component unmounts
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const openBookLink = (book: any) => {
    window.open(book.link, '_blank');
  };

  const openEbook = (book: any) => {
    setSelectedEbook(book);
  };

  const closeEbook = () => {
    setSelectedEbook(null);
  };

  const playVideo = (videoId: string) => {
    setSelectedVideo(videoId);
  };

  const closeVideo = () => {
    setSelectedVideo(null);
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
            <h1 className="text-xl font-semibold text-gray-900">Wellness Resources</h1>
            <div></div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tab Navigation */}
        <div className="bg-white rounded-xl shadow-lg mb-8 border border-gray-100">
          <div className="flex">
            <button
              onClick={() => setActiveTab('books')}
              className={`flex-1 flex items-center justify-center py-4 px-6 rounded-l-xl font-semibold transition-all duration-200 ${
                activeTab === 'books'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Book className="w-5 h-5 mr-2" />
              Recommended Books
            </button>
            <button
              onClick={() => setActiveTab('music')}
              className={`flex-1 flex items-center justify-center py-4 px-6 font-semibold transition-all duration-200 ${
                activeTab === 'music'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Music className="w-5 h-5 mr-2" />
              Relaxing Music
            </button>
            <button
              onClick={() => setActiveTab('videos')}
              className={`flex-1 flex items-center justify-center py-4 px-6 rounded-r-xl font-semibold transition-all duration-200 ${
                activeTab === 'videos'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
              }`}
            >
              <VideoIcon className="w-5 h-5 mr-2" />
              Videos
            </button>
          </div>
          <div className="px-4 py-3 border-t border-gray-100 flex items-center">
            <div className="relative w-full md:w-1/2">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={`Search ${activeTab}...`}
                className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* Books Tab */}
        {activeTab === 'books' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-purple-500 to-indigo-600 rounded-2xl p-6 text-white mb-6">
              <h2 className="text-2xl font-bold mb-2">📚 Curated Reading List</h2>
              <p className="text-purple-100">
                Evidence-based books recommended by mental health professionals to support your wellness journey.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredBooks.map((book) => (
                <div key={book.id} className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100 hover:shadow-xl transition-all duration-200">
                  <div className="flex">
                    <img 
                      src={book.cover} 
                      alt={book.title}
                      className="w-24 h-32 object-cover"
                    />
                    <div className="flex-1 p-6">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 mb-1">{book.title}</h3>
                          <p className="text-gray-600 text-sm mb-2">by {book.author}</p>
                        </div>
                        <div className="flex items-center text-yellow-500">
                          <Star className="w-4 h-4 mr-1 fill-current" />
                          <span className="text-sm font-medium">{book.rating}</span>
                        </div>
                      </div>
                      
                      <p className="text-gray-700 text-sm mb-4">{book.description}</p>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <div className="flex items-center">
                            <Clock className="w-4 h-4 mr-1" />
                            {book.readTime}
                          </div>
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                            {book.category}
                          </span>
                        </div>
                        <div className="flex space-x-2">
                        <button 
                          onClick={() => openBookLink(book)}
                            className="bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium flex items-center"
                        >
                          <BookOpen className="w-4 h-4 mr-1" />
                            Buy
                          </button>
                          {book.ebook && (
                            <button 
                              onClick={() => openEbook(book)}
                              className="bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium flex items-center"
                            >
                              <Book className="w-4 h-4 mr-1" />
                              Read
                        </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Music Tab */}
        {activeTab === 'music' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-teal-500 to-green-600 rounded-2xl p-6 text-white mb-6">
              <h2 className="text-2xl font-bold mb-2">🎵 Relaxation Music Library</h2>
              <p className="text-teal-100">
                Carefully selected sounds and music designed to reduce stress and promote relaxation.
              </p>
            </div>

            <div className="space-y-4">
              {filteredMusic.map((track) => (
                <div key={track.id} className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all duration-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center flex-1">
                      <button
                        onClick={() => toggleMusic(track.id)}
                        className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center mr-4 transition-all duration-200 hover:scale-110 ${
                          playingMusic === track.id 
                            ? 'bg-green-500 text-white' 
                            : 'bg-gray-100 text-gray-600 hover:bg-green-100'
                        }`}
                      >
                        {playingMusic === track.id ? (
                          <Pause className="w-6 h-6" />
                        ) : (
                          <Play className="w-6 h-6" />
                        )}
                      </button>

                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 mb-1">{track.title}</h3>
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <span className="flex items-center">
                            <Headphones className="w-4 h-4 mr-1" />
                            {track.artist}
                          </span>
                          <span className="flex items-center">
                            <Clock className="w-4 h-4 mr-1" />
                            {track.duration}
                          </span>
                          <span className="px-2 py-1 bg-teal-100 text-teal-800 rounded-full text-xs">
                            {track.category}
                          </span>
                        </div>
                        <p className="text-gray-700 text-sm mt-2">{track.description}</p>
                      </div>

                      <div className="flex items-center">
                        <Volume2 className="w-5 h-5 text-gray-400" />
                      </div>
                    </div>
                  </div>

                  {playingMusic === track.id && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <div className="bg-green-50 p-4 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm text-green-800 font-medium">Now Playing</span>
                          <span className="text-sm text-green-600">
                            {Math.floor(currentTime / 60)}:{(Math.floor(currentTime % 60)).toString().padStart(2, '0')} / {track.duration}
                          </span>
                        </div>
                        <div className="bg-green-200 rounded-full h-2">
                          <div 
                            className="bg-green-500 h-2 rounded-full transition-all duration-300" 
                            style={{ 
                              width: duration > 0 ? `${(currentTime / duration) * 100}%` : '0%' 
                            }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Music Categories */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
              <div className="bg-white rounded-xl shadow-lg p-6 border border-blue-100 text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Music className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Nature Sounds</h3>
                <p className="text-gray-600 text-sm">Ocean waves, forest sounds, and rain for deep relaxation</p>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border border-green-100 text-center">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Headphones className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Guided Meditation</h3>
                <p className="text-gray-600 text-sm">Professional meditation sessions for stress relief</p>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border border-purple-100 text-center">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Volume2 className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Instrumental</h3>
                <p className="text-gray-600 text-sm">Calming piano, guitar, and ambient music</p>
              </div>
            </div>
          </div>
        )}

        {/* Videos Tab */}
        {activeTab === 'videos' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl p-6 text-white mb-6">
              <h2 className="text-2xl font-bold mb-2">🎬 Guided Videos</h2>
              <p className="text-blue-100">
                Short, actionable videos to help you breathe, relax, and reset.
              </p>
            </div>

            {selectedVideo && (
              <div className="mb-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-semibold text-gray-900">Now Playing</h3>
                  <div className="flex items-center gap-3">
                    <a
                      href={`https://www.youtube.com/watch?v=${selectedVideo}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                    >
                      Open on YouTube
                    </a>
                    <button 
                      onClick={closeVideo}
                      className="text-gray-500 hover:text-gray-700 text-sm font-medium"
                    >
                      ✕ Close
                    </button>
                  </div>
                </div>
                <div className="relative pt-[56.25%] bg-black rounded-xl overflow-hidden shadow-lg">
                  <iframe
                    className="absolute inset-0 w-full h-full"
                    src={`https://www.youtube-nocookie.com/embed/${selectedVideo}?autoplay=1&rel=0`}
                    title="MindCare Video"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  If the video shows as unavailable, use "Open on YouTube" above.
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredVideos.map((v) => (
                <div key={v.id} className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100 hover:shadow-xl transition-all duration-200">
                  <div className="relative">
                    <img src={v.thumb} alt={v.title} className="w-full h-40 object-cover" />
                    <button onClick={() => playVideo(v.youtubeId)} className="absolute inset-0 flex items-center justify-center text-white">
                      <span className="bg-black/50 rounded-full p-3">
                        <Play className="w-6 h-6" />
                      </span>
                    </button>
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="text-base font-semibold text-gray-900">{v.title}</h3>
                        <p className="text-xs text-gray-600 mt-1">{v.channel}</p>
                      </div>
                      <span className="text-xs text-gray-500 flex items-center"><Clock className="w-3 h-3 mr-1" /> {v.duration}</span>
                    </div>
                    <p className="text-gray-700 text-sm mb-3 line-clamp-2">{v.description}</p>
                    <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs">{v.category}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Ebook Reader Modal */}
      {selectedEbook && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-6 border-b border-gray-200">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{selectedEbook.title}</h2>
                <p className="text-gray-600">by {selectedEbook.author}</p>
              </div>
              <button 
                onClick={closeEbook}
                className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              <div className="prose prose-lg max-w-none">
                <pre className="whitespace-pre-wrap font-sans text-gray-800 leading-relaxed">
                  {selectedEbook.ebookContent}
                </pre>
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 bg-gray-50">
              <div className="flex justify-between items-center">
                <div className="text-sm text-gray-600">
                  Reading progress: <span className="font-medium">Chapter 1-2</span>
                </div>
                <div className="flex space-x-3">
                  <button 
                    onClick={() => window.open(selectedEbook.link, '_blank')}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                  >
                    Buy Full Book
                  </button>
                  <button 
                    onClick={closeEbook}
                    className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Resources;