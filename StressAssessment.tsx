import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, Camera, MessageSquare, Activity, ArrowRight, Home, Brain, CheckCircle, AlertCircle } from 'lucide-react';
import { User } from '../types/User';

interface StressAssessmentProps {
  user: User;
}

const StressAssessment: React.FC<StressAssessmentProps> = ({ user }) => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedMood, setSelectedMood] = useState('');
  const [textInput, setTextInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResults, setAnalysisResults] = useState({
    textAnalysis: null as any,
    voiceAnalysis: null as any,
    facialAnalysis: null as any
  });
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const moodOptions = [
    { value: 'stressed', label: 'Stressed 😰', color: 'bg-red-100 border-red-300 text-red-800' },
    { value: 'anxious', label: 'Anxious 😟', color: 'bg-orange-100 border-orange-300 text-orange-800' },
    { value: 'sad', label: 'Sad 😢', color: 'bg-blue-100 border-blue-300 text-blue-800' },
    { value: 'neutral', label: 'Neutral 😐', color: 'bg-gray-100 border-gray-300 text-gray-800' },
    { value: 'happy', label: 'Happy 😊', color: 'bg-green-100 border-green-300 text-green-800' },
    { value: 'excited', label: 'Excited 🤩', color: 'bg-purple-100 border-purple-300 text-purple-800' },
    { value: 'calm', label: 'Calm 😌', color: 'bg-teal-100 border-teal-300 text-teal-800' },
    { value: 'overwhelmed', label: 'Overwhelmed 🤯', color: 'bg-indigo-100 border-indigo-300 text-indigo-800' }
  ];

  // Text Analysis Function
  const analyzeText = async (text: string) => {
    setIsAnalyzing(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Analyze text for stress indicators
    const stressKeywords = ['stressed', 'anxious', 'worried', 'overwhelmed', 'tired', 'exhausted', 'pressure', 'deadline', 'problem', 'difficult', 'hard', 'struggle'];
    const positiveKeywords = ['happy', 'good', 'great', 'excited', 'calm', 'relaxed', 'peaceful', 'content', 'satisfied'];
    
    const words = text.toLowerCase().split(/\s+/);
    const stressCount = words.filter(word => stressKeywords.some(keyword => word.includes(keyword))).length;
    const positiveCount = words.filter(word => positiveKeywords.some(keyword => word.includes(keyword))).length;
    
    // Calculate sentiment score
    const sentimentScore = (positiveCount - stressCount) / words.length;
    const stressLevel = Math.max(0, Math.min(10, 5 - (sentimentScore * 10)));
    
    const analysis = {
      sentimentScore: sentimentScore,
      stressLevel: Math.round(stressLevel * 10) / 10,
      stressKeywords: stressCount,
      positiveKeywords: positiveCount,
      wordCount: words.length,
      analysis: sentimentScore > 0.1 ? 'positive' : sentimentScore < -0.1 ? 'negative' : 'neutral',
      insights: [
        stressCount > 0 ? `Detected ${stressCount} stress-related words` : 'No stress indicators found',
        positiveCount > 0 ? `Found ${positiveCount} positive expressions` : 'Limited positive language',
        words.length > 50 ? 'Detailed response indicates thoughtful reflection' : 'Brief response'
      ]
    };
    
    setAnalysisResults(prev => ({ ...prev, textAnalysis: analysis }));
    setIsAnalyzing(false);
    return analysis;
  };

  // Voice Analysis Function
  const analyzeVoice = async (audioBlob: Blob) => {
    setIsAnalyzing(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Simulate voice analysis results
    const analysis = {
      pitch: Math.random() * 200 + 100, // Hz
      pace: Math.random() * 3 + 1, // words per second
      volume: Math.random() * 40 + 40, // dB
      stressIndicators: {
        highPitch: Math.random() > 0.7,
        fastPace: Math.random() > 0.6,
        volumeVariation: Math.random() * 20 + 5,
        pauses: Math.floor(Math.random() * 5)
      },
      stressLevel: Math.random() * 10,
      insights: [
        'Voice tone analysis completed',
        'Speech pattern evaluation finished',
        'Stress indicators identified'
      ]
    };
    
    setAnalysisResults(prev => ({ ...prev, voiceAnalysis: analysis }));
    setIsAnalyzing(false);
    return analysis;
  };

  // Facial Analysis Function
  const analyzeFacialExpression = async () => {
    setIsAnalyzing(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 4000));
    
    // Simulate facial analysis results
    const analysis = {
      emotions: {
        happiness: Math.random() * 100,
        sadness: Math.random() * 100,
        anger: Math.random() * 100,
        fear: Math.random() * 100,
        surprise: Math.random() * 100,
        disgust: Math.random() * 100,
        neutral: Math.random() * 100
      },
      stressIndicators: {
        eyebrowTension: Math.random() * 100,
        jawClenching: Math.random() * 100,
        eyeWidening: Math.random() * 100,
        lipCompression: Math.random() * 100
      },
      stressLevel: Math.random() * 10,
      insights: [
        'Facial muscle tension analyzed',
        'Eye movement patterns evaluated',
        'Overall expression assessment completed'
      ]
    };
    
    setAnalysisResults(prev => ({ ...prev, facialAnalysis: analysis }));
    setIsAnalyzing(false);
    return analysis;
  };

  const startCamera = async () => {
    try {
      setIsCameraActive(true);
      
      // Request camera access
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 640, height: 480 },
        audio: false 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      
      // Start facial analysis after 3 seconds
      setTimeout(async () => {
        await analyzeFacialExpression();
        setIsCameraActive(false);
        // Stop camera stream
        stream.getTracks().forEach(track => track.stop());
      }, 3000);
      
    } catch (error) {
      console.error('Camera access error:', error);
      setIsCameraActive(false);
      alert('Camera access denied. Please allow camera access for facial analysis.');
    }
  };

  const toggleRecording = async () => {
    if (!isRecording) {
      try {
        // Start recording
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;
        audioChunksRef.current = [];

        mediaRecorder.ondataavailable = (event) => {
          audioChunksRef.current.push(event.data);
        };

        mediaRecorder.onstop = async () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
          await analyzeVoice(audioBlob);
          stream.getTracks().forEach(track => track.stop());
        };

        mediaRecorder.start();
        setIsRecording(true);
        
        // Stop recording after 5 seconds
        setTimeout(() => {
          if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
          }
        }, 5000);
        
      } catch (error) {
        console.error('Microphone access error:', error);
        alert('Microphone access denied. Please allow microphone access for voice analysis.');
      }
    } else {
      // Stop recording manually
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
        setIsRecording(false);
      }
    }
  };

  const handleSubmitAssessment = () => {
    // Calculate overall stress level from all analyses
    const textStress = analysisResults.textAnalysis?.stressLevel || 0;
    const voiceStress = analysisResults.voiceAnalysis?.stressLevel || 0;
    const facialStress = analysisResults.facialAnalysis?.stressLevel || 0;
    const moodStress = selectedMood === 'stressed' || selectedMood === 'anxious' || selectedMood === 'overwhelmed' ? 8 : 
                      selectedMood === 'sad' ? 6 : 
                      selectedMood === 'neutral' ? 4 : 2;
    
    const overallStress = (textStress + voiceStress + facialStress + moodStress) / 4;
    const overallStressLevel = overallStress > 7 ? 'high' : overallStress > 4 ? 'medium' : 'low';

    // Create assessment data
    const assessment = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString(),
      mood: selectedMood,
      textInput: textInput,
      textAnalysis: analysisResults.textAnalysis,
      voiceAnalysis: analysisResults.voiceAnalysis,
      facialAnalysis: analysisResults.facialAnalysis,
      stressLevel: Math.round(overallStress * 10) / 10,
      overallStressLevel: overallStressLevel as 'low' | 'medium' | 'high',
      analysisComplete: true
    };

    // Store assessment data
    const updatedUser = {
      ...user,
      stressHistory: [...user.stressHistory, assessment]
    };
    localStorage.setItem('user', JSON.stringify(updatedUser));
    localStorage.setItem('currentAssessment', JSON.stringify(assessment));

    navigate('/results');
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">How are you feeling right now?</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {moodOptions.map((mood) => (
                <button
                  key={mood.value}
                  onClick={() => setSelectedMood(mood.value)}
                  className={`p-4 rounded-xl border-2 transition-all duration-200 hover:scale-105 ${
                    selectedMood === mood.value 
                      ? `${mood.color} border-opacity-100 scale-105 shadow-lg` 
                      : `${mood.color} border-opacity-50 hover:border-opacity-100`
                  }`}
                >
                  <div className="text-center">
                    <span className="text-2xl block mb-2">{mood.label.split(' ')[1]}</span>
                    <span className="text-sm font-medium">{mood.label.split(' ')[0]}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Tell us more about how you're feeling</h2>
            <div className="bg-blue-50 p-6 rounded-xl border border-blue-200">
              <MessageSquare className="w-8 h-8 text-blue-600 mb-4" />
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Describe your current emotional state in detail:
              </label>
              <textarea
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                onBlur={() => {
                  if (textInput.trim().length > 10) {
                    analyzeText(textInput);
                  }
                }}
                className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none"
                placeholder="I'm feeling stressed because of work deadlines, and I haven't been sleeping well..."
                rows={5}
                required
              />
              
              {isAnalyzing && (
                <div className="mt-4 flex items-center space-x-2 text-blue-600">
                  <Brain className="w-5 h-5 animate-spin" />
                  <span className="text-sm font-medium">Analyzing your text for stress indicators...</span>
                </div>
              )}
              
              {analysisResults.textAnalysis && (
                <div className="mt-4 bg-white p-4 rounded-lg border border-blue-200">
                  <div className="flex items-center space-x-2 mb-3">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="font-medium text-gray-900">Text Analysis Complete</span>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Sentiment:</span>
                      <span className={`font-medium ${
                        analysisResults.textAnalysis.analysis === 'positive' ? 'text-green-600' :
                        analysisResults.textAnalysis.analysis === 'negative' ? 'text-red-600' : 'text-gray-600'
                      }`}>
                        {analysisResults.textAnalysis.analysis}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Stress Level:</span>
                      <span className="font-medium text-orange-600">
                        {analysisResults.textAnalysis.stressLevel}/10
                      </span>
                    </div>
                    <div className="mt-3">
                      <span className="text-gray-600 text-xs">Key Insights:</span>
                      <ul className="mt-1 space-y-1">
                        {analysisResults.textAnalysis.insights.map((insight, index) => (
                          <li key={index} className="text-xs text-gray-700">• {insight}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Voice Analysis</h2>
            <div className="bg-green-50 p-6 rounded-xl border border-green-200">
              <Mic className="w-8 h-8 text-green-600 mb-4" />
              <p className="text-gray-700 mb-4">
                We'll analyze your voice tone and speech patterns to better understand your stress levels.
              </p>
              <button
                onClick={toggleRecording}
                disabled={isAnalyzing}
                className={`flex items-center justify-center w-full py-4 rounded-lg font-semibold text-lg transition-all duration-200 ${
                  isRecording 
                    ? 'bg-red-500 text-white hover:bg-red-600' 
                    : isAnalyzing
                    ? 'bg-gray-400 text-white cursor-not-allowed'
                    : 'bg-green-500 text-white hover:bg-green-600'
                }`}
              >
                <Mic className="w-5 h-5 mr-2" />
                {isRecording ? 'Recording... (Speak now)' : isAnalyzing ? 'Analyzing...' : 'Start Voice Recording'}
              </button>
              
              {isRecording && (
                <div className="mt-4 text-center">
                  <div className="inline-flex items-center space-x-2 text-red-600">
                    <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium">Listening to your voice...</span>
                  </div>
                </div>
              )}
              
              {isAnalyzing && !isRecording && (
                <div className="mt-4 flex items-center space-x-2 text-green-600">
                  <Brain className="w-5 h-5 animate-spin" />
                  <span className="text-sm font-medium">Analyzing voice patterns and stress indicators...</span>
                </div>
              )}
              
              {analysisResults.voiceAnalysis && (
                <div className="mt-4 bg-white p-4 rounded-lg border border-green-200">
                  <div className="flex items-center space-x-2 mb-3">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="font-medium text-gray-900">Voice Analysis Complete</span>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Pitch:</span>
                      <span className="font-medium text-gray-900">
                        {Math.round(analysisResults.voiceAnalysis.pitch)} Hz
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Speech Pace:</span>
                      <span className="font-medium text-gray-900">
                        {analysisResults.voiceAnalysis.pace.toFixed(1)} words/sec
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Stress Level:</span>
                      <span className="font-medium text-orange-600">
                        {analysisResults.voiceAnalysis.stressLevel.toFixed(1)}/10
                      </span>
                    </div>
                    <div className="mt-3">
                      <span className="text-gray-600 text-xs">Analysis Results:</span>
                      <ul className="mt-1 space-y-1">
                        {analysisResults.voiceAnalysis.insights.map((insight, index) => (
                          <li key={index} className="text-xs text-gray-700">• {insight}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Facial Expression Analysis</h2>
            <div className="bg-purple-50 p-6 rounded-xl border border-purple-200">
              <Camera className="w-8 h-8 text-purple-600 mb-4" />
              <p className="text-gray-700 mb-4">
                Our AI will analyze your facial expressions to detect stress indicators like muscle tension.
              </p>
              <button
                onClick={startCamera}
                className={`flex items-center justify-center w-full py-4 rounded-lg font-semibold text-lg transition-all duration-200 ${
                  isCameraActive || isAnalyzing
                    ? 'bg-purple-500 text-white cursor-not-allowed' 
                    : 'bg-purple-500 text-white hover:bg-purple-600'
                }`}
                disabled={isCameraActive || isAnalyzing}
              >
                <Camera className="w-5 h-5 mr-2" />
                {isCameraActive ? 'Analyzing Facial Expressions...' : isAnalyzing ? 'Processing...' : 'Start Facial Analysis'}
              </button>
              
              {isCameraActive && (
                <div className="mt-4 bg-purple-100 rounded-lg p-4">
                  <div className="relative">
                    <video
                      ref={videoRef}
                      autoPlay
                      muted
                      className="w-full h-40 object-cover rounded-lg border-2 border-purple-300"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30 rounded-lg">
                      <div className="text-center text-white">
                        <Camera className="w-8 h-8 mx-auto mb-2" />
                        <p className="font-medium">Analyzing...</p>
                        <div className="mt-2 flex justify-center space-x-1">
                          <div className="w-2 h-2 bg-white rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                          <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              {isAnalyzing && !isCameraActive && (
                <div className="mt-4 flex items-center space-x-2 text-purple-600">
                  <Brain className="w-5 h-5 animate-spin" />
                  <span className="text-sm font-medium">Analyzing facial expressions and stress indicators...</span>
                </div>
              )}
              
              {analysisResults.facialAnalysis && (
                <div className="mt-4 bg-white p-4 rounded-lg border border-purple-200">
                  <div className="flex items-center space-x-2 mb-3">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="font-medium text-gray-900">Facial Analysis Complete</span>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Stress Level:</span>
                      <span className="font-medium text-orange-600">
                        {analysisResults.facialAnalysis.stressLevel.toFixed(1)}/10
                      </span>
                    </div>
                    <div className="mt-3">
                      <span className="text-gray-600 text-xs">Emotion Detection:</span>
                      <div className="mt-1 grid grid-cols-2 gap-2">
                        {Object.entries(analysisResults.facialAnalysis.emotions).map(([emotion, value]) => (
                          <div key={emotion} className="flex justify-between text-xs">
                            <span className="capitalize text-gray-600">{emotion}:</span>
                            <span className="font-medium">{Math.round(value as number)}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="mt-3">
                      <span className="text-gray-600 text-xs">Analysis Results:</span>
                      <ul className="mt-1 space-y-1">
                        {analysisResults.facialAnalysis.insights.map((insight, index) => (
                          <li key={index} className="text-xs text-gray-700">• {insight}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1: return selectedMood !== '';
      case 2: return textInput.trim() !== '';
      case 3: return true; // Voice recording is optional
      case 4: return true; // Facial analysis is optional
      default: return false;
    }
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
            <h1 className="text-xl font-semibold text-gray-900">Stress Assessment</h1>
            <div className="text-sm text-gray-500">
              Step {currentStep} of 4
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="bg-white rounded-full p-1 shadow-sm">
            <div className="bg-gray-200 rounded-full h-2 relative overflow-hidden">
              <div 
                className="bg-gradient-to-r from-blue-500 to-purple-600 h-full transition-all duration-500 ease-out"
                style={{ width: `${(currentStep / 4) * 100}%` }}
              ></div>
            </div>
          </div>
          <div className="flex justify-between mt-2 text-sm text-gray-600">
            <span>Mood Selection</span>
            <span>Text Analysis</span>
            <span>Voice Analysis</span>
            <span>Facial Analysis</span>
          </div>
        </div>

        {/* Assessment Content */}
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
          {renderStep()}

          {/* Navigation */}
          <div className="flex justify-between items-center mt-8 pt-6 border-t border-gray-200">
            {currentStep > 1 && (
              <button
                onClick={() => setCurrentStep(currentStep - 1)}
                className="px-6 py-3 text-gray-600 font-medium hover:text-gray-800 transition-colors"
              >
                Previous
              </button>
            )}

            <div className="flex-1"></div>

            {currentStep < 4 ? (
              <button
                onClick={() => setCurrentStep(currentStep + 1)}
                disabled={!canProceed()}
                className={`flex items-center px-6 py-3 rounded-lg font-semibold transition-all duration-200 ${
                  canProceed() 
                    ? 'bg-blue-600 text-white hover:bg-blue-700 transform hover:scale-105' 
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                Next
                <ArrowRight className="w-5 h-5 ml-2" />
              </button>
            ) : (
              <button
                onClick={handleSubmitAssessment}
                className="flex items-center px-6 py-3 bg-gradient-to-r from-green-500 to-blue-600 text-white rounded-lg font-semibold hover:from-green-600 hover:to-blue-700 transition-all duration-200 transform hover:scale-105"
              >
                <Activity className="w-5 h-5 mr-2" />
                Analyze Stress Level
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default StressAssessment;