import { Star } from 'lucide-react';
import { useState, useEffect } from 'react';
import EnrollmentApiService from '../../services/enrollmentApi';

// Star display component
const StarDisplay = ({ rating, size = "w-4 h-4" }) => {
  return (
    <div className="flex space-x-1">
      {[1, 2, 3, 4, 5].map((starIndex) => (
        <svg
          key={starIndex}
          className={`${size} ${starIndex <= rating ? 'text-yellow-400' : 'text-gray-300'}`}
          viewBox="0 0 24 24"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.27l-6.18 3.25L7 14.14l-5-4.87 7.91-1.01L12 2z" />
        </svg>
      ))}
    </div>
  )
}

// Individual feedback card component
const FeedbackCard = ({ enrollment }) => {
  const formatDate = (dateString) => {
    if (!dateString) return 'No date';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-4 border border-gray-200">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-3">
          <StarDisplay rating={enrollment.rating || 0} />
          <span className="text-sm text-gray-600">({enrollment.rating || 0}/5)</span>
        </div>
        <span className="text-sm text-gray-500">
          {formatDate(enrollment.feedbackDate)}
        </span>
      </div>
      
      <div className="mb-3">
        <p className="text-gray-800 bg-gray-50 p-3 rounded-md">
          {enrollment.feedbackText || 'No feedback text available'}
        </p>
      </div>
      
      <div className="text-xs text-gray-500">
        Student ID: {enrollment.userId || 'Anonymous'}
      </div>
    </div>
  )
}

export default function ReviewsTab({ courseId }) {
  const [allFeedback, setAllFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);

  useEffect(() => {
    const loadCourseFeedback = async () => {
      if (!courseId) {
        console.log('No courseId provided');
        setLoading(false);
        return;
      }
      
      console.log('Loading feedback for courseId:', courseId);
      
      try {
        setLoading(true);
        setError(null);
        
        // Get all enrollments with feedback for the course
        const feedbackResponse = await EnrollmentApiService.getCourseFeedback(courseId);
        console.log('Feedback response:', feedbackResponse);
        
        // The backend returns List<Enrollment> directly
        let feedbackData = [];
        if (Array.isArray(feedbackResponse)) {
          feedbackData = feedbackResponse;
        } else if (feedbackResponse && Array.isArray(feedbackResponse.data)) {
          feedbackData = feedbackResponse.data;
        }
        
        setAllFeedback(feedbackData);
        setTotalReviews(feedbackData.length);
        
        // Calculate average rating from the feedback data
        if (feedbackData.length > 0) {
          const totalRating = feedbackData.reduce((sum, enrollment) => sum + (enrollment.rating || 0), 0);
          const avgRating = totalRating / feedbackData.length;
          setAverageRating(avgRating);
        }
        
        // Try to get average rating from backend (optional)
        try {
          const ratingResponse = await EnrollmentApiService.getAverageRating(courseId);
          console.log('Rating response:', ratingResponse);
          if (ratingResponse && typeof ratingResponse === 'number') {
            setAverageRating(ratingResponse);
          }
        } catch (ratingError) {
          console.log('Error getting average rating from backend, using calculated value:', ratingError);
        }
        
      } catch (err) {
        console.error('Error loading course feedback:', err);
        setError('Failed to load course reviews');
      } finally {
        setLoading(false);
      }
    };

    loadCourseFeedback();
  }, [courseId]);

  if (loading) {
    return (
      <div className="p-6">
        <h3 className="text-lg font-semibold mb-4" style={{ color: '#333A2F' }}>Course Reviews</h3>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: '#333A2F' }}></div>
          <span className="ml-3 text-gray-600">Loading reviews...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <h3 className="text-lg font-semibold mb-4" style={{ color: '#333A2F' }}>Course Reviews</h3>
        <div className="text-center text-red-500 py-8">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h3 className="text-lg font-semibold mb-4" style={{ color: '#333A2F' }}>Course Reviews</h3>
      
      {/* Reviews List */}
      {allFeedback && allFeedback.length > 0 ? (
        <div className="space-y-4">
          {allFeedback.map((enrollment, index) => (
            <FeedbackCard key={index} enrollment={enrollment} />
          ))}
        </div>
      ) : (
        <div className="text-center text-gray-500 py-8">
          <Star className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No reviews yet. Be the first to review this course!</p>
        </div>
      )}
    </div>
  );
} 