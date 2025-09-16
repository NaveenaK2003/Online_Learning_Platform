const ENROLLMENT_BASE_URL = 'http://localhost:8000';
const OAUTH_BASE_URL = 'http://localhost:8070';

const QUIZ_RESULT_API_BASE = `${ENROLLMENT_BASE_URL}/api/quiz-results`;
const INSTRUCTOR_API_BASE = `${OAUTH_BASE_URL}/api/instructor`;

async function safeJson(response) {
  try {
    const text = await response.text();
    return text ? JSON.parse(text) : {};
  } catch (e) {
    return {};
  }
}

export const quizResultApi = {
  async saveQuizResult(quizResultData) {
    try {
      const response = await fetch(`${QUIZ_RESULT_API_BASE}/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(quizResultData),
      });
      const data = await safeJson(response);
      return data;
    } catch (error) {
      console.error('Error saving quiz result:', error);
      return { success: false };
    }
  },

  async getQuizResultsByUserAndCourse(userId, courseId) {
    try {
      const response = await fetch(`${QUIZ_RESULT_API_BASE}/user/${userId}/course/${courseId}`);
      const data = await safeJson(response);
      return data;
    } catch (error) {
      console.error('Error getting quiz results:', error);
      return { success: false };
    }
  },

  async getQuizResultByUserAndLesson(userId, courseId, lessonId, quizType) {
    try {
      const response = await fetch(`${QUIZ_RESULT_API_BASE}/user/${userId}/course/${courseId}/lesson/${lessonId}/type/${quizType}`);
      const data = await safeJson(response);
      return data;
    } catch (error) {
      console.error('Error getting quiz result:', error);
      return { success: false };
    }
  },

  async getQuizResultsByInstructor(instructorId) {
    try {
      const response = await fetch(`${QUIZ_RESULT_API_BASE}/instructor/${instructorId}`);
      const data = await safeJson(response);
      return data;
    } catch (error) {
      console.error('Error getting instructor quiz results:', error);
      return { success: false };
    }
  },

  async getQuizResultsByCourse(courseId) {
    try {
      const response = await fetch(`${QUIZ_RESULT_API_BASE}/course/${courseId}`);
      const data = await safeJson(response);
      return data;
    } catch (error) {
      console.error('Error getting course quiz results:', error);
      return { success: false };
    }
  },
  
  async getQuizResultsByUser(userId) {
    try {
      const response = await fetch(`${QUIZ_RESULT_API_BASE}/user/${userId}`);
      const data = await safeJson(response);
      return data;
    } catch (error) {
      console.error('Error getting user quiz results:', error);
      return { success: false };
    }
  }
};

export const instructorApi = {
  async getInstructorByUserId(userId) {
    try {
      const response = await fetch(`${INSTRUCTOR_API_BASE}/user/${userId}`);
      const data = await safeJson(response);
      return data;
    } catch (error) {
      console.error('Error getting instructor by user ID:', error);
      return { success: false };
    }
  },

  async getInstructorProfile(instructorId) {
    try {
      const response = await fetch(`${INSTRUCTOR_API_BASE}/profile/${instructorId}`);
      const data = await safeJson(response);
      return data;
    } catch (error) {
      console.error('Error getting instructor profile:', error);
      return { success: false };
    }
  }
};

export const getAndStoreInstructorId = async (userId) => {
  try {
    const response = await instructorApi.getInstructorByUserId(userId);
    if (response && response.success && response.instructorId) {
      localStorage.setItem('instructorId', response.instructorId.toString());
      return response.instructorId;
    }
    return null;
  } catch (error) {
    console.error('Error getting instructor ID:', error);
    return null;
  }
};
