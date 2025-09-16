// import { useState, useRef, useEffect } from "react";
// import { useParams, useNavigate } from "react-router-dom";
// import {
//   Play,
//   Pause,
//   Volume2,
//   VolumeX,
//   Maximize,
//   CheckCircle,
//   Clock,
//   BookOpen,
//   Award,
//   MessageCircle,
//   ThumbsUp,
//   Reply,
//   Send,
//   ChevronDown,
//   ChevronRight,
//   Star,
//   Users,
//   Calendar,
//   FileText,
//   Info,
//   Bell,
//   MessageSquare,
//   User,
//   Target,
//   Code,
//   ClipboardCheck,
// } from "lucide-react";
// import { MdOutlineAssignment } from "react-icons/md";
// import VideoPlayer from "./components/VideoPlayer";
// import LessonSidebar from "./components/LessonSidebar";
// import TabNavigation from "./components/TabNavigation";
// import TestContent from "./components/TestContent";
// import CourseList from "./components/CourseList";
// import LessonInfo from "./components/LessonInfo";
// import NotesTab from "./components/NotesTab";
// import DiscussionTab from "./components/DiscussionTab";
// import AnnouncementsTab from "./components/AnnouncementsTab";
// import QATab from "./components/QATab";
// import Quiz from "../quiz/Quiz";
// import AssignmentForm from "../quiz/AssignmentForm";
// import AssignmentReview from "../quiz/AssignmentReview";
// import CodeEditor from "../quiz/CodeEditor";
// import CourseFeedbackForm from "./components/CourseFeedbackForm";

// import EnrollmentApiService from "../services/enrollmentApi";
// import {
//   useCheckEnrollment,
//   useUpdateProgressByLessonCompletion,
//   useUpdateProgressByTestCompletion,
// } from "../hooks/useEnrollmentApi";
// import { useCourseById, useAllCourses } from "../hooks/useCourseApi";
// import { useProgressPersistence } from "../hooks/useProgressPersistence";
// import LoadingSpinner from "../components/LoadingSpinner";

// const Dashboard = () => {
//   const { id } = useParams();
//   const navigate = useNavigate();

//   // Get current user ID (you'll need to implement this based on your auth system)
//   const currentUserId = localStorage.getItem("userId") || "1"; // Temporary fallback

//   // Helper function for formatting time
//   const formatTime = (time) => {
//     if (typeof time !== "number" || isNaN(time)) {
//       return "0:00";
//     }
//     const minutes = Math.floor(time / 60);
//     const seconds = Math.floor(time % 60);
//     return `${minutes}:${seconds.toString().padStart(2, "0")}`;
//   };

//   // ===============================
//   // ALL HOOKS MUST BE CALLED HERE - BEFORE ANY CONDITIONAL RETURNS
//   // ===============================

//   // API Hooks
//   const {
//     data: course,
//     isLoading: courseLoading,
//     error: courseError,
//   } = useCourseById(id);
//   const { data: allCourses, isLoading: allCoursesLoading } = useAllCourses();
//   const { data: enrollmentData, isLoading: checkingEnrollment } =
//     useCheckEnrollment(currentUserId, id);
//   const updateProgressByLessonMutation = useUpdateProgressByLessonCompletion();
//   const updateProgressByTestMutation = useUpdateProgressByTestCompletion();

//   // ALL STATE HOOKS
//   const [currentCourse, setCurrentCourse] = useState(course || {});
//   const [currentLesson, setCurrentLesson] = useState(null);
//   const [isPlaying, setIsPlaying] = useState(false);
//   const [isMuted, setIsMuted] = useState(false);
//   const [currentTime, setCurrentTime] = useState(0);
//   const [duration, setDuration] = useState(0);
//   const [volume, setVolume] = useState(1);
//   const [showDiscussion, setShowDiscussion] = useState(false);
//   const [expandedModule, setExpandedModule] = useState([]);
//   const [newComment, setNewComment] = useState("");
//   const [discussions, setDiscussions] = useState([]);
//   const [activeTab, setActiveTab] = useState("overview");
//   const [replyTo, setReplyTo] = useState(null);
//   const [replyContent, setReplyContent] = useState("");
//   const [likedComments, setLikedComments] = useState(new Set());
//   const [courseContent, setCourseContent] = useState({});
//   const [overallTestPassed, setOverallTestPassed] = useState(false);
//   const [notes, setNotes] = useState([]);
//   const [newNote, setNewNote] = useState("");
//   const [quizAttempts, setQuizAttempts] = useState({});
//   const [quizScores, setQuizScores] = useState({});
//   const [assignmentSubmissions, setAssignmentSubmissions] = useState({});
//   const [showAssignmentReview, setShowAssignmentReview] = useState(false);
//   const [showCodingExercise, setShowCodingExercise] = useState(false);
//   const [showFeedbackForm, setShowFeedbackForm] = useState(false);
//   const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
//   const [courseFeedback, setCourseFeedback] = useState({});
//   const [enrollmentId, setEnrollmentId] = useState(null);
//   const [currentFeedback, setCurrentFeedback] = useState(null);
//   const [isLoadingFeedback, setIsLoadingFeedback] = useState(false);
//   const [isUpdatingFeedback, setIsUpdatingFeedback] = useState(false);

//   // Progress Persistence Hook - Call this after state initialization
//   console.log(currentCourse);
//   const {
//     localProgress,
//     backendProgress,
//     finalProgress,
//     storedProgress,
//     loadingProgress,
//     isSyncing,
//     progressError,
//     syncProgressWithBackend,
//     updateLessonCompletion,
//     forceRefreshProgress,
//     refetchProgress,
//     testProgressPersistence,
//     enrollmentProgress,
//   } = useProgressPersistence(
//     currentUserId,
//     id,
//     courseContent?.[currentCourse?.id] || {}
//   );

//   // Load enrollment and feedback data when course changes
//   useEffect(() => {
//     if (currentCourse.id && currentUserId) {
//       loadEnrollmentAndFeedback();
//     }
//   }, [currentCourse.id, currentUserId]);

//   const [isQuizLoading, setIsQuizLoading] = useState(false);

//   // Add this function after your other handler functions in Dashboard component
//   const handleStartQuiz = (lessonId) => {
//     console.log("Starting quiz for lesson:", lessonId);

//     // Find the quiz lesson across all modules/sessions
//     const sessions =
//       currentCourse.courseSession || currentCourse.course_content;
//     let quizLesson = null;

//     if (!sessions) {
//       alert("No course content available");
//       return;
//     }

//     // Search through all sessions/modules for the specific lesson
//     for (const session of sessions) {
//       if (session.content && Array.isArray(session.content)) {
//         quizLesson = session.content.find(
//           (content) => content.id === lessonId && content.type === "quiz"
//         );
//         if (quizLesson) break;
//       }
//     }

//     // Validation checks
//     if (!quizLesson) {
//       alert("Quiz not found in course content");
//       console.error("Quiz not found for lesson ID:", lessonId);
//       return;
//     }

//     if (!quizLesson.quiz_config) {
//       alert("Quiz configuration not available for this lesson");
//       console.error("No quiz_config found for lesson:", quizLesson);
//       return;
//     }

//     if (
//       !quizLesson.quiz_config.questions ||
//       quizLesson.quiz_config.questions.length === 0
//     ) {
//       alert("This quiz has no questions available");
//       console.error("No questions in quiz_config:", quizLesson.quiz_config);
//       return;
//     }

//     // Process quiz data to match the expected format
//     const processedQuizData = {
//       ...quizLesson.quiz_config,
//       questions: quizLesson.quiz_config.questions.map((q) => ({
//         question: q.question,
//         type: q.type || "multiple-choice",
//         options: q.options.map((option, index) => ({
//           text: option,
//           correct: q.correct === index,
//         })),
//         correct: q.correct,
//         correctCheckbox: q.correctCheckbox || [],
//       })),
//     };

//     console.log("Processed quiz data:", processedQuizData);

//     // Navigate with the processed quiz data
//     navigate(`/user/course/${id}/quiz/${lessonId}`, {
//       state: {
//         quizData: processedQuizData,
//         lessonInfo: {
//           title: quizLesson.title,
//           description: quizLesson.description,
//           duration: quizLesson.duration,
//           lessonId: lessonId,
//           courseId: id,
//           courseName: currentCourse.course_name,
//         },
//       },
//     });
//   };
//   // Track if enrollment check has been attempted to prevent infinite loops
//   const [enrollmentCheckAttempted, setEnrollmentCheckAttempted] =
//     useState(false);

//   const loadEnrollmentAndFeedback = async () => {
//     try {
//       // Prevent multiple calls in the same session
//       if (enrollmentCheckAttempted) return;
//       setEnrollmentCheckAttempted(true);
//       setIsLoadingFeedback(true);

//       // Get enrollment data
//       let enrollmentResponse = await EnrollmentApiService.getEnrollmentProgress(
//         currentUserId,
//         currentCourse.id
//       );

//       // Auto-enroll if not found for brand-new users
//       if (!enrollmentResponse?.success || !enrollmentResponse?.enrollment) {
//         try {
//           const enrollResult = await EnrollmentApiService.safeEnrollUser(
//             currentUserId,
//             currentCourse.id
//           );
//           if (enrollResult?.success) {
//             // Update local enrolled state for UI consistency
//             try {
//               const stored = JSON.parse(
//                 localStorage.getItem("enrolledCourses") || "{}"
//               );
//               stored[currentCourse.id] = true;
//               localStorage.setItem("enrolledCourses", JSON.stringify(stored));
//               window.dispatchEvent(new Event("storage"));
//             } catch {}
//             // Re-fetch progress after enrollment
//             enrollmentResponse =
//               await EnrollmentApiService.getEnrollmentProgress(
//                 currentUserId,
//                 currentCourse.id
//               );
//           }
//         } catch (autoErr) {
//           // Even if auto-enroll fails, try to get enrollment progress one more time
//           // in case the user is already enrolled but the initial check failed
//           try {
//             enrollmentResponse =
//               await EnrollmentApiService.getEnrollmentProgress(
//                 currentUserId,
//                 currentCourse.id
//               );
//           } catch (retryErr) {
//             // Continue with the flow even if retry fails
//           }
//         }
//       }

//       if (enrollmentResponse?.success && enrollmentResponse?.enrollment) {
//         const enrollment = enrollmentResponse.enrollment;
//         setEnrollmentId(enrollment.enrollmentId);

//         // Check if feedback exists
//         if (enrollment.hasFeedback) {
//           try {
//             const feedbackResponse = await EnrollmentApiService.getFeedback(
//               enrollment.enrollmentId
//             );

//             if (feedbackResponse.success && feedbackResponse.enrollment) {
//               setCurrentFeedback(feedbackResponse.enrollment);
//               setFeedbackSubmitted(true);
//             }
//           } catch (feedbackError) {
//             // Don't fail the entire function if feedback loading fails
//           }
//         }
//       }
//     } catch (error) {
//       // If enrollment doesn't exist, we'll handle it when user tries to submit feedback
//     } finally {
//       setIsLoadingFeedback(false);
//     }
//   };

//   // Refs
//   const videoRef = useRef(null);

//   // ===============================
//   // ALL EFFECTS MUST BE CALLED HERE
//   // ===============================

//   // Update currentCourse when course data changes
//   useEffect(() => {
//     if (course) {
//       setCurrentCourse(course);
//     }
//   }, [course]);

//   // Initialize course content from backend course data - support both structures
//   useEffect(() => {
//     const sessions = course?.courseSession || course?.course_content;
//     if (course && sessions) {
//       const contentMap = {};
//       contentMap[course.id] = {
//         modules: sessions.map((session, index) => ({
//           id: index + 1,
//           title: session.session || `Module ${index + 1}`,
//           lessons: (session.content || []).map((content, contentIndex) => ({
//             id: content.id,
//             title: content.title,
//             duration: content.duration,
//             completed: false,
//             videoUrl: content.url || null,
//             type: content.type || "video",
//             description: content.description,
//           })),
//         })),
//       };
//       setCourseContent(contentMap);
//     }
//   }, [course]);

//   // Load completion data from localStorage and enrollment progress
//   useEffect(() => {
//     if (course) {
//       // Load quiz results
//       const quizResults = JSON.parse(
//         localStorage.getItem("quizResults") || "{}"
//       );
//       const newQuizScores = {};
//       const newQuizAttempts = {};

//       Object.keys(quizResults).forEach((lessonId) => {
//         const result = quizResults[lessonId];
//         newQuizScores[lessonId] = result.score;
//         newQuizAttempts[lessonId] = 1; // Assuming one attempt per quiz
//       });

//       setQuizScores(newQuizScores);
//       setQuizAttempts(newQuizAttempts);

//       // Load assignment submissions
//       const assignments = JSON.parse(
//         localStorage.getItem("assignmentSubmissions") || "{}"
//       );
//       setAssignmentSubmissions(assignments);

//       // Load coding exercise results
//       const codingResults = JSON.parse(
//         localStorage.getItem("codingResults") || "{}"
//       );

//       // Load feedback data
//       const feedbackData = JSON.parse(
//         localStorage.getItem("courseFeedback") || "{}"
//       );
//       setCourseFeedback(feedbackData);
//       setFeedbackSubmitted(feedbackData[course?.id] ? true : false);

//       // Check if final test is completed
//       const sessions = course.courseSession || course.course_content;
//       if (sessions) {
//         let finalTestCompleted = false;
//         sessions.forEach((session) => {
//           session.content.forEach((content) => {
//             if (
//               content.type === "final-test" &&
//               quizResults[content.id]?.passed
//             ) {
//               finalTestCompleted = true;
//             }
//           });
//         });
//         setOverallTestPassed(finalTestCompleted);
//       }

//       // Mark completed lessons based on enrollment progress
//       setCourseContent((prev) => {
//         const newContent = { ...prev };
//         const courseId = course.id;

//         if (
//           newContent[courseId] &&
//           newContent[courseId].modules &&
//           Array.isArray(newContent[courseId].modules)
//         ) {
//           newContent[courseId].modules.forEach((module) => {
//             if (module.lessons && Array.isArray(module.lessons)) {
//               module.lessons.forEach((lesson) => {
//                 // Note: Enrollment service doesn't track individual lesson completion
//                 // It only tracks overall progress percentage

//                 // Fallback to localStorage data
//                 if (lesson.type === "quiz" && quizResults[lesson.id]?.passed) {
//                   lesson.completed = true;
//                 } else if (
//                   lesson.type === "assignment" &&
//                   assignments[lesson.id]
//                 ) {
//                   lesson.completed = true;
//                 } else if (
//                   lesson.type === "coding-exercise" &&
//                   codingResults[lesson.id]?.passed
//                 ) {
//                   lesson.completed = true;
//                 }
//               });
//             }
//           });
//         }

//         return newContent;
//       });
//     }
//   }, [course, enrollmentProgress]);

//   // Automatically set currentLesson to the first lesson of the first module
//   useEffect(() => {
//     if (!currentLesson && currentCourse) {
//       const sessions =
//         currentCourse.courseSession || currentCourse.course_content;
//       if (sessions && sessions.length > 0) {
//         const firstModule = sessions[0];
//         if (
//           firstModule &&
//           firstModule.content &&
//           firstModule.content.length > 0
//         ) {
//           const firstContent = firstModule.content[0];
//           setCurrentLesson({
//             ...firstContent,
//             videoUrl: firstContent.url || null,
//             type: firstContent.type || "video",
//           });
//         }
//       }
//     }
//   }, [currentLesson, currentCourse]);

//   // Force refresh progress when component mounts and when dependencies change
//   useEffect(() => {
//     if (currentUserId && id) {
//       forceRefreshProgress();
//     }
//   }, [currentUserId, id]);

//   // Define getProgressPercentage function before it's used
//   const getProgressPercentage = () => {
//     // Use the final progress from the persistence hook
//     return finalProgress;
//   };

//   // Define helper functions before they're used in useEffect
//   const getCompletedLessonsCount = () => {
//     // Fallback to local state since enrollment doesn't track individual lesson completion
//     if (
//       !currentCourse ||
//       !courseContent[currentCourse.id] ||
//       !courseContent[currentCourse.id].modules
//     )
//       return 0;

//     let completed = 0;
//     courseContent[currentCourse.id].modules.forEach((module) => {
//       if (module.lessons && Array.isArray(module.lessons)) {
//         module.lessons.forEach((lesson) => {
//           if (lesson.completed) completed++;
//         });
//       }
//     });
//     return completed;
//   };

//   const getTotalLessonsCount = () => {
//     if (
//       !currentCourse ||
//       !courseContent[currentCourse.id] ||
//       !courseContent[currentCourse.id].modules
//     )
//       return 0;

//     let total = 0;
//     courseContent[currentCourse.id].modules.forEach((module) => {
//       if (module.lessons && Array.isArray(module.lessons)) {
//         total += module.lessons.length;
//       }
//     });
//     return total;
//   };

//   // Sync local lesson completion status with backend progress
//   useEffect(() => {
//     if (
//       enrollmentProgress &&
//       enrollmentProgress.success &&
//       enrollmentProgress.enrollment &&
//       enrollmentProgress.enrollment.progress !== undefined &&
//       course
//     ) {
//       const backendProgress = enrollmentProgress.enrollment.progress;
//       const totalLessons = getTotalLessonsCount();
//       const completedLessons = Math.round(
//         (backendProgress / 100) * totalLessons
//       );

//       // Update local lesson completion status based on backend progress
//       setCourseContent((prev) => {
//         const newContent = { ...prev };
//         const courseId = course.id;

//         if (newContent[courseId] && newContent[courseId].modules) {
//           let lessonIndex = 0;

//           newContent[courseId] = {
//             ...newContent[courseId],
//             modules: newContent[courseId].modules.map((module) => {
//               return {
//                 ...module,
//                 lessons: module.lessons.map((lesson) => {
//                   const shouldBeCompleted = lessonIndex < completedLessons;
//                   lessonIndex++;

//                   return {
//                     ...lesson,
//                     completed: shouldBeCompleted,
//                   };
//                 }),
//               };
//             }),
//           };
//         }

//         return newContent;
//       });
//     }
//   }, [enrollmentProgress, course]);

//   // ===============================
//   // CONDITIONAL RETURNS CAN NOW HAPPEN SAFELY AFTER ALL HOOKS
//   // ===============================

//   // Show loading state while fetching course
//   if (courseLoading) {
//     return (
//       <div
//         className="min-h-screen flex items-center justify-center"
//         style={{ backgroundColor: "#EBEDDF" }}
//       >
//         <div className="text-center">
//           <LoadingSpinner size="large" text="Loading course..." />
//         </div>
//       </div>
//     );
//   }

//   // Show error state if course fetch failed
//   if (courseError) {
//     return (
//       <div className="text-center p-6 text-gray-700">
//         <h2 className="text-xl font-bold mb-4">Error Loading Course</h2>
//         <p className="mb-4">Error: {courseError.message}</p>
//         <p className="mb-4">Course ID: {id}</p>
//         <button
//           onClick={() => navigate("/catalog")}
//           className="bg-[#333A2F] text-white px-6 py-2 rounded-lg hover:bg-[#2a3028] transition-colors"
//         >
//           Go to Catalog
//         </button>
//       </div>
//     );
//   }

//   // If course not found, show message with available courses
//   if (!course) {
//     return (
//       <div className="text-center p-6 text-gray-700">
//         <h2 className="text-xl font-bold mb-4">Course Not Found</h2>
//         <p className="mb-4">
//           The course with ID "{id}" was not found in the database.
//         </p>

