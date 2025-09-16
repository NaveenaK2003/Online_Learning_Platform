// Direct URL to admin course service
const ADMIN_COURSE_SERVICE_BASE_URL = "http://localhost:8888/admin/courses";

class AdminCourseApiService {
  // Get all courses
  static async getAllCourses() {
    console.log(`Fetching all courses from admin service: ${ADMIN_COURSE_SERVICE_BASE_URL}`);
    const response = await fetch(ADMIN_COURSE_SERVICE_BASE_URL, {
      method: "GET",
      headers: {
        "Accept": "application/json"
      },
      mode: "cors"
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const courses = await response.json();
    // Log the raw response to debug
    console.log('Raw response from admin service:', JSON.stringify(courses, null, 2));
    
    // Ensure courses is an array before mapping
    if (!Array.isArray(courses)) {
      console.error('Invalid response format from admin service:', courses);
      return [];
    }
    
    // Transform and filter courses
    const transformedCourses = courses.map(course => {
      const transformed = this.transformCourseDataForFrontend(course);
      console.log('Original course:', course);
      console.log('Transformed course:', transformed);
      return transformed;
    }).filter(course => course !== null);
    
    console.log('Final transformed courses:', transformedCourses);
    return transformedCourses;
  }

  // Get course by ID
  static async getCourseById(id) {
    console.log(`Fetching course by ID from admin service: ${ADMIN_COURSE_SERVICE_BASE_URL}/${id}`);
    const response = await fetch(`${ADMIN_COURSE_SERVICE_BASE_URL}/${id}`, {
      method: "GET",
      headers: {
        "Accept": "application/json"
      },
      mode: "cors"
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const course = await response.json();
    return this.transformCourseDataForFrontend(course);
  }

  // Get courses by category
  static async getCoursesByCategory(category) {
    console.log(`Fetching courses by category from admin service: ${ADMIN_COURSE_SERVICE_BASE_URL}/category/${category}`);
    const response = await fetch(`${ADMIN_COURSE_SERVICE_BASE_URL}/category/${category}`, {
      method: "GET",
      headers: {
        "Accept": "application/json"
      },
      mode: "cors"
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    
    const data = await response.json();
    return data.map(course => this.transformCourseDataForFrontend(course));
  }

  // Get courses by instructor ID
  static async getCoursesByInstructorId(instructorId) {
    console.log(`Fetching courses by instructor ID from admin service: ${ADMIN_COURSE_SERVICE_BASE_URL}/instructor/${instructorId}`);
    const response = await fetch(`${ADMIN_COURSE_SERVICE_BASE_URL}/instructor/${instructorId}`, {
      method: "GET",
      headers: {
        "Accept": "application/json"
      },
      mode: "cors"
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    
    const data = await response.json();
    return data.map(course => this.transformCourseDataForFrontend(course));
  }

  // Transform backend course data structure to frontend structure
  static transformCourseDataForFrontend(backendData) {
    // Handle null or undefined data
    if (!backendData) return null;
    
    console.log('Transforming course data:', backendData);
    
    // Debug the field mappings
    const courseId = backendData.course_id || backendData.courseId || backendData.id;
    const courseName = backendData.course_name || backendData.courseName;
    const instructorName = backendData.instructor_name || backendData.instructorName;
    
    console.log('ID mapping:', { courseId, raw_course_id: backendData.course_id, courseId: backendData.courseId, id: backendData.id });
    console.log('Title mapping:', { courseName, raw_course_name: backendData.course_name, courseName: backendData.courseName });
    console.log('Instructor mapping:', { instructorName, raw_instructor_name: backendData.instructor_name, instructorName: backendData.instructorName });

    return {
      id: courseId,
      title: courseName,
      instructor: instructorName || "",
      status: backendData.status || "Active",
      type: backendData.level || "Beginner",
      students: backendData.students || 0,
      duration: backendData.total_no_hours || backendData.totalNoHours || 0,
      rating: backendData.rating || 0,
      // Additional fields for detailed view
      description: backendData.aboutCourse?.completeDescription || "",
      image: backendData.image_file || backendData.imageFile || "",
      preview: backendData.video_file || backendData.videoFile || "",
      about_course: {
        skills: backendData.aboutCourse?.skills || [],
        complete_description: backendData.aboutCourse?.completeDescription || ""
      },
      outcome: backendData.outcome || [],
      course_content: backendData.courseSession || [],
      instructor_details: {
        name: backendData.instructorName || "",
        id: backendData.instructorId || ""
      },
      tests: backendData.noOfTests || 0,
      pdfAvailable: backendData.pdfAvailable || false,
      certificate: backendData.certification || false
    };
  }
}

export default AdminCourseApiService;