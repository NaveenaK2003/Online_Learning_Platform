const ENROLLMENT_SERVICE_BASE_URL = 'http://localhost:8000/api/enrollments';

class EnrollmentApiService {
  // Check if user is enrolled in a course
  static async checkEnrollment(userId, courseId) {
    try {
      // Ensure userId and courseId are strings
      const stringUserId = String(userId);
      const stringCourseId = String(courseId);
      
      const response = await fetch(`${ENROLLMENT_SERVICE_BASE_URL}/check?userId=${stringUserId}&courseId=${stringCourseId}`);
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to check enrollment: ${response.status} ${errorText}`);
      }
      
      const data = await response.json();
      
      // Ensure the response has the expected structure
      if (data && typeof data === 'object' && typeof data.success === 'boolean') {
        return data;
      } else {
        throw new Error('Invalid response format from check enrollment API');
      }
    } catch (error) {
      throw error;
    }
  }

  // Enroll user in a course
  static async enrollUserInCourse(userId, courseId) {
    try {
      // Ensure userId and courseId are strings
      const stringUserId = String(userId);
      const stringCourseId = String(courseId);
      
      const response = await fetch(`${ENROLLMENT_SERVICE_BASE_URL}?userId=${stringUserId}&courseId=${stringCourseId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      const data = await response.json();
      
      // Check if the response indicates success or if the user is already enrolled
      if (data && typeof data === 'object') {
        if (data.success) {
          return data;
        } else if (data.message && data.message.includes('already enrolled')) {
          // Backend now returns the existing enrollment, but just in case
          return {
            success: true,
            message: 'User is already enrolled in this course',
            data: data.data || null
          };
        } else {
          throw new Error(data.message || 'Failed to enroll user in course');
        }
      } else {
        throw new Error('Invalid response format from enroll user API');
      }
    } catch (error) {
      throw error;
    }
  }

  // Get enrollment by ID
  static async getEnrollmentById(enrollmentId) {
    try {
      const response = await fetch(`${ENROLLMENT_SERVICE_BASE_URL}/${enrollmentId}`);
      if (!response.ok) {
        throw new Error('Failed to get enrollment');
      }
      return await response.json();
    } catch (error) {
      throw error;
    }
  }

  // Get all enrollments for a user
  static async getAllEnrollmentsForUser(userId) {
    try {
      // Ensure userId is a string
      const stringUserId = String(userId);
      
      const response = await fetch(`${ENROLLMENT_SERVICE_BASE_URL}/getAllEnrollments/${stringUserId}`);
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to get user enrollments: ${response.status} ${errorText}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  }

  // Get all enrollments for a course
  static async getAllEnrollmentsForCourse(courseId) {
    try {
      const response = await fetch(`${ENROLLMENT_SERVICE_BASE_URL}/getallenrollement/course/${courseId}`);
      if (!response.ok) {
        throw new Error('Failed to get course enrollments');
      }
      return await response.json();
    } catch (error) {
      throw error;
    }
  }

  // Delete enrollment
  static async deleteEnrollment(enrollmentId) {
    try {
      const response = await fetch(`${ENROLLMENT_SERVICE_BASE_URL}/deleteEnroll/${enrollmentId}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        throw new Error('Failed to delete enrollment');
      }
      return await response.json();
    } catch (error) {
      throw error;
    }
  }

  // Update progress
  static async updateProgress(userId, courseId, progress) {
    try {
      const response = await fetch(`${ENROLLMENT_SERVICE_BASE_URL}/progress?userId=${userId}&courseId=${courseId}&progress=${progress}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) {
        throw new Error('Failed to update progress');
      }
      return await response.json();
    } catch (error) {
      throw error;
    }
  }

  // Update progress by checkbox
  static async updateProgressByCheckbox(userId, courseId, completedCheckboxes, totalCheckboxes) {
    try {
      const response = await fetch(`${ENROLLMENT_SERVICE_BASE_URL}/progress/checkbox?userId=${userId}&courseId=${courseId}&completedCheckboxes=${completedCheckboxes}&totalCheckboxes=${totalCheckboxes}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) {
        throw new Error('Failed to update progress by checkbox');
      }
      return await response.json();
    } catch (error) {
      throw error;
    }
  }

  // Update progress by test completion
  static async updateProgressByTestCompletion(userId, courseId, testId, passed, testWeight) {
    try {
      const response = await fetch(`${ENROLLMENT_SERVICE_BASE_URL}/progress/test?userId=${userId}&courseId=${courseId}&testId=${testId}&passed=${passed}&testWeight=${testWeight}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) {
        throw new Error('Failed to update progress by test completion');
      }
      return await response.json();
    } catch (error) {
      throw error;
    }
  }

  // Update progress by lesson completion
  static async updateProgressByLessonCompletion(userId, courseId, lessonId, lessonType, completed, lessonWeight) {
    try {
      const response = await fetch(`${ENROLLMENT_SERVICE_BASE_URL}/progress/lesson?userId=${userId}&courseId=${courseId}&lessonId=${lessonId}&lessonType=${lessonType}&completed=${completed}&lessonWeight=${lessonWeight}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      const data = await response.json();
      
      // Check if the response indicates success
      if (!data.success) {
        throw new Error(data.message || 'Failed to update progress by lesson completion');
      }
      
      return data;
    } catch (error) {
      console.error('Error updating progress by lesson completion:', error);
      throw error;
    }
  }

  // Get enrollment progress for a user and course
  static async getEnrollmentProgress(userId, courseId) {
    try {
      const response = await fetch(`${ENROLLMENT_SERVICE_BASE_URL}/progress?userId=${userId}&courseId=${courseId}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          // Enrollment not found - return a structured response
          return {
            success: false,
            message: 'Enrollment not found',
            enrollment: null
          };
        }
        const errorText = await response.text();
        throw new Error(`Failed to get enrollment progress: ${response.status} ${errorText}`);
      }
      
      const data = await response.json();
      
      // Ensure the response has the expected structure
      if (data && typeof data === 'object') {
        return data;
      } else {
        throw new Error('Invalid response format from enrollment progress API');
      }
    } catch (error) {
      throw error;
    }
  }

  // Submit feedback for an enrollment
  static async submitFeedback(enrollmentId, rating, feedbackText) {
    try {
      const response = await fetch(`${ENROLLMENT_SERVICE_BASE_URL}/${enrollmentId}/feedback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          rating: rating,
          feedbackText: feedbackText
        }),
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to submit feedback: ${response.status} ${errorText}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  }

  // Update existing feedback for an enrollment
  static async updateFeedback(enrollmentId, rating, feedbackText) {
    try {
      const response = await fetch(`${ENROLLMENT_SERVICE_BASE_URL}/${enrollmentId}/feedback`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          rating: rating,
          feedbackText: feedbackText
        }),
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to update feedback: ${response.status} ${errorText}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  }

  // Get feedback for an enrollment
  static async getFeedback(enrollmentId) {
    try {
      const response = await fetch(`${ENROLLMENT_SERVICE_BASE_URL}/${enrollmentId}/feedback`);
      
      if (!response.ok) {
        if (response.status === 404) {
          // Feedback not found - return a structured response
          return {
            success: false,
            message: 'Feedback not found',
            enrollment: null
          };
        }
        const errorText = await response.text();
        throw new Error(`Failed to get feedback: ${response.status} ${errorText}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  }

  // Check if feedback exists for an enrollment
  static async checkFeedbackExists(enrollmentId) {
    try {
      const response = await fetch(`${ENROLLMENT_SERVICE_BASE_URL}/${enrollmentId}/feedback/check`);
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to check feedback: ${response.status} ${errorText}`);
      }
      
      return await response.json();
    } catch (error) {
      throw error;
    }
  }

  // Delete feedback for an enrollment
  static async deleteFeedback(enrollmentId) {
    try {
      const response = await fetch(`${ENROLLMENT_SERVICE_BASE_URL}/${enrollmentId}/feedback`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to delete feedback: ${response.status} ${errorText}`);
      }
      
      return await response.json();
    } catch (error) {
      throw error;
    }
  }

  // Get all feedback for a course
  static async getCourseFeedback(courseId) {
    try {
      const response = await fetch(`${ENROLLMENT_SERVICE_BASE_URL}/course/${courseId}/feedback`);
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to get course feedback: ${response.status} ${errorText}`);
      }
      
      return await response.json();
    } catch (error) {
      throw error;
    }
  }

  // Get average rating for a course
  static async getAverageRating(courseId) {
    try {
      const response = await fetch(`${ENROLLMENT_SERVICE_BASE_URL}/course/${courseId}/average-rating`);
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to get average rating: ${response.status} ${errorText}`);
      }
      
      return await response.json();
    } catch (error) {
      throw error;
    }
  }

  // Utility function to safely enroll a user (handles already enrolled case)
  static async safeEnrollUser(userId, courseId) {
    try {
      return await this.enrollUserInCourse(userId, courseId);
    } catch (error) {
      // If the error is about already being enrolled or duplicate records, treat it as success
      if (error.message && (
        error.message.includes('already enrolled') ||
        error.message.includes('non unique result') ||
        error.message.includes('duplicate')
      )) {
        return {
          success: true,
          message: 'User is already enrolled in this course',
          data: null
        };
      }
      throw error;
    }
  }
  
  // Enroll user in a free course
  static async enrollUserInFreeCourse(userId, courseId) {
    try {
      // Ensure userId and courseId are strings
      const stringUserId = String(userId);
      const stringCourseId = String(courseId);
      
      const response = await fetch(`${ENROLLMENT_SERVICE_BASE_URL}/free?userId=${stringUserId}&courseId=${stringCourseId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      const data = await response.json();
      
      // Check if the response indicates success or if the user is already enrolled
      if (data && typeof data === 'object') {
        if (data.success) {
          return data;
        } else if (data.message && data.message.includes('already enrolled')) {
          return {
            success: true,
            message: 'User is already enrolled in this free course',
            data: data.data || null
          };
        } else {
          throw new Error(data.message || 'Failed to enroll user in free course');
        }
      } else {
        throw new Error('Invalid response format from enroll user in free course API');
      }
    } catch (error) {
      console.error('Error enrolling in free course:', error);
      // Try regular enrollment as fallback
      return this.enrollUserInCourse(userId, courseId);
    }
  }
}

export default EnrollmentApiService;