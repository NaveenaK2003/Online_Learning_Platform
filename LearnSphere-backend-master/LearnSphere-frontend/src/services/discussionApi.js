const API_BASE_URL = "http://localhost:8090/api";

// Discussion API calls
export const discussionApi = {
  // Create a new discussion post
  createDiscussion: async (
    userId,
    courseId,
    postData,
    imageFile = null,
    pdfFile = null
  ) => {
    const formData = new FormData();

    // Add post data as JSON string
    const post = {
      title: postData.title,
      description: postData.description,
      tag: postData.tag,
      referenceLink: postData.referenceLink || null,
    };

    formData.append("post", JSON.stringify(post));

    // Add files if present
    if (imageFile) {
      formData.append("image", imageFile);
    }
    if (pdfFile) {
      formData.append("pdf", pdfFile);
    }

    const response = await fetch(
      `${API_BASE_URL}/discussions/create/${userId}/${courseId}`,
      {
        method: "POST",
        body: formData,
        credentials: "include",
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to create discussion: ${errorText}`);
    }

    return response.json();
  },

  // Get all discussions for a course
  getAllDiscussions: async (courseId) => {
    const response = await fetch(
      `${API_BASE_URL}/discussions/getall?courseId=${courseId}`,
      {
        method: "GET",
        credentials: "include",
      }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch discussions");
    }

    return response.json();
  },

  // Get a specific discussion by ID
  getDiscussionById: async (discussionId) => {
    const response = await fetch(
      `${API_BASE_URL}/discussions/${discussionId}`,
      {
        method: "GET",
        credentials: "include",
      }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch discussion");
    }

    return response.json();
  },

  // Add a comment to a discussion
  addComment: async (discussionId, comment) => {
    const response = await fetch(
      `${API_BASE_URL}/discussions/addComment/${discussionId}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(comment),
        credentials: "include",
      }
    );

    if (!response.ok) {
      throw new Error("Failed to add comment");
    }

    return response.json();
  },

  // Add a nested reply
  addNestedReply: async (discussionId, parentReplyId, nestedReply) => {
    const response = await fetch(
      `${API_BASE_URL}/discussions/addnestedreply/${discussionId}/${parentReplyId}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(nestedReply),
        credentials: "include",
      }
    );

    if (!response.ok) {
      throw new Error("Failed to add nested reply");
    }

    return response.json();
  },

  // Upvote a discussion
  upvoteDiscussion: async (discussionId, userId) => {
    const response = await fetch(
      `${API_BASE_URL}/discussions/${discussionId}/upvote?userId=${userId}`,
      {
        method: "PUT",
        credentials: "include",
      }
    );

    if (!response.ok) {
      let errorMsg = "Failed to upvote discussion";
      let errorText = "";
      try {
        errorText = await response.text();
      } catch {}
      const error = new Error(errorText || errorMsg);
      error.status = response.status;
      throw error;
    }

    return response.json();
  },

  // Delete a discussion
  deleteDiscussion: async (discussionId) => {
    const response = await fetch(
      `${API_BASE_URL}/discussions/${discussionId}`,
      {
        method: "DELETE",
        credentials: "include",
      }
    );

    if (!response.ok) {
      throw new Error("Failed to delete discussion");
    }

    return response.text();
  },
};

export const flagApi = {
  // Create a flag for a discussion
  createFlag: async (userId, courseId, discussionId, flagData) => {
    const response = await fetch(
      `${API_BASE_URL}/flags/flag/${userId}/${courseId}/${discussionId}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(flagData),
        credentials: "include",
      }
    );

    if (!response.ok) {
      throw new Error("Failed to create flag");
    }

    return response.json();
  },

  // Get all flags
  getAllFlags: async () => {
    const response = await fetch(`${API_BASE_URL}/flags/getAll`, {
      method: "GET",
      credentials: "include",
    });

    if (!response.ok) {
      throw new Error("Failed to fetch flags");
    }

    return response.json();
  },

  // Get flags by discussion ID
  getFlagsByDiscussionId: async (discussionId) => {
    const response = await fetch(
      `${API_BASE_URL}/flags/discussion/${discussionId}`,
      {
        method: "GET",
        credentials: "include",
      }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch flags for discussion");
    }

    return response.json();
  },
};
