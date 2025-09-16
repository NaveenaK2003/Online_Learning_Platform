const COURSE_SERVICE_BASE_URL = "http://localhost:8088/api/v1/courses";

class CourseApiService {
  // Get all courses (handles backend pagination response)
  static async getAllCourses({ page = 0, size = 1000 } = {}) {
    try {
      // Only use the v1 API endpoint which has CORS properly configured
      const endpoints = [
        `${COURSE_SERVICE_BASE_URL}?page=${page}&size=${size}`, // Standard v1 API
        // Removing the problematic endpoint that's causing CORS issues
      ];

      let allCourses = [];
      let lastError = null;

      // Try each endpoint and combine results
      for (const endpoint of endpoints) {
        try {
          console.log(`Trying to fetch all courses from: ${endpoint}`);
          const response = await fetch(endpoint, {
            headers: {
              Accept: "application/json",
            },
          });

          if (response.ok) {
            const data = await response.json();
            const rawCourses = Array.isArray(data) ? data : data?.content ?? [];
            const transformedCourses = rawCourses.map((c) =>
              CourseApiService.transformCourseDataForFrontend(c)
            );

            // Add courses that aren't already in the list (based on ID)
            transformedCourses.forEach((course) => {
              const courseId = course.id || course.courseId || course.course_id;
              if (
                !allCourses.some(
                  (c) =>
                    c.id === courseId ||
                    c.courseId === courseId ||
                    c.course_id === courseId
                )
              ) {
                allCourses.push(course);
              }
            });
          }
        } catch (endpointError) {
          console.warn(`Failed to fetch from ${endpoint}:`, endpointError);
          lastError = endpointError;
          // Continue to next endpoint
        }
      }

      // If we have courses, return them even if some endpoints failed
      if (allCourses.length > 0) {
        console.log(`Found ${allCourses.length} total courses`);
        return allCourses;
      }

      // If we get here and have no courses, all endpoints failed
      throw (
        lastError || new Error("Failed to fetch courses from all endpoints")
      );
    } catch (error) {
      console.error("Error fetching all courses:", error);
      // Return empty array instead of throwing to ensure UI doesn't break
      return [];
    }
  }

  // Get course by ID
  static async getCourseById(id) {
    try {
      // Only use the v1 API endpoint which has CORS properly configured
      const endpoints = [
        `${COURSE_SERVICE_BASE_URL}/${id}`, // Standard v1 API
        // Removing the problematic endpoint that's causing CORS issues
      ];

      let lastError = null;

      // Try each endpoint until one works
      for (const endpoint of endpoints) {
        try {
          console.log(`Trying to fetch course from: ${endpoint}`);
          const response = await fetch(endpoint, {
            headers: {
              Accept: "application/json",
            },
          });

          if (response.ok) {
            const courseData = await response.json();

            // Handle different response formats
            if (courseData?.success && courseData?.data) {
              // Format 1: {success: true, data: {...}}
              return CourseApiService.transformCourseDataForFrontend(
                courseData.data
              );
            } else {
              // Format 2: Direct course object
              return CourseApiService.transformCourseDataForFrontend(
                courseData
              );
            }
          }
        } catch (endpointError) {
          console.warn(`Failed to fetch from ${endpoint}:`, endpointError);
          lastError = endpointError;
          // Continue to next endpoint
        }
      }

      // If we get here, all endpoints failed
      throw lastError || new Error("Failed to fetch course from all endpoints");
    } catch (error) {
      console.error("Error fetching course by ID:", error);
      throw error;
    }
  }

  // Get course by name
  static async getCourseByName(courseName) {
    try {
      const response = await fetch(
        `${COURSE_SERVICE_BASE_URL}/name/${encodeURIComponent(courseName)}`
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const course = await response.json();
      return CourseApiService.transformCourseDataForFrontend(course);
    } catch (error) {
      console.error("Error fetching course by name:", error);
      throw error;
    }
  }

  // Get courses by instructor ID
  static async getCoursesByInstructorId(instructorId) {
    try {
      const response = await fetch(
        `${COURSE_SERVICE_BASE_URL}/instructor/${instructorId}`
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const courses = await response.json();
      return (Array.isArray(courses) ? courses : []).map((c) =>
        CourseApiService.transformCourseDataForFrontend(c)
      );
    } catch (error) {
      console.error("Error fetching courses by instructor ID:", error);
      throw error;
    }
  }

  // Add new course
  static async addCourse(courseData) {
    try {
      // Transform frontend data structure to backend structure
      const transformedData = this.transformCourseDataForBackend(courseData);

      const response = await fetch(`${COURSE_SERVICE_BASE_URL}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(transformedData),
      });
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `HTTP error! status: ${response.status}, message: ${errorText}`
        );
      }
      const course = await response.json();
      return CourseApiService.transformCourseDataForFrontend(course);
    } catch (error) {
      console.error("Error adding course:", error);
      throw error;
    }
  }

  // Update course by ID - Fixed typo in endpoint
  static async updateCourse(id, courseData) {
    try {
      // Transform frontend data structure to backend structure
      const transformedData = this.transformCourseDataForBackend(courseData);

      const response = await fetch(`${COURSE_SERVICE_BASE_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(transformedData),
      });
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `HTTP error! status: ${response.status}, message: ${errorText}`
        );
      }
      const course = await response.json();
      return CourseApiService.transformCourseDataForFrontend(course);
    } catch (error) {
      console.error("Error updating course:", error);
      throw error;
    }
  }