//         {!allCoursesLoading && allCourses && allCourses.length > 0 && (
//           <div className="mb-6 p-4 bg-gray-100 rounded-lg">
//             <h3 className="font-semibold mb-2">
//               Available Courses in Database:
//             </h3>
//             <div className="text-left max-h-60 overflow-y-auto">
//               {allCourses.map((availableCourse, index) => (
//                 <div
//                   key={availableCourse.id}
//                   className="mb-2 p-2 bg-white rounded border"
//                 >
//                   <p>
//                     <strong>ID:</strong> {availableCourse.id}
//                   </p>
//                   <p>
//                     <strong>Name:</strong>{" "}
//                     {availableCourse.course_name || "N/A"}
//                   </p>
//                   <p>
//                     <strong>Course Sessions:</strong>{" "}
//                     {availableCourse.courseSession
//                       ? availableCourse.courseSession.length
//                       : 0}
//                   </p>
//                   <p>
//                     <strong>Course Content:</strong>{" "}
//                     {availableCourse.course_content
//                       ? availableCourse.course_content.length
//                       : 0}
//                   </p>
//                   <button
//                     onClick={() =>
//                       navigate(`/user/course/${availableCourse.id}`)
//                     }
//                     className="mt-2 px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
//                   >
//                     View This Course
//                   </button>
//                 </div>
//               ))}
//             </div>
//           </div>
//         )}

//         <button
//           onClick={() => navigate("/catalog")}
//           className="bg-[#333A2F] text-white px-6 py-2 rounded-lg hover:bg-[#2a3028] transition-colors"
//         >
//           Go to Catalog
//         </button>
//       </div>
//     );
//   }

//   // Check if course has content - support both courseSession and course_content
//   const courseSessions = course.courseSession || course.course_content;
//   const hasContent = courseSessions && courseSessions.length > 0;

//   if (!hasContent) {
//     return (
//       <div className="text-center p-6 text-gray-700">
//         <h2 className="text-xl font-bold mb-4">No Course Content</h2>
//         <p className="mb-4">This course doesn't have any content yet.</p>

//         {/* Available Courses Section */}
//         {!allCoursesLoading && allCourses && allCourses.length > 0 && (
//           <div className="mb-6 p-4 bg-blue-50 rounded-lg">
//             <h3 className="font-semibold mb-2 text-blue-800">
//               Available Courses with Content:
//             </h3>
//             <div className="text-left max-h-60 overflow-y-auto">
//               {allCourses
//                 .filter(
//                   (c) =>
//                     (c.courseSession && c.courseSession.length > 0) ||
//                     (c.course_content && c.course_content.length > 0)
//                 )
//                 .map((availableCourse, index) => (
//                   <div
//                     key={availableCourse.id}
//                     className="mb-2 p-2 bg-white rounded border"
//                   >
//                     <p>
//                       <strong>ID:</strong> {availableCourse.id}
//                     </p>
//                     <p>
//                       <strong>Name:</strong>{" "}
//                       {availableCourse.course_name || "N/A"}
//                     </p>
//                     <p>
//                       <strong>Course Sessions:</strong>{" "}
//                       {availableCourse.courseSession
//                         ? availableCourse.courseSession.length
//                         : 0}
//                     </p>
//                     <p>
//                       <strong>Course Content:</strong>{" "}
//                       {availableCourse.course_content
//                         ? availableCourse.course_content.length
//                         : 0}
//                     </p>
//                     <p>
//                       <strong>First Session Content:</strong>{" "}
//                       {availableCourse.courseSession?.[0]?.content?.length ||
//                         availableCourse.course_content?.[0]?.content?.length ||
//                         0}{" "}
//                       items
//                     </p>
//                     <button
//                       onClick={() =>
//                         navigate(`/user/course/${availableCourse.id}`)
//                       }
//                       className="mt-2 px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
//                     >
//                       View This Course
//                     </button>
//                   </div>
//                 ))}
//             </div>
//           </div>
//         )}

//         {/* Troubleshooting Section */}
//         <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
//           <h3 className="font-semibold mb-2 text-red-800">
//             🔧 Troubleshooting Guide
//           </h3>
//           <div className="text-sm text-red-700 space-y-2">
//             <p>
//               <strong>Common Issues:</strong>
//             </p>
//             <ul className="list-disc list-inside space-y-1 ml-4">
//               <li>
//                 <strong>Course doesn't exist:</strong> The ID might not be in
//                 your database
//               </li>
//               <li>
//                 <strong>Backend not running:</strong> Make sure your course
//                 service is running on port 8080
//               </li>
//               <li>
//                 <strong>No course content:</strong> The course exists but has no
//                 courseSession/course_content data
//               </li>
//               <li>
//                 <strong>Database empty:</strong> You might need to add some
//                 sample courses to your database
//               </li>
//             </ul>
//             <p className="mt-2">
//               <strong>Next Steps:</strong>
//             </p>
//             <ul className="list-disc list-inside space-y-1 ml-4">
//               <li>Check the console logs for detailed debugging information</li>
//               <li>
//                 Look at the "Available Courses" section above to see what
//                 courses exist
//               </li>
//               <li>
//                 Click on any available course to test with a course that
//                 actually exists
//               </li>
//               <li>Verify your backend services are running properly</li>
//             </ul>
//           </div>
//         </div>

//         <button
//           onClick={() => navigate("/catalog")}
//           className="bg-[#333A2F] text-white px-6 py-2 rounded-lg hover:bg-[#2a3028] transition-colors"
//         >
//           Go to Catalog
//         </button>
//       </div>
//     );
//   }

//   // Check if user is enrolled
//   // First check if we have enrollment data from the hook

//   if (!checkingEnrollment && !enrollmentData?.enrolled) {
//     // If not enrolled according to the hook, check localStorage as a fallback
//     const storedEnrollments = JSON.parse(
//       localStorage.getItem("enrolledCourses") || "{}"
//     );
//     const isEnrolledLocally = storedEnrollments[id];

//     // If locally enrolled but backend doesn't show it, try to auto-enroll

//     // Only show not enrolled message if both backend and local storage indicate not enrolled
//     if (!isEnrolledLocally) {
//       return (
//         <div className="text-center p-6">
//           <div className="max-w-md mx-auto bg-white rounded-xl shadow-lg p-6">
//             <h2 className="text-xl font-bold text-[#333A2F] mb-4">
//               Not Enrolled
//             </h2>
//             <p className="text-gray-600 mb-4">
//               You need to enroll in this course to access the content.
//             </p>
//             <button
//               onClick={() => navigate("/catalog")}
//               className="bg-[#333A2F] text-white px-6 py-2 rounded-lg hover:bg-[#2a3028] transition-colors"
//             >
//               Go to Catalog
//             </button>
//           </div>
//         </div>
//       );
//     }
//   }

//   // ===============================
//   // HELPER FUNCTIONS
//   // ===============================

//   const handleCourseSelect = (course) => {
//     setCurrentCourse(course);
//     // Set first lesson from the selected course
//     const sessions = course.courseSession || course.course_content;
//     if (sessions && sessions.length > 0) {
//       const firstModule = sessions[0];
//       if (firstModule.content?.length > 0) {
//         const firstContent = firstModule.content[0];
//         setCurrentLesson({
//           ...firstContent,
//           videoUrl: firstContent.url || null,
//           type: firstContent.type || "video",
//         });
//       }
//     }
//   };

//   // Removed formatTime function from here - will be moved inside the component

//   const handleLessonSelect = (lesson) => {
//     setCurrentLesson(lesson);
//     setIsPlaying(false);
//     setCurrentTime(0);
//   };

//   const toggleLessonCompletion = async (lessonId) => {
//     // Find the lesson first to get its current state
//     const lesson = courseContent[currentCourse.id]?.modules
//       .flatMap((module) => module.lessons)
//       .find((lesson) => lesson.id === lessonId);

//     if (!lesson) {
//       return;
//     }

//     const newCompletedState = !lesson.completed;
//     const totalLessons = getTotalLessonsCount();
//     const lessonWeight = totalLessons > 0 ? 100 / totalLessons : 0; // Calculate weight based on total lessons

//     // Update local state immediately for better UX
//     setCourseContent((prev) => {
//       const newContent = { ...prev };
//       const courseId = currentCourse.id;

//       if (
//         newContent[courseId] &&
//         newContent[courseId].modules &&
//         Array.isArray(newContent[courseId].modules)
//       ) {
//         newContent[courseId].modules.forEach((module) => {
//           if (module.lessons && Array.isArray(module.lessons)) {
//             module.lessons.forEach((lesson) => {
//               if (lesson.id === lessonId) {
//                 lesson.completed = newCompletedState;
//               }
//             });
//           }
//         });
//       }

//       return newContent;
//     });

//     // Update progress in enrollment service using the new hook
//     try {
//       const result = await updateLessonCompletion(
//         lessonId,
//         newCompletedState,
//         lessonWeight,
//         lesson.type
//       );

//       // The hook will automatically handle cache invalidation and refetching
//     } catch (error) {
//       // Revert local state if API call failed
//       setCourseContent((prev) => {
//         const newContent = { ...prev };
//         const courseId = currentCourse.id;

//         if (
//           newContent[courseId] &&
//           newContent[courseId].modules &&
//           Array.isArray(newContent[courseId].modules)
//         ) {
//           newContent[courseId].modules.forEach((module) => {
//             if (module.lessons && Array.isArray(module.lessons)) {
//               module.lessons.forEach((lesson) => {
//                 if (lesson.id === lessonId) {
//                   lesson.completed = !newCompletedState; // Revert to original state
//                 }
//               });
//             }
//           });
//         }

//         return newContent;
//       });

//       // Show error message to user
//       alert("Failed to update progress. Please try again.");
//     }
//   };

//   const handlePlayPause = () => {
//     if (videoRef.current) {
//       if (isPlaying) {
//         videoRef.current.pause();
//       } else {
//         videoRef.current.play();
//       }
//       setIsPlaying(!isPlaying);
//     }
//   };

//   const handleMute = () => {
//     if (videoRef.current) {
//       videoRef.current.muted = !isMuted;
//       setIsMuted(!isMuted);
//     }
//   };

//   const handleVolumeChange = (e) => {
//     const newVolume = parseFloat(e.target.value);
//     setVolume(newVolume);
//     if (videoRef.current) {
//       videoRef.current.volume = newVolume;
//     }
//   };

//   const handleTimeUpdate = () => {
//     if (videoRef.current) {
//       setCurrentTime(videoRef.current.currentTime);
//     }
//   };

//   const handleLoadedMetadata = () => {
//     if (videoRef.current) {
//       setDuration(videoRef.current.duration);
//     }
//   };

//   const handleVideoEnded = () => {
//     setIsPlaying(false);
//     if (currentLesson && !currentLesson.completed) {
//       toggleLessonCompletion(currentLesson.id);
//     }
//   };

//   const handleSeek = (e) => {
//     if (videoRef.current) {
//       const newTime = (e.target.value / 100) * duration;
//       videoRef.current.currentTime = newTime;
//       setCurrentTime(newTime);
//     }
//   };

//   const handleModuleToggle = (moduleId) => {
//     setExpandedModule((prev) =>
//       prev.includes(moduleId)
//         ? prev.filter((id) => id !== moduleId)
//         : [...prev, moduleId]
//     );
//   };

//   const handleCommentSubmit = () => {
//     if (newComment.trim()) {
//       const newDiscussion = {
//         id: Date.now(),
//         user: "You",
//         avatar: "https://via.placeholder.com/40x40?text=U",
//         content: newComment,
//         timestamp: "just now",
//         likes: 0,
//         replies: [],
//       };
//       setDiscussions([newDiscussion, ...discussions]);
//       setNewComment("");
//     }
//   };

//   const handleLike = (discussionId) => {
//     if (likedComments.has(discussionId)) return;

//     setLikedComments((prev) => new Set([...prev, discussionId]));
//     setDiscussions((prev) =>
//       prev.map((d) =>
//         d.id === discussionId ? { ...d, likes: d.likes + 1 } : d
//       )
//     );
//   };

//   const handleAddNote = () => {
//     if (newNote.trim()) {
//       const note = {
//         id: Date.now(),
//         content: newNote,
//         timestamp: new Date().toLocaleTimeString(),
//         lessonTitle: currentLesson?.title || "General",
//       };
//       setNotes([note, ...notes]);
//       setNewNote("");
//     }
//   };

//   const handleReply = (discussionId) => {
//     setReplyTo(discussionId);
//   };

//   const handleReplySubmit = (discussionId) => {
//     if (replyContent.trim()) {
//       const newReply = {
//         id: Date.now(),
//         user: "You",
//         avatar: "https://via.placeholder.com/40x40?text=U",
//         content: replyContent,
//         timestamp: "just now",
//         likes: 0,
//       };

//       setDiscussions((prev) =>
//         prev.map((d) =>
//           d.id === discussionId
//             ? { ...d, replies: [...d.replies, newReply] }
//             : d
//         )
//       );

//       setReplyContent("");
//       setReplyTo(null);
//     }
//   };

//   const handleTestComplete = async (testId, passed) => {
//     if (passed) {
//       await toggleLessonCompletion(testId);

//       // Update progress in enrollment service for test completion
//       try {
//         const testWeight = 10; // Test weight for progress calculation
//         await updateProgressByTestMutation.mutateAsync({
//           userId: currentUserId,
//           courseId: currentCourse.id,
//           testId: testId.toString(),
//           passed: passed,
//           testWeight: testWeight,
//         });
//       } catch (error) {
//         // Error updating test progress
//       }

//       // Manually refetch progress to ensure UI updates
//       setTimeout(() => {
//         refetchProgress();
//       }, 100);
//     }
//   };

//   const handleOverallTestComplete = (passed) => {
//     setOverallTestPassed(passed);
//   };

//   const handleQuizComplete = async (quizId, score, passed) => {
//     console.log("Quiz completed:", { quizId, score, passed });

//     // Update local quiz tracking
//     setQuizAttempts((prev) => ({
//       ...prev,
//       [quizId]: (prev[quizId] || 0) + 1,
//     }));

//     setQuizScores((prev) => ({
//       ...prev,
//       [quizId]: score,
//     }));

//     // Store quiz results in localStorage for persistence
//     const quizResults = JSON.parse(localStorage.getItem("quizResults") || "{}");
//     quizResults[quizId] = {
//       score: score,
//       passed: passed,
//       attempts: (quizResults[quizId]?.attempts || 0) + 1,
//       lastAttempt: new Date().toISOString(),
//       lessonId: quizId,
//     };
//     localStorage.setItem("quizResults", JSON.stringify(quizResults));

//     if (passed) {
//       // Mark lesson as completed
//       await toggleLessonCompletion(quizId);

//       // Update progress in enrollment service for quiz completion
//       try {
//         const testWeight = 15; // Quiz weight for progress calculation
//         await updateProgressByTestMutation.mutateAsync({
//           userId: currentUserId,
//           courseId: currentCourse.id,
//           testId: quizId.toString(),
//           passed: passed,
//           testWeight: testWeight,
//         });

//         console.log("Quiz progress updated successfully");
//       } catch (error) {
//         console.error("Error updating quiz progress:", error);
//         // Don't fail the entire flow if backend update fails
//       }

//       // Manually refetch progress to ensure UI updates
//       setTimeout(() => {
//         refetchProgress();
//       }, 100);
//     }
//   };

//   const handleAssignmentSubmit = async (title, description, file) => {
//     const assignmentData = {
//       id: currentLesson.id,
//       title,
//       description,
//       file: file
//         ? {
//             name: file.name,
//             size: file.size,
//             type: file.type,
//           }
//         : null,
//       submittedAt: new Date().toISOString(),
//       lessonTitle: currentLesson.title,
//     };

//     setAssignmentSubmissions((prev) => ({
//       ...prev,
//       [currentLesson.id]: assignmentData,
//     }));

//     // Mark assignment as completed
//     toggleLessonCompletion(currentLesson.id);
//   };

//   const handleAssignmentReview = () => {
//     setShowAssignmentReview(true);
//   };

//   const handleCodingExerciseComplete = (exerciseId, passed) => {
//     if (passed) {
//       toggleLessonCompletion(exerciseId);
//     }
//   };

//   const handleFeedbackSubmit = async (feedbackData, apiResponse) => {
//     try {
//       // Update state with the feedback data from backend
//       if (apiResponse && apiResponse.success && apiResponse.enrollment) {
//         setCurrentFeedback(apiResponse.enrollment);
//         setFeedbackSubmitted(true);
//         setShowFeedbackForm(false);

//         // Also save to localStorage for backward compatibility
//         const allFeedback = JSON.parse(
//           localStorage.getItem("courseFeedback") || "{}"
//         );
//         allFeedback[currentCourse.id] = {
//           ...feedbackData,
//           submittedAt: new Date().toISOString(),
//           courseId: currentCourse.id,
//           courseName: currentCourse.course_name,
//         };
//         localStorage.setItem("courseFeedback", JSON.stringify(allFeedback));
//         setCourseFeedback(allFeedback);
//       } else {
//         console.error(
//           "Invalid API response for feedback submission:",
//           apiResponse
//         );
//         alert("Error: Invalid response from server. Please try again.");
//       }
//     } catch (error) {
//       console.error("Error handling feedback submission:", error);
//       alert("Error saving feedback. Please try again.");
//     }
//   };

//   const handleFeedbackEdit = () => {
//     setIsUpdatingFeedback(true);
//     setShowFeedbackForm(true);
//   };

//   const handleFeedbackDelete = () => {
//     setCurrentFeedback(null);
//     setFeedbackSubmitted(false);
//     setShowFeedbackForm(false);
//   };

//   const handleFeedbackCancel = () => {
//     setShowFeedbackForm(false);
//     setIsUpdatingFeedback(false);
//   };

//   // Define canGetCertificate function before it's used
//   const canGetCertificate = () => {
//     const progress = getProgressPercentage();
//     // Check if there's a final test in the course
//     const hasFinalTest =
//       currentCourse &&
//       (currentCourse.courseSession || currentCourse.course_content)?.some(
//         (session) =>
//           session.content?.some((content) => content.type === "final-test")
//       );
//     // Can get certificate if progress is 100% and either no final test exists OR final test is passed, and feedback is submitted
//     const canGet =
//       progress === 100 &&
//       (!hasFinalTest || overallTestPassed) &&
//       feedbackSubmitted;

//     return canGet;
//   };

//   const handleDownloadCertificate = () => {
//     if (!canGetCertificate()) {
//       alert(
//         "Please complete the course and submit feedback to download your certificate."
//       );
//       return;
//     }

//     // Create certificate content
//     const certificateContent = `
// Certificate of Completion

// This is to certify that the student has successfully completed the course:

// ${currentCourse.course_name}

// Course Details:
// - Instructor: ${currentCourse.instructorId || "Unknown Instructor"}
// - Duration: ${currentCourse.total_no_hours} hours
// - Completion Date: ${new Date().toLocaleDateString()}
// - Progress: 100%
// - Feedback Rating: ${
//       currentFeedback?.rating ||
//       courseFeedback[currentCourse.id]?.rating ||
//       "N/A"
//     } stars

// This certificate is awarded upon successful completion of all course materials, assessments, and submission of course feedback.

// Certificate ID: ${Date.now()}-${currentCourse.id}
// Generated on: ${new Date().toLocaleString()}
//     `;

//     // Create and download the certificate
//     const blob = new Blob([certificateContent], { type: "text/plain" });
//     const url = window.URL.createObjectURL(blob);
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = `${currentCourse.course_name}_Certificate.txt`;
//     document.body.appendChild(a);
//     a.click();
//     window.URL.revokeObjectURL(url);
//     document.body.removeChild(a);
//   };

//   // Function to check if lesson should show video player
//   const shouldShowVideoPlayer = (lesson) => {
//     if (!lesson) return false;
//     return ["video", "demo", "theory", "summary"].includes(lesson.type);
//   };

