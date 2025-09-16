import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import EnrollmentApiService from '../services/enrollmentApi';

// Hook to check if user is enrolled in a course
export const useCheckEnrollment = (userId, courseId) => {
  return useQuery({
    queryKey: ['enrollment', 'check', userId, courseId],
    queryFn: () => EnrollmentApiService.checkEnrollment(userId, courseId),
    enabled: !!userId && !!courseId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};

// Hook to get all enrollments for a user
export const useUserEnrollments = (userId) => {
  return useQuery({
    queryKey: ['enrollments', 'user', userId],
    queryFn: () => EnrollmentApiService.getAllEnrollmentsForUser(userId),
    enabled: !!userId,
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Hook to get all enrollments for a course
export const useCourseEnrollments = (courseId) => {
  return useQuery({
    queryKey: ['enrollments', 'course', courseId],
    queryFn: () => EnrollmentApiService.getAllEnrollmentsForCourse(courseId),
    enabled: !!courseId,
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Hook to get enrollment by ID
export const useEnrollmentById = (enrollmentId) => {
  return useQuery({
    queryKey: ['enrollment', 'byId', enrollmentId],
    queryFn: () => EnrollmentApiService.getEnrollmentById(enrollmentId),
    enabled: !!enrollmentId,
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Mutation to enroll user in a course
export const useEnrollUser = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ userId, courseId }) => 
      EnrollmentApiService.enrollUserInCourse(userId, courseId),
    onSuccess: (data, { userId, courseId }) => {
      // Invalidate and refetch relevant queries
      queryClient.invalidateQueries({ queryKey: ['enrollment', 'check', userId, courseId] });
      queryClient.invalidateQueries({ queryKey: ['enrollments', 'user', userId] });
      queryClient.invalidateQueries({ queryKey: ['enrollments', 'course', courseId] });
    },
  });
};

// Mutation to delete enrollment
export const useDeleteEnrollment = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (enrollmentId) => 
      EnrollmentApiService.deleteEnrollment(enrollmentId),
    onSuccess: (data, enrollmentId) => {
      // Invalidate and refetch relevant queries
      queryClient.invalidateQueries({ queryKey: ['enrollments'] });
      queryClient.invalidateQueries({ queryKey: ['enrollment', 'byId', enrollmentId] });
    },
  });
};

// Mutation to update progress
export const useUpdateProgress = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ userId, courseId, progress }) => 
      EnrollmentApiService.updateProgress(userId, courseId, progress),
    onSuccess: (data, { userId, courseId }) => {
      // Invalidate and refetch relevant queries
      queryClient.invalidateQueries({ queryKey: ['enrollment', 'check', userId, courseId] });
      queryClient.invalidateQueries({ queryKey: ['enrollments', 'user', userId] });
      queryClient.invalidateQueries({ queryKey: ['enrollments', 'course', courseId] });
      queryClient.invalidateQueries({ queryKey: ['enrollment', 'progress', userId, courseId] });
      
      // Optimistically update the cache
      queryClient.setQueryData(['enrollment', 'progress', userId, courseId], data);
    },
    onError: (error, { userId, courseId }) => {
      console.error('Progress update failed:', error);
      // Refetch to ensure we have the latest data
      queryClient.invalidateQueries({ queryKey: ['enrollment', 'progress', userId, courseId] });
    },
  });
};

// Mutation to update progress by checkbox
export const useUpdateProgressByCheckbox = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ userId, courseId, completedCheckboxes, totalCheckboxes }) => 
      EnrollmentApiService.updateProgressByCheckbox(userId, courseId, completedCheckboxes, totalCheckboxes),
    onSuccess: (data, { userId, courseId }) => {
      // Invalidate and refetch relevant queries
      queryClient.invalidateQueries({ queryKey: ['enrollment', 'check', userId, courseId] });
      queryClient.invalidateQueries({ queryKey: ['enrollments', 'user', userId] });
      queryClient.invalidateQueries({ queryKey: ['enrollments', 'course', courseId] });
      queryClient.invalidateQueries({ queryKey: ['enrollment', 'progress', userId, courseId] });
      
      // Optimistically update the cache
      queryClient.setQueryData(['enrollment', 'progress', userId, courseId], data);
    },
    onError: (error, { userId, courseId }) => {
      console.error('Progress update by checkbox failed:', error);
      // Refetch to ensure we have the latest data
      queryClient.invalidateQueries({ queryKey: ['enrollment', 'progress', userId, courseId] });
    },
  });
};

// Mutation to update progress by test completion
export const useUpdateProgressByTestCompletion = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ userId, courseId, testId, passed, testWeight }) => 
      EnrollmentApiService.updateProgressByTestCompletion(userId, courseId, testId, passed, testWeight),
    onSuccess: (data, { userId, courseId }) => {
      // Invalidate and refetch relevant queries
      queryClient.invalidateQueries({ queryKey: ['enrollment', 'check', userId, courseId] });
      queryClient.invalidateQueries({ queryKey: ['enrollments', 'user', userId] });
      queryClient.invalidateQueries({ queryKey: ['enrollments', 'course', courseId] });
      queryClient.invalidateQueries({ queryKey: ['enrollment', 'progress', userId, courseId] });
      
      // Optimistically update the cache
      queryClient.setQueryData(['enrollment', 'progress', userId, courseId], data);
    },
    onError: (error, { userId, courseId }) => {
      console.error('Progress update by test completion failed:', error);
      // Refetch to ensure we have the latest data
      queryClient.invalidateQueries({ queryKey: ['enrollment', 'progress', userId, courseId] });
    },
  });
};

// Mutation to update progress by lesson completion
export const useUpdateProgressByLessonCompletion = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ userId, courseId, lessonId, lessonType, completed, lessonWeight }) => 
      EnrollmentApiService.updateProgressByLessonCompletion(userId, courseId, lessonId, lessonType, completed, lessonWeight),
    onSuccess: (data, { userId, courseId }) => {
      // Invalidate and refetch relevant queries
      queryClient.invalidateQueries({ queryKey: ['enrollment', 'check', userId, courseId] });
      queryClient.invalidateQueries({ queryKey: ['enrollments', 'user', userId] });
      queryClient.invalidateQueries({ queryKey: ['enrollments', 'course', courseId] });
      queryClient.invalidateQueries({ queryKey: ['enrollment', 'progress', userId, courseId] });
      
      // Optimistically update the cache
      queryClient.setQueryData(['enrollment', 'progress', userId, courseId], data);
    },
    onError: (error, { userId, courseId }) => {
      console.error('Progress update by lesson completion failed:', error);
      // Refetch to ensure we have the latest data
      queryClient.invalidateQueries({ queryKey: ['enrollment', 'progress', userId, courseId] });
    },
  });
};

// Hook to get enrollment progress
export const useEnrollmentProgress = (userId, courseId) => {
  const query = useQuery({
    queryKey: ['enrollment', 'progress', userId, courseId],
    queryFn: () => EnrollmentApiService.getEnrollmentProgress(userId, courseId),
    enabled: !!userId && !!courseId,
    staleTime: 1 * 60 * 1000, // 1 minute - reduced for better real-time updates
    gcTime: 5 * 60 * 1000, // 5 minutes
    retry: 3, // Retry failed requests
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
    refetchOnWindowFocus: true, // Refetch when window regains focus
    refetchOnMount: true, // Always refetch on mount
  });
  
  return query;
}; 