  // Delete course by ID
  static async deleteCourse(id) {
    try {
      const response = await fetch(`${COURSE_SERVICE_BASE_URL}/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `HTTP error! status: ${response.status}, message: ${errorText}`
        );
      }
      const course = await response.json();
      return this.transformCourseDataForFrontend(course);
    } catch (error) {
      console.error("Error deleting course:", error);
      throw error;
    }
  }

  // Bulk upload courses
  static async bulkUploadCourses(coursesData) {
    try {
      // Transform each course data for backend
      const transformedCourses = coursesData.map((course) =>
        this.transformCourseDataForBackend(course)
      );

      const response = await fetch(`${COURSE_SERVICE_BASE_URL}/bulk`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(transformedCourses),
      });
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `HTTP error! status: ${response.status}, message: ${errorText}`
        );
      }
      const courses = await response.json();
      return (Array.isArray(courses) ? courses : []).map((c) =>
        CourseApiService.transformCourseDataForFrontend(c)
      );
    } catch (error) {
      console.error("Error bulk uploading courses:", error);
      throw error;
    }
  }

  // Get all course IDs by instructor ID
  static async getAllCourseIdsByInstructorId(instructorId) {
    try {
      const response = await fetch(
        `${COURSE_SERVICE_BASE_URL}/instructor/${instructorId}`
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const courses = await response.json();
      const ids = (Array.isArray(courses) ? courses : []).map((c) => c.id);
      return ids;
    } catch (error) {
      console.error("Error fetching course IDs by instructor ID:", error);
      throw error;
    }
  }

  // Transform frontend course data structure to backend structure
  static transformCourseDataForBackend(frontendData) {
    return {
      courseName: frontendData.course_name || frontendData.title,
      level: frontendData.level || "beginner",
      language: frontendData.language || "english",
      instructorId:
        frontendData.instructor_id || frontendData.instructorId || "1", // Default instructor ID
      instructorName:
        frontendData.instructor_name ||
        frontendData.instructorName ||
        (frontendData.instructor && frontendData.instructor.name) ||
        undefined,
      totalNoHours:
        frontendData.total_no_hours ||
        frontendData.total_hours ||
        frontendData.calculated_hours,
      price: frontendData.price || "0",
      certification: frontendData.certification || false,
      pdfAvailable: frontendData.pdf_available || false,
      videoFile: frontendData.video_file || "",
      imageFile: frontendData.image_file || "",
      aboutCourse: {
        skills: frontendData.about_course?.skills || [],
        completeDescription:
          frontendData.about_course?.complete_description ||
          frontendData.description ||
          "",
      },
      outcome: frontendData.outcome || [],
      courseSession: frontendData.course_content || [],
      noOfSessions:
        frontendData.no_of_sessions ||
        (frontendData.course_content ? frontendData.course_content.length : 0),
      status: frontendData.status || "draft",
      isapproved: frontendData.isapproved || "pending",
      rating: frontendData.rating || 0,
      students: frontendData.students || 0,
      createdAt: frontendData.created_at
        ? new Date(frontendData.created_at)
        : new Date(),
      updatedAt: new Date(),
    };
  }

  // Transform backend course data structure to frontend structure
  static transformCourseDataForFrontend(backendData) {
    const camel = backendData || {};
    const snake = backendData || {};
    const about = camel.aboutCourse || snake.about_course || {};

    const courseId = camel.courseId || snake.course_id || camel.id || snake.id;
    const courseName = camel.courseName || snake.course_name;
    const instructorId = camel.instructorId || snake.instructor_id;
    const instructorName =
      camel.instructorName ||
      snake.instructor_name ||
      (camel.instructor && camel.instructor.name) ||
      (snake.instructor && snake.instructor.name);
    const totalNoHours = camel.totalNoHours || snake.total_no_hours;
    const pdfAvailable = camel.pdfAvailable || snake.pdf_available;
    const videoFile = camel.videoFile || snake.video_file;
    const imageFile = camel.imageFile || snake.image_file;
    const courseSession = camel.courseSession || snake.course_content || [];
    const noOfSessions = camel.noOfSessions || snake.no_of_sessions;
    const createdAt = camel.createdAt || snake.created_at;
    const updatedAt = camel.updatedAt || snake.updated_at;

    return {
      id: courseId,
      courseId,
      course_name: courseName,
      courseName,
      title: courseName,
      level: camel.level || snake.level,
      language: camel.language || snake.language,
      instructor_id: instructorId,
      instructorId,
      instructor_name: instructorName,
      instructorName,
      instructor: {
        name: instructorName || "",
      },
      total_no_hours: totalNoHours,
      total_hours: totalNoHours,
      totalNoHours,
      price: camel.price || snake.price,
      certification: camel.certification ?? snake.certification,
      pdf_available: pdfAvailable,
      pdfAvailable,
      video_file: videoFile,
      videoFile,
      image_file: imageFile,
      imageFile,
      about_course: {
        skills: about.skills || [],
        complete_description:
          about.completeDescription || about.complete_description || "",
      },
      description:
        about.completeDescription || about.complete_description || "",
      outcome: camel.outcome || snake.outcome || [],
      course_content: courseSession,
      courseSession,
      no_of_sessions: noOfSessions,
      noOfSessions,
      status: camel.status || snake.status,
      isapproved: camel.isapproved ?? snake.isapproved,
      rating: camel.rating ?? snake.rating,
      students: camel.students ?? snake.students,
      created_at: createdAt,
      updated_at: updatedAt,
      createdAt,
      updatedAt,
    };
  }
}

export default CourseApiService;