//   const handleLessonCheckboxToggle = async (moduleId, lessonId) => {
//     // Find the lesson to get its current state
//     let lesson = null;
//     let newCompleted = false;

//     if (
//       courseContent[currentCourse.id] &&
//       courseContent[currentCourse.id].modules
//     ) {
//       for (const module of courseContent[currentCourse.id].modules) {
//         if (module.id === moduleId) {
//           lesson = module.lessons.find((l) => l.id === lessonId);
//           if (lesson) {
//             newCompleted = !lesson.completed;
//             break;
//           }
//         }
//       }
//     }

//     if (!lesson) return;

//     // Update UI immediately for better user experience
//     setCourseContent((prev) => {
//       const newContent = { ...prev };
//       const courseId = currentCourse.id;

//       if (newContent[courseId] && newContent[courseId].modules) {
//         newContent[courseId] = {
//           ...newContent[courseId],
//           modules: newContent[courseId].modules.map((module) => {
//             if (module.id === moduleId) {
//               return {
//                 ...module,
//                 lessons: module.lessons.map((l) => {
//                   if (l.id === lessonId) {
//                     return {
//                       ...l,
//                       completed: newCompleted,
//                     };
//                   }
//                   return l;
//                 }),
//               };
//             }
//             return module;
//           }),
//         };
//       }

//       return newContent;
//     });

//     try {
//       // Calculate lesson weight
//       const totalLessons = getTotalLessonsCount();
//       const lessonWeight = totalLessons > 0 ? 100 / totalLessons : 0;

//       // Update backend progress
//       await updateLessonCompletion(
//         lessonId,
//         newCompleted,
//         lessonWeight,
//         lesson.type
//       );

//       // Force refresh progress to ensure UI is in sync with backend
//       setTimeout(() => {
//         forceRefreshProgress();
//       }, 1000); // Increased timeout to ensure backend has time to process
//     } catch (error) {
//       console.error("Error updating lesson completion:", error);

//       // Revert UI state if backend update fails
//       setCourseContent((prev) => {
//         const newContent = { ...prev };
//         const courseId = currentCourse.id;

//         if (newContent[courseId] && newContent[courseId].modules) {
//           newContent[courseId].modules.forEach((module) => {
//             if (module.id === moduleId) {
//               module.lessons.forEach((l) => {
//                 if (l.id === lessonId) {
//                   l.completed = !newCompleted; // Revert to original state
//                 }
//               });
//             }
//           });
//         }

//         return newContent;
//       });

//       // Show error message
//       alert("Failed to update progress. Please try again.");
//     }
//   };

//   const renderTabContent = () => {
//     const overview = currentCourse
//       ? {
//           title: currentCourse.course_name,
//           description:
//             currentCourse.aboutCourse?.completeDescription ||
//             "No description available",
//           learn: currentCourse.outcome || [],
//           prerequisites: currentCourse.aboutCourse?.skills || [],
//         }
//       : null;

//     switch (activeTab) {
//       case "overview":
//         return (
//           <div className="p-6">
//             <h3
//               className="text-lg font-semibold mb-4"
//               style={{ color: "#333A2F" }}
//             >
//               {overview?.title || "Course Overview"}
//             </h3>
//             <p className="text-gray-700 mb-4">{overview?.description}</p>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div className="bg-gray-50 p-4 rounded-lg">
//                 <h4 className="font-semibold mb-2">What you'll learn</h4>
//                 <ul className="text-sm text-gray-600 space-y-1">
//                   {overview?.learn.map((item, i) => (
//                     <li key={i}>• {item}</li>
//                   ))}
//                 </ul>
//               </div>
//               <div className="bg-gray-50 p-4 rounded-lg">
//                 <h4 className="font-semibold mb-2">Prerequisites</h4>
//                 <ul className="text-sm text-gray-600 space-y-1">
//                   {overview?.prerequisites.map((item, i) => (
//                     <li key={i}>• {item}</li>
//                   ))}
//                 </ul>
//               </div>
//             </div>
//           </div>
//         );
//       case "discussion":
//         return (
//           <DiscussionTab
//             discussions={discussions}
//             likedComments={likedComments}
//             handleLike={handleLike}
//             handleReply={handleReply}
//             replyTo={replyTo}
//             replyContent={replyContent}
//             setReplyContent={setReplyContent}
//             handleReplySubmit={handleReplySubmit}
//             newComment={newComment}
//             setNewComment={setNewComment}
//             handleCommentSubmit={handleCommentSubmit}
//           />
//         );
//       case "announcements":
//         return <AnnouncementsTab />;
//       default:
//         return null;
//     }
//   };

//   if (!currentCourse) {
//     return (
//       <div className="text-center p-6 text-gray-700">
//         <h2 className="text-xl font-bold mb-4">No Course Selected</h2>
//         <p>Please select a course from your enrolled courses.</p>
//         <button
//           onClick={() => navigate("/catalog")}
//           className="mt-4 bg-[#333A2F] text-white px-6 py-2 rounded-lg hover:bg-[#2a3028] transition-colors"
//         >
//           Go to Catalog
//         </button>
//       </div>
//     );
//   }

//   // ===============================
//   // MAIN RENDER
//   // ===============================

//   return (
//     <div
//       className="min-h-screen bg-gray-50 mt-25"
//       style={{ backgroundColor: "#EBEDDF" }}
//     >
//       <div className="container mx-auto px-4 py-8">
//         <div className="mb-6">
//           <h1 className="text-3xl font-bold" style={{ color: "#333A2F" }}>
//             {currentCourse.course_name || "Course Title Not Available"}
//           </h1>
//         </div>

//         <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
//           {/* Content Section */}
//           <div className="lg:col-span-3">
//             {currentLesson &&
//             (currentLesson.type === "test" ||
//               currentLesson.type === "final-test") ? (
//               <TestContent
//                 currentLesson={currentLesson}
//                 handleTestComplete={handleTestComplete}
//                 handleOverallTestComplete={handleOverallTestComplete}
//               />
//             ) : currentLesson && currentLesson.type === "quiz" ? (
//               <div className="bg-white rounded-lg shadow-md overflow-hidden">
//                 <div className="p-6 relative">
//                   {/* Start Button - Top Right */}
//                   <button
//                     className="absolute top-4 right-4 py-2 px-3 rounded-lg text-white font-semibold text-xs flex items-center disabled:opacity-50"
//                     style={{ backgroundColor: "#333A2F" }}
//                     onClick={() => handleStartQuiz(currentLesson.id)}
//                     disabled={isQuizLoading || !currentLesson.quiz_config}
//                   >
//                     {isQuizLoading ? (
//                       <>
//                         <div className="w-3 h-3 mr-1 border border-white border-t-transparent rounded-full animate-spin" />
//                         Loading...
//                       </>
//                     ) : (
//                       <>
//                         <Play className="w-3 h-3 mr-1" />
//                         Start Quiz
//                       </>
//                     )}
//                   </button>

//                   <h2
//                     className="text-xl font-semibold mb-4"
//                     style={{ color: "#333A2F" }}
//                   >
//                     {currentLesson.title}
//                   </h2>
//                   <div className="flex items-center mb-4">
//                     <span className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm font-medium mr-3">
//                       <ClipboardCheck className="w-4 h-4 mr-1" />
//                       quiz
//                     </span>
//                     <span className="text-gray-500 text-sm">
//                       {currentLesson.duration}
//                     </span>

//                     {/* Show quiz status if attempted */}
//                     {quizAttempts[currentLesson.id] && (
//                       <span className="ml-3 text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
//                         Attempted: {quizAttempts[currentLesson.id]} time(s)
//                         {quizScores[currentLesson.id] &&
//                           ` • Score: ${quizScores[currentLesson.id]}%`}
//                       </span>
//                     )}
//                   </div>
//                   <p className="text-gray-700 mb-4">
//                     {currentLesson.description}
//                   </p>

//                   {/* Show quiz preview if available */}
//                   {currentLesson.quiz_config ? (
//                     <div className="bg-gray-50 p-4 rounded-lg">
//                       <h3 className="font-semibold mb-2">Quiz Preview</h3>
//                       <div className="grid grid-cols-2 gap-4 text-sm">
//                         <div>
//                           <p className="text-gray-600 mb-1">
//                             <strong>Topic:</strong>{" "}
//                             {currentLesson.quiz_config.topic || "General Quiz"}
//                           </p>
//                           <p className="text-gray-600 mb-1">
//                             <strong>Questions:</strong>{" "}
//                             {currentLesson.quiz_config.questions?.length || 0}
//                           </p>
//                         </div>
//                         <div>
//                           <p className="text-gray-600 mb-1">
//                             <strong>Time Limit:</strong> 2 minutes
//                           </p>
//                           <p className="text-gray-600 mb-1">
//                             <strong>Pass Score:</strong> 70%
//                           </p>
//                         </div>
//                       </div>
//                       <div className="mt-3 p-3 bg-blue-50 border-l-4 border-blue-400">
//                         <p className="text-sm text-blue-700">
//                           <strong>Instructions:</strong> You need to answer at
//                           least 80% of questions to submit. You need 70% or
//                           higher to pass the quiz.
//                         </p>
//                       </div>
//                     </div>
//                   ) : (
//                     <div className="bg-red-50 p-4 rounded-lg border border-red-200">
//                       <h3 className="font-semibold mb-2 text-red-800">
//                         Quiz Not Available
//                       </h3>
//                       <p className="text-sm text-red-700">
//                         This quiz doesn't have any questions configured yet.
//                         Please contact your instructor.
//                       </p>
//                     </div>
//                   )}
//                 </div>
//               </div>
//             ) : // Also update your handleQuizComplete function to work with the new structure
//             // Find and replace your existing handleQuizComplete function:

//             currentLesson && currentLesson.type === "assignment" ? (
//               <div className="bg-white rounded-lg shadow-md overflow-hidden">
//                 <div className="p-6 relative">
//                   {/* Start Button - Top Right */}
//                   <button
//                     className="absolute top-4 right-4 py-2 px-3 rounded-lg text-white font-semibold text-xs flex items-center"
//                     style={{ backgroundColor: "#333A2F" }}
//                     onClick={() =>
//                       navigate(
//                         `/user/course/${id}/assignment/${currentLesson.id}`
//                       )
//                     }
//                   >
//                     <Play className="w-3 h-3 mr-1" />
//                     Start Assignment
//                   </button>

//                   <h2
//                     className="text-xl font-semibold mb-4"
//                     style={{ color: "#333A2F" }}
//                   >
//                     {currentLesson.title}
//                   </h2>
//                   <div className="flex items-center mb-4">
//                     <span className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm font-medium mr-3">
//                       <MdOutlineAssignment className="w-4 h-4 mr-1" />
//                       assignment
//                     </span>
//                     <span className="text-gray-500 text-sm">
//                       {currentLesson.duration}
//                     </span>
//                   </div>
//                   <p className="text-gray-700 mb-4">
//                     {currentLesson.description}
//                   </p>
//                   <div className="bg-gray-50 p-4 rounded-lg">
//                     <h3 className="font-semibold mb-2">Instructions</h3>
//                     <p className="text-sm text-gray-600">
//                       Complete the assignment and submit your work for review.
//                     </p>
//                   </div>
//                 </div>
//               </div>
//             ) : currentLesson && currentLesson.type === "coding-exercise" ? (
//               <TestContent
//                 currentLesson={currentLesson}
//                 handleTestComplete={handleTestComplete}
//                 handleOverallTestComplete={handleOverallTestComplete}
//               />
//             ) : currentLesson && currentLesson.type === "video" ? (
//               <div className="bg-white rounded-lg shadow-md overflow-hidden">
//                 <div className="p-6">
//                   <h2
//                     className="text-xl font-semibold mb-4"
//                     style={{ color: "#333A2F" }}
//                   >
//                     {currentLesson.title}
//                   </h2>
//                   <div className="flex items-center mb-4">
//                     <span className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm font-medium mr-3">
//                       <Play className="w-4 h-4 mr-1" />
//                       video
//                     </span>
//                     <span className="text-gray-500 text-sm">
//                       {currentLesson.duration}
//                     </span>
//                   </div>
//                   <p className="text-gray-700 mb-4">
//                     {currentLesson.description}
//                   </p>

//                   {/* Video Player - Only for video lessons */}
//                   <VideoPlayer
//                     videoUrl={currentLesson.videoUrl || currentLesson.video_url}
//                     isPlaying={isPlaying}
//                     isMuted={isMuted}
//                     volume={volume}
//                     currentTime={currentTime}
//                     duration={duration}
//                     onPlayPause={handlePlayPause}
//                     onMute={handleMute}
//                     onVolumeChange={handleVolumeChange}
//                     onTimeUpdate={handleTimeUpdate}
//                     onLoadedMetadata={handleLoadedMetadata}
//                     onEnded={handleVideoEnded}
//                     onSeek={handleSeek}
//                     videoRef={videoRef}
//                   />
//                 </div>
//               </div>
//             ) : currentLesson ? (
//               <div className="bg-white rounded-lg shadow-md overflow-hidden">
//                 <div className="p-6">
//                   <h2
//                     className="text-xl font-semibold mb-4"
//                     style={{ color: "#333A2F" }}
//                   >
//                     {currentLesson.title}
//                   </h2>
//                   <div className="flex items-center mb-4">
//                     <span className="inline-flex items-center px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-sm font-medium mr-3">
//                       <FileText className="w-4 h-4 mr-1" />
//                       {currentLesson.type}
//                     </span>
//                     <span className="text-gray-500 text-sm">
//                       {currentLesson.duration}
//                     </span>
//                   </div>
//                   <p className="text-gray-700 mb-4">
//                     {currentLesson.description}
//                   </p>
//                   <div className="bg-gray-50 p-4 rounded-lg">
//                     <p className="text-sm text-gray-600">
//                       {currentLesson.content}
//                     </p>
//                   </div>
//                 </div>
//               </div>
//             ) : null}

//             <TabNavigation
//               activeTab={activeTab}
//               setActiveTab={setActiveTab}
//               renderTabContent={renderTabContent}
//             />
//           </div>

//           {/* Course Sidebar */}
//           <div className="space-y-6">
//             <LessonSidebar
//               currentCourse={currentCourse}
//               courseContent={courseContent}
//               expandedModule={expandedModule}
//               onModuleToggle={handleModuleToggle}
//               onLessonSelect={handleLessonSelect}
//               getCompletedLessonsCount={getCompletedLessonsCount}
//               getTotalLessonsCount={getTotalLessonsCount}
//               getProgressPercentage={getProgressPercentage}
//               canGetCertificate={canGetCertificate}
//               showDiscussion={showDiscussion}
//               setShowDiscussion={setShowDiscussion}
//               discussions={discussions}
//               likedComments={likedComments}
//               handleLike={handleLike}
//               handleReply={handleReply}
//               replyTo={replyTo}
//               replyContent={replyContent}
//               setReplyContent={setReplyContent}
//               handleReplySubmit={handleReplySubmit}
//               newComment={newComment}
//               setNewComment={setNewComment}
//               handleCommentSubmit={handleCommentSubmit}
//               onLessonCheckboxToggle={handleLessonCheckboxToggle}
//               quizScores={quizScores}
//               quizAttempts={quizAttempts}
//               assignmentSubmissions={assignmentSubmissions}
//               showCodingExercise={showCodingExercise}
//               showFeedbackForm={showFeedbackForm}
//               setShowFeedbackForm={setShowFeedbackForm}
//               feedbackSubmitted={feedbackSubmitted}
//               handleDownloadCertificate={handleDownloadCertificate}
//               overallTestPassed={overallTestPassed}
//               enrollmentProgress={enrollmentProgress}
//               loadingProgress={loadingProgress}
//               // New progress persistence data
//               localProgress={localProgress}
//               backendProgress={backendProgress}
//               finalProgress={finalProgress}
//               storedProgress={storedProgress}
//               isSyncing={isSyncing}
//               progressError={progressError}
//               onForceRefresh={forceRefreshProgress}
//               // New feedback props
//               currentFeedback={currentFeedback}
//               isLoadingFeedback={isLoadingFeedback}
//               handleFeedbackEdit={handleFeedbackEdit}
//               handleFeedbackDelete={handleFeedbackDelete}
//               setActiveTab={setActiveTab}
//             />
//           </div>
//         </div>
//       </div>

//       {/* Feedback Modal */}
//       {showFeedbackForm && (
//         <div className="fixed inset-0 z-[1000] overflow-hidden">
//           {/* Glassmorphism backdrop */}
//           <div className="absolute inset-0 bg-white/20 backdrop-blur-2xl" />
//           {/* Content layer above */}
//           <div className="absolute inset-0 flex items-center justify-center p-4 overflow-hidden">
//             <div className="relative w-full max-w-4xl">
//               <div className="absolute -top-10 right-0">
//                 <button
//                   onClick={handleFeedbackCancel}
//                   className="text-white bg-black/40 hover:bg-black/60 rounded-full w-10 h-10 flex items-center justify-center text-2xl"
//                   aria-label="Close feedback form"
//                 >
//                   ×
//                 </button>
//               </div>
//               <CourseFeedbackForm
//                 enrollmentId={enrollmentId}
//                 onSubmit={handleFeedbackSubmit}
//                 onCancel={handleFeedbackCancel}
//                 isUpdate={isUpdatingFeedback}
//                 variant="overlay"
//               />
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default Dashboard;

// // import { useState, useRef, useEffect } from 'react';
// // import { useParams, useNavigate } from 'react-router-dom';
// // import {
// //   Play,
// //   Pause,
// //   Volume2,
// //   VolumeX,
// //   Maximize,
// //   CheckCircle,
// //   Clock,
// //   BookOpen,
// //   Award,
// //   MessageCircle,
// //   ThumbsUp,
// //   Reply,
// //   Send,
// //   ChevronDown,
// //   ChevronRight,
// //   Star,
// //   Users,
// //   Calendar,
// //   FileText,
// //   Info,
// //   Bell,
// //   MessageSquare,
// //   User,
// //   Target,
// //   Code,
// //   ClipboardCheck
// // } from 'lucide-react';
// // import { MdOutlineAssignment } from 'react-icons/md';
// // import VideoPlayer from './components/VideoPlayer';
// // import LessonSidebar from './components/LessonSidebar';
// // import TabNavigation from './components/TabNavigation';
// // import TestContent from './components/TestContent';
// // import CourseList from './components/CourseList';
// // import LessonInfo from './components/LessonInfo';
// // import NotesTab from './components/NotesTab';
// // import DiscussionTab from './components/DiscussionTab';
// // import AnnouncementsTab from './components/AnnouncementsTab';
// // import QATab from './components/QATab';
// // import Quiz from '../quiz/Quiz';
// // import AssignmentForm from '../quiz/AssignmentForm';
// // import AssignmentReview from '../quiz/AssignmentReview';
// // import CodeEditor from '../quiz/CodeEditor';
// // import CourseFeedbackForm from './components/CourseFeedbackForm';

// // import EnrollmentApiService from '../services/enrollmentApi';
// // import { useCheckEnrollment, useUpdateProgressByLessonCompletion, useUpdateProgressByTestCompletion } from '../hooks/useEnrollmentApi';
// // import { useCourseById, useAllCourses } from '../hooks/useCourseApi';
// // import { useProgressPersistence } from '../hooks/useProgressPersistence';
// // import LoadingSpinner from '../components/LoadingSpinner';

// // const Dashboard = () => {
// //   const { id } = useParams();
// //   const navigate = useNavigate();

// //   // Get current user ID (you'll need to implement this based on your auth system)
// //   const currentUserId = localStorage.getItem('userId') || '1'; // Temporary fallback

