import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, Star, Users, TrendingUp } from "lucide-react";
import MyCourses from "./components/MyCourses";
import Announcements from "./components/Announcements";
import axios from "axios";
import authService from "../services/authService";
import { showConfirm, showSuccess } from "../lib/sweetalert";

const StatsCards = ({ stats }) => {
  const formatNumber = (num) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + "M";
    } else if (num >= 1000) {
      return (num / 1000).toFixed(0) + "K";
    }
    return num.toString();
  };

  const cards = [
    {
      title: "Total Courses",
      value: stats.totalCourses,
      icon: BookOpen,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "Total Students",
      value: formatNumber(stats.totalStudents),
      icon: Users,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      title: "Average Rating",
      value: stats.averageRating.toFixed(1),
      icon: Star,
      color: "text-yellow-600",
      bgColor: "bg-yellow-50",
    },
    {
      title: "Pending",
      value: stats.publishedCourses,
      icon: TrendingUp,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 mt-32">
      {cards.map((card, index) => (
        <div
          key={index}
          className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">{card.title}</p>
              <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            </div>
            <div className={`p-3 rounded-lg ${card.bgColor}`}>
              <card.icon className={`h-6 w-6 ${card.color}`} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

const InstructorDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("courses");
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    totalCourses: 0,
    totalStudents: 0,
    averageRating: 0,
    publishedCourses: 0,
  });

  // Get current instructor ID
  const getCurrentInstructorId = () => {
    const instructorId = localStorage.getItem("instructorId");
    if (instructorId) return instructorId;

    const userId = localStorage.getItem("userId");

    try {
      const userInfo = authService.getUserInfo();
      if (userInfo && userInfo.id) {
        return userInfo.id;
      }
    } catch (error) {
      console.error("Error accessing authService:", error);
    }

    return userId || "1"; // Final fallback
  };

  useEffect(() => {
    const fetchInstructorData = async () => {
      try {
        setLoading(true);
        const instructorId = getCurrentInstructorId();

        // Fetch instructor courses
        const coursesResponse = await axios.get(
          `http://localhost:8080/api/v1/courses/instructor/${1}`
        );
        const apiCourses = coursesResponse.data || [];
        setCourses(apiCourses);

        // Fetch counts
        const [approvedCountResponse, pendingCountResponse] = await Promise.all(
          [
            axios.get(
              `http://localhost:8080/api/v1/courses/${1}/count?status=approved`
            ),
            axios.get(
              `http://localhost:8080/api/v1/courses/${1}/count?status=pending`
            ),
          ]
        );

        const approvedCount = approvedCountResponse.data || 0;
        const pendingCount = pendingCountResponse.data || 0;

        // Calculate stats
        const totalStudents = apiCourses.reduce(
          (sum, course) => sum + (course.students || 0),
          0
        );
        const averageRating =
          apiCourses.length > 0
            ? apiCourses.reduce(
                (sum, course) => sum + (course.rating || 0),
                0
              ) / apiCourses.length
            : 0;

        setStats({
          totalCourses: approvedCount,
          totalStudents,
          averageRating,
          publishedCourses: pendingCount,
        });
      } catch (error) {
        console.error("Error fetching instructor data:", error);
        setCourses([]);
        setStats({
          totalCourses: 0,
          totalStudents: 0,
          averageRating: 0,
          publishedCourses: 0,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchInstructorData();
  }, []);

  const handleCreateCourse = () => {
    navigate("/instructor/course-adding");
  };

  const handleEditCourse = (course) => {
    localStorage.setItem("editingCourse", JSON.stringify(course));
    navigate(`/instructor/course-adding/${course.course_name}`);
  };

  const handleDeleteCourse = async (courseId) => {
    const courseToDelete = courses.find((course) => course.id === courseId);
    const courseName =
      courseToDelete?.course_name || courseToDelete?.title || "this course";

    const result = await showConfirm(
      "Delete Course",
      `Are you sure you want to delete "${courseName}"? This action cannot be undone.`,
      "Yes, Delete Course",
      "Cancel"
    );

    if (result.isConfirmed) {
      try {
        await axios.delete(`http://localhost:8080/api/v1/courses/${courseId}`);
        const updatedCourses = courses.filter(
          (course) => course.id !== courseId
        );
        setCourses(updatedCourses);

        localStorage.setItem(
          "instructorCourses",
          JSON.stringify(updatedCourses)
        );

        showSuccess(
          "Course Deleted",
          `"${courseName}" has been successfully deleted.`
        );
      } catch (error) {
        console.error("Error deleting course:", error);
        const updatedCourses = courses.filter(
          (course) => course.id !== courseId
        );
        setCourses(updatedCourses);

        localStorage.setItem(
          "instructorCourses",
          JSON.stringify(updatedCourses)
        );

        showSuccess(
          "Course Deleted",
          `"${courseName}" has been deleted locally (API unavailable).`
        );
      }
    }
  };

  useEffect(() => {
    const handleStorageChange = () => {
      const instructorId = getCurrentInstructorId();
      axios
        .get(`http://localhost:8080/api/v1/courses/instructor/${1}`)
        .then((response) => {
          const apiCourses = response.data || [];
          setCourses(apiCourses);
        })
        .catch((error) => {
          console.error("Error refreshing courses:", error);
        });
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const displayStats = loading
    ? {
        totalCourses: 0,
        totalStudents: 0,
        averageRating: 0,
        publishedCourses: 0,
      }
    : stats;

  return (
    <div className="min-h-screen bg-[#EBEDDF]">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <StatsCards stats={displayStats} />

        {/* Navigation Tabs */}
        <div className="bg-white rounded-lg shadow-sm mb-6">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex space-x-2">
              <button
                onClick={() => setActiveTab("courses")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === "courses"
                    ? "bg-gray-800 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                My Courses
              </button>
              <button
                onClick={() => setActiveTab("announcements")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === "announcements"
                    ? "bg-gray-800 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                Announcements
              </button>
            </div>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === "courses" &&
          (loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#333A2F]"></div>
              <span className="ml-2 text-gray-600">Loading courses...</span>
            </div>
          ) : (
            <MyCourses
              courses={courses}
              onCreateCourse={handleCreateCourse}
              onEditCourse={handleEditCourse}
              onDeleteCourse={handleDeleteCourse}
            />
          ))}

        {activeTab === "announcements" && <Announcements />}
      </main>
    </div>
  );
};

export default InstructorDashboard;
