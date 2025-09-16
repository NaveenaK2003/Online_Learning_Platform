import { useState, useEffect, useRef } from 'react';

export function useDashboardState(course) {
  // Course and lesson state
  const [currentCourse, setCurrentCourse] = useState(course || {});
  const [currentLesson, setCurrentLesson] = useState(null);

  // Video player state
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);

  // Video ref
  const videoRef = useRef(null);

  // Update currentCourse when course data changes
  useEffect(() => {
    if (course) setCurrentCourse(course);
  }, [course]);

  // Automatically set currentLesson to the first lesson of the first module
  useEffect(() => {
    if (!currentLesson && currentCourse) {
      const sessions = currentCourse.courseSession || currentCourse.course_content;
      if (sessions && sessions.length > 0) {
        const firstModule = sessions[0];
        if (firstModule && firstModule.content && firstModule.content.length > 0) {
          const firstContent = firstModule.content[0];
          setCurrentLesson({
            ...firstContent,
            videoUrl: firstContent.url || null,
            type: firstContent.type || 'video'
          });
        }
      }
    }
  }, [currentLesson, currentCourse]);

  // Handlers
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
          type: firstContent.type || 'video'
        });
      }
    }
  };

  const handleLessonSelect = (lesson) => {
    setCurrentLesson(lesson);
    setIsPlaying(false);
    setCurrentTime(0);
  };

  return {
    currentCourse,
    setCurrentCourse,
    currentLesson,
    setCurrentLesson,
    isPlaying,
    setIsPlaying,
    isMuted,
    setIsMuted,
    currentTime,
    setCurrentTime,
    duration,
    setDuration,
    volume,
    setVolume,
    videoRef,
    handleCourseSelect,
    handleLessonSelect
  };
}