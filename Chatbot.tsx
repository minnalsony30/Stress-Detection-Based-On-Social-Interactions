import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, Bot, User as UserIcon, Home, Phone, AlertTriangle, Download, Trash2, Sparkles } from 'lucide-react';
import { User } from '../types/User';
import { useI18n } from '../i18n';

interface ChatbotProps {
  user: User;
}

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

const Chatbot: React.FC<ChatbotProps> = ({ user }) => {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: `Hello ${user.firstName}! I'm your AI mental health counselor. I'm here to provide support, guidance, and connect you with professional help if needed. How are you feeling today?`,
      sender: 'bot',
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sessionId] = useState<string>(() => {
    const existing = localStorage.getItem('chat_session_id');
    if (existing) return existing;
    const id = Math.random().toString(36).slice(2);
    localStorage.setItem('chat_session_id', id);
    return id;
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load/save history
  useEffect(() => {
    const saved = localStorage.getItem('chat_history');
    if (saved) {
      try {
        const parsed: any[] = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed.map(m => ({ ...m, timestamp: new Date(m.timestamp) })));
        }
      } catch {}
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    localStorage.setItem('chat_history', JSON.stringify(messages));
  }, [messages]);

  const botResponses = {
    emergency: [
      "I understand you're going through a very difficult time. Your safety is the most important thing right now.",
      "Would you like me to connect you with a crisis counselor? I can provide emergency contact numbers.",
      "Remember: If you're having thoughts of self-harm, please call emergency services immediately at 911 or go to your nearest emergency room."
    ],
    stress: [
      "I can see that you're dealing with stress. Let's work through this together.",
      "Stress is a normal response, but we can develop healthy coping strategies.",
      "Would you like to try a quick breathing exercise or discuss what's causing your stress?"
    ],
    anxiety: [
      "Anxiety can feel overwhelming, but you're not alone in this experience.",
      "Let's try the 5-4-3-2-1 grounding technique: Can you name 5 things you can see right now?",
      "Remember that anxiety is temporary, even when it doesn't feel that way."
    ],
    positive: [
      "It's wonderful to hear that you're feeling good today!",
      "Celebrating positive moments is important for mental health.",
      "What's been contributing to these positive feelings? Understanding this can help maintain your wellbeing."
    ],
    general: [
      "I'm here to listen and support you. Can you tell me more about what you're experiencing?",
      "Your mental health journey is unique. What would be most helpful for you right now?",
      "Remember, seeking support is a sign of strength, not weakness."
    ]
  };

  const getRandomResponse = (category: string): string => {
    const responses = botResponses[category as keyof typeof botResponses] || botResponses.general;
    return responses[Math.floor(Math.random() * responses.length)];
  };

  const detectIntent = (text: string): string => {
    const lowerText = text.toLowerCase();
    
    if (lowerText.includes('emergency') || lowerText.includes('crisis') || lowerText.includes('harm') || lowerText.includes('suicide')) {
      return 'emergency';
    } else if (lowerText.includes('stress') || lowerText.includes('overwhelm')) {
      return 'stress';
    } else if (lowerText.includes('anxious') || lowerText.includes('anxiety') || lowerText.includes('panic')) {
      return 'anxiety';
    } else if (lowerText.includes('happy') || lowerText.includes('good') || lowerText.includes('great') || lowerText.includes('better')) {
      return 'positive';
    }
    
    return 'general';
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = (preset?: string) => {
    const text = (preset ?? inputText).trim();
    if (!text) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    // Simulate bot response delay
    setTimeout(() => {
      const intent = detectIntent(text);
      const response = getRandomResponse(intent);
      
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: response,
        sender: 'bot',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMessage]);
      setIsTyping(false);
    }, 1500);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const emergencyContacts = [
    { name: 'National Suicide Prevention Lifeline', number: '988', available: '24/7' },
    { name: 'Crisis Text Line', number: 'Text HOME to 741741', available: '24/7' },
    { name: 'SAMHSA National Helpline', number: '1-800-662-4357', available: '24/7' }
  ];

  const quickPrompts = [
    'I feel anxious about work',
    'Guide me through a breathing exercise',
    'Help me calm a panic feeling',
    'Suggest a 5-minute reset',
    'I feel overwhelmed'
  ];

  const clearChat = () => {
    const starter: Message = {
      id: '1',
      text: `Hello ${user.firstName}! I'm your AI mental health counselor. I'm here to provide support, guidance, and connect you with professional help if needed. How are you feeling today?`,
      sender: 'bot',
      timestamp: new Date()
    };
    setMessages([starter]);
    localStorage.setItem('chat_history', JSON.stringify([starter]));
  };

  const exportChat = () => {
    const blob = new Blob([JSON.stringify({ sessionId, messages }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mindcare-chat-${sessionId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-950 dark:to-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-900 shadow-sm border-b border-blue-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <button 
              onClick={() => navigate('/')}
              className="flex items-center text-gray-600 dark:text-gray-300 hover:text-blue-600 transition-colors"
            >
              <Home className="w-5 h-5 mr-2" />
              Back to Dashboard
            </button>
            <h1 className="text-xl font-semibold text-gray-900 dark:text-white">AI Mental Health Counselor</h1>
            <div className="flex items-center text-green-600">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
              Online
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Emergency Contacts Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg p-6 border border-red-100 dark:border-red-900/40">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <AlertTriangle className="w-5 h-5 mr-2 text-red-500" />
                Emergency Support
              </h3>
              <div className="space-y-4">
                {emergencyContacts.map((contact, index) => (
                  <div key={index} className="bg-red-50 dark:bg-red-950/30 p-3 rounded-lg border border-red-200 dark:border-red-900/40">
                    <h4 className="font-medium text-red-900 text-sm mb-1">{contact.name}</h4>
                    <p className="text-red-700 text-sm font-semibold">{contact.number}</p>
                    <p className="text-red-600 text-xs">{contact.available}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-red-200">
                <p className="text-xs text-red-700">
                  If you're experiencing a mental health emergency, please contact one of these services immediately.
                </p>
              </div>
            </div>
          </div>

          {/* Chat Interface */}
          <div className="lg:col-span-3">
            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-100 dark:border-gray-800 h-[700px] flex flex-col">
              {/* Chat Header */}
              <div className="p-6 border-b border-gray-200 dark:border-gray-800 bg-gradient-to-r from-blue-500 to-purple-600 rounded-t-xl">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center mr-3">
                    <Bot className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold">Dr. MindBot</h3>
                    <p className="text-blue-100 text-sm">AI Mental Health Counselor</p>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-sm lg:max-w-md xl:max-w-lg flex ${message.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${message.sender === 'user' ? 'bg-blue-500 ml-2' : 'bg-gray-300 mr-2'}`}>
                        {message.sender === 'user' ? (
                          <UserIcon className="w-4 h-4 text-white" />
                        ) : (
                          <Bot className="w-4 h-4 text-gray-600" />
                        )}
                      </div>
                      <div className={`p-3 rounded-lg ${message.sender === 'user' ? 'bg-blue-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100'}`}>
                        <p className="text-sm">{message.text}</p>
                        <p className={`text-xs mt-1 ${message.sender === 'user' ? 'text-blue-100' : 'text-gray-500 dark:text-gray-400'}`}>
                          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}

                {isTyping && (
                  <div className="flex justify-start">
                    <div className="max-w-sm flex">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-300 mr-2 flex items-center justify-center">
                        <Bot className="w-4 h-4 text-gray-600" />
                      </div>
                      <div className="bg-gray-100 p-3 rounded-lg">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <div className="p-6 border-t border-gray-200 dark:border-gray-800">
                {/* Quick Prompts */}
                <div className="mb-3 flex flex-wrap gap-2">
                  {quickPrompts.map((p, idx) => (
                    <button key={idx} onClick={() => handleSendMessage(p)} className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-medium">
                      <Sparkles className="w-3 h-3" /> {p}
                    </button>
                  ))}
                </div>
                <div className="flex items-center space-x-3">
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100"
                    placeholder="Type your message here..."
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={!inputText.trim()}
                    className={`px-4 py-3 rounded-lg font-semibold transition-all duration-200 ${
                      inputText.trim() 
                        ? 'bg-blue-600 text-white hover:bg-blue-700 transform hover:scale-105' 
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    <Send className="w-5 h-5" />
                  </button>
                  <button onClick={exportChat} className="px-3 py-3 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700" title="Export chat">
                    <Download className="w-5 h-5" />
                  </button>
                  <button onClick={clearChat} className="px-3 py-3 rounded-lg bg-red-50 text-red-600 hover:bg-red-100" title="Clear chat">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;