import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";
import { DashboardLayout } from "../components/admin/DashboardLayout";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Search,
  Users,
  Clock,
  Star,
  Filter,
  MoreVertical,
  ChevronDown,
  BookOpen,
  Award,
  FileText,
  Play,
  Code,
  CheckCircle,
  Eye,
} from "lucide-react";
import { useCourses } from "../components/context/CourseContext";

const Courses = () => {
  const { courses, updateCourseStatus, loading, error } = useCourses();

  const [localCourses, setLocalCourses] = useState(courses);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [openDropdownId, setOpenDropdownId] = useState(null);
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [modalCourseId, setModalCourseId] = useState(null);
  const [viewDetailsCourseId, setViewDetailsCourseId] = useState(null);
  const [showDenyModal, setShowDenyModal] = useState(false);
  const [denyReason, setDenyReason] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Ensure courses is always an array even if it's undefined
    setLocalCourses(Array.isArray(courses) ? courses : []);
  }, [courses]);

  useEffect(() => {
    if (location.state?.updatedCourse) {
      const updated = location.state.updatedCourse;
      setLocalCourses(prev =>
        prev.map(course => course.id === updated.id ? { ...course, status: 'Active' } : course)
      );
    }
  }, [location.state]);

  const handleApprove = (courseId) => {
    Swal.fire({
      title: "Approve Course?",
      text: "Are you sure you want to approve this course?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, approve",
      cancelButtonText: "Cancel",
    }).then((result) => {
      if (result.isConfirmed) {
        updateCourseStatus(courseId, "Active");
        setViewDetailsCourseId(null);
        Swal.fire({
          title: "Approved!",
          text: "Course approved successfully!",
          icon: "success"
        });
        navigate("/admin/courses?status=all");
      }
    });
  };

  const handleDeny = (courseId) => {
  setModalCourseId(courseId);
  setShowDenyModal(true);
};

