import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import CourseApiService from '../services/courseApi';

// Query keys for React Query
export const courseQueryKeys = {
  all: ['courses'],
  lists: () => [...courseQueryKeys.all, 'list'],
  list: (filters) => [...courseQueryKeys.lists(), filters],
  details: () => [...courseQueryKeys.all, 'detail'],
  detail: (id) => [...courseQueryKeys.details(), id],
  byInstructor: (instructorId) => [...courseQueryKeys.all, 'instructor', instructorId],
};

// Hook to get all courses
export const useAllCourses = () => {
  return useQuery({
    queryKey: courseQueryKeys.lists(),
    queryFn: CourseApiService.getAllCourses,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};

// Hook to get course by ID
export const useCourseById = (id) => {
  return useQuery({
    queryKey: courseQueryKeys.detail(id),
    queryFn: () => CourseApiService.getCourseById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

// Hook to get course by name
export const useCourseByName = (courseName) => {
  return useQuery({
    queryKey: courseQueryKeys.detail(courseName),
    queryFn: () => CourseApiService.getCourseByName(courseName),
    enabled: !!courseName,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

// Hook to get courses by instructor ID
export const useCoursesByInstructorId = (instructorId) => {
  return useQuery({
    queryKey: courseQueryKeys.byInstructor(instructorId),
    queryFn: () => CourseApiService.getCoursesByInstructorId(instructorId),
    enabled: !!instructorId,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

// Hook to add a new course
export const useAddCourse = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: CourseApiService.addCourse,
    onSuccess: () => {
      // Invalidate and refetch courses list
      queryClient.invalidateQueries({ queryKey: courseQueryKeys.lists() });
    },
    onError: (error) => {
      console.error('Error adding course:', error);
    },
  });
};

// Hook to update a course
export const useUpdateCourse = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, courseData }) => CourseApiService.updateCourse(id, courseData),
    onSuccess: (updatedCourse) => {
      // Update the specific course in cache
      queryClient.setQueryData(courseQueryKeys.detail(updatedCourse.id), updatedCourse);
      // Invalidate and refetch courses list
      queryClient.invalidateQueries({ queryKey: courseQueryKeys.lists() });
    },
    onError: (error) => {
      console.error('Error updating course:', error);
    },
  });
};

// Hook to delete a course
export const useDeleteCourse = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: CourseApiService.deleteCourse,
    onSuccess: (deletedCourse) => {
      // Remove the course from cache
      queryClient.removeQueries({ queryKey: courseQueryKeys.detail(deletedCourse.id) });
      // Invalidate and refetch courses list
      queryClient.invalidateQueries({ queryKey: courseQueryKeys.lists() });
    },
    onError: (error) => {
      console.error('Error deleting course:', error);
    },
  });
};

// Hook to bulk upload courses
export const useBulkUploadCourses = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: CourseApiService.bulkUploadCourses,
    onSuccess: () => {
      // Invalidate and refetch courses list
      queryClient.invalidateQueries({ queryKey: courseQueryKeys.lists() });
    },
    onError: (error) => {
      console.error('Error bulk uploading courses:', error);
    },
  });
};

// Hook to get course IDs by instructor ID
export const useCourseIdsByInstructorId = (instructorId) => {
  return useQuery({
    queryKey: [...courseQueryKeys.byInstructor(instructorId), 'ids'],
    queryFn: () => CourseApiService.getAllCourseIdsByInstructorId(instructorId),
    enabled: !!instructorId,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
}; 