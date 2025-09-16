import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Megaphone,
  Plus,
  Search,
  Eye,
  Edit,
  Trash2,
  Calendar,
  Users,
  AlertCircle,
  BookOpen,
} from "lucide-react";
import { announcementApi } from "../../services/announcementApi";
import useAllCourses from "../../hooks/useAllCourses";
import Swal from "sweetalert2";

// Sample announcements data
const sampleAnnouncements = [
  {
    id: "1",
    title: "New Course Update: React Advanced Patterns",
    message:
      "We've added 3 new modules covering advanced React patterns including render props, compound components, and custom hooks.",
    type: "update",
    course: "React - The Complete Guide",
    createdAt: "2024-01-15T10:30:00Z",
    isPublished: true,
    attachment: "",
  },
  {
    id: "2",
    title: "Scheduled Maintenance - January 20th",
    message:
      "Our platform will undergo scheduled maintenance on January 20th from 2:00 AM to 4:00 AM EST. Some features may be temporarily unavailable.",
    type: "urgent",
    course: "All Courses",
    createdAt: "2024-01-12T14:15:00Z",
    isPublished: true,
    attachment: "",
  },
  {
    id: "3",
    title: "New Assessment Feature Available",
    message:
      "We're excited to announce the launch of our new interactive assessment feature. Students can now take quizzes directly within the course modules.",
    type: "info",
    course: "JavaScript Fundamentals",
    createdAt: "2024-01-10T09:45:00Z",
    isPublished: false,
    attachment: "https://example.com/assessment-guide.pdf",
  },
];