const submitDeny = (courseId) => {
  if (!denyReason.trim()) return;
  Swal.fire({
    title: "Deny Course?",
    text: "Send denial reason to instructor?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Send Reason",
    cancelButtonText: "Cancel",
  }).then((result) => {
    if (result.isConfirmed) {
      updateCourseStatus(courseId, "Inactive");
      setShowDenyModal(false);
      setDenyReason("");
      setViewDetailsCourseId(null);
      Swal.fire({
        title: "Denial Sent!",
        text: `Denial reason sent to instructor: ${denyReason}`,
        icon: "success"
      });
    }
  });
};

  const toggleDropdown = (id) => {
    setOpenDropdownId(openDropdownId === id ? null : id);
  };

  const handleViewDetails = (course) => {
    if (course.status === "New") {
      setViewDetailsCourseId(course.id);
    } else {
      setViewDetailsCourseId(course.id);
    }
    setOpenDropdownId(null);
  };

  const handleStatusChange = (courseId, newStatus) => {
    updateCourseStatus(courseId, newStatus);
    setOpenDropdownId(null);
  };

  // Ensure localCourses is an array before filtering
  const filteredCourses = (localCourses || []).filter((course) => {
    // Skip null or undefined courses
    if (!course) return false;
    
    // Add null checks to prevent errors when properties are undefined
    const matchesSearch =
      (course?.title?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (course?.instructor?.toLowerCase() || '').includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ||
      (course?.status?.toLowerCase() || '') === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.ceil(filteredCourses.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentCourses = filteredCourses.slice(startIndex, endIndex);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);

  const getStatusColor = (status) => {
    switch (status) {
      case "New":
        return "bg-blue-100 text-blue-700";
      case "Active":
        return "bg-green-100 text-green-700";
      case "Inactive":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };
  const newCount = localCourses.filter(course => course.status === "New").length;
  const activeCount = localCourses.filter(course => course.status === "Active").length;
  const inactiveCount = localCourses.filter(course => course.status === "Inactive").length;

  const filterOptions = [
    { value: "all", label: "All" },
    { value: "new", label: `Pending (${newCount})` },
    { value: "active", label: `Approved (${activeCount})` },
    { value: "inactive", label: `Denied (${inactiveCount})` },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8 p-6">
        {error && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4" role="alert">
          <div className="flex items-center">
            <svg className="h-6 w-6 mr-2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <p>
              <span className="font-bold">Error:</span> {error}
            </p>
          </div>
        </div>
      )}
        
        {loading && (
          <div className="bg-blue-100 border-l-4 border-blue-500 text-blue-700 p-4" role="alert">
            <div className="flex items-center">
              <svg className="animate-spin h-5 w-5 mr-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p>Loading courses...</p>
            </div>
          </div>
        )}
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-[#333A2F]">Course Management</h1>
            <p className="text-gray-600">
              Comprehensive course administration and content oversight
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search courses..."
              className="pl-10 w-full py-2 border-none rounded-lg bg-[#EBEDDF] focus:ring-2 focus:ring-[#C8CBB8]"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2">
  {filterOptions.map((option) => (
    <button
      key={option.value}
      onClick={() => setStatusFilter(option.value)}
      className={`px-4 py-2 rounded-lg font-bold ${
        statusFilter === option.value
          ? "bg-[#333A2F] text-white"
          : "bg-[#EBEDDF] text-[#333A2F] hover:bg-[#C8CBB8]"
      }`}
    >
      {option.label}
    </button>
  ))}
</div>

        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
            <strong className="font-bold">Error: </strong>
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#333A2F]"></div>
          </div>
        ) : currentCourses.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-gray-500 text-lg">No courses found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {currentCourses.map((course) => (
            <div key={course.id} className="rounded-xl shadow-xl border border-gray-200 p-6 bg-white space-y-3 relative hover:shadow-2xl transition">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-base font-bold text-[#333A2F]">{course.title}</h2>
                </div>

                <div className="relative">
                  <button
                    onClick={() => toggleDropdown(course.id)}
                    className="p-1 text-gray-400 hover:text-[#333A2F]"
                  >
                    <MoreVertical className="w-5 h-5" />
                  </button>

                  {openDropdownId === course.id && (
                    <div className="absolute right-0 mt-2 w-48 bg-white border border-[#C8CBB8] rounded-xl shadow z-10">
                      <button
                        onClick={() => handleViewDetails(course)}
                        className="flex items-center gap-2 px-4 py-2 text-sm w-full text-left hover:bg-[#EBEDDF] text-[#333A2F] font-bold rounded-lg"
                      >
                        View Details
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <p className="text-sm text-gray-600">
                Instructor: {course.instructor}
              </p>
              <div className="flex justify-between text-sm">
                <div className="flex items-center gap-1 text-[#333A2F]">
                  <Users className="w-4 h-4" />
                  {course.students}
                </div>
                <div className="flex items-center gap-1 text-[#333A2F]">
                  <Clock className="w-4 h-4" />
                  {course.duration}
                </div>
                <div className="flex items-center gap-1 text-[#333A2F]">
                  <Star className="w-4 h-4 text-yellow-500" />
                  {course.rating}
                </div>
              </div>
              
              {/* Status Badge and Change Option */}
              <div className="mt-3 flex justify-between items-center">
                <div className={`px-2 py-1 rounded-full text-xs font-medium ${course.status === "New" ? "bg-blue-100 text-blue-700" : course.status === "Active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}`}>
                  {course.status || "Unknown"}
                </div>
                
                <div className="relative">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenDropdownId(openDropdownId === `status-${course.id}` ? null : `status-${course.id}`);
                    }}
                    className="px-2 py-1 text-xs bg-[#EBEDDF] text-[#333A2F] rounded-lg hover:bg-[#C8CBB8] transition-colors"
                  >
                    Change Status
                  </button>
                  
                  {openDropdownId === `status-${course.id}` && (
                    <div className="absolute right-0 mt-1 w-32 bg-white border border-[#C8CBB8] rounded-lg shadow z-20">
                      {course.status !== "Active" && (
                        <button
                          onClick={() => handleStatusChange(course.id, "Active")}
                          className="flex items-center gap-1 px-3 py-2 text-xs w-full text-left hover:bg-[#EBEDDF] text-green-600 font-medium"
                        >
                          <CheckCircle className="w-3 h-3" /> Approve
                        </button>
                      )}
                      {course.status !== "New" && (
                        <button
                          onClick={() => handleStatusChange(course.id, "New")}
                          className="flex items-center gap-1 px-3 py-2 text-xs w-full text-left hover:bg-[#EBEDDF] text-blue-600 font-medium"
                        >
                          <Eye className="w-3 h-3" /> Pending
                        </button>
                      )}
                      {course.status !== "Inactive" && (
                        <button
                          onClick={() => handleDeny(course.id)}
                          className="flex items-center gap-1 px-3 py-2 text-xs w-full text-left hover:bg-[#EBEDDF] text-red-600 font-medium"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="10"></circle>
                            <line x1="15" y1="9" x2="9" y2="15"></line>
                            <line x1="9" y1="9" x2="15" y2="15"></line>
                          </svg> Deny
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          </div>
        )}
{showDenyModal && (
<div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/30 backdrop-blur-sm">
    <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md mx-4">
      <h2 className="text-xl font-bold text-[#333A2F] mb-2">Deny Course</h2>
      <p className="text-sm text-gray-600 mb-3">
        Please provide a reason for denying this course. This will be shared with the instructor.
      </p>
      <textarea
        value={denyReason}
        onChange={(e) => setDenyReason(e.target.value)}
        rows={4}
        placeholder="Enter denial reason..."
        className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-4 focus:outline-none focus:ring-2 focus:ring-red-400"
      />
      <div className="flex justify-end space-x-3">
        <button
          className="px-4 py-2 bg-gray-300 text-black rounded-lg hover:bg-gray-400"
          onClick={() => {
            setShowDenyModal(false);
            setDenyReason("");
          }}
        >
          Cancel
        </button>
        <button
          className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
          onClick={() => submitDeny(modalCourseId)}
        >
          Submit
        </button>
      </div>
    </div>
  </div>
)}



        {viewDetailsCourseId && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-white/20 max-w-4xl w-full max-h-[90vh] overflow-y-auto relative">
              <button
                className="absolute top-4 right-4 text-gray-600 hover:text-black text-2xl font-bold z-10"
                onClick={() => setViewDetailsCourseId(null)}
              >
                &times;
              </button>

              {(() => {
                const course = localCourses.find((c) => c?.id === viewDetailsCourseId);
                if (!course) return <p className="p-8 text-center text-lg text-gray-600">Course not found.</p>;

                return (
                  <div className="p-8">
                    {/* Course Header */}
                    <div className="mb-8">
                      <div className="flex items-start gap-6 mb-6">
                        {course.image && (
                          <img 
                            src={course.image} 
                            alt={course.title}
                            className="w-32 h-24 object-cover rounded-lg shadow-lg"
                          />
                        )}
                        <div className="flex-1">
                          <h2 className="text-3xl font-bold text-[#333A2F] mb-2">{course?.title || 'Untitled Course'}</h2>
                          <p className="text-gray-600 mb-4">{course?.description || 'No description available'}</p>
                          <div className="flex items-center gap-6 text-sm">
                            <div className="flex items-center gap-2">
                              <Star className="w-5 h-5 text-yellow-500" />
                              <span className="font-semibold">{course?.rating || 0}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock className="w-5 h-5 text-[#333A2F]" />
                              <span>{course?.duration || 0}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Users className="w-5 h-5 text-[#333A2F]" />
                              <span>{course?.students || 0} students</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Course Details Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                      {/* Left Column */}
                      <div className="space-y-6">
                        {/* Instructor Information */}
                        <div className="bg-[#EBEDDF]/50 rounded-xl p-6 border border-[#C8CBB8]/30">
                          <h3 className="text-xl font-bold text-[#333A2F] mb-4 flex items-center gap-2">
                            <BookOpen className="w-5 h-5" />
                            Instructor Information
                          </h3>
                          <div className="space-y-3">
                            <p><strong>Name:</strong> {course?.instructor || 'Unknown'}</p>
                            {course?.instructor_details && (
                              <>
                                <p><strong>Email:</strong> {course.instructor_details?.mailid || 'N/A'}</p>
                                {/* <p><strong>Rating:</strong> {course.instructor_details?.overall_rating || 0}/5</p>
                                <p><strong>Courses:</strong> {course.instructor_details?.no_of_courses_released || 0}</p>
                                <p><strong>Students:</strong> {course.instructor_details?.total_learners || 0}</p> */}
                              </>
                            )}
                          </div>
                        </div>

                        {/* Course Features */}
                        <div className="bg-[#EBEDDF]/50 rounded-xl p-6 border border-[#C8CBB8]/30">
                          <h3 className="text-xl font-bold text-[#333A2F] mb-4 flex items-center gap-2">
                            <Award className="w-5 h-5" />
                            Course Features
                          </h3>
                          <div className="space-y-3">
                            <div className="flex items-center gap-2">
                              <CheckCircle className="w-5 h-5 text-green-600" />
                              <span>Level: {course.type}</span>
                            </div>
                            {/* <div className="flex items-center gap-2">
                              <CheckCircle className="w-5 h-5 text-green-600" />
                              <span>Tests: {course.tests || 0} available</span>
                            </div> */}
                            <div className="flex items-center gap-2">
                              {course.pdfAvailable ? (
                                <CheckCircle className="w-5 h-5 text-green-600" />
                              ) : (
                                <span className="w-5 h-5 text-gray-400">○</span>
                              )}
                              <span>PDF Materials: {course.pdfAvailable ? "Available" : "Not Available"}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              {course.certificate ? (
                                <CheckCircle className="w-5 h-5 text-green-600" />
                              ) : (
                                <span className="w-5 h-5 text-gray-400">○</span>
                              )}
                              <span>Certificate: {course.certificate ? "Available" : "Not Available"}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Right Column */}
                      <div className="space-y-6">
                        {/* Learning Outcomes */}
                        {course.outcome && (
                          <div className="bg-[#EBEDDF]/50 rounded-xl p-6 border border-[#C8CBB8]/30">
                            <h3 className="text-xl font-bold text-[#333A2F] mb-4 flex items-center gap-2">
                              <Eye className="w-5 h-5" />
                              Learning Outcomes
                            </h3>
                            <ul className="space-y-2">
                              {course.outcome.map((outcome, index) => (
                                <li key={index} className="flex items-start gap-2">
                                  <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                                  <span className="text-sm">{outcome}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Course Skills */}
                        {course.about_course && course.about_course.skills && (
                          <div className="bg-[#EBEDDF]/50 rounded-xl p-6 border border-[#C8CBB8]/30">
                            <h3 className="text-xl font-bold text-[#333A2F] mb-4 flex items-center gap-2">
                              <Code className="w-5 h-5" />
                              Skills You'll Learn
                            </h3>
                            <div className="flex flex-wrap gap-2">
                              {course.about_course.skills.map((skill, index) => (
                                <span 
                                  key={index}
                                  className="px-3 py-1 bg-[#333A2F] text-white text-xs rounded-full"
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Course Content Preview */}
                    {course.course_content && (
                      <div className="bg-[#EBEDDF]/50 rounded-xl p-6 border border-[#C8CBB8]/30">
                        <h3 className="text-xl font-bold text-[#333A2F] mb-4 flex items-center gap-2">
                          <FileText className="w-5 h-5" />
                          Course Content Preview
                        </h3>
                        <div className="space-y-4">
                          {course.course_content.map((session, sessionIndex) => (
                            <div key={sessionIndex} className="border-l-4 border-[#333A2F] pl-4">
                              <h4 className="font-semibold text-[#333A2F] mb-2">{session.session}</h4>
                              <p className="text-sm text-gray-600 mb-2">{session.module_description}</p>
                              <div className="space-y-1">
                                {session.content.map((item, itemIndex) => (
                                  <div key={itemIndex} className="flex items-center gap-2 text-sm">
                                    {item.type === 'video' && <Play className="w-4 h-4 text-blue-600" />}
                                    {item.type === 'pdf' && <FileText className="w-4 h-4 text-red-600" />}
                                    {item.type === 'assignment' && <Code className="w-4 h-4 text-purple-600" />}
                                    {item.type === 'coding-exercise' && <Code className="w-4 h-4 text-green-600" />}
                                    <span>{item.title}</span>
                                    <span className="text-gray-500">({item.duration})</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* ✅ NEW: Approve/Deny Buttons for Admin (only for New courses) */}
                    {course.status === "New" && (
                      <div className="mt-8 flex justify-end gap-4">
                        <button
                          className="px-6 py-2 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700"
                          onClick={() => handleApprove(course.id)}
                        >
                          Approve
                        </button>
                        <button
                          className="px-6 py-2 bg-red-500 text-white rounded-lg font-bold hover:bg-red-600"
                          onClick={() => handleDeny(course.id)}
                        >
                          Deny
                        </button>
                      </div>
                    )}
                    
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex justify-center gap-2 pt-6">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              className="px-4 py-2 bg-[#EBEDDF] text-[#333A2F] font-bold rounded-lg hover:bg-[#C8CBB8] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <span className="px-4 text-sm text-gray-400">
              Page {currentPage} of {totalPages}
            </span>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              className="px-4 py-2 bg-[#EBEDDF] text-[#333A2F] font-bold rounded-lg hover:bg-[#C8CBB8] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Courses;
