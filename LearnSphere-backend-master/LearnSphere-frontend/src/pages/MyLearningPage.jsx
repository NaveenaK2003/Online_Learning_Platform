import React, { useState, useEffect, useCallback } from 'react';
import { CheckCircle, MoreHorizontal, Loader2 } from 'lucide-react';
import courseData from '../catalog/CourseData';
import { useNavigate } from 'react-router-dom';
import EnrollmentApiService from '../services/enrollmentApi';
import CourseApiService from '../services/courseApi';
import LoadingSpinner from '../components/LoadingSpinner';

const TabNavigation = ({ activeTab, setActiveTab }) => {
  const tabs = ['In Progress', 'Completed', 'Certification'];
  return (
    <div className="mb-6">
      <div className="flex space-x-2">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`py-2 px-4 text-sm font-medium transition-colors cursor-pointer rounded-full ${
              activeTab === tab ? 'text-white bg-[#333A2F]' : 'text-gray-500 hover:text-gray-700 border border-gray-300'
            }`}
            style={{ borderRadius: '999px' }}
          >
            {tab}
          </button>
        ))}
      </div>
    </div>
  );
};

const CourseCard = ({ course, showCertificateButton, onCourseClick }) => {
  const navigate = useNavigate();
  
  const handleCourseClick = () => {
    if (onCourseClick) {
      onCourseClick(course);
    } else {
      navigate(`/user/course/${course.courseId || course.id}`);
    }
  };

  return (
    <div className="bg-white bg-opacity-90 border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer" onClick={handleCourseClick}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center mb-2 space-x-2">
            <span className="text-sm text-gray-600 font-medium">{course.instructor?.name || course.provider || 'Unknown Instructor'}</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">{course.course_name || course.title}</h3>
          <p className="text-sm text-gray-600 mb-2">{course.progress || 0}% completed</p>
          <div className="text-sm text-gray-500 mb-4">
            {course.type || 'Course'} ({course.total_no_hours || course.duration || 'Unknown duration'})
          </div>
          <ProgressBar progress={course.progress || 0} />
          <div className="flex items-center space-x-4 mt-2">
            {showCertificateButton ? (
              <button className="text-white px-4 py-2 rounded-md hover:opacity-90 cursor-pointer" style={{ backgroundColor: '#333A2F' }}>
                View Certificate
              </button>
            ) : (
              <button className="text-white px-4 py-2 rounded-md hover:opacity-90 cursor-pointer" style={{ backgroundColor: '#333A2F' }}>
                {(course.progress || 0) === 100 ? 'Review' : 'Continue Learning'}
              </button>
            )}
            {(course.progress || 0) === 100 && (
              <div className="flex items-center space-x-1 text-green-600">
                <CheckCircle className="h-4 w-4" />
                <span className="text-sm">Completed</span>
              </div>
            )}
          </div>
        </div>
        <button className="p-2 text-gray-400 hover:text-gray-600 cursor-pointer">
          <MoreHorizontal className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
};

const ProgressBar = ({ progress }) => (
  <div className="w-full bg-gray-200 rounded-full h-2">
    <div
      className="h-2 rounded-full transition-all duration-300"
      style={{ width: `${progress}%`, backgroundColor: '#333A2F' }}
    ></div>
  </div>
);

const CourseList = ({ courses, activeTab, setActiveTab, loading, onCourseClick }) => {
  const filteredCourses = courses.filter(course => {
    const progress = course.progress || 0;
    if (activeTab === 'In Progress') return progress >= 0 && progress < 100; // Include newly enrolled courses (0% progress)
    if (activeTab === 'Completed') return progress === 100;
    if (activeTab === 'Certification') return progress === 100;
    return false;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <LoadingSpinner size="default" text="Loading your courses..." />
      </div>
    );
  }

  if (courses.length === 0) {
    return (
      <div className="text-center py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">My Learning</h1>
        <p className="text-gray-600 mb-4">You haven't enrolled in any courses yet.</p>
        <div className="space-x-4">
          <button 
            onClick={() => window.location.href = '/catalog'}
            className="text-white px-6 py-2 rounded-md hover:opacity-90 cursor-pointer"
            style={{ backgroundColor: '#333A2F' }}
          >
            Browse Courses
          </button>
          {/* Development button to create test enrollments */}

        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-4">My Learning</h1>
      <TabNavigation activeTab={activeTab} setActiveTab={setActiveTab} />
      {filteredCourses.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-600">No courses found in this category.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredCourses.map(course => (
            <CourseCard 
              key={course.enrollmentId || course.id} 
              course={course} 
              showCertificateButton={activeTab === 'Certification'} 
              onCourseClick={onCourseClick}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const Recommendations = ({ enrolledCourses, userProgress }) => {
  const navigate = useNavigate();
  const [recommendedCourses, setRecommendedCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Generate recommendations based on user's progress and enrolled courses
  const generateRecommendations = useCallback(async () => {
    try {
      setLoading(true);
      
      // Get all available courses
      const allCourses = await CourseApiService.getAllCourses({ page: 0, size: 200 });
      
      if (!allCourses || allCourses.length === 0) {
        setRecommendedCourses([]);
        return;
      }

      // Filter out courses the user is already enrolled in
      const enrolledCourseIds = enrolledCourses.map(course => course.courseId);
      const availableCourses = allCourses.filter(course => 
        !enrolledCourseIds.includes(course.id)
      );

      // Calculate user's average progress
      const totalProgress = enrolledCourses.reduce((sum, course) => sum + (course.progress || 0), 0);
      const averageProgress = enrolledCourses.length > 0 ? totalProgress / enrolledCourses.length : 0;

      // Generate recommendations based on progress level
      let recommendations = [];
      
      if (averageProgress >= 80) {
        // User is doing well - recommend advanced courses
        recommendations = availableCourses.filter(course => 
          course.level === 'Advanced' || course.difficulty === 'Advanced'
        ).slice(0, 3);
      } else if (averageProgress >= 50) {
        // User is making good progress - recommend intermediate courses
        recommendations = availableCourses.filter(course => 
          course.level === 'Intermediate' || course.difficulty === 'Intermediate'
        ).slice(0, 3);
      } else {
        // User is just starting - recommend beginner courses
        recommendations = availableCourses.filter(course => 
          course.level === 'Beginner' || course.difficulty === 'Beginner'
        ).slice(0, 3);
      }

      // If we don't have enough recommendations based on level, add popular courses
      if (recommendations.length < 3) {
        const popularCourses = availableCourses
          .filter(course => !recommendations.some(rec => rec.id === course.id))
          .slice(0, 3 - recommendations.length);
        recommendations = [...recommendations, ...popularCourses];
      }

      // If still not enough, add any remaining courses
      if (recommendations.length < 3) {
        const remainingCourses = availableCourses
          .filter(course => !recommendations.some(rec => rec.id === course.id))
          .slice(0, 3 - recommendations.length);
        recommendations = [...recommendations, ...remainingCourses];
      }

      setRecommendedCourses(recommendations);
    } catch (error) {
      console.error('Error generating recommendations:', error);
      // Fallback to static recommendations
      setRecommendedCourses(courseData.slice(0, 3));
    } finally {
      setLoading(false);
    }
  }, [enrolledCourses]);

  useEffect(() => {
    generateRecommendations();
  }, [generateRecommendations]);

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6 mt-10">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Recommended for you</h2>
        <div className="flex items-center justify-center py-8">
          <LoadingSpinner size="small" text="Finding recommendations..." />
        </div>
      </div>
    );
  }

  if (recommendedCourses.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6 mt-10">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Recommended for you</h2>
        <p className="text-gray-500 text-center py-4">No recommendations available at the moment.</p>
      </div>
    );
  }

  // Calculate course duration from various possible fields
  const getCourseDuration = (course) => {
    if (course.total_no_hours) return course.total_no_hours;
    if (course.duration) return course.duration;
    if (course.course_content && course.course_content.length > 0) {
      // Calculate total duration from course content
      const totalMinutes = course.course_content.reduce((total, session) => {
        return total + session.content.reduce((sessionTotal, lesson) => {
          if (lesson.duration) {
            const durationStr = lesson.duration;
            const minutes = parseInt(durationStr.split(':')[0]) || 0;
            const seconds = parseInt(durationStr.split(':')[1]) || 0;
            return sessionTotal + minutes + (seconds / 60);
          }
          return sessionTotal;
        }, 0);
      }, 0);
      
      if (totalMinutes > 0) {
        const hours = Math.floor(totalMinutes / 60);
        const minutes = Math.round(totalMinutes % 60);
        return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
      }
    }
    return 'Duration not available';
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 mt-10">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">
        Recommended for you 
        <span className="text-sm font-normal text-gray-500 ml-2">
          (Based on your {Math.round(userProgress)}% average progress)
        </span>
      </h2>
      <div className="space-y-4">
        {recommendedCourses.map((course) => (
          <div key={course.id} className="border rounded-lg p-3 hover:shadow-md cursor-pointer" onClick={() => navigate(`/user/course/${course.id}`)}>
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-gray-900">
                {course.course_name || course.title || `Course ${course.id}`}
              </h3>
              <p className="text-sm text-gray-500">
                {course.instructor?.name || course.instructor_name || 'Unknown Instructor'}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                {course.level || course.difficulty || 'All Levels'} • {getCourseDuration(course)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const MyLearningPage = () => {
  const [activeTab, setActiveTab] = useState('In Progress');
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Get user ID from localStorage (using email as identifier)
  const getUserId = () => {
    // Prefer explicit userId set during login
    const id = localStorage.getItem('userId');
    if (id) {
      console.log('MyLearningPage - Using userId from localStorage:', id);
      return id;
    }
    // Fallback to stored user object if present
    try {
      const user = JSON.parse(localStorage.getItem('user') || 'null');
      if (user?.id) {
        console.log('MyLearningPage - Using userId from user object:', user.id);
        return String(user.id);
      }
    } catch (e) {
      console.error('MyLearningPage - Error parsing user object:', e);
    }
    console.warn('MyLearningPage - No userId found');
    return null;
  };

  const fetchEnrolledCourses = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const userId = getUserId();
      console.log('Fetching enrollments for userId:', userId);
      
      if (!userId) {
        console.error('No userId found in localStorage');
        setError('User ID not found. Please log in again.');
        setEnrolledCourses([]);
        return;
      }
      
      // Fetch enrollments for the user
      const enrollmentsResponse = await EnrollmentApiService.getAllEnrollmentsForUser(userId);
      console.log('Enrollments response:', enrollmentsResponse);
      
      // Initialize with empty array if no enrollments found
      let enrollments = [];
      
      if (enrollmentsResponse?.success && enrollmentsResponse?.enrollments) {
        enrollments = enrollmentsResponse.enrollments;
      } else {
        console.warn('No enrollments found or API returned error:', enrollmentsResponse);
      }
      
      // Fetch course details for each enrollment - only for the current user
      const coursesWithDetails = [];
      
      // Process regular enrollments
      if (Array.isArray(enrollments) && enrollments.length > 0) {
        for (const enrollment of enrollments) {
          try {
            // Check if courseId exists and is valid
            if (!enrollment.courseId) {
              console.error('Missing courseId in enrollment:', enrollment);
              continue;
            }
            
            // Verify this enrollment belongs to the current user
            if (enrollment.userId && enrollment.userId !== userId) {
              console.log('Skipping enrollment that does not belong to current user:', enrollment.enrollmentId, 'userId:', enrollment.userId, 'current userId:', userId);
              continue;
            }
            
            // Use CourseApiService instead of direct fetch to avoid CORS issues
            const courseData = await CourseApiService.getCourseById(enrollment.courseId);
            
            if (courseData) {
              // CourseApiService already transforms the data to a consistent format
              coursesWithDetails.push({
                courseId: enrollment.courseId,
                enrollmentId: enrollment.enrollmentId,
                progress: enrollment.progress || 0,
                enrolledAt: enrollment.enrollmentDate,
                title: courseData.course_name || courseData.title || 'Untitled Course',
                description: courseData.description || courseData.about_course?.complete_description || 'No description available',
                instructor: courseData.instructor?.name || 'Unknown Instructor',
                imageUrl: courseData.image_url || courseData.thumbnail_url || null,
                duration: courseData.duration || 'Unknown',
                level: courseData.level || 'Beginner',
                rating: courseData.rating || 0,
                totalStudents: courseData.total_students || 0,
                price: courseData.price || 0,
                category: courseData.category || 'General'
              });
            }
          } catch (courseError) {
            console.error(`Error fetching course details for enrollment ${enrollment.courseId}:`, courseError);
          }
        }
      }
      
      // Set the enrolled courses - only showing what the user is explicitly enrolled in
      setEnrolledCourses(coursesWithDetails);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching enrolled courses:', error);
      setError('Failed to load your courses. Please try again later.');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnrolledCourses();
  }, []);

  const handleCourseClick = (course) => {
    navigate(`/user/course/${course.courseId}`);
  };

  const handleRetry = () => {
    fetchEnrolledCourses();
  };

  // Helper function to create test enrollments (for development/testing)
  const createTestEnrollments = async (userId) => {
    try {
      // Get some course IDs from the course data
      const testCourses = courseData.slice(0, 3);
      
      for (let i = 0; i < testCourses.length; i++) {
        const course = testCourses[i];
        try {
          await EnrollmentApiService.enrollUserInCourse(userId, course.id);
        } catch (error) {
          console.error(`Failed to enroll in course ${course.id}:`, error.message);
        }
      }
      
      // Refresh the enrollments after creating test data
      setTimeout(() => {
        fetchEnrolledCourses();
      }, 1000);
      
    } catch (error) {
      console.error('Error creating test enrollments:', error);
    }
  };

  if (error) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#EBEDDF' }}>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">My Learning</h1>
            <p className="text-red-600 mb-4">{error}</p>
            <button 
              onClick={handleRetry}
              className="text-white px-6 py-2 rounded-md hover:opacity-90 cursor-pointer"
              style={{ backgroundColor: '#333A2F' }}
            >
              Try Again
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#EBEDDF' }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-25">
          <div className="lg:col-span-2">
            <CourseList 
              courses={enrolledCourses} 
              activeTab={activeTab} 
              setActiveTab={setActiveTab} 
              loading={loading}
              onCourseClick={handleCourseClick}
            />
          </div>
          <div className="lg:col-span-1 self-start mt-[58px]">
            <Recommendations 
              enrolledCourses={enrolledCourses}
              userProgress={enrolledCourses.length > 0 
                ? enrolledCourses.reduce((sum, course) => sum + (course.progress || 0), 0) / enrolledCourses.length 
                : 0
              }
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default MyLearningPage;