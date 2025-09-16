import { ChevronDown, ChevronRight, CheckCircle, FileText, Code, ClipboardCheck } from 'lucide-react';
import { MdOutlineAssignment } from 'react-icons/md';
import { useState } from 'react';

const LessonSidebar = ({
  currentCourse,
  courseContent,
  expandedModule,
  onModuleToggle,
  onLessonSelect,
  getCompletedLessonsCount,
  getTotalLessonsCount,
  getProgressPercentage,
  canGetCertificate,
  showDiscussion,
  setShowDiscussion,
  discussions,
  likedComments,
  handleLike,
  handleReply,
  replyTo,
  replyContent,
  setReplyContent,
  handleReplySubmit,
  newComment,
  setNewComment,
  handleCommentSubmit,
  onLessonCheckboxToggle,
  quizScores,
  quizAttempts,
  assignmentSubmissions,
  showCodingExercise,
  showFeedbackForm,
  setShowFeedbackForm,
  feedbackSubmitted,
  handleDownloadCertificate,
  overallTestPassed,
  enrollmentProgress,
  loadingProgress,
  // New progress persistence props
  localProgress,
  backendProgress,
  finalProgress,
  storedProgress,
  isSyncing,
  progressError,
  onForceRefresh,
  // New feedback props
  currentFeedback,
  isLoadingFeedback,
  handleFeedbackEdit,
  handleFeedbackDelete,
  setActiveTab
}) => {
  // Function to check if a module is completed
  const isModuleCompleted = (module) => {
    return module.lessons.every(lesson => isLessonCompleted(lesson));
  };

  // Function to check if a lesson is completed based on enrollment progress
  const isLessonCompleted = (lesson) => {
    // Check if enrollment progress data exists and is valid
    if (enrollmentProgress && enrollmentProgress.success && enrollmentProgress.enrollment) {
      const overallProgress = enrollmentProgress.enrollment.progress || 0;
      
      // If course is 100% complete, mark all lessons as completed
      if (overallProgress >= 100.0) {
        return true;
      }
      
      // For individual lesson tracking, we need to estimate based on progress
      // This is a simplified approach - in a real app, you'd want to track individual lessons
      const totalLessons = getTotalLessonsCount();
      const completedLessons = Math.round((overallProgress / 100) * totalLessons);
      
      // Get the lesson index to determine if it should be completed
      let lessonIndex = 0;
      let found = false;
      
      // Find the lesson index across all modules
      if (currentCourse && courseContent[currentCourse.id] && courseContent[currentCourse.id].modules) {
        courseContent[currentCourse.id].modules.forEach(module => {
          if (module.lessons && Array.isArray(module.lessons)) {
            module.lessons.forEach(moduleLesson => {
              if (moduleLesson.id === lesson.id) {
                found = true;
              }
              if (!found) {
                lessonIndex++;
              }
            });
          }
        });
      }
      
      // Mark lesson as completed if it's within the completed range
      if (lessonIndex < completedLessons) {
        return true;
      }
    }
    
    // Fallback to lesson.completed property (local state)
    return lesson.completed;
  };

  // Simplified icon mapping for the specific types being used
  const iconMap = {
    pdf: FileText,
    coding: Code,
    'coding-exercise': Code,
    assignment: MdOutlineAssignment,
    quiz: ClipboardCheck,
  };

  // Function to get the appropriate icon for a lesson type
  const getLessonIcon = (lessonType) => {
    const IconComponent = iconMap[lessonType];
    if (IconComponent) {
      return <IconComponent className="w-4 h-4" />;
    }
    // Default fallback for unmapped types
    return <FileText className="w-4 h-4" />;
  };

  // Function to check if lesson type should show checkbox (video types)
  const shouldShowCheckbox = (lessonType) => {
    return ['video', 'demo', 'theory', 'summary'].includes(lessonType);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 h-full flex flex-col">
      <h2 className="text-xl font-semibold mb-4" style={{ color: '#333A2F' }}>Course Content</h2>
      
      {/* Scrollable Course Content with custom scrollbar */}
      <div 
        className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar" 
        style={{ 
          maxHeight: '60vh',
          scrollbarWidth: 'thin',
          scrollbarColor: '#333A2F #EBEDDF'
        }}
      >
        
        {currentCourse && courseContent[currentCourse.id] && courseContent[currentCourse.id].modules && Array.isArray(courseContent[currentCourse.id].modules) && courseContent[currentCourse.id].modules.map(module => (
          <div key={module.id} className="border-b pb-4">
            <div 
              className="flex items-center justify-between cursor-pointer"
              onClick={() => onModuleToggle(module.id)}
            >
              <div className="flex items-center">
                <h3 className="text-lg font-semibold" style={{ color: '#333A2F' }}>
                  {module.title}
                </h3>
                {isModuleCompleted(module) && (
                  <CheckCircle className="w-5 h-5 text-green-600 ml-2" />
                )}
              </div>
              {Array.isArray(expandedModule) ? expandedModule.includes(module.id) : expandedModule === module.id ? (
                <ChevronDown className="w-5 h-5 text-gray-500" />
              ) : (
                <ChevronRight className="w-5 h-5 text-gray-500" />
              )}
            </div>
            {(Array.isArray(expandedModule) ? expandedModule.includes(module.id) : expandedModule === module.id) && (
              <ul className="mt-2 divide-y divide-gray-200 bg-gray-50 rounded-lg overflow-hidden">
                <li className="flex font-semibold px-4 py-2 bg-gray-100 text-gray-700 text-xs uppercase tracking-wider">
                  <span className="flex-1">Lesson</span>
                  <span className="w-20 text-center">Duration</span>
                </li>
                {module.lessons && Array.isArray(module.lessons) && module.lessons.map(lesson => (
                  <li 
                    key={lesson.id} 
                    className={`flex items-center px-4 py-3 text-sm transition-colors ${lesson.type === 'test' || lesson.type === 'final-test' ? 'font-semibold' : ''}`}
                    style={{ borderBottom: '1px solid #f1f1f1' }}
                  >
                    <span className="flex items-center flex-1" style={{ color: '#333A2F' }}>
                      {shouldShowCheckbox(lesson.type) ? (
                        <div
                          className="custom-checkbox w-5 h-5 p-0 border rounded flex items-center justify-center cursor-pointer transition-all duration-200 mr-2"
                          style={{
                            backgroundColor: isLessonCompleted(lesson) ? '#333A2F' : 'white',
                            borderColor: isLessonCompleted(lesson) ? '#333A2F' : '#d1d5db',
                            borderWidth: '2px',
                            minWidth: '20px',
                            minHeight: '20px',
                            maxWidth: '20px',
                            maxHeight: '20px'
                          }}
                          onClick={() => onLessonCheckboxToggle(module.id, lesson.id)}
                        >
                          {isLessonCompleted(lesson) && (
                            <svg
                              className="text-white text-xs font-bold w-3 h-3"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          )}
                        </div>
                      ) : (lesson.type === 'quiz' || lesson.type === 'assignment' || lesson.type === 'coding-exercise') && isLessonCompleted(lesson) ? (
                        <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                      ) : (
                        <span className="mr-2 inline-flex items-center px-2 py-1 rounded bg-blue-100 text-blue-700 text-xs font-bold">
                          {getLessonIcon(lesson.type)}
                        </span>
                      )}
                      <span
                        onClick={() => onLessonSelect(lesson)}
                        style={{ cursor: 'pointer' }}
                        className="hover:text-green-600 transition-colors"
                      >
                        {lesson.title}
                      </span>
                      {lesson.type === 'quiz' && quizScores && quizScores[lesson.id] && (
                        <span className="ml-2 text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                          {isNaN(quizScores[lesson.id]) ? 0 : Math.round(quizScores[lesson.id])}%
                        </span>
                      )}
                      {lesson.type === 'assignment' && assignmentSubmissions && assignmentSubmissions[lesson.id] && (
                        <span className="ml-2 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                          Submitted
                        </span>
                      )}
                      {lesson.type === 'coding-exercise' && isLessonCompleted(lesson) && (
                        <span className="ml-2 text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded">
                          Completed
                        </span>
                      )}
                    </span>
                    <span className="w-20 text-center text-xs text-gray-500">{lesson.duration}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
        
        {/* Loading state */}
        {currentCourse && (!courseContent[currentCourse.id] || !courseContent[currentCourse.id].modules) && (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: '#333A2F' }}></div>
            <span className="ml-3 text-gray-600">Loading course content...</span>
          </div>
        )}
        
        {/* Empty state */}
        {currentCourse && courseContent[currentCourse.id] && courseContent[currentCourse.id].modules && courseContent[currentCourse.id].modules.length === 0 && (
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-600">No course content available yet.</p>
            </div>
          </div>
        )}
      </div>

      {/* Fixed Bottom Section */}
      <div className="mt-6 pt-4 border-t">
        {/* Course Progress */}
        <div className="mb-6">
                     <h3 className="text-lg font-semibold mb-2" style={{ color: '#333A2F' }}>Progress</h3>
          {loadingProgress || isSyncing ? (
            <div className="flex items-center justify-center py-4">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2" style={{ borderColor: '#333A2F' }}></div>
              <span className="ml-2 text-sm text-gray-600">
                {isSyncing ? 'Syncing progress...' : 'Loading progress...'}
              </span>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">
                  {getCompletedLessonsCount()} of {getTotalLessonsCount()} lessons completed
                </span>
                <span className="text-sm font-bold" style={{ color: '#333A2F' }}>
                  {finalProgress}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className="h-3 rounded-full transition-all duration-500 ease-in-out"
                  style={{ 
                    width: `${Math.max(0, Math.min(100, finalProgress))}%`,
                    backgroundColor: '#333A2F'
                  }}
                ></div>
              </div>

              {/* Error display */}
              {progressError && (
                <div className="mt-2 text-xs text-red-500">
                  Error: {progressError.message}
                </div>
              )}
            </>
          )}
        </div>
        
        {/* Certificate Section */}
        <div>
          <h3 className="text-lg font-semibold mb-2" style={{ color: '#333A2F' }}>Certificate of Completion</h3>
          <p className="text-sm text-gray-600 mb-4">
            Complete all lessons, pass the final assessment, and submit feedback to earn your certificate.
          </p>
          
          {/* Feedback Button */}
          {(() => {
            const progress = getProgressPercentage();
            // Check if there's a final test in the course
            const hasFinalTest = currentCourse && (currentCourse.courseSession || currentCourse.course_content)?.some(session => 
              session.content?.some(content => content.type === 'final-test')
            );
            // Show feedback button if rounded progress is 100 and either no final test exists OR final test is passed
            const shouldShow = Math.round(progress) >= 100 && (!hasFinalTest || overallTestPassed);
            
            if (!shouldShow) return null;
            
            // Only show submit feedback button if feedback hasn't been submitted yet
            if (!feedbackSubmitted) {
              return (
                <button 
                  onClick={() => setShowFeedbackForm(true)}
                  className="w-full py-3 px-6 rounded-lg text-white font-semibold mb-3"
                  style={{ backgroundColor: '#333A2F' }}
                >
                  Submit Feedback to Get Certificate
                </button>
              );
            }
            
            return null;
          })()}
          
          {/* Certificate Download */}
          {canGetCertificate() ? (
            <button 
              onClick={handleDownloadCertificate}
              className="w-full py-3 px-6 rounded-lg text-white font-semibold"
              style={{ backgroundColor: '#333A2F' }}
            >
              Download Certificate
            </button>
          ) : (
            <button 
              className="w-full py-3 px-6 rounded-lg text-white font-semibold opacity-50 cursor-not-allowed"
              disabled
            >
              {getProgressPercentage() === 100 && overallTestPassed && !feedbackSubmitted 
                ? 'Submit Feedback to Download' 
                : 'Complete Course to Download'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default LessonSidebar;