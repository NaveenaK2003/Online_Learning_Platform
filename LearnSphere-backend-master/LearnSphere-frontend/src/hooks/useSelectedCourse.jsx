import { useEffect, useState } from "react";
import { useCourseById } from "./useCourseApi";

const useSelectedCourse = () => {
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedCourseId, setSelectedCourseId] = useState(null);

  // Fetch course data when selectedCourseId changes
  const { data: fetchedCourse, isLoading, error } = useCourseById(selectedCourseId);

  useEffect(() => {
    const stored = localStorage.getItem("selectedCourse");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setSelectedCourse(parsed);
        setSelectedCourseId(parsed.id);
      } catch {
        setSelectedCourse(null);
        setSelectedCourseId(null);
      }
    }

    const listener = (e) => {
      if (e.key === "selectedCourse") {
        try {
          const parsed = JSON.parse(e.newValue);
          setSelectedCourse(parsed);
          setSelectedCourseId(parsed.id);
        } catch {
          setSelectedCourse(null);
          setSelectedCourseId(null);
        }
      }
    };

    window.addEventListener("storage", listener);
    return () => window.removeEventListener("storage", listener);
  }, []);

  // Update selected course when fetched data changes
  useEffect(() => {
    if (fetchedCourse && selectedCourseId === fetchedCourse.id) {
      setSelectedCourse(fetchedCourse);
    }
  }, [fetchedCourse, selectedCourseId]);

  const updateSelectedCourse = (course) => {
    localStorage.setItem("selectedCourse", JSON.stringify(course));
    setSelectedCourse(course);
    setSelectedCourseId(course.id);
    window.dispatchEvent(new Event("storage"));
  };

  return [selectedCourse, updateSelectedCourse, { isLoading, error }];
};

// Legacy util removed; use useCourseById from hooks/useCourseApi with CourseApiService instead.

export default useSelectedCourse;