// //   // Helper function for formatting time
// //   const formatTime = (time) => {
// //     if (typeof time !== "number" || isNaN(time)) {
// //       return "0:00";
// //     }
// //     const minutes = Math.floor(time / 60);
// //     const seconds = Math.floor(time % 60);
// //     return `${minutes}:${seconds.toString().padStart(2, '0')}`;
// //   };

// //   // ===============================
// //   // ALL HOOKS MUST BE CALLED HERE - BEFORE ANY CONDITIONAL RETURNS
// //   // ===============================

// //   // API Hooks
// //   const { data: course, isLoading: courseLoading, error: courseError } = useCourseById(id);
// //   const { data: allCourses, isLoading: allCoursesLoading } = useAllCourses();
// //   const { data: enrollmentData, isLoading: checkingEnrollment } = useCheckEnrollment(currentUserId, id);
// //   const updateProgressByLessonMutation = useUpdateProgressByLessonCompletion();
// //   const updateProgressByTestMutation = useUpdateProgressByTestCompletion();

// //   // ALL STATE HOOKS
// //   const [currentCourse, setCurrentCourse] = useState(course || {});
// //   const [currentLesson, setCurrentLesson] = useState(null);
// //   const [isPlaying, setIsPlaying] = useState(false);
// //   const [isMuted, setIsMuted] = useState(false);
// //   const [currentTime, setCurrentTime] = useState(0);
// //   const [duration, setDuration] = useState(0);
// //   const [volume, setVolume] = useState(1);
// //   const [showDiscussion, setShowDiscussion] = useState(false);
// //   const [expandedModule, setExpandedModule] = useState([]);
// //   const [newComment, setNewComment] = useState('');
// //   const [discussions, setDiscussions] = useState([]);
// //   const [activeTab, setActiveTab] = useState('overview');
// //   const [replyTo, setReplyTo] = useState(null);
// //   const [replyContent, setReplyContent] = useState('');
// //   const [likedComments, setLikedComments] = useState(new Set());
// //   const [courseContent, setCourseContent] = useState({});
// //   const [overallTestPassed, setOverallTestPassed] = useState(false);
// //   const [notes, setNotes] = useState([]);
// //   const [newNote, setNewNote] = useState('');
// //   const [quizAttempts, setQuizAttempts] = useState({});
// //   const [quizScores, setQuizScores] = useState({});
// //   const [assignmentSubmissions, setAssignmentSubmissions] = useState({});
// //   const [showAssignmentReview, setShowAssignmentReview] = useState(false);
// //   const [showCodingExercise, setShowCodingExercise] = useState(false);
// //   const [showFeedbackForm, setShowFeedbackForm] = useState(false);
// //   const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
// //   const [courseFeedback, setCourseFeedback] = useState({});
// //   const [enrollmentId, setEnrollmentId] = useState(null);
// //   const [currentFeedback, setCurrentFeedback] = useState(null);
// //   const [isLoadingFeedback, setIsLoadingFeedback] = useState(false);
// //   const [isUpdatingFeedback, setIsUpdatingFeedback] = useState(false);

// //   // Progress Persistence Hook - Call this after state initialization
// //   const {
// //     localProgress,
// //     backendProgress,
// //     finalProgress,
// //     storedProgress,
// //     loadingProgress,
// //     isSyncing,
// //     progressError,
// //     syncProgressWithBackend,
// //     updateLessonCompletion,
// //     forceRefreshProgress,
// //     refetchProgress,
// //     testProgressPersistence,
// //     enrollmentProgress,
// //   } = useProgressPersistence(
// //     currentUserId,
// //     id,
// //     courseContent?.[currentCourse?.id] || {}
// //   );

// //   // Load enrollment and feedback data when course changes
// //   useEffect(() => {
// //     if (currentCourse.id && currentUserId) {
// //       loadEnrollmentAndFeedback();
// //     }
// //   }, [currentCourse.id, currentUserId]);

// //   // Track if enrollment check has been attempted to prevent infinite loops
// //   const [enrollmentCheckAttempted, setEnrollmentCheckAttempted] = useState(false);

// //   const loadEnrollmentAndFeedback = async () => {
// //     try {
// //       // Prevent multiple calls in the same session
// //       if (enrollmentCheckAttempted) return;
// //       setEnrollmentCheckAttempted(true);
// //       setIsLoadingFeedback(true);

// //       // Get enrollment data
// //       let enrollmentResponse = await EnrollmentApiService.getEnrollmentProgress(currentUserId, currentCourse.id);

// //       // Auto-enroll if not found for brand-new users
// //       if (!enrollmentResponse?.success || !enrollmentResponse?.enrollment) {
// //         try {
// //           const enrollResult = await EnrollmentApiService.safeEnrollUser(currentUserId, currentCourse.id);
// //           if (enrollResult?.success) {
// //             // Update local enrolled state for UI consistency
// //             try {
// //               const stored = JSON.parse(localStorage.getItem('enrolledCourses') || '{}');
// //               stored[currentCourse.id] = true;
// //               localStorage.setItem('enrolledCourses', JSON.stringify(stored));
// //               window.dispatchEvent(new Event('storage'));
// //             } catch {}
// //             // Re-fetch progress after enrollment
// //             enrollmentResponse = await EnrollmentApiService.getEnrollmentProgress(currentUserId, currentCourse.id);
// //           }
// //         } catch (autoErr) {
// //           // Even if auto-enroll fails, try to get enrollment progress one more time
// //           // in case the user is already enrolled but the initial check failed
// //           try {
// //             enrollmentResponse = await EnrollmentApiService.getEnrollmentProgress(currentUserId, currentCourse.id);
// //           } catch (retryErr) {
// //             // Continue with the flow even if retry fails
// //           }
// //         }
// //       }

// //       if (enrollmentResponse?.success && enrollmentResponse?.enrollment) {
// //         const enrollment = enrollmentResponse.enrollment;
// //         setEnrollmentId(enrollment.enrollmentId);

// //         // Check if feedback exists
// //         if (enrollment.hasFeedback) {
// //           try {
// //             const feedbackResponse = await EnrollmentApiService.getFeedback(enrollment.enrollmentId);

// //             if (feedbackResponse.success && feedbackResponse.enrollment) {
// //               setCurrentFeedback(feedbackResponse.enrollment);
// //               setFeedbackSubmitted(true);
// //             }
// //           } catch (feedbackError) {
// //             // Don't fail the entire function if feedback loading fails
// //           }
// //         }
// //       }
// //     } catch (error) {
// //       // If enrollment doesn't exist, we'll handle it when user tries to submit feedback
// //     } finally {
// //       setIsLoadingFeedback(false);
// //     }
// //   };

// //   // Refs
// //   const videoRef = useRef(null);

// //   // ===============================
// //   // ALL EFFECTS MUST BE CALLED HERE
// //   // ===============================

// //   // Update currentCourse when course data changes
// //   useEffect(() => {
// //     if (course) {
// //       setCurrentCourse(course);
// //     }
// //   }, [course]);

// //   // Initialize course content from backend course data - support both structures
// //   useEffect(() => {
// //     const sessions = course?.courseSession || course?.course_content;
// //     if (course && sessions) {
// //       const contentMap = {};
// //       contentMap[course.id] = {
// //         modules: sessions.map((session, index) => ({
// //           id: index + 1,
// //           title: session.session || `Module ${index + 1}`,
// //           lessons: (session.content || []).map((content, contentIndex) => ({
// //             id: content.id,
// //             title: content.title,
// //             duration: content.duration,
// //             completed: false,
// //             videoUrl: content.url || null,
// //             type: content.type || 'video',
// //             description: content.description
// //           }))
// //         }))
// //       };
// //       setCourseContent(contentMap);
// //     }
// //   }, [course]);

// //   // Load completion data from localStorage and enrollment progress
// //   useEffect(() => {
// //     if (course) {
// //       // Load quiz results
// //       const quizResults = JSON.parse(localStorage.getItem('quizResults') || '{}');
// //       const newQuizScores = {};
// //       const newQuizAttempts = {};

// //       Object.keys(quizResults).forEach(lessonId => {
// //         const result = quizResults[lessonId];
// //         newQuizScores[lessonId] = result.score;
// //         newQuizAttempts[lessonId] = 1; // Assuming one attempt per quiz
// //       });

// //       setQuizScores(newQuizScores);
// //       setQuizAttempts(newQuizAttempts);

// //       // Load assignment submissions
// //       const assignments = JSON.parse(localStorage.getItem('assignmentSubmissions') || '{}');
// //       setAssignmentSubmissions(assignments);

// //       // Load coding exercise results
// //       const codingResults = JSON.parse(localStorage.getItem('codingResults') || '{}');

// //       // Load feedback data
// //       const feedbackData = JSON.parse(localStorage.getItem('courseFeedback') || '{}');
// //       setCourseFeedback(feedbackData);
// //       setFeedbackSubmitted(feedbackData[course?.id] ? true : false);

// //       // Check if final test is completed
// //       const sessions = course.courseSession || course.course_content;
// //       if (sessions) {
// //         let finalTestCompleted = false;
// //         sessions.forEach(session => {
// //           session.content.forEach(content => {
// //             if (content.type === 'final-test' && quizResults[content.id]?.passed) {
// //               finalTestCompleted = true;
// //             }
// //           });
// //         });
// //         setOverallTestPassed(finalTestCompleted);
// //       }

// //       // Mark completed lessons based on enrollment progress
// //       setCourseContent(prev => {
// //         const newContent = { ...prev };
// //         const courseId = course.id;

// //         if (newContent[courseId] && newContent[courseId].modules && Array.isArray(newContent[courseId].modules)) {
// //           newContent[courseId].modules.forEach(module => {
// //             if (module.lessons && Array.isArray(module.lessons)) {
// //               module.lessons.forEach(lesson => {
// //                 // Note: Enrollment service doesn't track individual lesson completion
// //                 // It only tracks overall progress percentage

// //                 // Fallback to localStorage data
// //                 if (lesson.type === 'quiz' && quizResults[lesson.id]?.passed) {
// //                   lesson.completed = true;
// //                 } else if (lesson.type === 'assignment' && assignments[lesson.id]) {
// //                   lesson.completed = true;
// //                 } else if (lesson.type === 'coding-exercise' && codingResults[lesson.id]?.passed) {
// //                   lesson.completed = true;
// //                 }
// //               });
// //             }
// //           });
// //         }

// //         return newContent;
// //       });
// //     }
// //   }, [course, enrollmentProgress]);

// //   // Automatically set currentLesson to the first lesson of the first module
// //   useEffect(() => {
// //     if (!currentLesson && currentCourse) {
// //       const sessions = currentCourse.courseSession || currentCourse.course_content;
// //       if (sessions && sessions.length > 0) {
// //         const firstModule = sessions[0];
// //         if (firstModule && firstModule.content && firstModule.content.length > 0) {
// //           const firstContent = firstModule.content[0];
// //           setCurrentLesson({
// //             ...firstContent,
// //             videoUrl: firstContent.url || null,
// //             type: firstContent.type || 'video'
// //           });
// //         }
// //       }
// //     }
// //   }, [currentLesson, currentCourse]);

// //   // Force refresh progress when component mounts and when dependencies change
// //   useEffect(() => {
// //     if (currentUserId && id) {
// //       forceRefreshProgress();
// //     }
// //   }, [currentUserId, id]);

// //   // Define getProgressPercentage function before it's used
// //   const getProgressPercentage = () => {
// //     // Use the final progress from the persistence hook
// //     return finalProgress;
// //   };

// //   // Define helper functions before they're used in useEffect
// //   const getCompletedLessonsCount = () => {
// //     // Fallback to local state since enrollment doesn't track individual lesson completion
// //     if (!currentCourse || !courseContent[currentCourse.id] || !courseContent[currentCourse.id].modules) return 0;

// //     let completed = 0;
// //     courseContent[currentCourse.id].modules.forEach(module => {
// //       if (module.lessons && Array.isArray(module.lessons)) {
// //         module.lessons.forEach(lesson => {
// //           if (lesson.completed) completed++;
// //         });
// //       }
// //     });
// //     return completed;
// //   };

// //   const getTotalLessonsCount = () => {
// //     if (!currentCourse || !courseContent[currentCourse.id] || !courseContent[currentCourse.id].modules) return 0;

// //     let total = 0;
// //     courseContent[currentCourse.id].modules.forEach(module => {
// //       if (module.lessons && Array.isArray(module.lessons)) {
// //         total += module.lessons.length;
// //       }
// //     });
// //     return total;
// //   };

// //   // Sync local lesson completion status with backend progress
// //   useEffect(() => {
// //     if (enrollmentProgress && enrollmentProgress.success && enrollmentProgress.enrollment &&
// //         enrollmentProgress.enrollment.progress !== undefined && course) {

// //       const backendProgress = enrollmentProgress.enrollment.progress;
// //       const totalLessons = getTotalLessonsCount();
// //       const completedLessons = Math.round((backendProgress / 100) * totalLessons);

// //       // Update local lesson completion status based on backend progress
// //       setCourseContent(prev => {
// //         const newContent = { ...prev };
// //         const courseId = course.id;

// //         if (newContent[courseId] && newContent[courseId].modules) {
// //           let lessonIndex = 0;

// //           newContent[courseId] = {
// //             ...newContent[courseId],
// //             modules: newContent[courseId].modules.map(module => {
// //               return {
// //                 ...module,
// //                 lessons: module.lessons.map(lesson => {
// //                   const shouldBeCompleted = lessonIndex < completedLessons;
// //                   lessonIndex++;

// //                   return {
// //                     ...lesson,
// //                     completed: shouldBeCompleted
// //                   };
// //                 })
// //               };
// //             })
// //           };
// //         }

// //         return newContent;
// //       });
// //     }
// //   }, [enrollmentProgress, course]);

// //   // ===============================
// //   // CONDITIONAL RETURNS CAN NOW HAPPEN SAFELY AFTER ALL HOOKS
// //   // ===============================

// //   // Show loading state while fetching course
// //   if (courseLoading) {
// //     return (
// //       <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#EBEDDF' }}>
// //         <div className="text-center">
// //           <LoadingSpinner size="large" text="Loading course..." />
// //         </div>
// //       </div>
// //     );
// //   }

// //   // Show error state if course fetch failed
// //   if (courseError) {
// //     return (
// //       <div className="text-center p-6 text-gray-700">
// //         <h2 className="text-xl font-bold mb-4">Error Loading Course</h2>
// //         <p className="mb-4">Error: {courseError.message}</p>
// //         <p className="mb-4">Course ID: {id}</p>
// //         <button
// //           onClick={() => navigate('/catalog')}
// //           className="bg-[#333A2F] text-white px-6 py-2 rounded-lg hover:bg-[#2a3028] transition-colors"
// //         >
// //           Go to Catalog
// //         </button>
// //       </div>
// //     );
// //   }

// //   // If course not found, show message with available courses
// //   if (!course) {
// //     return (
// //       <div className="text-center p-6 text-gray-700">
// //         <h2 className="text-xl font-bold mb-4">Course Not Found</h2>
// //         <p className="mb-4">The course with ID "{id}" was not found in the database.</p>

// //         {!allCoursesLoading && allCourses && allCourses.length > 0 && (
// //           <div className="mb-6 p-4 bg-gray-100 rounded-lg">
// //             <h3 className="font-semibold mb-2">Available Courses in Database:</h3>
// //             <div className="text-left max-h-60 overflow-y-auto">
// //               {allCourses.map((availableCourse, index) => (
// //                 <div key={availableCourse.id} className="mb-2 p-2 bg-white rounded border">
// //                   <p><strong>ID:</strong> {availableCourse.id}</p>
// //                   <p><strong>Name:</strong> {availableCourse.course_name || 'N/A'}</p>
// //                   <p><strong>Course Sessions:</strong> {availableCourse.courseSession ? availableCourse.courseSession.length : 0}</p>
// //                   <p><strong>Course Content:</strong> {availableCourse.course_content ? availableCourse.course_content.length : 0}</p>
// //                   <button
// //                     onClick={() => navigate(`/user/course/${availableCourse.id}`)}
// //                     className="mt-2 px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
// //                   >
// //                     View This Course
// //                   </button>
// //                 </div>
// //               ))}
// //             </div>
// //           </div>
// //         )}

// //         <button
// //           onClick={() => navigate('/catalog')}
// //           className="bg-[#333A2F] text-white px-6 py-2 rounded-lg hover:bg-[#2a3028] transition-colors"
// //         >
// //           Go to Catalog
// //         </button>
// //       </div>
// //     );
// //   }

// //   // Check if course has content - support both courseSession and course_content
// //   const courseSessions = course.courseSession || course.course_content;
// //   const hasContent = courseSessions && courseSessions.length > 0;

// //   if (!hasContent) {
// //     return (
// //       <div className="text-center p-6 text-gray-700">
// //         <h2 className="text-xl font-bold mb-4">No Course Content</h2>
// //         <p className="mb-4">This course doesn't have any content yet.</p>

// //         {/* Available Courses Section */}
// //         {!allCoursesLoading && allCourses && allCourses.length > 0 && (
// //           <div className="mb-6 p-4 bg-blue-50 rounded-lg">
// //             <h3 className="font-semibold mb-2 text-blue-800">Available Courses with Content:</h3>
// //             <div className="text-left max-h-60 overflow-y-auto">
// //               {allCourses
// //                 .filter(c => (c.courseSession && c.courseSession.length > 0) || (c.course_content && c.course_content.length > 0))
// //                 .map((availableCourse, index) => (
// //                   <div key={availableCourse.id} className="mb-2 p-2 bg-white rounded border">
// //                     <p><strong>ID:</strong> {availableCourse.id}</p>
// //                     <p><strong>Name:</strong> {availableCourse.course_name || 'N/A'}</p>
// //                     <p><strong>Course Sessions:</strong> {availableCourse.courseSession ? availableCourse.courseSession.length : 0}</p>
// //                     <p><strong>Course Content:</strong> {availableCourse.course_content ? availableCourse.course_content.length : 0}</p>
// //                     <p><strong>First Session Content:</strong> {availableCourse.courseSession?.[0]?.content?.length || availableCourse.course_content?.[0]?.content?.length || 0} items</p>
// //                     <button
// //                       onClick={() => navigate(`/user/course/${availableCourse.id}`)}
// //                       className="mt-2 px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
// //                     >
// //                       View This Course
// //                     </button>
// //                   </div>
// //                 ))}
// //             </div>
// //           </div>
// //         )}

// //         {/* Troubleshooting Section */}
// //         <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
// //           <h3 className="font-semibold mb-2 text-red-800">🔧 Troubleshooting Guide</h3>
// //           <div className="text-sm text-red-700 space-y-2">
// //             <p><strong>Common Issues:</strong></p>
// //             <ul className="list-disc list-inside space-y-1 ml-4">
// //               <li><strong>Course doesn't exist:</strong> The ID might not be in your database</li>
// //               <li><strong>Backend not running:</strong> Make sure your course service is running on port 8080</li>
// //               <li><strong>No course content:</strong> The course exists but has no courseSession/course_content data</li>
// //               <li><strong>Database empty:</strong> You might need to add some sample courses to your database</li>
// //             </ul>
// //             <p className="mt-2"><strong>Next Steps:</strong></p>
// //             <ul className="list-disc list-inside space-y-1 ml-4">
// //               <li>Check the console logs for detailed debugging information</li>
// //               <li>Look at the "Available Courses" section above to see what courses exist</li>
// //               <li>Click on any available course to test with a course that actually exists</li>
// //               <li>Verify your backend services are running properly</li>
// //             </ul>
// //           </div>
// //         </div>

// //         <button
// //           onClick={() => navigate('/catalog')}
// //           className="bg-[#333A2F] text-white px-6 py-2 rounded-lg hover:bg-[#2a3028] transition-colors"
// //         >
// //           Go to Catalog
// //         </button>
// //       </div>
// //     );
// //   }

