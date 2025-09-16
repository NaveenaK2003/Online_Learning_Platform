import React, { createContext, useContext, useState, useEffect } from "react";

const ForumContext = createContext();

export const useForum = () => {
  const context = useContext(ForumContext);
  if (!context) {
    throw new Error("useForum must be used within a ForumProvider");
  }
  return context;
};

export const ForumProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [currentCourse, setCurrentCourse] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    // Get user info from localStorage or session
    const userId = localStorage.getItem("userId");
    const userRole = localStorage.getItem("userRole");
    const courseId = localStorage.getItem("currentCourseId");
    const courseName = localStorage.getItem("currentCourseName");

    if (userId) {
      setCurrentUser(userId);
    }

    if (userRole === "ADMIN") {
      setIsAdmin(true);
    }

    if (courseId) {
      setCurrentCourse({
        id: courseId,
        name: courseName || "Unknown Course",
      });
    }
  }, []);

  const updateCurrentUser = (userData) => {
    setCurrentUser(userData.userId);
    setIsAdmin(userData.role === "ADMIN");

    // Store in localStorage
    localStorage.setItem("userId", userData.userId);
    localStorage.setItem("userRole", userData.role);
  };

  const updateCurrentCourse = (courseData) => {
    setCurrentCourse(courseData);

    localStorage.setItem("currentCourseId", courseData.id);
    localStorage.setItem("currentCourseName", courseData.name);
  };

  const logout = () => {
    setCurrentUser(null);
    setCurrentCourse(null);
    setIsAdmin(false);

    // Clear localStorage
    localStorage.removeItem("userId");
    localStorage.removeItem("userRole");
    localStorage.removeItem("currentCourseId");
    localStorage.removeItem("currentCourseName");
  };

  const value = {
    currentUser,
    currentCourse,
    isAdmin,
    updateCurrentUser,
    updateCurrentCourse,
    logout,
  };

  return (
    <ForumContext.Provider value={value}>{children}</ForumContext.Provider>
  );
};
