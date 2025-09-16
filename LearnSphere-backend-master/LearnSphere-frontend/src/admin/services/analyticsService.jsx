
import Swal from "sweetalert2";
// Update API base URL to point to the correct enrollment service port
const API_BASE_URL = 'http://localhost:8000/api';

export const analyticsService = {
    /**
     * Get all analytics metrics
     * @returns {Promise<Object>} Analytics metrics object
     */
    async getAnalyticsMetrics() {
        try {
            const response = await fetch(`${API_BASE_URL}/analytics/metrics`);
            if (!response.ok) {
                throw new Error('Failed to fetch analytics metrics');
            }
            return await response.json();
        } catch (error) {
            Swal.fire({
                title: 'Error',
                text: 'Error fetching analytics metrics.',
                icon: 'error',
            });
            throw error;
        }
    },

    /**
     * Get total enrollments count
     * @returns {Promise<number>} Total enrollments count
     */
    async getTotalEnrollments() {
        try {
            const response = await fetch(`${API_BASE_URL}/analytics/enrollments/total`);
            if (!response.ok) {
                throw new Error('Failed to fetch total enrollments');
            }
            return await response.json();
        } catch (error) {
            Swal.fire({
                title: 'Error',
                text: 'Error fetching total enrollments.',
                icon: 'error',
            });
            throw error;
        }
    },

    /**
     * Get course completion rate
     * @returns {Promise<number>} Course completion rate as percentage
     */
    async getCourseCompletionRate() {
        try {
            const response = await fetch(`${API_BASE_URL}/analytics/completion/rate`);
            if (!response.ok) {
                throw new Error('Failed to fetch course completion rate');
            }
            return await response.json();
        } catch (error) {
            Swal.fire({
                title: 'Error',
                text: 'Error fetching course completion rate.',
                icon: 'error',
            });
            throw error;
        }
    },

    /**
     * Get number of active courses
     * @returns {Promise<number>} Number of active courses
     */
    async getActiveCourses() {
        try {
            const response = await fetch(`${API_BASE_URL}/analytics/courses/active`);
            if (!response.ok) {
                throw new Error('Failed to fetch active courses');
            }
            return await response.json();
        } catch (error) {
            Swal.fire({
                title: 'Error',
                text: 'Error fetching active courses.',
                icon: 'error',
            });
            throw error;
        }
    },

    /**
     * Update enrollment metrics when a new enrollment is created
     * @param {string} courseId - The course ID that was enrolled
     * @returns {Promise<string>} Success message
     */
    async updateEnrollmentMetrics(courseId) {
        try {
            const response = await fetch(`${API_BASE_URL}/analytics/enrollments/update/${courseId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            if (!response.ok) {
                throw new Error('Failed to update enrollment metrics');
            }
            return await response.text();
        } catch (error) {
            Swal.fire({
                title: 'Error',
                text: 'Error updating enrollment metrics.',
                icon: 'error',
            });
            throw error;
        }
    },

    /**
     * Update completion metrics when a course is completed
     * @param {string} courseId - The course ID that was completed
     * @returns {Promise<string>} Success message
     */
    async updateCompletionMetrics(courseId) {
        try {
            const response = await fetch(`${API_BASE_URL}/analytics/completion/update/${courseId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            if (!response.ok) {
                throw new Error('Failed to update completion metrics');
            }
            return await response.text();
        } catch (error) {
            Swal.fire({
                title: 'Error',
                text: 'Error updating completion metrics.',
                icon: 'error',
            });
            throw error;
        }
    },

    /**
     * Enroll a student in a course
     * @param {string} courseId - The course ID to enroll in
     * @returns {Promise<string>} Success message
     */
    async enrollInCourse(courseId) {
        try {
            const response = await fetch(`${API_BASE_URL}/course/enroll/${courseId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            if (!response.ok) {
                throw new Error('Failed to enroll in course');
            }
            return await response.text();
        } catch (error) {
            Swal.fire({
                title: 'Error',
                text: 'Error enrolling in course.',
                icon: 'error',
            });
            throw error;
        }
    },

    /**
     * Mark a course as completed
     * @param {string} courseId - The course ID that was completed
     * @returns {Promise<string>} Success message
     */
    async completeCourse(courseId) {
        try {
            const response = await fetch(`${API_BASE_URL}/course/complete/${courseId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            if (!response.ok) {
                throw new Error('Failed to mark course as completed');
            }
            return await response.text();
        } catch (error) {
            Swal.fire({
                title: 'Error',
                text: 'Error marking course as completed.',
                icon: 'error',
            });
            throw error;
        }
    },

    /**
     * Reset trend calculations (for testing)
     * @returns {Promise<string>} Success message
     */
    async resetTrends() {
        try {
            const response = await fetch(`${API_BASE_URL}/analytics/trends/reset`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            if (!response.ok) {
                throw new Error('Failed to reset trends');
            }
            return await response.text();
        } catch (error) {
            Swal.fire({
                title: 'Error',
                text: 'Error resetting trends.',
                icon: 'error',
            });
            throw error;
        }
    },

    /**
     * Get course performance metrics
     * @returns {Promise<Object>} Course performance metrics object
     */
    async getCoursePerformanceMetrics() {
        try {
            const response = await fetch(`${API_BASE_URL}/analytics/course-performance`);
            if (!response.ok) {
                throw new Error('Failed to fetch course performance metrics');
            }
            return await response.json();
        } catch (error) {
            Swal.fire({
                title: 'Error',
                text: 'Error fetching course performance metrics.',
                icon: 'error',
            });
            throw error;
        }
    },

    /**
     * Get average course rating
     * @returns {Promise<number>} Average course rating
     */
    async getAverageCourseRating() {
        try {
            const response = await fetch(`${API_BASE_URL}/analytics/course-rating/average`);
            if (!response.ok) {
                throw new Error('Failed to fetch average course rating');
            }
            return await response.json();
        } catch (error) {
            Swal.fire({
                title: 'Error',
                text: 'Error fetching average course rating.',
                icon: 'error',
            });
            throw error;
        }
    },

    /**
     * Get number of high performing courses
     * @returns {Promise<number>} Number of high performing courses
     */
    async getHighPerformingCourses() {
        try {
            const response = await fetch(`${API_BASE_URL}/analytics/courses/high-performing`);
            if (!response.ok) {
                throw new Error('Failed to fetch high performing courses');
            }
            return await response.json();
        } catch (error) {
            Swal.fire({
                title: 'Error',
                text: 'Error fetching high performing courses.',
                icon: 'error',
            });
            throw error;
        }
    },

    /**
     * Get number of courses needing improvement
     * @returns {Promise<number>} Number of courses needing improvement
     */
    async getNeedsImprovementCourses() {
        try {
            const response = await fetch(`${API_BASE_URL}/analytics/courses/needs-improvement`);
            if (!response.ok) {
                throw new Error('Failed to fetch courses needing improvement');
            }
            return await response.json();
        } catch (error) {
            Swal.fire({
                title: 'Error',
                text: 'Error fetching courses needing improvement.',
                icon: 'error',
            });
            throw error;
        }
    },

    /**
     * Update course rating
     * @param {string} courseId - The course ID to rate
     * @param {number} rating - The rating value (1-5)
     * @returns {Promise<string>} Success message
     */
    async updateCourseRating(courseId, rating) {
        try {
            const response = await fetch(`${API_BASE_URL}/analytics/course-rating/update/${courseId}?rating=${rating}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            if (!response.ok) {
                throw new Error('Failed to update course rating');
            }
            return await response.text();
        } catch (error) {
            Swal.fire({
                title: 'Error',
                text: 'Error updating course rating.',
                icon: 'error',
            });
            throw error;
        }
    },

    /**
     * Get top performing courses
     * @param {number} limit - Number of top courses to return (default: 5)
     * @returns {Promise<Array>} Array of top performing course details
     */
    async getTopPerformingCourses(limit = 5) {
        try {
            const response = await fetch(`${API_BASE_URL}/analytics/courses/top-performing?limit=${limit}`);
            if (!response.ok) {
                throw new Error('Failed to fetch top performing courses');
            }
            return await response.json();
        } catch (error) {
            Swal.fire({
                title: 'Error',
                text: 'Error fetching top performing courses.',
                icon: 'error',
            });
            throw error;
        }
    }
};