// Announcement Card Component
const AnnouncementCard = ({ announcement, onDelete, onEdit, courseDisplay }) => {
  const getTypeColor = (type) => {
    const colors = {
      update: "bg-blue-100 text-blue-800",
      urgent: "bg-red-100 text-red-800",
      info: "bg-green-100 text-green-800",
      assignment: "bg-purple-100 text-purple-800",
      exam: "bg-orange-100 text-orange-800",
      event: "bg-indigo-100 text-indigo-800",
      reminder: "bg-yellow-100 text-yellow-800",
    };
    return colors[type] || "bg-gray-100 text-gray-800";
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case "update":
        return "🔄";
      case "urgent":
        return "🚨";
      case "info":
        return "📢";
      case "assignment":
        return "📝";
      case "exam":
        return "📋";
      case "event":
        return "📅";
      case "reminder":
        return "⏰";
      default:
        return "📢";
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center space-x-2">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTypeColor(
              announcement.announcementType
            )}`}
          >
            {getTypeIcon(announcement.announcementType)} {announcement.announcementType}
          </span>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={() => onEdit({ ...announcement, id: announcement._id || announcement.id })}
            className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors cursor-pointer"
          >
            <Edit className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              console.log("Delete button clicked for announcement:", announcement);
              console.log("Announcement keys:", Object.keys(announcement));
              console.log("Using ID:", announcement.id);
              console.log("Using _id:", announcement._id);
              
              // Ensure we have a valid ID for deletion
              const deleteId = announcement.id || announcement._id;
              console.log("Final delete ID:", deleteId);
              
              if (!deleteId) {
                console.error("Cannot delete: Announcement has no valid ID");
                Swal.fire("Error!", "Cannot delete announcement: Missing ID", "error");
                return;
              }
              
              onDelete(deleteId);
            }}
            className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Content */}
      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        {announcement.title}
      </h3>
      <p className="text-gray-600 text-sm mb-4 line-clamp-3">
        {announcement.message}
      </p>

      {/* Course Info */}
      <div className="flex items-center space-x-2 mb-4">
        <BookOpen className="h-4 w-4 text-gray-500" />
        <span className="text-sm text-gray-600 font-medium">
          Course: {courseDisplay}
        </span>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between text-sm text-gray-500">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1">
            <Calendar className="h-4 w-4" />
            <span>{formatDate(announcement.repliedAt)}</span>
          </div>
          {announcement.attachmentLink && (
            <div className="flex items-center space-x-1">
              <span>📎</span>
              <a 
                href={announcement.attachmentLink} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                Attachment
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const Announcements = () => {
  const navigate = useNavigate();
  const [announcements, setAnnouncements] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [loading, setLoading] = useState(true);
  const { courses } = useAllCourses();

  const idToCourseName = useMemo(() => {
    const mapping = {};
    (Array.isArray(courses) ? courses : []).forEach((c) => {
      const id = c.id ?? c.courseId ?? c.course_id;
      const name = c.course_name || c.name || c.courseName || c.title || id;
      if (id) mapping[id] = name;
    });
    return mapping;
  }, [courses]);

  // Get instructor ID from localStorage or context (you may need to adjust this based on your auth system)
  const instructorId = localStorage.getItem("instructorId") || "1"; // Default fallback

  useEffect(() => {
    fetchAnnouncements();
  }, [instructorId]);

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      const data = await announcementApi.getAnnouncementsByInstructor(instructorId);
      console.log("Fetched announcements:", data); // Debug log
      
      // Ensure we have valid data with proper ID fields
      const validData = data.map(announcement => {
        // Try to find any ID field that might exist
        const possibleIds = [
          announcement._id,
          announcement.id,
          announcement.announcementId
        ];
        
        const validId = possibleIds.find(id => id !== undefined && id !== null);
        
        if (!validId) {
          console.error("Announcement missing ID:", announcement);
        }
        
        const processedAnnouncement = {
          ...announcement,
          id: validId, // Ensure id field exists and is consistent
          _id: validId // Also ensure _id exists for consistency
        };
        
        return processedAnnouncement;
      });
      
      console.log("Final validData:", validData);
      setAnnouncements(validData);
    } catch (error) {
      console.error("Failed to fetch announcements:", error);
      // Fallback to sample data if API fails
      console.log("Falling back to sample data");
      setAnnouncements(sampleAnnouncements);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAnnouncement = async (announcementId) => {
    console.log("Attempting to delete announcement with ID:", announcementId); // Debug log
    
    // Validate that we have a valid ID
    if (!announcementId) {
      console.error("Cannot delete announcement: ID is undefined or null");
      Swal.fire("Error!", "Cannot delete announcement: Invalid ID", "error");
      return;
    }
    
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    });

    if (result.isConfirmed) {
      try {
        await announcementApi.deleteAnnouncement(announcementId);
        setAnnouncements(
          announcements.filter(
            (announcement) => (announcement.id || announcement._id) !== announcementId
          )
        );
        Swal.fire("Deleted!", "Announcement has been deleted.", "success");
      } catch (error) {
        console.error("Failed to delete announcement:", error);
        Swal.fire("Error!", "Failed to delete announcement.", "error");
      }
    }
  };

  const handleEditAnnouncement = (announcement) => {
    navigate("/instructor/announcement", { state: { announcement, isEdit: true } });
  };

  const handleRefresh = () => {
    fetchAnnouncements();
  };

  const handleCreateAnnouncement = () => {
    navigate("/instructor/announcement");
  };

  const filteredAnnouncements = announcements.filter((announcement) => {
    const matchesSearch =
      announcement.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      announcement.message?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      announcement.courseId?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesFilter =
      filterType === "all" || announcement.announcementType === filterType;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="bg-white rounded-lg shadow-sm">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-1">
              Announcements
            </h2>
            <p className="text-gray-600">
              Manage and publish announcements for your students
            </p>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={handleRefresh}
              className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-500 transition-colors flex items-center space-x-2"
            >
              <span>Refresh</span>
            </button>
            <button
              onClick={handleCreateAnnouncement}
              className="bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors flex items-center space-x-2"
            >
              <Plus className="h-4 w-4" />
              <span>Post Announcement</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search announcements..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Filter */}
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Types</option>
            <option value="info">📢 General Information</option>
            <option value="urgent">🚨 Urgent Notice</option>
            <option value="assignment">📝 Assignment</option>
            <option value="exam">📋 Exam Notice</option>
            <option value="event">📅 Class Event</option>
            <option value="update">🔄 Course Update</option>
            <option value="reminder">⏰ Reminder</option>
          </select>
        </div>
      </div>

      {/* Announcements List */}
      <div className="p-6">
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading announcements...</p>
          </div>
        ) : filteredAnnouncements.length === 0 ? (
          <div className="text-center py-12">
            <Megaphone className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No announcements found
            </h3>
            <p className="text-gray-500 mb-6">
              {searchTerm || filterType !== "all"
                ? "Try adjusting your search or filter criteria"
                : "Get started by creating your first announcement"}
            </p>
            {!searchTerm && filterType === "all" && (
              <button
                onClick={handleCreateAnnouncement}
                className="bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors flex items-center space-x-2 mx-auto"
              >
                <Plus className="h-4 w-4" />
                <span>Post Your First Announcement</span>
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {filteredAnnouncements.map((announcement) => {
              console.log("Rendering announcement:", announcement); // Debug log
              console.log("Rendering announcement ID:", announcement.id);
              console.log("Rendering announcement _id:", announcement._id);
              
              // Ensure we have a valid ID for the key and component
              const validId = announcement.id || announcement._id;
              const courseDisplay = idToCourseName[announcement.courseId] || announcement.courseName || announcement.course || announcement.courseId;
              
              return (
                <AnnouncementCard
                  key={validId}
                  announcement={announcement}
                  onDelete={handleDeleteAnnouncement}
                  onEdit={handleEditAnnouncement}
                  courseDisplay={courseDisplay}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Announcements;
