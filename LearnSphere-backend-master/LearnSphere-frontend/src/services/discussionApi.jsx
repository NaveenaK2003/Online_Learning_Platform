import axios from "axios";

const DISCUSSION_API_BASE_URL = "http://localhost:8090/api";

// Create axios instance for discussion service
const discussionApi = axios.create({
  baseURL: DISCUSSION_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  withCredentials: false, // Disable credentials for CORS
});

// Discussion Post APIs
export const discussionApiService = {
  // Health check
  healthCheck: async () => {
    try {
      const response = await discussionApi.get("/discussions/health");
      return response.data;
    } catch (error) {
      console.error("Error checking discussion service health:", error);
      throw error;
    }
  },

  // Create a new discussion post
  createDiscussion: async (userId, courseId, postData) => {
    try {
      const response = await discussionApi.post(
        `/discussions/creatediscussion/${userId}/${courseId}`,
        postData
      );
      return response.data;
    } catch (error) {
      console.error("Error creating discussion:", error);
      throw error;
    }
  },

  // Get all discussions
  getAllDiscussions: async () => {
    try {
      const response = await discussionApi.get("/discussions/getall");
      return response.data;
    } catch (error) {
      console.error("Error fetching discussions:", error);
      throw error;
    }
  },

  // Get discussion by ID
  getDiscussionById: async (discussionId) => {
    try {
      const response = await discussionApi.get(
        `/discussions/getdiscussion/${discussionId}`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching discussion:", error);
      throw error;
    }
  },

  // Update discussion (add comment)
  updateDiscussion: async (discussionId, comment) => {
    try {
      const response = await discussionApi.put(
        `/discussions/updatediscussion/${discussionId}`,
        comment
      );
      return response.data;
    } catch (error) {
      console.error("Error updating discussion:", error);
      throw error;
    }
  },

  // Add nested reply
  addNestedReply: async (discussionId, parentReplyId, nestedReply) => {
    try {
      const response = await discussionApi.put(
        `/discussions/addnestedreply/${discussionId}/${parentReplyId}`,
        nestedReply
      );
      return response.data;
    } catch (error) {
      console.error("Error adding nested reply:", error);
      throw error;
    }
  },

  // Upvote discussion
  upvoteDiscussion: async (discussionId) => {
    try {
      const response = await discussionApi.put(
        `/discussions/upvotecount/${discussionId}`
      );
      return response.data;
    } catch (error) {
      console.error("Error upvoting discussion:", error);
      throw error;
    }
  },

  // Delete discussion
  deleteDiscussion: async (discussionId) => {
    try {
      const response = await discussionApi.delete(
        `/discussions/deletediscussion/${discussionId}`
      );
      return response.data;
    } catch (error) {
      console.error("Error deleting discussion:", error);
      throw error;
    }
  },
};

// Flag APIs
export const flagApiService = {
  // Create a flag
  createFlag: async (userId, courseId, discussionId, flagData) => {
    try {
      const response = await discussionApi.post(
        `/flags/flag/${userId}/${courseId}/${discussionId}`,
        flagData
      );
      return response.data;
    } catch (error) {
      console.error("Error creating flag:", error);
      throw error;
    }
  },

  // Get all flags
  getAllFlags: async () => {
    try {
      const response = await discussionApi.get("/flags/getAll");
      return response.data;
    } catch (error) {
      console.error("Error fetching flags:", error);
      throw error;
    }
  },

  // Get flags by discussion ID
  getFlagsByDiscussionId: async (discussionId) => {
    try {
      const response = await discussionApi.get(
        `/flags/discussion/${discussionId}`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching flags by discussion:", error);
      throw error;
    }
  },

  // Get flagged discussions by user
  getFlaggedDiscussionsByUser: async (userId) => {
    try {
      const response = await discussionApi.get(
        `/flags/admin/flagged-discussions/${userId}`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching flagged discussions:", error);
      throw error;
    }
  },
};

export default discussionApi;
