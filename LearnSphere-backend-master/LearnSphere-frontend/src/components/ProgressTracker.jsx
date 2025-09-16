import React, { useState, useEffect } from 'react';
import { useUpdateProgress, useUpdateProgressByCheckbox, useUpdateProgressByTestCompletion, useUpdateProgressByLessonCompletion } from '../hooks/useEnrollmentApi';
import { CheckCircle, Clock, Target, TrendingUp } from 'lucide-react';

const ProgressTracker = ({ userId, courseId, currentProgress = 0, onProgressUpdate }) => {
  const [progress, setProgress] = useState(currentProgress);
  const [isUpdating, setIsUpdating] = useState(false);

  const updateProgressMutation = useUpdateProgress();
  const updateProgressByCheckboxMutation = useUpdateProgressByCheckbox();
  const updateProgressByTestMutation = useUpdateProgressByTestCompletion();
  const updateProgressByLessonMutation = useUpdateProgressByLessonCompletion();

  useEffect(() => {
    setProgress(currentProgress);
  }, [currentProgress]);

  const updateProgress = async (newProgress) => {
    if (!userId || !courseId) return;

    try {
      setIsUpdating(true);
      await updateProgressMutation.mutateAsync({
        userId,
        courseId,
        progress: newProgress
      });
      setProgress(newProgress);
      if (onProgressUpdate) {
        onProgressUpdate(newProgress);
      }
    } catch (error) {
      console.error('Error updating progress:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  const updateProgressByCheckbox = async (completedCheckboxes, totalCheckboxes) => {
    if (!userId || !courseId) return;

    try {
      setIsUpdating(true);
      const result = await updateProgressByCheckboxMutation.mutateAsync({
        userId,
        courseId,
        completedCheckboxes,
        totalCheckboxes
      });
      
      if (result?.enrollment?.progress !== undefined) {
        setProgress(result.enrollment.progress);
        if (onProgressUpdate) {
          onProgressUpdate(result.enrollment.progress);
        }
      }
    } catch (error) {
      console.error('Error updating progress by checkbox:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  const updateProgressByTest = async (testId, passed, testWeight) => {
    if (!userId || !courseId) return;

    try {
      setIsUpdating(true);
      const result = await updateProgressByTestMutation.mutateAsync({
        userId,
        courseId,
        testId,
        passed,
        testWeight
      });
      
      if (result?.enrollment?.progress !== undefined) {
        setProgress(result.enrollment.progress);
        if (onProgressUpdate) {
          onProgressUpdate(result.enrollment.progress);
        }
      }
    } catch (error) {
      console.error('Error updating progress by test:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  const updateProgressByLesson = async (lessonId, lessonType, completed, lessonWeight) => {
    if (!userId || !courseId) return;

    try {
      setIsUpdating(true);
      const result = await updateProgressByLessonMutation.mutateAsync({
        userId,
        courseId,
        lessonId,
        lessonType,
        completed,
        lessonWeight
      });
      
      if (result?.enrollment?.progress !== undefined) {
        setProgress(result.enrollment.progress);
        if (onProgressUpdate) {
          onProgressUpdate(result.enrollment.progress);
        }
      }
    } catch (error) {
      console.error('Error updating progress by lesson:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  const getProgressColor = (progress) => {
    if (progress >= 80) return 'bg-green-500';
    if (progress >= 60) return 'bg-yellow-500';
    if (progress >= 40) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getProgressText = (progress) => {
    if (progress >= 90) return 'Excellent Progress!';
    if (progress >= 70) return 'Great Progress!';
    if (progress >= 50) return 'Good Progress!';
    if (progress >= 30) return 'Keep Going!';
    return 'Just Getting Started!';
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-[#333A2F] flex items-center gap-2">
          <Target className="w-5 h-5" />
          Course Progress
        </h3>
        {isUpdating && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <div className="w-4 h-4 border-2 border-[#333A2F] border-t-transparent rounded-full animate-spin"></div>
            Updating...
          </div>
        )}
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-[#333A2F]">
            {getProgressText(progress)}
          </span>
          <span className="text-sm font-bold text-[#333A2F]">
            {Math.round(progress)}%
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className={`h-3 rounded-full transition-all duration-500 ${getProgressColor(progress)}`}
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Progress Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="flex items-center gap-3 p-3 bg-[#EBEDDF] rounded-lg">
          <div className="p-2 bg-[#333A2F] rounded-lg">
            <TrendingUp className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-xs text-gray-600">Current Progress</p>
            <p className="text-sm font-bold text-[#333A2F]">{Math.round(progress)}%</p>
          </div>
        </div>

        <div className="flex items-center gap-3 p-3 bg-[#EBEDDF] rounded-lg">
          <div className="p-2 bg-[#333A2F] rounded-lg">
            <CheckCircle className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-xs text-gray-600">Completion</p>
            <p className="text-sm font-bold text-[#333A2F]">
              {progress >= 100 ? 'Completed!' : `${100 - Math.round(progress)}% remaining`}
            </p>
          </div>
        </div>
      </div>

      {/* Progress Actions */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <h4 className="text-sm font-medium text-[#333A2F] mb-2">Quick Actions</h4>
        <div className="flex gap-2">
          <button
            onClick={() => updateProgress(Math.min(progress + 10, 100))}
            disabled={isUpdating || progress >= 100}
            className="px-3 py-1 text-xs bg-[#333A2F] text-white rounded-lg hover:bg-[#2a3028] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            +10%
          </button>
          <button
            onClick={() => updateProgress(Math.min(progress + 25, 100))}
            disabled={isUpdating || progress >= 100}
            className="px-3 py-1 text-xs bg-[#333A2F] text-white rounded-lg hover:bg-[#2a3028] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            +25%
          </button>
          <button
            onClick={() => updateProgress(100)}
            disabled={isUpdating || progress >= 100}
            className="px-3 py-1 text-xs bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Complete
          </button>
        </div>
      </div>

      {/* Export Progress Functions */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <h4 className="text-sm font-medium text-[#333A2F] mb-2">Progress Functions</h4>
        <p className="text-xs text-gray-600 mb-2">
          Use these functions in your components to update progress:
        </p>
        <div className="space-y-1 text-xs text-gray-700">
          <p>• updateProgressByCheckbox(completed, total)</p>
          <p>• updateProgressByTest(testId, passed, weight)</p>
          <p>• updateProgressByLesson(lessonId, type, completed, weight)</p>
        </div>
      </div>
    </div>
  );
};

export default ProgressTracker; 