// //   // Check if user is enrolled
// //   // First check if we have enrollment data from the hook

// //   if (!checkingEnrollment && !enrollmentData?.enrolled) {
// //     // If not enrolled according to the hook, check localStorage as a fallback
// //     const storedEnrollments = JSON.parse(localStorage.getItem('enrolledCourses') || '{}');
// //     const isEnrolledLocally = storedEnrollments[id];

// //     // If locally enrolled but backend doesn't show it, try to auto-enroll

// //     // Only show not enrolled message if both backend and local storage indicate not enrolled
// //     if (!isEnrolledLocally) {
// //       return (
// //         <div className="text-center p-6">
// //           <div className="max-w-md mx-auto bg-white rounded-xl shadow-lg p-6">
// //             <h2 className="text-xl font-bold text-[#333A2F] mb-4">Not Enrolled</h2>
// //             <p className="text-gray-600 mb-4">You need to enroll in this course to access the content.</p>
// //             <button
// //               onClick={() => navigate('/catalog')}
// //               className="bg-[#333A2F] text-white px-6 py-2 rounded-lg hover:bg-[#2a3028] transition-colors"
// //             >
// //               Go to Catalog
// //             </button>
// //           </div>
// //         </div>
// //       );
// //     }
// //   }

// //   // ===============================
// //   // HELPER FUNCTIONS
// //   // ===============================

// //   const handleCourseSelect = (course) => {
// //     setCurrentCourse(course);
// //     // Set first lesson from the selected course
// //     const sessions = course.courseSession || course.course_content;
// //     if (sessions && sessions.length > 0) {
// //       const firstModule = sessions[0];
// //       if (firstModule.content?.length > 0) {
// //         const firstContent = firstModule.content[0];
// //         setCurrentLesson({
// //           ...firstContent,
// //           videoUrl: firstContent.url || null,
// //           type: firstContent.type || 'video'
// //         });
// //       }
// //     }
// //   };

// //   // Removed formatTime function from here - will be moved inside the component

// //   const handleLessonSelect = (lesson) => {
// //     setCurrentLesson(lesson);
// //     setIsPlaying(false);
// //     setCurrentTime(0);
// //   };

// //   const toggleLessonCompletion = async (lessonId) => {
// //     // Find the lesson first to get its current state
// //     const lesson = courseContent[currentCourse.id]?.modules
// //       .flatMap(module => module.lessons)
// //       .find(lesson => lesson.id === lessonId);

// //     if (!lesson) {
// //       return;
// //     }

// //     const newCompletedState = !lesson.completed;
// //     const totalLessons = getTotalLessonsCount();
// //     const lessonWeight = totalLessons > 0 ? (100 / totalLessons) : 0; // Calculate weight based on total lessons

// //     // Update local state immediately for better UX
// //     setCourseContent(prev => {
// //       const newContent = { ...prev };
// //       const courseId = currentCourse.id;

// //       if (newContent[courseId] && newContent[courseId].modules && Array.isArray(newContent[courseId].modules)) {
// //         newContent[courseId].modules.forEach(module => {
// //           if (module.lessons && Array.isArray(module.lessons)) {
// //             module.lessons.forEach(lesson => {
// //               if (lesson.id === lessonId) {
// //                 lesson.completed = newCompletedState;
// //               }
// //             });
// //           }
// //         });
// //       }

// //       return newContent;
// //     });

// //     // Update progress in enrollment service using the new hook
// //     try {
// //       const result = await updateLessonCompletion(lessonId, newCompletedState, lessonWeight, lesson.type);

// //       // The hook will automatically handle cache invalidation and refetching
// //     } catch (error) {
// //       // Revert local state if API call failed
// //       setCourseContent(prev => {
// //         const newContent = { ...prev };
// //         const courseId = currentCourse.id;

// //         if (newContent[courseId] && newContent[courseId].modules && Array.isArray(newContent[courseId].modules)) {
// //           newContent[courseId].modules.forEach(module => {
// //             if (module.lessons && Array.isArray(module.lessons)) {
// //               module.lessons.forEach(lesson => {
// //                 if (lesson.id === lessonId) {
// //                   lesson.completed = !newCompletedState; // Revert to original state
// //                 }
// //               });
// //             }
// //           });
// //         }

// //         return newContent;
// //       });

// //       // Show error message to user
// //       alert('Failed to update progress. Please try again.');
// //     }
// //   };

// //   const handlePlayPause = () => {
// //     if (videoRef.current) {
// //       if (isPlaying) {
// //         videoRef.current.pause();
// //       } else {
// //         videoRef.current.play();
// //       }
// //       setIsPlaying(!isPlaying);
// //     }
// //   };

// //   const handleMute = () => {
// //     if (videoRef.current) {
// //       videoRef.current.muted = !isMuted;
// //       setIsMuted(!isMuted);
// //     }
// //   };

// //   const handleVolumeChange = (e) => {
// //     const newVolume = parseFloat(e.target.value);
// //     setVolume(newVolume);
// //     if (videoRef.current) {
// //       videoRef.current.volume = newVolume;
// //     }
// //   };

// //   const handleTimeUpdate = () => {
// //     if (videoRef.current) {
// //       setCurrentTime(videoRef.current.currentTime);
// //     }
// //   };

// //   const handleLoadedMetadata = () => {
// //     if (videoRef.current) {
// //       setDuration(videoRef.current.duration);
// //     }
// //   };

// //   const handleVideoEnded = () => {
// //     setIsPlaying(false);
// //     if (currentLesson && !currentLesson.completed) {
// //       toggleLessonCompletion(currentLesson.id);
// //     }
// //   };

// //   const handleSeek = (e) => {
// //     if (videoRef.current) {
// //       const newTime = (e.target.value / 100) * duration;
// //       videoRef.current.currentTime = newTime;
// //       setCurrentTime(newTime);
// //     }
// //   };

// //   const handleModuleToggle = (moduleId) => {
// //     setExpandedModule(prev =>
// //       prev.includes(moduleId)
// //         ? prev.filter(id => id !== moduleId)
// //         : [...prev, moduleId]
// //     );
// //   };

// //   const handleCommentSubmit = () => {
// //     if (newComment.trim()) {
// //       const newDiscussion = {
// //         id: Date.now(),
// //         user: "You",
// //         avatar: "https://via.placeholder.com/40x40?text=U",
// //         content: newComment,
// //         timestamp: "just now",
// //         likes: 0,
// //         replies: []
// //       };
// //       setDiscussions([newDiscussion, ...discussions]);
// //       setNewComment('');
// //     }
// //   };

// //   const handleLike = (discussionId) => {
// //     if (likedComments.has(discussionId)) return;

// //     setLikedComments(prev => new Set([...prev, discussionId]));
// //     setDiscussions(prev =>
// //       prev.map(d =>
// //         d.id === discussionId
// //           ? { ...d, likes: d.likes + 1 }
// //           : d
// //       )
// //     );
// //   };

// //   const handleAddNote = () => {
// //     if (newNote.trim()) {
// //       const note = {
// //         id: Date.now(),
// //         content: newNote,
// //         timestamp: new Date().toLocaleTimeString(),
// //         lessonTitle: currentLesson?.title || 'General'
// //       };
// //       setNotes([note, ...notes]);
// //       setNewNote('');
// //     }
// //   };

// //   const handleReply = (discussionId) => {
// //     setReplyTo(discussionId);
// //   };

// //   const handleReplySubmit = (discussionId) => {
// //     if (replyContent.trim()) {
// //       const newReply = {
// //         id: Date.now(),
// //         user: "You",
// //         avatar: "https://via.placeholder.com/40x40?text=U",
// //         content: replyContent,
// //         timestamp: "just now",
// //         likes: 0
// //       };

// //       setDiscussions(prev =>
// //         prev.map(d =>
// //           d.id === discussionId
// //             ? { ...d, replies: [...d.replies, newReply] }
// //             : d
// //         )
// //       );

// //       setReplyContent('');
// //       setReplyTo(null);
// //     }
// //   };

// //   const handleTestComplete = async (testId, passed) => {
// //     if (passed) {
// //       await toggleLessonCompletion(testId);

// //       // Update progress in enrollment service for test completion
// //       try {
// //         const testWeight = 10; // Test weight for progress calculation
// //         await updateProgressByTestMutation.mutateAsync({
// //           userId: currentUserId,
// //           courseId: currentCourse.id,
// //           testId: testId.toString(),
// //           passed: passed,
// //           testWeight: testWeight
// //         });
// //       } catch (error) {
// //         // Error updating test progress
// //       }

// //       // Manually refetch progress to ensure UI updates
// //       setTimeout(() => {
// //         refetchProgress();
// //       }, 100);
// //     }
// //   };

// //   const handleOverallTestComplete = (passed) => {
// //     setOverallTestPassed(passed);
// //   };

// //   const handleQuizComplete = async (quizId, score, passed) => {
// //     setQuizAttempts(prev => ({
// //       ...prev,
// //       [quizId]: (prev[quizId] || 0) + 1
// //     }));

// //     setQuizScores(prev => ({
// //       ...prev,
// //       [quizId]: score
// //     }));

// //     if (passed) {
// //       await toggleLessonCompletion(quizId);

// //       // Update progress in enrollment service for quiz completion
// //       try {
// //         const testWeight = 15; // Quiz weight for progress calculation
// //         await updateProgressByTestMutation.mutateAsync({
// //           userId: currentUserId,
// //           courseId: currentCourse.id,
// //           testId: quizId.toString(),
// //           passed: passed,
// //           testWeight: testWeight
// //         });
// //       } catch (error) {
// //         // Error updating quiz progress
// //       }

// //       // Manually refetch progress to ensure UI updates
// //       setTimeout(() => {
// //         refetchProgress();
// //       }, 100);
// //     }
// //   };

// //   const handleAssignmentSubmit = async (title, description, file) => {
// //     const assignmentData = {
// //       id: currentLesson.id,
// //       title,
// //       description,
// //       file: file ? {
// //         name: file.name,
// //         size: file.size,
// //         type: file.type
// //       } : null,
// //       submittedAt: new Date().toISOString(),
// //       lessonTitle: currentLesson.title
// //     };

// //     setAssignmentSubmissions(prev => ({
// //       ...prev,
// //       [currentLesson.id]: assignmentData
// //     }));

// //     // Mark assignment as completed
// //     toggleLessonCompletion(currentLesson.id);
// //   };

// //   const handleAssignmentReview = () => {
// //     setShowAssignmentReview(true);
// //   };

// //   const handleCodingExerciseComplete = (exerciseId, passed) => {
// //     if (passed) {
// //       toggleLessonCompletion(exerciseId);
// //     }
// //   };

// //   const handleFeedbackSubmit = async (feedbackData, apiResponse) => {
// //     try {

// //       // Update state with the feedback data from backend
// //       if (apiResponse && apiResponse.success && apiResponse.enrollment) {
// //         setCurrentFeedback(apiResponse.enrollment);
// //         setFeedbackSubmitted(true);
// //         setShowFeedbackForm(false);

// //         // Also save to localStorage for backward compatibility
// //         const allFeedback = JSON.parse(localStorage.getItem('courseFeedback') || '{}');
// //         allFeedback[currentCourse.id] = {
// //           ...feedbackData,
// //           submittedAt: new Date().toISOString(),
// //           courseId: currentCourse.id,
// //           courseName: currentCourse.course_name
// //         };
// //         localStorage.setItem('courseFeedback', JSON.stringify(allFeedback));
// //         setCourseFeedback(allFeedback);

// //       } else {
// //         console.error('Invalid API response for feedback submission:', apiResponse);
// //         alert('Error: Invalid response from server. Please try again.');
// //       }
// //     } catch (error) {
// //       console.error('Error handling feedback submission:', error);
// //       alert('Error saving feedback. Please try again.');
// //     }
// //   };

// //   const handleFeedbackEdit = () => {
// //     setIsUpdatingFeedback(true);
// //     setShowFeedbackForm(true);
// //   };

// //   const handleFeedbackDelete = () => {
// //     setCurrentFeedback(null);
// //     setFeedbackSubmitted(false);
// //     setShowFeedbackForm(false);
// //   };

// //   const handleFeedbackCancel = () => {
// //     setShowFeedbackForm(false);
// //     setIsUpdatingFeedback(false);
// //   };

// //   // Define canGetCertificate function before it's used
// //   const canGetCertificate = () => {
// //     const progress = getProgressPercentage();
// //     // Check if there's a final test in the course
// //     const hasFinalTest = currentCourse && (currentCourse.courseSession || currentCourse.course_content)?.some(session =>
// //       session.content?.some(content => content.type === 'final-test')
// //     );
// //     // Can get certificate if progress is 100% and either no final test exists OR final test is passed, and feedback is submitted
// //     const canGet = progress === 100 && (!hasFinalTest || overallTestPassed) && feedbackSubmitted;

// //     return canGet;
// //   };

// //   const handleDownloadCertificate = () => {
// //     if (!canGetCertificate()) {
// //       alert('Please complete the course and submit feedback to download your certificate.');
// //       return;
// //     }

// //     // Create certificate content
// //     const certificateContent = `
// // Certificate of Completion

// // This is to certify that the student has successfully completed the course:

// // ${currentCourse.course_name}

// // Course Details:
// // - Instructor: ${currentCourse.instructorId || 'Unknown Instructor'}
// // - Duration: ${currentCourse.total_no_hours} hours
// // - Completion Date: ${new Date().toLocaleDateString()}
// // - Progress: 100%
// // - Feedback Rating: ${currentFeedback?.rating || courseFeedback[currentCourse.id]?.rating || 'N/A'} stars

// // This certificate is awarded upon successful completion of all course materials, assessments, and submission of course feedback.

// // Certificate ID: ${Date.now()}-${currentCourse.id}
// // Generated on: ${new Date().toLocaleString()}
// //     `;

// //     // Create and download the certificate
// //     const blob = new Blob([certificateContent], { type: 'text/plain' });
// //     const url = window.URL.createObjectURL(blob);
// //     const a = document.createElement('a');
// //     a.href = url;
// //     a.download = `${currentCourse.course_name}_Certificate.txt`;
// //     document.body.appendChild(a);
// //     a.click();
// //     window.URL.revokeObjectURL(url);
// //     document.body.removeChild(a);
// //   };

// //   // Function to check if lesson should show video player
// //   const shouldShowVideoPlayer = (lesson) => {
// //     if (!lesson) return false;
// //     return ['video', 'demo', 'theory', 'summary'].includes(lesson.type);
// //   };

// //   const handleLessonCheckboxToggle = async (moduleId, lessonId) => {
// //     // Find the lesson to get its current state
// //     let lesson = null;
// //     let newCompleted = false;

// //     if (courseContent[currentCourse.id] && courseContent[currentCourse.id].modules) {
// //       for (const module of courseContent[currentCourse.id].modules) {
// //         if (module.id === moduleId) {
// //           lesson = module.lessons.find(l => l.id === lessonId);
// //           if (lesson) {
// //             newCompleted = !lesson.completed;
// //             break;
// //           }
// //         }
// //       }
// //     }

// //     if (!lesson) return;

// //     // Update UI immediately for better user experience
// //     setCourseContent(prev => {
// //       const newContent = { ...prev };
// //       const courseId = currentCourse.id;

// //       if (newContent[courseId] && newContent[courseId].modules) {
// //         newContent[courseId] = {
// //           ...newContent[courseId],
// //           modules: newContent[courseId].modules.map(module => {
// //             if (module.id === moduleId) {
// //               return {
// //                 ...module,
// //                 lessons: module.lessons.map(l => {
// //                   if (l.id === lessonId) {
// //                     return {
// //                       ...l,
// //                       completed: newCompleted
// //                     };
// //                   }
// //                   return l;
// //                 })
// //               };
// //             }
// //             return module;
// //           })
// //         };
// //       }

// //       return newContent;
// //     });

// //     try {
// //       // Calculate lesson weight
// //       const totalLessons = getTotalLessonsCount();
// //       const lessonWeight = totalLessons > 0 ? (100 / totalLessons) : 0;

// //       // Update backend progress
// //       await updateLessonCompletion(lessonId, newCompleted, lessonWeight, lesson.type);

// //       // Force refresh progress to ensure UI is in sync with backend
// //       setTimeout(() => {
// //         forceRefreshProgress();
// //       }, 1000); // Increased timeout to ensure backend has time to process
// //     } catch (error) {
// //       console.error('Error updating lesson completion:', error);

// //       // Revert UI state if backend update fails
// //       setCourseContent(prev => {
// //         const newContent = { ...prev };
// //         const courseId = currentCourse.id;

// //         if (newContent[courseId] && newContent[courseId].modules) {
// //           newContent[courseId].modules.forEach(module => {
// //             if (module.id === moduleId) {
// //               module.lessons.forEach(l => {
// //                 if (l.id === lessonId) {
// //                   l.completed = !newCompleted; // Revert to original state
// //                 }
// //               });
// //             }
// //           });
// //         }

// //         return newContent;
// //       });

// //       // Show error message
// //       alert('Failed to update progress. Please try again.');
// //     }
// //   };

// //   const renderTabContent = () => {
// //     const overview = currentCourse ? {
// //       title: currentCourse.course_name,
// //       description: currentCourse.aboutCourse?.completeDescription || 'No description available',
// //       learn: currentCourse.outcome || [],
// //       prerequisites: currentCourse.aboutCourse?.skills || []
// //     } : null;

// //     switch (activeTab) {
// //       case 'overview':
// //         return (
// //           <div className="p-6">
// //             <h3 className="text-lg font-semibold mb-4" style={{ color: '#333A2F' }}>{overview?.title || 'Course Overview'}</h3>
// //             <p className="text-gray-700 mb-4">{overview?.description}</p>
// //             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
// //               <div className="bg-gray-50 p-4 rounded-lg">
// //                 <h4 className="font-semibold mb-2">What you'll learn</h4>
// //                 <ul className="text-sm text-gray-600 space-y-1">
// //                   {overview?.learn.map((item, i) => <li key={i}>• {item}</li>)}
// //                 </ul>
// //               </div>
// //               <div className="bg-gray-50 p-4 rounded-lg">
// //                 <h4 className="font-semibold mb-2">Prerequisites</h4>
// //                 <ul className="text-sm text-gray-600 space-y-1">
// //                   {overview?.prerequisites.map((item, i) => <li key={i}>• {item}</li>)}
// //                 </ul>
// //               </div>
// //             </div>
// //           </div>
// //         );
// //       case 'discussion':
// //         return (
// //           <DiscussionTab
// //             discussions={discussions}
// //             likedComments={likedComments}
// //             handleLike={handleLike}
// //             handleReply={handleReply}
// //             replyTo={replyTo}
// //             replyContent={replyContent}
// //             setReplyContent={setReplyContent}
// //             handleReplySubmit={handleReplySubmit}
// //             newComment={newComment}
// //             setNewComment={setNewComment}
// //             handleCommentSubmit={handleCommentSubmit}
// //           />
// //         );
// //       case 'announcements':
// //         return <AnnouncementsTab />;
// //       default:
// //         return null;
// //     }
// //   };

// //   if (!currentCourse) {
// //     return (
// //       <div className="text-center p-6 text-gray-700">
// //         <h2 className="text-xl font-bold mb-4">No Course Selected</h2>
// //         <p>Please select a course from your enrolled courses.</p>
// //         <button
// //           onClick={() => navigate('/catalog')}
// //           className="mt-4 bg-[#333A2F] text-white px-6 py-2 rounded-lg hover:bg-[#2a3028] transition-colors"
// //         >
// //           Go to Catalog
// //         </button>
// //       </div>
// //     );
// //   }

