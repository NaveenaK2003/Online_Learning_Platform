"use client";

import { useState, useMemo, useEffect } from "react";
import { CourseSidebar } from "./CourseSidebar";
import { CourseGrid } from "./CourseGrid";
import { SearchBar } from "./SearchBar";
import React from "react";
import Breadcrumb from "../components/Breadcrumb";
import axios from "axios";

// Function to format snake_case text to proper readable text
const formatText = (text) => {
  if (!text) return "";

  // Replace underscores with spaces and capitalize first letter of each word
  return text
    .replace(/_/g, " ")
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

export function CourseCatalog() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLevel, setSelectedLevel] = useState([]);
  const [selectedInstructors, setSelectedInstructors] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const coursesPerPage = 9; // 3x3 grid

  // Fetch courses from API
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          "http://localhost:8080/api/v1/courses"
        );

        // If paginated, data is inside response.data.content
        const coursesData = Array.isArray(response.data)
          ? response.data
          : response.data?.content || [];

        // Normalize instructor name and add instructor object for filtering compatibility
        const coursesWithInstructor = coursesData.map((course) => {
          const instructorName =
            course.instructor_name ||
            course.instructorName ||
            course.instructor?.name ||
            (course.instructor_id ? `Instructor ${course.instructor_id}` : "");

          return {
            ...course,
            instructor_name: instructorName,
            instructor: {
              id: course.instructor_id || course.instructorId,
              name: instructorName,
            },
            description: course.about_course?.complete_description || "",
          };
        });

        setCourses(coursesWithInstructor);
        setError(null);
      } catch (err) {
        console.error("Error fetching courses:", err);
        setError("Failed to load courses. Please try again later.");
        setCourses([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  // Get unique instructor names for filter options
  const instructors = useMemo(() => {
    return Array.from(
      new Set(courses.map((course) => course?.instructor?.name))
    ).filter(Boolean);
  }, [courses]);

  // Filter courses based on search and filters
  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      if (
        !course ||
        !course.course_name ||
        !course?.instructor?.name ||
        !course.description
      ) {
        return false;
      }

      // Format text for better search matching
      const formattedCourseName = formatText(course.course_name);
      const formattedInstructorName = formatText(course.instructor.name);
      const formattedDescription = formatText(course.description);

      const matchesSearch =
        formattedCourseName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        formattedInstructorName
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        formattedDescription
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        course.course_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.instructor.name
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        course.description.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesLevel =
        selectedLevel.length === 0 ||
        selectedLevel.includes(course.level?.toLowerCase());

      const matchesInstructor =
        selectedInstructors.length === 0 ||
        selectedInstructors.includes(course.instructor.name);

      return matchesSearch && matchesLevel && matchesInstructor;
    });
  }, [courses, searchQuery, selectedLevel, selectedInstructors]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredCourses.length / coursesPerPage);
  const startIndex = (currentPage - 1) * coursesPerPage;
  const endIndex = startIndex + coursesPerPage;
  const currentCourses = filteredCourses.slice(startIndex, endIndex);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedLevel, selectedInstructors]);

  // Pagination handlers
  const goToPage = (page) => {
    setCurrentPage(page);
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const goToPrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#f5f5f5] mt-23">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
          fixed lg:static inset-y-0 left-0 z-50 w-80 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out
          ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
          }
        `}
      >
        <CourseSidebar
          selectedLevel={selectedLevel}
          setSelectedLevel={setSelectedLevel}
          selectedInstructors={selectedInstructors}
          setSelectedInstructors={setSelectedInstructors}
          instructors={instructors}
          onClose={() => setSidebarOpen(false)}
        />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 ">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
          <div className="flex items-center gap-4 p-4 bg-[#f5f5f5]">
            {/* Mobile menu button */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-md hover:bg-gray-100"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>

            <div className="flex-1 bg-[#f5f5f5]">
              <SearchBar
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
              />
            </div>
          </div>
        </header>

        {/* Main content area */}
        <main className="flex-1 overflow-auto">
          <div className="p-6">
            <div className="mb-6">
              <h1 className="text-4xl font-bold text-[#333A2F] mb-4">
                Course Catalog
              </h1>
              <p className="text-xl text-gray-600 max-w-3xl">
                Discover our most popular courses designed by industry experts
                to help you achieve your learning goals.
              </p>
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#333A2F]"></div>
                  <span className="ml-2 text-gray-600">Loading courses...</span>
                </div>
              ) : error ? (
                <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-4">
                  <p className="text-red-800">{error}</p>
                </div>
              ) : (
                <p className="text-gray-600 mt-2">
                  Showing {currentCourses.length} of {filteredCourses.length}{" "}
                  courses
                  {totalPages > 1 && ` (Page ${currentPage} of ${totalPages})`}
                </p>
              )}
            </div>
            {!loading && !error && <CourseGrid courses={currentCourses} />}

            {/* Pagination */}
            {!loading && !error && totalPages > 1 && (
              <div className="flex justify-center items-center space-x-2 mt-8">
                <button
                  onClick={goToPrevPage}
                  disabled={currentPage === 1}
                  className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>

                {/* Page numbers */}
                <div className="flex space-x-1">
                  {Array.from({ length: totalPages }, (_, index) => {
                    const pageNumber = index + 1;
                    // Show first page, last page, current page, and pages around current
                    const shouldShow =
                      pageNumber === 1 ||
                      pageNumber === totalPages ||
                      (pageNumber >= currentPage - 1 &&
                        pageNumber <= currentPage + 1);

                    if (shouldShow) {
                      return (
                        <button
                          key={pageNumber}
                          onClick={() => goToPage(pageNumber)}
                          className={`px-3 py-2 text-sm font-medium rounded-md ${
                            currentPage === pageNumber
                              ? "bg-[#333A2F] text-white"
                              : "text-gray-500 bg-white border border-gray-300 hover:bg-gray-50"
                          }`}
                        >
                          {pageNumber}
                        </button>
                      );
                    } else if (
                      pageNumber === currentPage - 2 ||
                      pageNumber === currentPage + 2
                    ) {
                      return (
                        <span
                          key={pageNumber}
                          className="px-2 py-2 text-gray-500"
                        >
                          ...
                        </span>
                      );
                    }
                    return null;
                  })}
                </div>

                <button
                  onClick={goToNextPage}
                  disabled={currentPage === totalPages}
                  className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
