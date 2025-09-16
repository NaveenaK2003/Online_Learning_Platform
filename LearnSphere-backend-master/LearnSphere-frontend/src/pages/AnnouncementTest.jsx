import React, { useState, useEffect } from 'react';
import { announcementApi } from '../services/announcementApi';

const AnnouncementTest = () => {
  const [testResult, setTestResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [announcements, setAnnouncements] = useState([]);

  const testCreateAnnouncement = async () => {
    setLoading(true);
    try {
      const testData = {
        title: "Test Announcement",
        message: "This is a test announcement from the frontend",
        announcementType: "info",
        attachmentLink: null,
        courseId: "test-course-123",
        instructorId: 1,
      };

      const result = await announcementApi.createAnnouncement(testData);
      setTestResult(`Success! Created announcement with ID: ${result._id || result.id || 'N/A'}`);
      // Refresh the list
      testGetAnnouncements();
    } catch (error) {
      setTestResult(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const testGetAnnouncements = async () => {
    setLoading(true);
    try {
      const data = await announcementApi.getAnnouncementsByInstructor(1);
      console.log("Test - Fetched announcements:", data); // Debug log
      setAnnouncements(data);
      setTestResult(`Success! Found ${data.length} announcements`);
    } catch (error) {
      setTestResult(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const testGetCourseNames = async () => {
    setLoading(true);
    try {
      const courseNames = await announcementApi.getCourseNamesForInstructor(1);
      setTestResult(`Success! Found course names: ${courseNames.join(', ')}`);
    } catch (error) {
      setTestResult(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const testDeleteAnnouncement = async (announcementId) => {
    console.log("Test - Attempting to delete announcement with ID:", announcementId); // Debug log
    setLoading(true);
    try {
      const result = await announcementApi.deleteAnnouncement(announcementId);
      setTestResult(`Success! ${result}`);
      // Refresh the list
      testGetAnnouncements();
    } catch (error) {
      setTestResult(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const testUpdateAnnouncement = async (announcementId) => {
    setLoading(true);
    try {
      const updateData = {
        title: "Updated Test Announcement",
        message: "This announcement has been updated",
        announcementType: "urgent",
        attachmentLink: null,
        courseId: "test-course-123",
        instructorId: 1,
      };

      const result = await announcementApi.updateAnnouncement(announcementId, updateData);
      setTestResult(`Success! Updated announcement: ${result.title}`);
      // Refresh the list
      testGetAnnouncements();
    } catch (error) {
      setTestResult(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    testGetAnnouncements();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Announcement API Test</h1>
        
        <div className="space-y-4 mb-8">
          <button
            onClick={testCreateAnnouncement}
            disabled={loading}
            className="bg-blue-500 text-white px-4 py-2 rounded disabled:opacity-50"
          >
            Test Create Announcement
          </button>
          
          <button
            onClick={testGetAnnouncements}
            disabled={loading}
            className="bg-green-500 text-white px-4 py-2 rounded disabled:opacity-50 ml-4"
          >
            Test Get Announcements
          </button>
          
          <button
            onClick={testGetCourseNames}
            disabled={loading}
            className="bg-purple-500 text-white px-4 py-2 rounded disabled:opacity-50 ml-4"
          >
            Test Get Course Names
          </button>
        </div>

        {loading && (
          <div className="text-center py-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-2">Testing...</p>
          </div>
        )}

        {testResult && (
          <div className="bg-white p-4 rounded-lg border mb-6">
            <h3 className="font-semibold mb-2">Test Result:</h3>
            <p className="text-sm">{testResult}</p>
          </div>
        )}

        {/* Display Announcements */}
        {announcements.length > 0 && (
          <div className="bg-white p-4 rounded-lg border">
            <h3 className="font-semibold mb-4">Current Announcements:</h3>
            <div className="space-y-4">
              {announcements.map((announcement) => {
                const announcementId = announcement._id || announcement.id;
                console.log("Test - Rendering announcement:", announcement, "ID:", announcementId);
                return (
                  <div key={announcementId} className="border p-3 rounded">
                    <h4 className="font-medium">{announcement.title}</h4>
                    <p className="text-sm text-gray-600 mb-2">{announcement.message}</p>
                    <p className="text-xs text-gray-500 mb-2">ID: {announcementId}</p>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => testUpdateAnnouncement(announcementId)}
                        disabled={loading}
                        className="bg-yellow-500 text-white px-2 py-1 rounded text-xs disabled:opacity-50"
                      >
                        Update
                      </button>
                      <button
                        onClick={() => testDeleteAnnouncement(announcementId)}
                        disabled={loading}
                        className="bg-red-500 text-white px-2 py-1 rounded text-xs disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnnouncementTest;