// //   // ===============================
// //   // MAIN RENDER
// //   // ===============================

// //   return (
// //     <div className="min-h-screen bg-gray-50 mt-25" style={{ backgroundColor: '#EBEDDF' }}>
// //       <div className="container mx-auto px-4 py-8">
// //         <div className="mb-6">
// //           <h1 className="text-3xl font-bold" style={{ color: '#333A2F' }}>
// //             {currentCourse.course_name || 'Course Title Not Available'}
// //           </h1>
// //         </div>

// //         <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
// //           {/* Content Section */}
// //           <div className="lg:col-span-3">
// //             {currentLesson && (currentLesson.type === 'test' || currentLesson.type === 'final-test') ? (
// //               <TestContent
// //                 currentLesson={currentLesson}
// //                 handleTestComplete={handleTestComplete}
// //                 handleOverallTestComplete={handleOverallTestComplete}
// //               />
// //             ) : currentLesson && currentLesson.type === 'quiz' ? (
// //               <div className="bg-white rounded-lg shadow-md overflow-hidden">
// //                 <div className="p-6 relative">
// //                   {/* Start Button - Top Right */}
// //                   <button
// //                     className="absolute top-4 right-4 py-2 px-3 rounded-lg text-white font-semibold text-xs flex items-center"
// //                     style={{ backgroundColor: '#333A2F' }}
// //                     onClick={() => navigate(`/user/course/${id}/quiz/${currentLesson.id}`)}
// //                   >
// //                     <Play className="w-3 h-3 mr-1" />
// //                     Start Quiz
// //                   </button>

// //                   <h2 className="text-xl font-semibold mb-4" style={{ color: '#333A2F' }}>
// //                     {currentLesson.title}
// //                   </h2>
// //                   <div className="flex items-center mb-4">
// //                     <span className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm font-medium mr-3">
// //                       <ClipboardCheck className="w-4 h-4 mr-1" />
// //                       quiz
// //                     </span>
// //                     <span className="text-gray-500 text-sm">{currentLesson.duration}</span>
// //                   </div>
// //                   <p className="text-gray-700 mb-4">{currentLesson.description}</p>
// //                   <div className="bg-gray-50 p-4 rounded-lg">
// //                     <h3 className="font-semibold mb-2">Instructions</h3>
// //                     <p className="text-sm text-gray-600">
// //                       Take the quiz to test your knowledge. You can retake it if needed.
// //                     </p>
// //                   </div>
// //                 </div>
// //               </div>
// //             ) : currentLesson && currentLesson.type === 'assignment' ? (
// //               <div className="bg-white rounded-lg shadow-md overflow-hidden">
// //                 <div className="p-6 relative">
// //                   {/* Start Button - Top Right */}
// //                   <button
// //                     className="absolute top-4 right-4 py-2 px-3 rounded-lg text-white font-semibold text-xs flex items-center"
// //                     style={{ backgroundColor: '#333A2F' }}
// //                     onClick={() => navigate(`/user/course/${id}/assignment/${currentLesson.id}`)}
// //                   >
// //                     <Play className="w-3 h-3 mr-1" />
// //                     Start Assignment
// //                   </button>

// //                   <h2 className="text-xl font-semibold mb-4" style={{ color: '#333A2F' }}>
// //                     {currentLesson.title}
// //                   </h2>
// //                   <div className="flex items-center mb-4">
// //                     <span className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm font-medium mr-3">
// //                       <MdOutlineAssignment className="w-4 h-4 mr-1" />
// //                       assignment
// //                     </span>
// //                     <span className="text-gray-500 text-sm">{currentLesson.duration}</span>
// //                   </div>
// //                   <p className="text-gray-700 mb-4">{currentLesson.description}</p>
// //                   <div className="bg-gray-50 p-4 rounded-lg">
// //                     <h3 className="font-semibold mb-2">Instructions</h3>
// //                     <p className="text-sm text-gray-600">
// //                       Complete the assignment and submit your work for review.
// //                     </p>
// //                   </div>
// //                 </div>
// //               </div>
// //             ) : currentLesson && currentLesson.type === 'coding-exercise' ? (
// //               <TestContent
// //                 currentLesson={currentLesson}
// //                 handleTestComplete={handleTestComplete}
// //                 handleOverallTestComplete={handleOverallTestComplete}
// //               />
// //             ) : currentLesson && currentLesson.type === 'video' ? (
// //               <div className="bg-white rounded-lg shadow-md overflow-hidden">
// //                 <div className="p-6">
// //                   <h2 className="text-xl font-semibold mb-4" style={{ color: '#333A2F' }}>
// //                     {currentLesson.title}
// //                   </h2>
// //                   <div className="flex items-center mb-4">
// //                     <span className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm font-medium mr-3">
// //                       <Play className="w-4 h-4 mr-1" />
// //                       video
// //                     </span>
// //                     <span className="text-gray-500 text-sm">{currentLesson.duration}</span>
// //                   </div>
// //                   <p className="text-gray-700 mb-4">{currentLesson.description}</p>

// //                   {/* Video Player - Only for video lessons */}
// //                   <VideoPlayer
// //                     videoUrl={currentLesson.videoUrl || currentLesson.video_url}
// //                     isPlaying={isPlaying}
// //                     isMuted={isMuted}
// //                     volume={volume}
// //                     currentTime={currentTime}
// //                     duration={duration}
// //                     onPlayPause={handlePlayPause}
// //                     onMute={handleMute}
// //                     onVolumeChange={handleVolumeChange}
// //                     onTimeUpdate={handleTimeUpdate}
// //                     onLoadedMetadata={handleLoadedMetadata}
// //                     onEnded={handleVideoEnded}
// //                     onSeek={handleSeek}
// //                     videoRef={videoRef}
// //                   />
// //                 </div>
// //               </div>
// //             ) : currentLesson ? (
// //               <div className="bg-white rounded-lg shadow-md overflow-hidden">
// //                 <div className="p-6">
// //                   <h2 className="text-xl font-semibold mb-4" style={{ color: '#333A2F' }}>
// //                     {currentLesson.title}
// //                   </h2>
// //                   <div className="flex items-center mb-4">
// //                     <span className="inline-flex items-center px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-sm font-medium mr-3">
// //                       <FileText className="w-4 h-4 mr-1" />
// //                       {currentLesson.type}
// //                     </span>
// //                     <span className="text-gray-500 text-sm">{currentLesson.duration}</span>
// //                   </div>
// //                   <p className="text-gray-700 mb-4">{currentLesson.description}</p>
// //                   <div className="bg-gray-50 p-4 rounded-lg">
// //                     <p className="text-sm text-gray-600">{currentLesson.content}</p>
// //                   </div>
// //                 </div>
// //               </div>
// //             ) : null}

// //             <TabNavigation
// //               activeTab={activeTab}
// //               setActiveTab={setActiveTab}
// //               renderTabContent={renderTabContent}
// //             />
// //           </div>

// //           {/* Course Sidebar */}
// //           <div className="space-y-6">
// //             <LessonSidebar
// //               currentCourse={currentCourse}
// //               courseContent={courseContent}
// //               expandedModule={expandedModule}
// //               onModuleToggle={handleModuleToggle}
// //               onLessonSelect={handleLessonSelect}
// //               getCompletedLessonsCount={getCompletedLessonsCount}
// //               getTotalLessonsCount={getTotalLessonsCount}
// //               getProgressPercentage={getProgressPercentage}
// //               canGetCertificate={canGetCertificate}
// //               showDiscussion={showDiscussion}
// //               setShowDiscussion={setShowDiscussion}
// //               discussions={discussions}
// //               likedComments={likedComments}
// //               handleLike={handleLike}
// //               handleReply={handleReply}
// //               replyTo={replyTo}
// //               replyContent={replyContent}
// //               setReplyContent={setReplyContent}
// //               handleReplySubmit={handleReplySubmit}
// //               newComment={newComment}
// //               setNewComment={setNewComment}
// //               handleCommentSubmit={handleCommentSubmit}
// //               onLessonCheckboxToggle={handleLessonCheckboxToggle}
// //               quizScores={quizScores}
// //               quizAttempts={quizAttempts}
// //               assignmentSubmissions={assignmentSubmissions}
// //               showCodingExercise={showCodingExercise}
// //               showFeedbackForm={showFeedbackForm}
// //               setShowFeedbackForm={setShowFeedbackForm}
// //               feedbackSubmitted={feedbackSubmitted}
// //               handleDownloadCertificate={handleDownloadCertificate}
// //               overallTestPassed={overallTestPassed}
// //               enrollmentProgress={enrollmentProgress}
// //               loadingProgress={loadingProgress}
// //               // New progress persistence data
// //               localProgress={localProgress}
// //               backendProgress={backendProgress}
// //               finalProgress={finalProgress}
// //               storedProgress={storedProgress}
// //               isSyncing={isSyncing}
// //               progressError={progressError}
// //               onForceRefresh={forceRefreshProgress}
// //               // New feedback props
// //               currentFeedback={currentFeedback}
// //               isLoadingFeedback={isLoadingFeedback}
// //               handleFeedbackEdit={handleFeedbackEdit}
// //               handleFeedbackDelete={handleFeedbackDelete}
// //               setActiveTab={setActiveTab}
// //             />
// //           </div>
// //         </div>
// //       </div>

// //       {/* Feedback Modal */}
// //       {showFeedbackForm && (
// //         <div className="fixed inset-0 z-[1000] overflow-hidden">
// //           {/* Glassmorphism backdrop */}
// //           <div className="absolute inset-0 bg-white/20 backdrop-blur-2xl" />
// //           {/* Content layer above */}
// //           <div className="absolute inset-0 flex items-center justify-center p-4 overflow-hidden">
// //             <div className="relative w-full max-w-4xl">
// //               <div className="absolute -top-10 right-0">
// //                 <button
// //                   onClick={handleFeedbackCancel}
// //                   className="text-white bg-black/40 hover:bg-black/60 rounded-full w-10 h-10 flex items-center justify-center text-2xl"
// //                   aria-label="Close feedback form"
// //                 >
// //                   ×
// //                 </button>
// //               </div>
// //               <CourseFeedbackForm
// //                 enrollmentId={enrollmentId}
// //                 onSubmit={handleFeedbackSubmit}
// //                 onCancel={handleFeedbackCancel}
// //                 isUpdate={isUpdatingFeedback}
// //                 variant="overlay"
// //               />
// //             </div>
// //           </div>
// //         </div>
// //       )}

// //     </div>
// //   );
// // };

// // export default Dashboard;
import { useState, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  CheckCircle,
  Clock,
  BookOpen,
  Award,
  MessageCircle,
  ThumbsUp,
  Reply,
  Send,
  ChevronDown,
  ChevronRight,
  Star,
  Users,
  Calendar,
  FileText,
  Info,
  Bell,
  MessageSquare,
  User,
  Target,
  Code,
  ClipboardCheck,
} from "lucide-react";
import { MdOutlineAssignment } from "react-icons/md";
import VideoPlayer from "./components/VideoPlayer";
import LessonSidebar from "./components/LessonSidebar";
import TabNavigation from "./components/TabNavigation";
import TestContent from "./components/TestContent";
import CourseList from "./components/CourseList";
import LessonInfo from "./components/LessonInfo";
import NotesTab from "./components/NotesTab";
import DiscussionTab from "./components/DiscussionTab";
import AnnouncementsTab from "./components/AnnouncementsTab";
import QATab from "./components/QATab";
import Quiz from "../quiz/Quiz";
import AssignmentForm from "../quiz/AssignmentForm";
import AssignmentReview from "../quiz/AssignmentReview";
import CodeEditor from "../quiz/CodeEditor";
import CourseFeedbackForm from "./components/CourseFeedbackForm";

import EnrollmentApiService from "../services/enrollmentApi";
import {
  useCheckEnrollment,
  useUpdateProgressByLessonCompletion,
  useUpdateProgressByTestCompletion,
} from "../hooks/useEnrollmentApi";
import { useCourseById, useAllCourses } from "../hooks/useCourseApi";
import { useProgressPersistence } from "../hooks/useProgressPersistence";
import LoadingSpinner from "../components/LoadingSpinner";

