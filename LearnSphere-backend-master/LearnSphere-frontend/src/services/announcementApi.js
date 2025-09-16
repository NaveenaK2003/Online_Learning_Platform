
/**
 * Announcement API Service
 * 
 * IMPORTANT: This service connects directly to the Announcement Service (port 8081)
 * to avoid CORS issues with the API Gateway (port 9000).
 * 
 * Backend Requirements:
 * - instructorId must be int64 (Long in Java)
 * - All instructorId parameters are automatically converted to numbers
 * - CORS is configured with @CrossOrigin(origins = "*") on the backend
 */
const API_BASE_URL = "http://localhost:8081/api/learnsphere/announcement";

// Utility function to ensure instructorId is properly converted to number for int64 backend requirement
const ensureInt64InstructorId = (instructorId) => {
  const numericId = parseInt(instructorId, 10);
  if (isNaN(numericId)) {
    throw new Error(`Invalid instructor ID: ${instructorId}. Must be a valid number for int64 backend.`);
  }
  return numericId;
};

export const announcementApi = {
  // Create a new announcement
  createAnnouncement: async (announcementData) => {
    // Validate and convert instructorId to number for int64 backend requirement
    if (announcementData.instructorId) {
      announcementData.instructorId = ensureInt64InstructorId(announcementData.instructorId);
      // Double-check the type is correct
      if (typeof announcementData.instructorId !== 'number') {
        throw new Error(`Instructor ID must be a number, got: ${typeof announcementData.instructorId}`);
      }
    }
    
    console.log("Creating announcement with data:", announcementData);
    console.log("API URL:", `${API_BASE_URL}/createAnnouncement`);
    console.log("Instructor ID type:", typeof announcementData.instructorId, "Value:", announcementData.instructorId);
    
    // Data structure being sent to backend:
    // {
    //   title: string,
    //   message: string,
    //   announcementType: string,
    //   attachmentLink: string | null,
    //   courseId: string,
    //   instructorId: number (int64)
    // }
    
    try {
      // Create a clean copy of the data to ensure proper types
      const cleanData = {
        ...announcementData,
        instructorId: parseInt(announcementData.instructorId, 10)
      };
      
      const response = await fetch(`${API_BASE_URL}/createAnnouncement`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(cleanData),
        // credentials: "include", // Removed due to CORS issue
      });

      console.log("Response status:", response.status);
      console.log("Response headers:", response.headers);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Response error:", errorText);
        throw new Error(`Failed to create announcement: ${errorText}`);
      }

      const result = await response.json();
      return result;
    } catch (error) {
      console.error("Fetch error:", error);
      throw error;
    }
  },

  // Update an existing announcement
  updateAnnouncement: async (announcementId, announcementData) => {
    const response = await fetch(`${API_BASE_URL}/edit/${announcementId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(announcementData),
      // credentials: "include", // Removed due to CORS issue
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to update announcement: ${errorText}`);
    }

    return response.json();
  },

  // Delete an announcement
  deleteAnnouncement: async (announcementId) => {
    const response = await fetch(`${API_BASE_URL}/delete/${announcementId}`, {
      method: "DELETE",
      // credentials: "include", // Removed due to CORS issue
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to delete announcement: ${errorText}`);
    }

    // Return success message since backend returns 204 No Content
    return "Announcement deleted successfully";
  },

  // Get announcements by instructor ID
  getAnnouncementsByInstructor: async (instructorId) => {
    const numericInstructorId = ensureInt64InstructorId(instructorId);
    
    const response = await fetch(`${API_BASE_URL}/instructor/${numericInstructorId}`, {
      method: "GET",
      // credentials: "include", // Removed due to CORS issue
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch instructor announcements: ${errorText}`);
    }

    return response.json();
  },

  // Get announcements by course ID
  getAnnouncementsByCourse: async (courseId) => {
    const response = await fetch(`${API_BASE_URL}/course/${courseId}`, {
      method: "GET",
      // credentials: "include", // Removed due to CORS issue
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch course announcements: ${errorText}`);
    }

    return response.json();
  },

  // Get course names for instructor
  getCourseNamesForInstructor: async (instructorId) => {
    // Use the utility function for consistent int64 handling
    const numericInstructorId = ensureInt64InstructorId(instructorId);
    
    const response = await fetch(`${API_BASE_URL}/instructor/${numericInstructorId}/course-names`, {
      method: "GET",
      // credentials: "include", // Removed due to CORS issue
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch course names: ${errorText}`);
    }

    return response.json();
  },
};
