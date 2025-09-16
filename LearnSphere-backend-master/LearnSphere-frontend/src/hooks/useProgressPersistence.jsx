import { useState, useEffect, useCallback } from 'react';
import { useEnrollmentProgress, useUpdateProgressByLessonCompletion } from './useEnrollmentApi';

// Helper function to get localStorage key for progress
const getProgressKey = (userId, courseId) => `progress_${userId}_${courseId}`;

// Helper function to save progress to localStorage
const saveProgressToStorage = (userId, courseId, progress) => {
  try {
    const key = getProgressKey(userId, courseId);
    localStorage.setItem(key, JSON.stringify({
      progress,
      timestamp: Date.now()
    }));
  } catch (error) {
    // Failed to save progress to localStorage
  }
};

// Helper function to load progress from localStorage
const loadProgressFromStorage = (userId, courseId) => {
  try {
    const key = getProgressKey(userId, courseId);
    const stored = localStorage.getItem(key);
    if (stored) {
      const data = JSON.parse(stored);
      // Only use stored progress if it's less than 24 hours old
      if (Date.now() - data.timestamp < 24 * 60 * 60 * 1000) {
        return data.progress;
      }
    }
  } catch (error) {
    // Failed to load progress from localStorage
  }
  return 0;
};

export const useProgressPersistence = (userId, courseId, courseContent) => {
  const [localProgress, setLocalProgress] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [storedProgress, setStoredProgress] = useState(0);

  // Get enrollment progress from backend
  const { 
    data: enrollmentProgress, 
    isLoading: loadingProgress, 
    refetch: refetchProgress,
    error: progressError 
  } = useEnrollmentProgress(userId, courseId);

  // Progress update mutation
  const updateProgressByLessonMutation = useUpdateProgressByLessonCompletion();

  // Load stored progress on mount
  useEffect(() => {
    if (userId && courseId) {
      const stored = loadProgressFromStorage(userId, courseId);
      setStoredProgress(stored);
    }
  }, [userId, courseId]);

  // Calculate local progress based on completed lessons
  const calculateLocalProgress = useCallback(() => {
    if (!courseContent || !courseContent.modules) return 0;
    
    let completed = 0;
    let total = 0;
    
    courseContent.modules.forEach(module => {
      if (module.lessons && Array.isArray(module.lessons)) {
        module.lessons.forEach(lesson => {
          total++;
          if (lesson.completed) completed++;
        });
      }
    });
    
    return total > 0 ? Math.round((completed / total) * 100) : 0;
  }, [courseContent]);



  // Save progress when component unmounts or page is about to unload
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (userId && courseId && localProgress > 0) {
        saveProgressToStorage(userId, courseId, localProgress);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden' && userId && courseId && localProgress > 0) {
        saveProgressToStorage(userId, courseId, localProgress);
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      // Save progress on cleanup
      if (userId && courseId && localProgress > 0) {
        saveProgressToStorage(userId, courseId, localProgress);
      }
      
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [userId, courseId, localProgress]);

  // Get the final progress value (backend, local, or stored, whichever is highest)
  const getFinalProgress = useCallback(() => {
    const backendProgress = enrollmentProgress?.enrollment?.progress || 0;
    const finalProgress = Math.max(backendProgress, localProgress, storedProgress);
    return Math.round(finalProgress);
  }, [enrollmentProgress, localProgress, storedProgress]);

  // Sync progress with backend
  const syncProgressWithBackend = useCallback(async () => {
    if (!userId || !courseId || isSyncing) return;
    
    setIsSyncing(true);
    try {
      await refetchProgress();
    } catch (error) {
      // Failed to sync progress with backend
    } finally {
      setIsSyncing(false);
    }
  }, [userId, courseId, refetchProgress, isSyncing]);

  // Update lesson completion
  const updateLessonCompletion = useCallback(async (lessonId, completed, lessonWeight, lessonType = 'video') => {
    if (!userId || !courseId) return;

    try {
      const result = await updateProgressByLessonMutation.mutateAsync({
        userId,
        courseId,
        lessonId: lessonId.toString(),
        lessonType: lessonType, // Use the actual lesson type instead of hardcoding
        completed,
        lessonWeight
      });

      
      // Save the updated progress to localStorage
      if (result?.enrollment?.progress !== undefined) {
        saveProgressToStorage(userId, courseId, result.enrollment.progress);
      }
      
      return result;
    } catch (error) {
      throw error;
    }
  }, [userId, courseId, updateProgressByLessonMutation]);

  // Force refresh progress
  const forceRefreshProgress = useCallback(() => {
    refetchProgress();
  }, [refetchProgress]);

  // Test function to verify progress persistence (for debugging)
  const testProgressPersistence = useCallback(() => {
    // Debug function - currently disabled
  }, [localProgress, enrollmentProgress?.enrollment?.progress, storedProgress, getFinalProgress, loadingProgress, isSyncing, progressError]);

  return {
    // Progress values
    localProgress,
    backendProgress: enrollmentProgress?.enrollment?.progress || 0,
    storedProgress,
    finalProgress: getFinalProgress(),
    
    // Loading states
    loadingProgress,
    isSyncing,
    
    // Error state
    progressError,
    
    // Functions
    syncProgressWithBackend,
    updateLessonCompletion,
    forceRefreshProgress,
    refetchProgress,
    testProgressPersistence,
    
    // Raw data
    enrollmentProgress
  };
}; 