const Dashboard = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // Get current user ID (you'll need to implement this based on your auth system)
  const currentUserId = localStorage.getItem("userId") || "1"; // Temporary fallback

  // Helper function for formatting time
  const formatTime = (time) => {
    if (typeof time !== "number" || isNaN(time)) {
      return "0:00";
    }
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  // ===============================
  // ALL HOOKS MUST BE CALLED HERE - BEFORE ANY CONDITIONAL RETURNS
  // ===============================

  // API Hooks
  const {
    data: course,
    isLoading: courseLoading,
    error: courseError,
  } = useCourseById(id);
  const { data: allCourses, isLoading: allCoursesLoading } = useAllCourses();
  const { data: enrollmentData, isLoading: checkingEnrollment } =
    useCheckEnrollment(currentUserId, id);
  const updateProgressByLessonMutation = useUpdateProgressByLessonCompletion();
  const updateProgressByTestMutation = useUpdateProgressByTestCompletion();

  // ALL STATE HOOKS
  const [currentCourse, setCurrentCourse] = useState(course || {});
  const [currentLesson, setCurrentLesson] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [showDiscussion, setShowDiscussion] = useState(false);
  const [expandedModule, setExpandedModule] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [discussions, setDiscussions] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");
  const [replyTo, setReplyTo] = useState(null);
  const [replyContent, setReplyContent] = useState("");
  const [likedComments, setLikedComments] = useState(new Set());
  const [courseContent, setCourseContent] = useState({});
  const [overallTestPassed, setOverallTestPassed] = useState(false);
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState("");
  const [quizAttempts, setQuizAttempts] = useState({});
  const [quizScores, setQuizScores] = useState({});
  const [assignmentSubmissions, setAssignmentSubmissions] = useState({});
  const [showAssignmentReview, setShowAssignmentReview] = useState(false);
  const [showCodingExercise, setShowCodingExercise] = useState(false);
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [courseFeedback, setCourseFeedback] = useState({});
  const [enrollmentId, setEnrollmentId] = useState(null);
  const [currentFeedback, setCurrentFeedback] = useState(null);
  const [isLoadingFeedback, setIsLoadingFeedback] = useState(false);
  const [isUpdatingFeedback, setIsUpdatingFeedback] = useState(false);

  // Progress Persistence Hook - Call this after state initialization
  const {
    localProgress,
    backendProgress,
    finalProgress,
    storedProgress,
    loadingProgress,
    isSyncing,
    progressError,
    syncProgressWithBackend,
    updateLessonCompletion,
    forceRefreshProgress,
    refetchProgress,
    testProgressPersistence,
    enrollmentProgress,
  } = useProgressPersistence(
    currentUserId,
    id,
    courseContent?.[currentCourse?.id] || {}
  );

  // Load enrollment and feedback data when course changes
  useEffect(() => {
    if (currentCourse.id && currentUserId) {
      loadEnrollmentAndFeedback();
    }
  }, [currentCourse.id, currentUserId]);

  const [isQuizLoading, setIsQuizLoading] = useState(false);

  // Add this function after your other handler functions in Dashboard component
  const handleStartQuiz = async (lessonId) => {
    console.log("Starting quiz for lesson:", lessonId);
    setIsQuizLoading(true);

    try {
      // Find the quiz lesson
      const sessions =
        currentCourse.courseSession || currentCourse.course_content;
      let quizLesson = null;

      if (!sessions) {
        alert("No course content available");
        return;
      }

      // Search through all sessions for the specific lesson
      for (const session of sessions) {
        quizLesson = session.content?.find(
          (content) => content.id === lessonId && content.type === "quiz"
        );
        if (quizLesson) break;
      }

      if (!quizLesson) {
        alert("Quiz not found in course content");
        return;
      }

      // Detailed validation with user feedback
      if (!quizLesson.quiz_config) {
        alert("Quiz configuration not available for this lesson");
        return;
      }

      if (
        !quizLesson.quiz_config.questions ||
        quizLesson.quiz_config.questions.length === 0
      ) {
        alert(
          "This quiz has no questions configured yet. Please contact your instructor."
        );
        return;
      }

      console.log("Quiz config validated:", quizLesson.quiz_config);

      // Navigate with quiz data
      navigate(`/user/course/${id}/quiz/${lessonId}`, {
        state: {
          quizData: quizLesson.quiz_config,
          lessonInfo: {
            title: quizLesson.title,
            description: quizLesson.description,
            duration: quizLesson.duration,
            lessonId: lessonId,
            courseId: id,
            courseName: currentCourse.course_name,
          },
        },
      });
    } catch (error) {
      console.error("Error starting quiz:", error);
      alert("An error occurred while starting the quiz. Please try again.");
    } finally {
      setIsQuizLoading(false);
    }
  };
  // Track if enrollment check has been attempted to prevent infinite loops
  const [enrollmentCheckAttempted, setEnrollmentCheckAttempted] =
    useState(false);

  const loadEnrollmentAndFeedback = async () => {
    try {
      // Prevent multiple calls in the same session
      if (enrollmentCheckAttempted) return;
      setEnrollmentCheckAttempted(true);
      setIsLoadingFeedback(true);

      // Get enrollment data
      let enrollmentResponse = await EnrollmentApiService.getEnrollmentProgress(
        currentUserId,
        currentCourse.id
      );

      // Auto-enroll if not found for brand-new users
      if (!enrollmentResponse?.success || !enrollmentResponse?.enrollment) {
        try {
          const enrollResult = await EnrollmentApiService.safeEnrollUser(
            currentUserId,
            currentCourse.id
          );
          if (enrollResult?.success) {
            // Update local enrolled state for UI consistency
            try {
              const stored = JSON.parse(
                localStorage.getItem("enrolledCourses") || "{}"
              );
              stored[currentCourse.id] = true;
              localStorage.setItem("enrolledCourses", JSON.stringify(stored));
              window.dispatchEvent(new Event("storage"));
            } catch {}
            // Re-fetch progress after enrollment
            enrollmentResponse =
              await EnrollmentApiService.getEnrollmentProgress(
                currentUserId,
                currentCourse.id
              );
          }
        } catch (autoErr) {
          // Even if auto-enroll fails, try to get enrollment progress one more time
          // in case the user is already enrolled but the initial check failed
          try {
            enrollmentResponse =
              await EnrollmentApiService.getEnrollmentProgress(
                currentUserId,
                currentCourse.id
              );
          } catch (retryErr) {
            // Continue with the flow even if retry fails
          }
        }
      }

      if (enrollmentResponse?.success && enrollmentResponse?.enrollment) {
        const enrollment = enrollmentResponse.enrollment;
        setEnrollmentId(enrollment.enrollmentId);

        // Check if feedback exists
        if (enrollment.hasFeedback) {
          try {
            const feedbackResponse = await EnrollmentApiService.getFeedback(
              enrollment.enrollmentId
            );

            if (feedbackResponse.success && feedbackResponse.enrollment) {
              setCurrentFeedback(feedbackResponse.enrollment);
              setFeedbackSubmitted(true);
            }
          } catch (feedbackError) {
            // Don't fail the entire function if feedback loading fails
          }
        }
      }
    } catch (error) {
      // If enrollment doesn't exist, we'll handle it when user tries to submit feedback
    } finally {
      setIsLoadingFeedback(false);
    }
  };

  // Refs
  const videoRef = useRef(null);

  // ===============================
  // ALL EFFECTS MUST BE CALLED HERE
  // ===============================

  // Update currentCourse when course data changes
  useEffect(() => {
    if (course) {
      setCurrentCourse(course);
    }
  }, [course]);

  // Initialize course content from backend course data - support both structures
  useEffect(() => {
    const sessions = course?.courseSession || course?.course_content;
    if (course && sessions) {
      const contentMap = {};
      contentMap[course.id] = {
        modules: sessions.map((session, index) => ({
          id: index + 1,
          title: session.session || `Module ${index + 1}`,
          lessons: (session.content || []).map((content, contentIndex) => ({
            id: content.id,
            title: content.title,
            duration: content.duration,
            completed: false,
            videoUrl: content.url || null,
            type: content.type || "video",
            description: content.description,
          })),
        })),
      };
      setCourseContent(contentMap);
    }
  }, [course]);

  // Load completion data from localStorage and enrollment progress
  useEffect(() => {
    if (course) {
      // Load quiz results
      const quizResults = JSON.parse(
        localStorage.getItem("quizResults") || "{}"
      );
      const newQuizScores = {};
      const newQuizAttempts = {};

      Object.keys(quizResults).forEach((lessonId) => {
        const result = quizResults[lessonId];
        newQuizScores[lessonId] = result.score;
        newQuizAttempts[lessonId] = 1; // Assuming one attempt per quiz
      });

      setQuizScores(newQuizScores);
      setQuizAttempts(newQuizAttempts);

      // Load assignment submissions
      const assignments = JSON.parse(
        localStorage.getItem("assignmentSubmissions") || "{}"
      );
      setAssignmentSubmissions(assignments);

      // Load coding exercise results
      const codingResults = JSON.parse(
        localStorage.getItem("codingResults") || "{}"
      );

      // Load feedback data
      const feedbackData = JSON.parse(
        localStorage.getItem("courseFeedback") || "{}"
      );
      setCourseFeedback(feedbackData);
      setFeedbackSubmitted(feedbackData[course?.id] ? true : false);

      // Check if final test is completed
      const sessions = course.courseSession || course.course_content;
      if (sessions) {
        let finalTestCompleted = false;
        sessions.forEach((session) => {
          session.content.forEach((content) => {
            if (
              content.type === "final-test" &&
              quizResults[content.id]?.passed
            ) {
              finalTestCompleted = true;
            }
          });
        });
        setOverallTestPassed(finalTestCompleted);
      }

      // Mark completed lessons based on enrollment progress
      setCourseContent((prev) => {
        const newContent = { ...prev };
        const courseId = course.id;

        if (
          newContent[courseId] &&
          newContent[courseId].modules &&
          Array.isArray(newContent[courseId].modules)
        ) {
          newContent[courseId].modules.forEach((module) => {
            if (module.lessons && Array.isArray(module.lessons)) {
              module.lessons.forEach((lesson) => {
                // Note: Enrollment service doesn't track individual lesson completion
                // It only tracks overall progress percentage

                // Fallback to localStorage data
                if (lesson.type === "quiz" && quizResults[lesson.id]?.passed) {
                  lesson.completed = true;
                } else if (
                  lesson.type === "assignment" &&
                  assignments[lesson.id]
                ) {
                  lesson.completed = true;
                } else if (
                  lesson.type === "coding-exercise" &&
                  codingResults[lesson.id]?.passed
                ) {
                  lesson.completed = true;
                }
              });
            }
          });
        }

        return newContent;
      });
    }
  }, [course, enrollmentProgress]);

  // Automatically set currentLesson to the first lesson of the first module
  useEffect(() => {
    if (!currentLesson && currentCourse) {
      const sessions =
        currentCourse.courseSession || currentCourse.course_content;
      if (sessions && sessions.length > 0) {
        const firstModule = sessions[0];
        if (
          firstModule &&
          firstModule.content &&
          firstModule.content.length > 0
        ) {
          const firstContent = firstModule.content[0];
          setCurrentLesson({
            ...firstContent,
            videoUrl: firstContent.url || null,
            type: firstContent.type || "video",
          });
        }
      }
    }
  }, [currentLesson, currentCourse]);

  // Force refresh progress when component mounts and when dependencies change
  useEffect(() => {
    if (currentUserId && id) {
      forceRefreshProgress();
    }
  }, [currentUserId, id]);

  // Define getProgressPercentage function before it's used
  const getProgressPercentage = () => {
    // Use the final progress from the persistence hook
    return finalProgress;
  };

  // Define helper functions before they're used in useEffect
  const getCompletedLessonsCount = () => {
    // Fallback to local state since enrollment doesn't track individual lesson completion
    if (
      !currentCourse ||
      !courseContent[currentCourse.id] ||
      !courseContent[currentCourse.id].modules
    )
      return 0;

    let completed = 0;
    courseContent[currentCourse.id].modules.forEach((module) => {
      if (module.lessons && Array.isArray(module.lessons)) {
        module.lessons.forEach((lesson) => {
          if (lesson.completed) completed++;
        });
      }
    });
    return completed;
  };

  const getTotalLessonsCount = () => {
    if (
      !currentCourse ||
      !courseContent[currentCourse.id] ||
      !courseContent[currentCourse.id].modules
    )
      return 0;

    let total = 0;
    courseContent[currentCourse.id].modules.forEach((module) => {
      if (module.lessons && Array.isArray(module.lessons)) {
        total += module.lessons.length;
      }
    });
    return total;
  };

  // Sync local lesson completion status with backend progress
  useEffect(() => {
    if (
      enrollmentProgress &&
      enrollmentProgress.success &&
      enrollmentProgress.enrollment &&
      enrollmentProgress.enrollment.progress !== undefined &&
      course
    ) {
      const backendProgress = enrollmentProgress.enrollment.progress;
      const totalLessons = getTotalLessonsCount();
      const completedLessons = Math.round(
        (backendProgress / 100) * totalLessons
      );

      // Update local lesson completion status based on backend progress
      setCourseContent((prev) => {
        const newContent = { ...prev };
        const courseId = course.id;

        if (newContent[courseId] && newContent[courseId].modules) {
          let lessonIndex = 0;

          newContent[courseId] = {
            ...newContent[courseId],
            modules: newContent[courseId].modules.map((module) => {
              return {
                ...module,
                lessons: module.lessons.map((lesson) => {
                  const shouldBeCompleted = lessonIndex < completedLessons;
                  lessonIndex++;

                  return {
                    ...lesson,
                    completed: shouldBeCompleted,
                  };
                }),
              };
            }),
          };
        }

        return newContent;
      });
    }
  }, [enrollmentProgress, course]);

  // ===============================
  // CONDITIONAL RETURNS CAN NOW HAPPEN SAFELY AFTER ALL HOOKS
  // ===============================

  // Show loading state while fetching course
  if (courseLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: "#EBEDDF" }}
      >
        <div className="text-center">
          <LoadingSpinner size="large" text="Loading course..." />
        </div>
      </div>
    );
  }

  // Show error state if course fetch failed
  if (courseError) {
    return (
      <div className="text-center p-6 text-gray-700">
        <h2 className="text-xl font-bold mb-4">Error Loading Course</h2>
        <p className="mb-4">Error: {courseError.message}</p>
        <p className="mb-4">Course ID: {id}</p>
        <button
          onClick={() => navigate("/catalog")}
          className="bg-[#333A2F] text-white px-6 py-2 rounded-lg hover:bg-[#2a3028] transition-colors"
        >
          Go to Catalog
        </button>
      </div>
    );
  }

  // If course not found, show message with available courses
  if (!course) {
    return (
      <div className="text-center p-6 text-gray-700">
        <h2 className="text-xl font-bold mb-4">Course Not Found</h2>
        <p className="mb-4">
          The course with ID "{id}" was not found in the database.
        </p>

        {!allCoursesLoading && allCourses && allCourses.length > 0 && (
          <div className="mb-6 p-4 bg-gray-100 rounded-lg">
            <h3 className="font-semibold mb-2">
              Available Courses in Database:
            </h3>
            <div className="text-left max-h-60 overflow-y-auto">
              {allCourses.map((availableCourse, index) => (
                <div
                  key={availableCourse.id}
                  className="mb-2 p-2 bg-white rounded border"
                >
                  <p>
                    <strong>ID:</strong> {availableCourse.id}
                  </p>
                  <p>
                    <strong>Name:</strong>{" "}
                    {availableCourse.course_name || "N/A"}
                  </p>
                  <p>
                    <strong>Course Sessions:</strong>{" "}
                    {availableCourse.courseSession
                      ? availableCourse.courseSession.length
                      : 0}
                  </p>
                  <p>
                    <strong>Course Content:</strong>{" "}
                    {availableCourse.course_content
                      ? availableCourse.course_content.length
                      : 0}
                  </p>
                  <button
                    onClick={() =>
                      navigate(`/user/course/${availableCourse.id}`)
                    }
                    className="mt-2 px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                  >
                    View This Course
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          onClick={() => navigate("/catalog")}
          className="bg-[#333A2F] text-white px-6 py-2 rounded-lg hover:bg-[#2a3028] transition-colors"
        >
          Go to Catalog
        </button>
      </div>
    );
  }

  // Check if course has content - support both courseSession and course_content
  const courseSessions = course.courseSession || course.course_content;
  const hasContent = courseSessions && courseSessions.length > 0;

  if (!hasContent) {
    return (
      <div className="text-center p-6 text-gray-700">
        <h2 className="text-xl font-bold mb-4">No Course Content</h2>
        <p className="mb-4">This course doesn't have any content yet.</p>

        {/* Available Courses Section */}
        {!allCoursesLoading && allCourses && allCourses.length > 0 && (
          <div className="mb-6 p-4 bg-blue-50 rounded-lg">
            <h3 className="font-semibold mb-2 text-blue-800">
              Available Courses with Content:
            </h3>
            <div className="text-left max-h-60 overflow-y-auto">
              {allCourses
                .filter(
                  (c) =>
                    (c.courseSession && c.courseSession.length > 0) ||
                    (c.course_content && c.course_content.length > 0)
                )
                .map((availableCourse, index) => (
                  <div
                    key={availableCourse.id}
                    className="mb-2 p-2 bg-white rounded border"
                  >
                    <p>
                      <strong>ID:</strong> {availableCourse.id}
                    </p>
                    <p>
                      <strong>Name:</strong>{" "}
                      {availableCourse.course_name || "N/A"}
                    </p>
                    <p>
                      <strong>Course Sessions:</strong>{" "}
                      {availableCourse.courseSession
                        ? availableCourse.courseSession.length
                        : 0}
                    </p>
                    <p>
                      <strong>Course Content:</strong>{" "}
                      {availableCourse.course_content
                        ? availableCourse.course_content.length
                        : 0}
                    </p>
                    <p>
                      <strong>First Session Content:</strong>{" "}
                      {availableCourse.courseSession?.[0]?.content?.length ||
                        availableCourse.course_content?.[0]?.content?.length ||
                        0}{" "}
                      items
                    </p>
                    <button
                      onClick={() =>
                        navigate(`/user/course/${availableCourse.id}`)
                      }
                      className="mt-2 px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                    >
                      View This Course
                    </button>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Troubleshooting Section */}
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <h3 className="font-semibold mb-2 text-red-800">
            🔧 Troubleshooting Guide
          </h3>
          <div className="text-sm text-red-700 space-y-2">
            <p>
              <strong>Common Issues:</strong>
            </p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>
                <strong>Course doesn't exist:</strong> The ID might not be in
                your database
              </li>
              <li>
                <strong>Backend not running:</strong> Make sure your course
                service is running on port 8080
              </li>
              <li>
                <strong>No course content:</strong> The course exists but has no
                courseSession/course_content data
              </li>
              <li>
                <strong>Database empty:</strong> You might need to add some
                sample courses to your database
              </li>
            </ul>
            <p className="mt-2">
              <strong>Next Steps:</strong>
            </p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>Check the console logs for detailed debugging information</li>
              <li>
                Look at the "Available Courses" section above to see what
                courses exist
              </li>
              <li>
                Click on any available course to test with a course that
                actually exists
              </li>
              <li>Verify your backend services are running properly</li>
            </ul>
          </div>
        </div>

        <button
          onClick={() => navigate("/catalog")}
          className="bg-[#333A2F] text-white px-6 py-2 rounded-lg hover:bg-[#2a3028] transition-colors"
        >
          Go to Catalog
        </button>
      </div>
    );
  }

  // Check if user is enrolled
  // First check if we have enrollment data from the hook

  if (!checkingEnrollment && !enrollmentData?.enrolled) {
    // If not enrolled according to the hook, check localStorage as a fallback
    const storedEnrollments = JSON.parse(
      localStorage.getItem("enrolledCourses") || "{}"
    );
    const isEnrolledLocally = storedEnrollments[id];

    // If locally enrolled but backend doesn't show it, try to auto-enroll

    // Only show not enrolled message if both backend and local storage indicate not enrolled
    if (!isEnrolledLocally) {
      return (
        <div className="text-center p-6">
          <div className="max-w-md mx-auto bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-[#333A2F] mb-4">
              Not Enrolled
            </h2>
            <p className="text-gray-600 mb-4">
              You need to enroll in this course to access the content.
            </p>
            <button
              onClick={() => navigate("/catalog")}
              className="bg-[#333A2F] text-white px-6 py-2 rounded-lg hover:bg-[#2a3028] transition-colors"
            >
              Go to Catalog
            </button>
          </div>
        </div>
      );
    }
  }

  // ===============================
  // HELPER FUNCTIONS
  // ===============================

  const handleCourseSelect = (course) => {
    setCurrentCourse(course);
    // Set first lesson from the selected course
    const sessions = course.courseSession || course.course_content;
    if (sessions && sessions.length > 0) {
      const firstModule = sessions[0];
      if (firstModule.content?.length > 0) {
        const firstContent = firstModule.content[0];
        setCurrentLesson({
          ...firstContent,
          videoUrl: firstContent.url || null,
          type: firstContent.type || "video",
        });
      }
    }
  };

  // Removed formatTime function from here - will be moved inside the component

  const handleLessonSelect = (lesson) => {
    setCurrentLesson(lesson);
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const toggleLessonCompletion = async (lessonId) => {
    // Find the lesson first to get its current state
    const lesson = courseContent[currentCourse.id]?.modules
      .flatMap((module) => module.lessons)
      .find((lesson) => lesson.id === lessonId);

    if (!lesson) {
      return;
    }

    const newCompletedState = !lesson.completed;
    const totalLessons = getTotalLessonsCount();
    const lessonWeight = totalLessons > 0 ? 100 / totalLessons : 0; // Calculate weight based on total lessons

    // Update local state immediately for better UX
    setCourseContent((prev) => {
      const newContent = { ...prev };
      const courseId = currentCourse.id;

      if (
        newContent[courseId] &&
        newContent[courseId].modules &&
        Array.isArray(newContent[courseId].modules)
      ) {
        newContent[courseId].modules.forEach((module) => {
          if (module.lessons && Array.isArray(module.lessons)) {
            module.lessons.forEach((lesson) => {
              if (lesson.id === lessonId) {
                lesson.completed = newCompletedState;
              }
            });
          }
        });
      }

      return newContent;
    });

    // Update progress in enrollment service using the new hook
    try {
      const result = await updateLessonCompletion(
        lessonId,
        newCompletedState,
        lessonWeight,
        lesson.type
      );

      // The hook will automatically handle cache invalidation and refetching
    } catch (error) {
      // Revert local state if API call failed
      setCourseContent((prev) => {
        const newContent = { ...prev };
        const courseId = currentCourse.id;

        if (
          newContent[courseId] &&
          newContent[courseId].modules &&
          Array.isArray(newContent[courseId].modules)
        ) {
          newContent[courseId].modules.forEach((module) => {
            if (module.lessons && Array.isArray(module.lessons)) {
              module.lessons.forEach((lesson) => {
                if (lesson.id === lessonId) {
                  lesson.completed = !newCompletedState; // Revert to original state
                }
              });
            }
          });
        }

        return newContent;
      });

      // Show error message to user
      alert("Failed to update progress. Please try again.");
    }
  };

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleVideoEnded = () => {
    setIsPlaying(false);
    if (currentLesson && !currentLesson.completed) {
      toggleLessonCompletion(currentLesson.id);
    }
  };

  const handleSeek = (e) => {
    if (videoRef.current) {
      const newTime = (e.target.value / 100) * duration;
      videoRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const handleModuleToggle = (moduleId) => {
    setExpandedModule((prev) =>
      prev.includes(moduleId)
        ? prev.filter((id) => id !== moduleId)
        : [...prev, moduleId]
    );
  };

  const handleCommentSubmit = () => {
    if (newComment.trim()) {
      const newDiscussion = {
        id: Date.now(),
        user: "You",
        avatar: "https://via.placeholder.com/40x40?text=U",
        content: newComment,
        timestamp: "just now",
        likes: 0,
        replies: [],
      };
      setDiscussions([newDiscussion, ...discussions]);
      setNewComment("");
    }
  };

  const handleLike = (discussionId) => {
    if (likedComments.has(discussionId)) return;

    setLikedComments((prev) => new Set([...prev, discussionId]));
    setDiscussions((prev) =>
      prev.map((d) =>
        d.id === discussionId ? { ...d, likes: d.likes + 1 } : d
      )
    );
  };

  const handleAddNote = () => {
    if (newNote.trim()) {
      const note = {
        id: Date.now(),
        content: newNote,
        timestamp: new Date().toLocaleTimeString(),
        lessonTitle: currentLesson?.title || "General",
      };
      setNotes([note, ...notes]);
      setNewNote("");
    }
  };

  const handleReply = (discussionId) => {
    setReplyTo(discussionId);
  };

  const handleReplySubmit = (discussionId) => {
    if (replyContent.trim()) {
      const newReply = {
        id: Date.now(),
        user: "You",
        avatar: "https://via.placeholder.com/40x40?text=U",
        content: replyContent,
        timestamp: "just now",
        likes: 0,
      };

      setDiscussions((prev) =>
        prev.map((d) =>
          d.id === discussionId
            ? { ...d, replies: [...d.replies, newReply] }
            : d
        )
      );

      setReplyContent("");
      setReplyTo(null);
    }
  };

  const handleTestComplete = async (testId, passed) => {
    if (passed) {
      await toggleLessonCompletion(testId);

      // Update progress in enrollment service for test completion
      try {
        const testWeight = 10; // Test weight for progress calculation
        await updateProgressByTestMutation.mutateAsync({
          userId: currentUserId,
          courseId: currentCourse.id,
          testId: testId.toString(),
          passed: passed,
          testWeight: testWeight,
        });
      } catch (error) {
        // Error updating test progress
      }

      // Manually refetch progress to ensure UI updates
      setTimeout(() => {
        refetchProgress();
      }, 100);
    }
  };

  const handleOverallTestComplete = (passed) => {
    setOverallTestPassed(passed);
  };

  const handleQuizComplete = async (quizId, score, passed) => {
    console.log("Quiz completed:", { quizId, score, passed });

    // Update local quiz tracking
    setQuizAttempts((prev) => ({
      ...prev,
      [quizId]: (prev[quizId] || 0) + 1,
    }));

    setQuizScores((prev) => ({
      ...prev,
      [quizId]: score,
    }));

    // Store quiz results in localStorage for persistence
    const quizResults = JSON.parse(localStorage.getItem("quizResults") || "{}");
    quizResults[quizId] = {
      score: score,
      passed: passed,
      attempts: (quizResults[quizId]?.attempts || 0) + 1,
      lastAttempt: new Date().toISOString(),
      lessonId: quizId,
    };
    localStorage.setItem("quizResults", JSON.stringify(quizResults));

    if (passed) {
      // Mark lesson as completed
      await toggleLessonCompletion(quizId);

      // Update progress in enrollment service for quiz completion
      try {
        const testWeight = 15; // Quiz weight for progress calculation
        await updateProgressByTestMutation.mutateAsync({
          userId: currentUserId,
          courseId: currentCourse.id,
          testId: quizId.toString(),
          passed: passed,
          testWeight: testWeight,
        });

        console.log("Quiz progress updated successfully");
      } catch (error) {
        console.error("Error updating quiz progress:", error);
        // Don't fail the entire flow if backend update fails
      }

      // Manually refetch progress to ensure UI updates
      setTimeout(() => {
        refetchProgress();
      }, 100);
    }
  };

  const handleAssignmentSubmit = async (title, description, file) => {
    const assignmentData = {
      id: currentLesson.id,
      title,
      description,
      file: file
        ? {
            name: file.name,
            size: file.size,
            type: file.type,
          }
        : null,
      submittedAt: new Date().toISOString(),
      lessonTitle: currentLesson.title,
    };

    setAssignmentSubmissions((prev) => ({
      ...prev,
      [currentLesson.id]: assignmentData,
    }));

    // Mark assignment as completed
    toggleLessonCompletion(currentLesson.id);
  };

  const handleAssignmentReview = () => {
    setShowAssignmentReview(true);
  };

  const handleCodingExerciseComplete = (exerciseId, passed) => {
    if (passed) {
      toggleLessonCompletion(exerciseId);
    }
  };

  const handleFeedbackSubmit = async (feedbackData, apiResponse) => {
    try {
      // Update state with the feedback data from backend
      if (apiResponse && apiResponse.success && apiResponse.enrollment) {
        setCurrentFeedback(apiResponse.enrollment);
        setFeedbackSubmitted(true);
        setShowFeedbackForm(false);

        // Also save to localStorage for backward compatibility
        const allFeedback = JSON.parse(
          localStorage.getItem("courseFeedback") || "{}"
        );
        allFeedback[currentCourse.id] = {
          ...feedbackData,
          submittedAt: new Date().toISOString(),
          courseId: currentCourse.id,
          courseName: currentCourse.course_name,
        };
        localStorage.setItem("courseFeedback", JSON.stringify(allFeedback));
        setCourseFeedback(allFeedback);
      } else {
        console.error(
          "Invalid API response for feedback submission:",
          apiResponse
        );
        alert("Error: Invalid response from server. Please try again.");
      }
    } catch (error) {
      console.error("Error handling feedback submission:", error);
      alert("Error saving feedback. Please try again.");
    }
  };

  const handleFeedbackEdit = () => {
    setIsUpdatingFeedback(true);
    setShowFeedbackForm(true);
  };

  const handleFeedbackDelete = () => {
    setCurrentFeedback(null);
    setFeedbackSubmitted(false);
    setShowFeedbackForm(false);
  };

  const handleFeedbackCancel = () => {
    setShowFeedbackForm(false);
    setIsUpdatingFeedback(false);
  };

  // Define canGetCertificate function before it's used
  const canGetCertificate = () => {
    const progress = getProgressPercentage();
    // Check if there's a final test in the course
    const hasFinalTest =
      currentCourse &&
      (currentCourse.courseSession || currentCourse.course_content)?.some(
        (session) =>
          session.content?.some((content) => content.type === "final-test")
      );
    // Can get certificate if progress is 100% and either no final test exists OR final test is passed, and feedback is submitted
    const canGet =
      progress === 100 &&
      (!hasFinalTest || overallTestPassed) &&
      feedbackSubmitted;

    return canGet;
  };

  const handleDownloadCertificate = () => {
    if (!canGetCertificate()) {
      alert(
        "Please complete the course and submit feedback to download your certificate."
      );
      return;
    }

    // Create certificate content
    const certificateContent = `
Certificate of Completion

This is to certify that the student has successfully completed the course:

${currentCourse.course_name}

Course Details:
- Instructor: ${currentCourse.instructorId || "Unknown Instructor"}
- Duration: ${currentCourse.total_no_hours} hours
- Completion Date: ${new Date().toLocaleDateString()}
- Progress: 100%
- Feedback Rating: ${
      currentFeedback?.rating ||
      courseFeedback[currentCourse.id]?.rating ||
      "N/A"
    } stars

This certificate is awarded upon successful completion of all course materials, assessments, and submission of course feedback.

Certificate ID: ${Date.now()}-${currentCourse.id}
Generated on: ${new Date().toLocaleString()}
    `;

    // Create and download the certificate
    const blob = new Blob([certificateContent], { type: "text/plain" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${currentCourse.course_name}_Certificate.txt`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  // Function to check if lesson should show video player
  const shouldShowVideoPlayer = (lesson) => {
    if (!lesson) return false;
    return ["video", "demo", "theory", "summary"].includes(lesson.type);
  };

  const handleLessonCheckboxToggle = async (moduleId, lessonId) => {
    // Find the lesson to get its current state
    let lesson = null;
    let newCompleted = false;

    if (
      courseContent[currentCourse.id] &&
      courseContent[currentCourse.id].modules
    ) {
      for (const module of courseContent[currentCourse.id].modules) {
        if (module.id === moduleId) {
          lesson = module.lessons.find((l) => l.id === lessonId);
          if (lesson) {
            newCompleted = !lesson.completed;
            break;
          }
        }
      }
    }

    if (!lesson) return;

    // Update UI immediately for better user experience
    setCourseContent((prev) => {
      const newContent = { ...prev };
      const courseId = currentCourse.id;

      if (newContent[courseId] && newContent[courseId].modules) {
        newContent[courseId] = {
          ...newContent[courseId],
          modules: newContent[courseId].modules.map((module) => {
            if (module.id === moduleId) {
              return {
                ...module,
                lessons: module.lessons.map((l) => {
                  if (l.id === lessonId) {
                    return {
                      ...l,
                      completed: newCompleted,
                    };
                  }
                  return l;
                }),
              };
            }
            return module;
          }),
        };
      }

      return newContent;
    });

    try {
      // Calculate lesson weight
      const totalLessons = getTotalLessonsCount();
      const lessonWeight = totalLessons > 0 ? 100 / totalLessons : 0;

      // Update backend progress
      await updateLessonCompletion(
        lessonId,
        newCompleted,
        lessonWeight,
        lesson.type
      );

      // Force refresh progress to ensure UI is in sync with backend
      setTimeout(() => {
        forceRefreshProgress();
      }, 1000); // Increased timeout to ensure backend has time to process
    } catch (error) {
      console.error("Error updating lesson completion:", error);

      // Revert UI state if backend update fails
      setCourseContent((prev) => {
        const newContent = { ...prev };
        const courseId = currentCourse.id;

        if (newContent[courseId] && newContent[courseId].modules) {
          newContent[courseId].modules.forEach((module) => {
            if (module.id === moduleId) {
              module.lessons.forEach((l) => {
                if (l.id === lessonId) {
                  l.completed = !newCompleted; // Revert to original state
                }
              });
            }
          });
        }

        return newContent;
      });

      // Show error message
      alert("Failed to update progress. Please try again.");
    }
  };

  const renderTabContent = () => {
    const overview = currentCourse
      ? {
          title: currentCourse.course_name,
          description:
            currentCourse.aboutCourse?.completeDescription ||
            "No description available",
          learn: currentCourse.outcome || [],
          prerequisites: currentCourse.aboutCourse?.skills || [],
        }
      : null;

    switch (activeTab) {
      case "overview":
        return (
          <div className="p-6">
            <h3
              className="text-lg font-semibold mb-4"
              style={{ color: "#333A2F" }}
            >
              {overview?.title || "Course Overview"}
            </h3>
            <p className="text-gray-700 mb-4">{overview?.description}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold mb-2">What you'll learn</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  {overview?.learn.map((item, i) => (
                    <li key={i}>• {item}</li>
                  ))}
                </ul>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold mb-2">Prerequisites</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  {overview?.prerequisites.map((item, i) => (
                    <li key={i}>• {item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        );
      case "discussion":
        return (
          <DiscussionTab
            discussions={discussions}
            likedComments={likedComments}
            handleLike={handleLike}
            handleReply={handleReply}
            replyTo={replyTo}
            replyContent={replyContent}
            setReplyContent={setReplyContent}
            handleReplySubmit={handleReplySubmit}
            newComment={newComment}
            setNewComment={setNewComment}
            handleCommentSubmit={handleCommentSubmit}
          />
        );
//<<<<<<< Intructor-Announcement
      case 'announcements':
        return <AnnouncementsTab courseId={currentCourse.id} />;
//=======
    //  case "announcements":
  //      return <AnnouncementsTab />;
//>>>>>>> main
      default:
        return null;
    }
  };

  if (!currentCourse) {
    return (
      <div className="text-center p-6 text-gray-700">
        <h2 className="text-xl font-bold mb-4">No Course Selected</h2>
        <p>Please select a course from your enrolled courses.</p>
        <button
          onClick={() => navigate("/catalog")}
          className="mt-4 bg-[#333A2F] text-white px-6 py-2 rounded-lg hover:bg-[#2a3028] transition-colors"
        >
          Go to Catalog
        </button>
      </div>
    );
  }

  // ===============================
  // MAIN RENDER
  // ===============================

  return (
    <div
      className="min-h-screen bg-gray-50 mt-25"
      style={{ backgroundColor: "#EBEDDF" }}
    >
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold" style={{ color: "#333A2F" }}>
            {currentCourse.course_name || "Course Title Not Available"}
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Content Section */}
          <div className="lg:col-span-3">
            {currentLesson &&
            (currentLesson.type === "test" ||
              currentLesson.type === "final-test") ? (
              <TestContent
                currentLesson={currentLesson}
                handleTestComplete={handleTestComplete}
                handleOverallTestComplete={handleOverallTestComplete}
              />
            ) : // Update the quiz rendering section in your Dashboard component
            currentLesson && currentLesson.type === "quiz" ? (
              <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="p-6 relative">
                  {/* Start Quiz Button with loading state */}
                  <button
                    className={`absolute top-4 right-4 py-2 px-3 rounded-lg text-white font-semibold text-xs flex items-center ${
                      isQuizLoading
                        ? "bg-gray-400"
                        : "bg-[#333A2F] hover:bg-[#2a3028]"
                    }`}
                    onClick={() => handleStartQuiz(currentLesson.id)}
                    disabled={isQuizLoading}
                  >
                    {isQuizLoading ? (
                      <>
                        <svg
                          className="animate-spin -ml-1 mr-2 h-3 w-3 text-white"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          ></path>
                        </svg>
                        Loading...
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3 mr-1" />
                        Start Quiz
                      </>
                    )}
                  </button>

                  <h2
                    className="text-xl font-semibold mb-4"
                    style={{ color: "#333A2F" }}
                  >
                    {currentLesson.title}
                  </h2>

                  <div className="flex items-center mb-4">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm font-medium mr-3">
                      <ClipboardCheck className="w-4 h-4 mr-1" />
                      Quiz
                    </span>
                    <span className="text-gray-500 text-sm">
                      {currentLesson.duration}
                    </span>

                    {/* Show quiz status if attempted */}
                    {quizAttempts[currentLesson.id] && (
                      <span className="ml-3 text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                        Attempted: {quizAttempts[currentLesson.id]} time(s)
                        {quizScores[currentLesson.id] !== undefined &&
                          ` • Score: ${quizScores[currentLesson.id]}%`}
                      </span>
                    )}
                  </div>

                  <p className="text-gray-700 mb-4">
                    {currentLesson.description}
                  </p>

                  {/* Quiz Preview Section */}
                  {currentLesson.quiz_config ? (
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h3 className="font-semibold mb-2">Quiz Details</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-gray-600 mb-1">
                            <strong>Topic:</strong>{" "}
                            {currentLesson.quiz_config.topic ||
                              "General Knowledge"}
                          </p>
                          <p className="text-gray-600 mb-1">
                            <strong>Questions:</strong>{" "}
                            {currentLesson.quiz_config.questions.length}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-600 mb-1">
                            <strong>Duration:</strong> {currentLesson.duration}
                          </p>
                          <p className="text-gray-600 mb-1">
                            <strong>Passing Score:</strong> 70%
                          </p>
                        </div>
                      </div>

                      {/* Sample Question Preview */}
                      {currentLesson.quiz_config.questions.length > 0 && (
                        <div className="mt-4">
                          <h4 className="font-medium mb-2">Sample Question:</h4>
                          <div className="bg-white p-3 rounded border">
                            <p className="font-medium mb-2">
                              {currentLesson.quiz_config.questions[0].question}
                            </p>
                            <ul className="space-y-1">
                              {currentLesson.quiz_config.questions[0].options.map(
                                (option, idx) => (
                                  <li
                                    key={idx}
                                    className="text-sm text-gray-600"
                                  >
                                    • {option}
                                  </li>
                                )
                              )}
                            </ul>
                          </div>
                        </div>
                      )}

                      <div className="mt-4 p-3 bg-blue-50 border-l-4 border-blue-400 rounded-r">
                        <p className="text-sm text-blue-700">
                          <strong>Note:</strong> You'll need to score at least
                          70% to pass this quiz. You can attempt the quiz
                          multiple times.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                      <h3 className="font-semibold mb-2 text-red-800">
                        Quiz Not Configured
                      </h3>
                      <p className="text-sm text-red-700">
                        This quiz doesn't have any questions configured yet.
                        Please contact your instructor.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ) : // Also update your handleQuizComplete function to work with the new structure
            // Find and replace your existing handleQuizComplete function:

            currentLesson && currentLesson.type === "assignment" ? (
              <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="p-6 relative">
                  {/* Start Button - Top Right */}
                  <button
                    className="absolute top-4 right-4 py-2 px-3 rounded-lg text-white font-semibold text-xs flex items-center"
                    style={{ backgroundColor: "#333A2F" }}
                    onClick={() =>
                      navigate(
                        `/user/course/${id}/assignment/${currentLesson.id}`
                      )
                    }
                  >
                    <Play className="w-3 h-3 mr-1" />
                    Start Assignment
                  </button>

                  <h2
                    className="text-xl font-semibold mb-4"
                    style={{ color: "#333A2F" }}
                  >
                    {currentLesson.title}
                  </h2>
                  <div className="flex items-center mb-4">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm font-medium mr-3">
                      <MdOutlineAssignment className="w-4 h-4 mr-1" />
                      assignment
                    </span>
                    <span className="text-gray-500 text-sm">
                      {currentLesson.duration}
                    </span>
                  </div>
                  <p className="text-gray-700 mb-4">
                    {currentLesson.description}
                  </p>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-semibold mb-2">Instructions</h3>
                    <p className="text-sm text-gray-600">
                      Complete the assignment and submit your work for review.
                    </p>
                  </div>
                </div>
              </div>
            ) : currentLesson && currentLesson.type === "coding-exercise" ? (
              <TestContent
                currentLesson={currentLesson}
                handleTestComplete={handleTestComplete}
                handleOverallTestComplete={handleOverallTestComplete}
              />
            ) : currentLesson && currentLesson.type === "video" ? (
              <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="p-6">
                  <h2
                    className="text-xl font-semibold mb-4"
                    style={{ color: "#333A2F" }}
                  >
                    {currentLesson.title}
                  </h2>
                  <div className="flex items-center mb-4">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm font-medium mr-3">
                      <Play className="w-4 h-4 mr-1" />
                      video
                    </span>
                    <span className="text-gray-500 text-sm">
                      {currentLesson.duration}
                    </span>
                  </div>
                  <p className="text-gray-700 mb-4">
                    {currentLesson.description}
                  </p>

                  {/* Video Player - Only for video lessons */}
                  <VideoPlayer
                    videoUrl={currentLesson.videoUrl || currentLesson.video_url}
                    isPlaying={isPlaying}
                    isMuted={isMuted}
                    volume={volume}
                    currentTime={currentTime}
                    duration={duration}
                    onPlayPause={handlePlayPause}
                    onMute={handleMute}
                    onVolumeChange={handleVolumeChange}
                    onTimeUpdate={handleTimeUpdate}
                    onLoadedMetadata={handleLoadedMetadata}
                    onEnded={handleVideoEnded}
                    onSeek={handleSeek}
                    videoRef={videoRef}
                  />
                </div>
              </div>
            ) : currentLesson ? (
              <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="p-6">
                  <h2
                    className="text-xl font-semibold mb-4"
                    style={{ color: "#333A2F" }}
                  >
                    {currentLesson.title}
                  </h2>
                  <div className="flex items-center mb-4">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-sm font-medium mr-3">
                      <FileText className="w-4 h-4 mr-1" />
                      {currentLesson.type}
                    </span>
                    <span className="text-gray-500 text-sm">
                      {currentLesson.duration}
                    </span>
                  </div>
                  <p className="text-gray-700 mb-4">
                    {currentLesson.description}
                  </p>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">
                      {currentLesson.content}
                    </p>
                  </div>
                </div>
              </div>
            ) : null}

            <TabNavigation
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              renderTabContent={renderTabContent}
            />
          </div>

          {/* Course Sidebar */}
          <div className="space-y-6">
            <LessonSidebar
              currentCourse={currentCourse}
              courseContent={courseContent}
              expandedModule={expandedModule}
              onModuleToggle={handleModuleToggle}
              onLessonSelect={handleLessonSelect}
              getCompletedLessonsCount={getCompletedLessonsCount}
              getTotalLessonsCount={getTotalLessonsCount}
              getProgressPercentage={getProgressPercentage}
              canGetCertificate={canGetCertificate}
              showDiscussion={showDiscussion}
              setShowDiscussion={setShowDiscussion}
              discussions={discussions}
              likedComments={likedComments}
              handleLike={handleLike}
              handleReply={handleReply}
              replyTo={replyTo}
              replyContent={replyContent}
              setReplyContent={setReplyContent}
              handleReplySubmit={handleReplySubmit}
              newComment={newComment}
              setNewComment={setNewComment}
              handleCommentSubmit={handleCommentSubmit}
              onLessonCheckboxToggle={handleLessonCheckboxToggle}
              quizScores={quizScores}
              quizAttempts={quizAttempts}
              assignmentSubmissions={assignmentSubmissions}
              showCodingExercise={showCodingExercise}
              showFeedbackForm={showFeedbackForm}
              setShowFeedbackForm={setShowFeedbackForm}
              feedbackSubmitted={feedbackSubmitted}
              handleDownloadCertificate={handleDownloadCertificate}
              overallTestPassed={overallTestPassed}
              enrollmentProgress={enrollmentProgress}
              loadingProgress={loadingProgress}
              // New progress persistence data
              localProgress={localProgress}
              backendProgress={backendProgress}
              finalProgress={finalProgress}
              storedProgress={storedProgress}
              isSyncing={isSyncing}
              progressError={progressError}
              onForceRefresh={forceRefreshProgress}
              // New feedback props
              currentFeedback={currentFeedback}
              isLoadingFeedback={isLoadingFeedback}
              handleFeedbackEdit={handleFeedbackEdit}
              handleFeedbackDelete={handleFeedbackDelete}
              setActiveTab={setActiveTab}
            />
          </div>
        </div>
      </div>

      {/* Feedback Modal */}
      {showFeedbackForm && (
        <div className="fixed inset-0 z-[1000] overflow-hidden">
          {/* Glassmorphism backdrop */}
          <div className="absolute inset-0 bg-white/20 backdrop-blur-2xl" />
          {/* Content layer above */}
          <div className="absolute inset-0 flex items-center justify-center p-4 overflow-hidden">
            <div className="relative w-full max-w-4xl">
              <div className="absolute -top-10 right-0">
                <button
                  onClick={handleFeedbackCancel}
                  className="text-white bg-black/40 hover:bg-black/60 rounded-full w-10 h-10 flex items-center justify-center text-2xl"
                  aria-label="Close feedback form"
                >
                  ×
                </button>
              </div>
              <CourseFeedbackForm
                enrollmentId={enrollmentId}
                onSubmit={handleFeedbackSubmit}
                onCancel={handleFeedbackCancel}
                isUpdate={isUpdatingFeedback}
                variant="overlay"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
