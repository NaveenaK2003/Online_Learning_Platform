import React, { useState, useEffect } from "react";
import { Star, Clock, Users, ArrowRight, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import CourseApiService from "../services/courseApi";

const Courses = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchFeaturedCourses = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await CourseApiService.getAllCourses();
        // Take first 6 courses as featured
        const featuredCourses = data.slice(0, 6);
        setCourses(featuredCourses);
      } catch (err) {
        console.error("Error fetching featured courses:", err);
        setError("Failed to load featured courses. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedCourses();
  }, []);

  const handleCourseClick = (courseId) => {
    navigate(`/course/${courseId}`);
  };

  if (loading) {
    return (
      <section
        id="courses"
        className="py-16 bg-[rgb(235, 237, 223),rgb(235, 237, 223)]"
      >
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-[#333A2F] mb-4">
              Featured Courses
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Discover our most popular courses designed by industry experts to
              help you achieve your learning goals.
            </p>
          </div>
          <div className="flex justify-center items-center py-12">
            <div className="flex items-center gap-2 text-[#333A2F]">
              <Loader2 className="h-6 w-6 animate-spin" />
              <span>Loading featured courses...</span>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section
        id="courses"
        className="py-16 bg-[rgb(235, 237, 223),rgb(235, 237, 223)]"
      >
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-[#333A2F] mb-4">
              Featured Courses
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Discover our most popular courses designed by industry experts to
              help you achieve your learning goals.
            </p>
          </div>
          <div className="flex justify-center items-center py-12">
            <div className="text-center">
              <p className="text-red-600 mb-4">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="px-6 py-2 bg-[#333A2F] text-white rounded-lg font-medium hover:bg-[#2a3028] transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="courses"
      className="py-16 bg-[rgb(235, 237, 223),rgb(235, 237, 223)]"
    >
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-[#333A2F] mb-4">
            Featured Courses
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Discover our most popular courses designed by industry experts to
            help you achieve your learning goals.
          </p>
        </div>

        {courses.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">
              No featured courses available at the moment.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {courses.map((course) => (
              <div
                key={course.id}
                className="bg-white rounded-xl overflow-hidden shadow-lg transition-shadow hover:shadow-xl cursor-pointer"
                onClick={() => handleCourseClick(course.id)}
              >
                <div className="relative">
                  <img
                    src={course.imageFile || course.image || "/placeholder.svg"}
                    alt={
                      course.courseName || course.course_name || course.title
                    }
                    className="w-full h-48 object-cover"
                  />
                  <div className="absolute top-4 left-4">
                    <span className="bg-[#333A2F] text-white px-3 py-1 rounded-full text-sm font-medium">
                      {course.category || course.level || "Course"}
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-bold text-[#333A2F] mb-2">
                    {course.courseName || course.course_name || course.title}
                  </h3>
                  <p className="text-gray-600 mb-4">
                    by{" "}
                    {course.instructor_name ||
                      course.instructor?.name ||
                      course.instructor ||
                      "Unknown Instructor"}
                  </p>
                  <p className="text-gray-600 mb-4">
                    {course.description ||
                      course.description ||
                      course.instructor ||
                      "Unknown Instructor"}
                  </p>

                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                      <Star className="h-4 w-4 text-yellow-400 fill-current" />
                      <span className="text-sm font-medium text-gray-900 ml-1">
                        {course.rating || "0"}
                      </span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Users className="h-4 w-4 mr-1" />
                      {course.students || "0"} students
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Clock className="h-4 w-4 mr-1" />
                      {course.totalNoHours || course.total_no_hours || "0"}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold text-[#333A2F]">
                      {
                        /* {course.price === 0 ? 'Free' : course.price ? `₹${course.price}` : '₹199'} */ "Free"
                      }
                    </span>
                    <button className="px-6 py-2 bg-[#333A2F] text-white rounded-lg font-medium hover:bg-[#2a3028] transition-colors flex items-center cursor-pointer">
                      Enroll Now
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="text-center mt-12">
          <button
            className="px-8 py-4 bg-[#333A2F] text-white rounded-lg font-bold text-lg hover:bg-[#2a3028] transition-colors cursor-pointer"
            onClick={() => navigate("/catalog")}
          >
            View All Courses
          </button>
        </div>
      </div>
    </section>
  );
};

export default Courses;
