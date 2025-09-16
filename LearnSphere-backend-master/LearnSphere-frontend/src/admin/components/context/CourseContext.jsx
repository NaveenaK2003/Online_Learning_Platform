import { createContext, useContext, useState, useEffect } from "react";
import AdminCourseApiService from "../../../services/adminCourseApi";

const CourseContext = createContext();

export const CourseProvider = ({ children }) => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch courses from admin course service
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);
        setError(null); // Reset error state
        
        const adminCourses = await AdminCourseApiService.getAllCourses();
        setCourses(adminCourses);
        console.log('Courses fetched from admin service:', adminCourses.length);
      } catch (err) {
        console.error('Error fetching courses from admin service:', err);
        setError(err.message || 'Failed to fetch courses');
        setCourses([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  const updateCourseStatus = (id, status) => {
    setCourses((prev) =>
      prev.map((course) =>
        course.id === id ? { ...course, status } : course
      )
    );
  };

  return (
    <CourseContext.Provider value={{ 
      courses, 
      loading, 
      error, 
      updateCourseStatus
    }}>
      {children}
    </CourseContext.Provider>
  );
};

// Custom hook to use the course context
export const useCourses = () => useContext(CourseContext);