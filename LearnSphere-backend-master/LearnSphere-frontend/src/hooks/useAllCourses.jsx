import { useAllCourses as useAllCoursesApi } from './useCourseApi';

const useAllCourses = () => {
  const { data: courses = [], isLoading, error, refetch } = useAllCoursesApi();
  
  return {
    courses,
    isLoading,
    error,
    refetch
  };
};

export default useAllCourses;
