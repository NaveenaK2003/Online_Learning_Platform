import { useState, useEffect } from 'react';
import { Bell, Calendar } from 'lucide-react';
import { announcementApi } from '../../services/announcementApi';

export default function AnnouncementsTab({ courseId }) {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (courseId) {
      fetchAnnouncements();
    }
  }, [courseId]);

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      const data = await announcementApi.getAnnouncementsByCourse(courseId);
      setAnnouncements(data);
    } catch (error) {
      console.error("Failed to fetch course announcements:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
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

  if (loading) {
    return (
      <div className="p-6">
        <h3 className="text-lg font-semibold mb-4" style={{ color: '#333A2F' }}>Announcements</h3>
        <div className="text-center text-gray-500 py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2">Loading announcements...</p>
        </div>
      </div>
    );
  }

  if (announcements.length === 0) {
    return (
      <div className="p-6">
        <h3 className="text-lg font-semibold mb-4" style={{ color: '#333A2F' }}>Announcements</h3>
        <div className="text-center text-gray-500 py-8">
          <Bell className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No announcements yet.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h3 className="text-lg font-semibold mb-4" style={{ color: '#333A2F' }}>Announcements</h3>
      <div className="space-y-4">
        {announcements.map((announcement) => (
          <div key={announcement.id} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center space-x-2">
                <span className="text-lg">{getTypeIcon(announcement.announcementType)}</span>
                <span className="text-sm font-medium text-gray-600 capitalize">
                  {announcement.announcementType}
                </span>
              </div>
              <div className="flex items-center space-x-1 text-xs text-gray-500">
                <Calendar className="h-3 w-3" />
                <span>{formatDate(announcement.repliedAt)}</span>
              </div>
            </div>
            
            <h4 className="font-semibold text-gray-900 mb-2">{announcement.title}</h4>
            <p className="text-gray-600 text-sm mb-3 whitespace-pre-line">{announcement.message}</p>
            
            {announcement.attachmentLink && (
              <div className="flex items-center space-x-1 text-sm text-blue-600">
                <span>📎</span>
                <a 
                  href={announcement.attachmentLink} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  View Attachment
                </a>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
} 