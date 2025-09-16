import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import AdminCourseApiService from '../services/adminCourseApi';

// Query keys for caching and invalidation
const adminCourseQueryKeys = {
  all: ['adminCourses'],
  lists: () => [...adminCourseQueryKeys.all, 'list'],
  list: (filters) => [...adminCourseQueryKeys.lists(), { ...filters }],
  details: () => [...adminCourseQueryKeys.all, 'detail'],
  detail: (id) => [...adminCourseQueryKeys.details(), id],
  byCategory: (category) => [...adminCourseQueryKeys.lists(), { category }],
  byInstructor: (instructorId) => [...adminCourseQueryKeys.lists(), { instructorId }],
};

// Hook to get all courses
export const useAdminCourses = () => {
  return useQuery({
    queryKey: adminCourseQueryKeys.lists(),
    queryFn: () => AdminCourseApiService.getAllCourses(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};

// Hook to get course by ID
export const useAdminCourseById = (id) => {
  return useQuery({
    queryKey: adminCourseQueryKeys.detail(id),
    queryFn: () => AdminCourseApiService.getCourseById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

// Hook to get courses by category
export const useAdminCoursesByCategory = (category) => {
  return useQuery({
    queryKey: adminCourseQueryKeys.byCategory(category),
    queryFn: () => AdminCourseApiService.getCoursesByCategory(category),
    enabled: !!category,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

// Hook to get courses by instructor ID
export const useAdminCoursesByInstructorId = (instructorId) => {
  return useQuery({
    queryKey: adminCourseQueryKeys.byInstructor(instructorId),
    queryFn: () => AdminCourseApiService.getCoursesByInstructorId(instructorId),
    enabled: !!instructorId,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};