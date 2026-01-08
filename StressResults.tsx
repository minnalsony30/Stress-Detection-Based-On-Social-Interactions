import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Home, 
  Activity, 
  Brain, 
  Heart, 
  Book, 
  Music, 
  MessageCircle,
  AlertCircle,
  CheckCircle,
  Lightbulb
} from 'lucide-react';
import BreathingExercise from './BreathingExercise';

const StressResults: React.FC = () => {
  const navigate = useNavigate();
  const [assessment, setAssessment] = useState<any>(null);
  const [showBreathingExercise, setShowBreathingExercise] = useState(false);

  useEffect(() => {
    const savedAssessment = localStorage.getItem('currentAssessment');
    if (savedAssessment) {
      const parsedAssessment = JSON.parse(savedAssessment);
      setAssessment(parsedAssessment);
    }
  }, []);

  if (!assessment) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="bg-white rounded-xl shadow-lg p-8 text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">No Assessment Data Found</h2>
          <p className="text-gray-600 mb-6">
            It looks like you haven't completed a stress assessment yet, or the data was not saved properly.
          </p>
          <button
            onClick={() => navigate('/assessment')}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Take Assessment Now
          </button>
        </div>
      </div>
    );
  }

  const getStressConfig = (level: string) => {
    switch (level) {
      case 'low':
        return {
          color: 'green',
          title: '🟢 Low Stress (Light Tension / Normal State)',
          description: 'You\'re in a good mental space with manageable stress levels.',
          goal: 'Motivation + gentle reminders for self-care',
          thoughts: [
            "You're doing great, even if progress feels small—it still counts.",
            "Today is a new chance to create something better for yourself.",
            "Your effort matters more than perfection."
          ],
          actions: [
            '🌞 Take a 2-minute gratitude break: note 3 small things that made you smile today.',
            '🎶 Play a short uplifting song or sound you love.',
            '☕ Sip water slowly—hydration refreshes body and mind.'
          ]
        };
      case 'medium':
        return {
          color: 'yellow',
          title: '🟡 Medium Stress (Noticeable Stress, Irritation, Overthinking)',
          description: 'You\'re experiencing noticeable stress that needs attention.',
          goal: 'Calm mind + regain focus',
          thoughts: [
            "It's okay to pause—resting is part of moving forward.",
            "You don't have to solve everything right now. One step is enough.",
            "Your feelings are valid, and they will pass."
          ],
          actions: [
            '🚶‍♂️ Take a 5-minute walk without your phone.',
            '📝 Write down what\'s bothering you, then cross out what you cannot control.',
            '🍎 Have a healthy snack—your brain and body need fuel.'
          ]
        };
      case 'high':
        return {
          color: 'red',
          title: '🔴 High Stress (Overwhelmed, Anxious, Burnout Signs)',
          description: 'You\'re experiencing significant stress that requires immediate attention.',
          goal: 'Immediate grounding + emotional comfort',
          thoughts: [
            "You are not alone—stress is a signal, not a weakness.",
            "Right now, just focus on breathing. Everything else can wait.",
            "You've faced challenges before, and you will get through this one too."
          ],
          actions: [
            '🌊 Listen to a guided relaxation or nature sounds for 10 minutes.',
            '📞 Call or message a trusted friend/family member.',
            '🛑 Step away from screens for at least 15 minutes—stretch or sit quietly.'
          ]
        };
      default:
        return getStressConfig('medium');
    }
  };

  const config = getStressConfig(assessment.overallStressLevel);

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
            <h1 className="text-xl font-semibold text-gray-900">Assessment Results</h1>
            <div></div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stress Level Overview */}
        <div className={`bg-gradient-to-r ${config.color === 'green' ? 'from-green-500 to-green-600' : config.color === 'yellow' ? 'from-yellow-500 to-orange-500' : 'from-red-500 to-red-600'} rounded-2xl p-8 text-white mb-8`}>
          <div className="flex items-center mb-4">
            <Activity className="w-8 h-8 mr-3" />
            <h2 className="text-3xl font-bold">{config.title}</h2>
          </div>
          <p className="text-lg opacity-90 mb-4">{config.description}</p>
          <div className="bg-white bg-opacity-20 rounded-lg p-4">
            <p className="font-semibold">👉 Goal: {config.goal}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Analysis Results */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                <Brain className="w-6 h-6 mr-2 text-blue-600" />
                Analysis Summary
              </h3>
              <div className="space-y-4">
                {/* Text Analysis */}
                {assessment.textAnalysis && (
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h4 className="font-medium text-blue-900 mb-2">Text Analysis</h4>
                    <div className="text-blue-700 text-sm space-y-1">
                      <p><strong>Sentiment:</strong> {assessment.textAnalysis.analysis}</p>
                      <p><strong>Stress Level:</strong> {assessment.textAnalysis.stressLevel}/10</p>
                      <p><strong>Keywords:</strong> {assessment.textAnalysis.stressKeywords} stress, {assessment.textAnalysis.positiveKeywords} positive</p>
                      <p><strong>Word Count:</strong> {assessment.textAnalysis.wordCount} words</p>
                    </div>
                  </div>
                )}

                {/* Voice Analysis */}
                {assessment.voiceAnalysis && (
                  <div className="bg-green-50 p-4 rounded-lg">
                    <h4 className="font-medium text-green-900 mb-2">Voice Analysis</h4>
                    <div className="text-green-700 text-sm space-y-1">
                      <p><strong>Pitch:</strong> {Math.round(assessment.voiceAnalysis.pitch)} Hz</p>
                      <p><strong>Speech Pace:</strong> {assessment.voiceAnalysis.pace.toFixed(1)} words/sec</p>
                      <p><strong>Volume:</strong> {Math.round(assessment.voiceAnalysis.volume)} dB</p>
                      <p><strong>Stress Level:</strong> {assessment.voiceAnalysis.stressLevel.toFixed(1)}/10</p>
                    </div>
                  </div>
                )}

                {/* Facial Analysis */}
                {assessment.facialAnalysis && (
                  <div className="bg-purple-50 p-4 rounded-lg">
                    <h4 className="font-medium text-purple-900 mb-2">Facial Analysis</h4>
                    <div className="text-purple-700 text-sm space-y-1">
                      <p><strong>Stress Level:</strong> {assessment.facialAnalysis.stressLevel.toFixed(1)}/10</p>
                      <p><strong>Primary Emotion:</strong> {Object.entries(assessment.facialAnalysis.emotions).reduce((a, b) => assessment.facialAnalysis.emotions[a[0]] > assessment.facialAnalysis.emotions[b[0]] ? a : b)[0]}</p>
                      <p><strong>Emotion Confidence:</strong> {Math.round(Math.max(...Object.values(assessment.facialAnalysis.emotions)))}%</p>
                    </div>
                  </div>
                )}

                {/* Overall Summary */}
                <div className="bg-gray-50 p-4 rounded-lg border-2 border-gray-200">
                  <h4 className="font-medium text-gray-900 mb-2">Overall Assessment</h4>
                  <div className="text-gray-700 text-sm space-y-1">
                    <p><strong>Final Stress Level:</strong> {assessment.stressLevel}/10</p>
                    <p><strong>Category:</strong> {assessment.overallStressLevel.toUpperCase()}</p>
                    <p><strong>Assessment Date:</strong> {new Date(assessment.date).toLocaleDateString()}</p>
                    <p><strong>Mood Selected:</strong> {assessment.mood}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Emergency Support */}
            {assessment.overallStressLevel === 'high' && (
              <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-lg">
                <div className="flex items-center mb-3">
                  <AlertCircle className="w-6 h-6 text-red-600 mr-2" />
                  <h3 className="text-lg font-semibold text-red-900">Emergency Support Available</h3>
                </div>
                <p className="text-red-700 mb-4">
                  Your stress levels indicate you might benefit from professional support.
                </p>
                <button
                  onClick={() => navigate('/chatbot')}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
                >
                  Connect with AI Counselor
                </button>
              </div>
            )}
          </div>

          {/* Recommendations */}
          <div className="space-y-6">
            {/* Motivational Thoughts */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                <Lightbulb className="w-6 h-6 mr-2 text-yellow-500" />
                Motivational Thoughts
              </h3>
              <div className="space-y-3">
                {config.thoughts.map((thought, index) => (
                  <div key={index} className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-r-lg">
                    <p className="text-gray-800 italic">"{thought}"</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                <CheckCircle className="w-6 h-6 mr-2 text-green-500" />
                Quick Actions
              </h3>
              <div className="space-y-3">
                {config.actions.map((action, index) => (
                  <div key={index} className="flex items-start p-4 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex-shrink-0 w-2 h-2 bg-green-500 rounded-full mt-2 mr-3"></div>
                    <p className="text-gray-800">{action}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Breathing Exercise */}
            {assessment.overallStressLevel !== 'low' && (
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                  <Heart className="w-6 h-6 mr-2 text-red-500" />
                  Breathing Exercises
                </h3>
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2">Box Breathing (4-4-4-4)</h4>
                  <p className="text-blue-700 text-sm mb-2">
                    Inhale 4 sec → Hold 4 sec → Exhale 4 sec → Hold 4 sec (repeat 3 times)
                  </p>
                  <button 
                    onClick={() => setShowBreathingExercise(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm"
                  >
                    Start Guided Breathing
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-wrap gap-4 justify-center">
          <button
            onClick={() => navigate('/chatbot')}
            className="flex items-center px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg font-semibold hover:from-blue-600 hover:to-purple-700 transition-all duration-200 transform hover:scale-105"
          >
            <MessageCircle className="w-5 h-5 mr-2" />
            Talk to AI Counselor
          </button>
          
          <button
            onClick={() => navigate('/resources')}
            className="flex items-center px-6 py-3 bg-gradient-to-r from-green-500 to-teal-600 text-white rounded-lg font-semibold hover:from-green-600 hover:to-teal-700 transition-all duration-200 transform hover:scale-105"
          >
            <Book className="w-5 h-5 mr-2" />
            Browse Resources
          </button>
          
          <button
            onClick={() => navigate('/checklist')}
            className="flex items-center px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg font-semibold hover:from-orange-600 hover:to-red-600 transition-all duration-200 transform hover:scale-105"
          >
            <CheckCircle className="w-5 h-5 mr-2" />
            Daily Checklist
          </button>
        </div>
      </main>

      {/* Breathing Exercise Modal */}
      {showBreathingExercise && (
        <BreathingExercise onClose={() => setShowBreathingExercise(false)} />
      )}
    </div>
  );
};

export default StressResults;