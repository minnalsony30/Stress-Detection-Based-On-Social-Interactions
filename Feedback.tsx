import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, MessageSquare, Star, Send, ThumbsUp, Heart } from 'lucide-react';
import { User } from '../types/User';

interface FeedbackProps {
  user: User;
}

const Feedback: React.FC<FeedbackProps> = ({ user }) => {
  const navigate = useNavigate();
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [category, setCategory] = useState('general');
  const [submitted, setSubmitted] = useState(false);

  const categories = [
    { value: 'general', label: 'General Experience' },
    { value: 'assessment', label: 'Stress Assessment' },
    { value: 'chatbot', label: 'AI Counselor' },
    { value: 'resources', label: 'Resources & Content' },
    { value: 'technical', label: 'Technical Issues' },
    { value: 'suggestions', label: 'Feature Suggestions' }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Simulate feedback submission
    const feedbackData = {
      id: Date.now().toString(),
      userId: user.id,
      rating,
      category,
      feedback,
      timestamp: new Date().toISOString()
    };

    // Store feedback (in real app, this would go to backend)
    const existingFeedback = JSON.parse(localStorage.getItem('userFeedback') || '[]');
    localStorage.setItem('userFeedback', JSON.stringify([...existingFeedback, feedbackData]));

    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-green-100 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <ThumbsUp className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Thank You! 💚</h2>
          <p className="text-gray-600 mb-6">
            Your feedback is incredibly valuable and helps us improve our mental health platform for everyone.
          </p>
          <button
            onClick={() => navigate('/')}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-all duration-200"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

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
            <h1 className="text-xl font-semibold text-gray-900">Share Your Feedback</h1>
            <div></div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Introduction */}
        <div className="bg-gradient-to-r from-pink-500 to-purple-600 rounded-2xl p-8 text-white mb-8">
          <h2 className="text-3xl font-bold mb-2">We Value Your Voice</h2>
          <p className="text-pink-100 text-lg">
            Your feedback helps us create better mental health support for everyone. Thank you for taking the time to share your experience.
          </p>
        </div>

        {/* Feedback Form */}
        <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-100">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Rating */}
            <div>
              <label className="block text-lg font-semibold text-gray-900 mb-4">
                How would you rate your overall experience?
              </label>
              <div className="flex items-center space-x-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="transition-all duration-200 hover:scale-110"
                  >
                    <Star 
                      className={`w-8 h-8 ${
                        star <= (hoverRating || rating) 
                          ? 'text-yellow-400 fill-current' 
                          : 'text-gray-300'
                      }`} 
                    />
                  </button>
                ))}
                <span className="ml-4 text-gray-600">
                  {rating === 0 && 'Please select a rating'}
                  {rating === 1 && 'Poor'}
                  {rating === 2 && 'Fair'}
                  {rating === 3 && 'Good'}
                  {rating === 4 && 'Very Good'}
                  {rating === 5 && 'Excellent'}
                </span>
              </div>
            </div>

            {/* Category */}
            <div>
              <label className="block text-lg font-semibold text-gray-900 mb-4">
                What area would you like to provide feedback on?
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {categories.map((cat) => (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setCategory(cat.value)}
                    className={`p-3 rounded-lg border-2 transition-all duration-200 text-sm font-medium ${
                      category === cat.value
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-300 bg-gray-50 text-gray-700 hover:border-blue-300'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Feedback Text */}
            <div>
              <label className="block text-lg font-semibold text-gray-900 mb-4">
                <MessageSquare className="inline w-5 h-5 mr-2" />
                Tell us about your experience
              </label>
              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                className="w-full px-4 py-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none"
                placeholder="Your feedback helps us improve our platform. Please share your thoughts, suggestions, or any issues you encountered..."
                rows={6}
                required
              />
            </div>

            {/* Submit Button */}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={rating === 0 || !feedback.trim()}
                className={`flex items-center px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-200 ${
                  rating > 0 && feedback.trim()
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700 transform hover:scale-105'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                <Send className="w-5 h-5 mr-2" />
                Submit Feedback
              </button>
            </div>
          </form>
        </div>

        {/* Additional Support */}
        <div className="mt-8 bg-white rounded-xl shadow-lg p-6 border border-blue-100">
          <div className="text-center">
            <Heart className="w-8 h-8 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Need Additional Support?</h3>
            <p className="text-gray-600 mb-4">
              Our team is here to help. If you need immediate assistance or have specific concerns, please don't hesitate to reach out.
            </p>
            <button
              onClick={() => navigate('/chatbot')}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-all duration-200"
            >
              Chat with AI Counselor
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Feedback;