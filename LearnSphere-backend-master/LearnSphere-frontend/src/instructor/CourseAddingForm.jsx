"use client";

import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import CourseTemplate from "./utils/CourseTemplata";
import SessionFormList from "./SessionFormList";
import {
  BookOpen,
  IndianRupee,
  Clock,
  Globe,
  Award,
  FileText,
  CheckCircle2,
  Target,
  ImageIcon,
  ArrowLeft,
  Video,
  AlertCircle,
  Upload,
  X,
  Check,
} from "lucide-react";
import {
  showError,
  showSuccess,
  showWarning,
  showConfirm,
  showLoading,
  closeLoading,
  showValidationError,
} from "../lib/sweetalert";
import axios from "axios";
import {
  uploadImageToCloudinary,
  uploadVideoToCloudinary,
  validateFileSize,
  validateFileType,
} from "../services/cloudinaryService";

const CourseAddingForm = () => {
  const navigate = useNavigate();
  const { courseId } = useParams();
  const [course, setCourse] = useState({
    ...CourseTemplate,
    // Initialize Cloudinary fields
    image_url: null,
    video_url: null,
    image_public_id: null,
    video_public_id: null,
    video_duration: null,
  });
  const [isEditing, setIsEditing] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [totalCalculatedHours, setTotalCalculatedHours] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Cloudinary upload states
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ image: 0, video: 0 });

  // Load course data when editing
  useEffect(() => {
    if (courseId) {
      setIsEditing(true);
      loadCourseForEditing(courseId);
    } else {
      setIsEditing(false);
      setCourse({ ...CourseTemplate });
    }
  }, [courseId]);

  const loadCourseForEditing = (id) => {
    try {
      // First try to get from editingCourse (temporary storage)
      const editingCourse = localStorage.getItem("editingCourse");
      if (editingCourse) {
        const courseData = JSON.parse(editingCourse);
        setCourseFromData(courseData);
        return;
      }

      // If not found, try to get from instructorCourses
      const savedCourses = localStorage.getItem("instructorCourses");
      if (savedCourses) {
        const courses = JSON.parse(savedCourses);
        const courseToEdit = courses.find(
          (c) => c.id.toString() === id.toString()
        );
        if (courseToEdit) {
          setCourseFromData(courseToEdit);
          return;
        }
      }

      // If course not found, show error and redirect
      showError(
        "Course Not Found",
        "The course you're trying to edit could not be found."
      );
      navigate("/instructor/dashboard");
    } catch (error) {
      console.error("Error loading course for editing:", error);
      showError(
        "Error Loading Course",
        "There was an error loading the course data. Please try again."
      );
      navigate("/instructor/dashboard");
    }
  };

  const setCourseFromData = (courseData) => {
    setCourse({
      ...CourseTemplate,
      ...courseData,
      course_name: courseData.course_name || courseData.title || "",
      about_course: {
        ...CourseTemplate.about_course,
        ...courseData.about_course,
        skills: Array.isArray(courseData.about_course?.skills)
          ? courseData.about_course.skills
          : courseData.about_course?.skills
          ? [courseData.about_course.skills]
          : [""],
      },
      outcome:
        Array.isArray(courseData.outcome) && courseData.outcome.length > 0
          ? courseData.outcome.filter((o) => o && o.trim())
          : [""],
      course_content: Array.isArray(courseData.course_content)
        ? courseData.course_content.map((session) => ({
            ...session,
            content: Array.isArray(session.content) ? session.content : [],
          }))
        : [],
      no_of_sessions: courseData.course_content?.length || 0,
      total_no_hours: courseData.total_no_hours || courseData.total_hours || "",
      price: Number(courseData.price) || 0,
      level: courseData.level || "",
      language: courseData.language || "",
      certification: Boolean(courseData.certification),
      pdf_available: Boolean(courseData.pdf_available),

      video_file: courseData.video_file || null,
      image_file: courseData.image_file || null,
      // Preserve Cloudinary URLs and IDs
      image_url: courseData.image_url || null,
      video_url: courseData.video_url || null,
      image_public_id: courseData.image_public_id || null,
      video_public_id: courseData.video_public_id || null,
      video_duration: courseData.video_duration || null,
    });
  };

  // Calculate total hours automatically - FIXED
  useEffect(() => {
    const calculateTotalHours = () => {
      let totalMinutes = 0;

      if (
        Array.isArray(course.course_content) &&
        course.course_content.length > 0
      ) {
        course.course_content.forEach((session, sessionIndex) => {
          if (Array.isArray(session.content) && session.content.length > 0) {
            session.content.forEach((content, contentIndex) => {
              // Calculate duration for all content types that have duration
              if (
                content.duration &&
                (content.type === "video" ||
                  content.type === "pdf" ||
                  content.type === "assignment" ||
                  content.type === "quiz" ||
                  content.type === "coding")
              ) {
                const duration = parseDuration(content.duration);
                totalMinutes += duration;
              }
            });
          }
        });
      }

      const hours = Math.floor(totalMinutes / 60);
      const minutes = totalMinutes % 60;
      const totalHoursString =
        hours > 0
          ? `${hours}h${minutes > 0 ? ` ${minutes}m` : ""}`
          : minutes > 0
          ? `${minutes}m`
          : "0m";

      const calculatedHours = totalMinutes / 60;
      setTotalCalculatedHours(calculatedHours);

      // Auto-update total hours only if we have content
      if (totalMinutes > 0) {
        setCourse((prev) => ({
          ...prev,
          total_no_hours: totalHoursString,
        }));
      }
    };

    calculateTotalHours();
  }, [JSON.stringify(course.course_content)]); // Deep comparison for nested objects

  // Parse duration string to minutes
  const parseDuration = (durationStr) => {
    if (!durationStr || typeof durationStr !== "string") return 0;

    // Handle formats like "12:30", "12 minutes", "1h 30m", "90 minutes"
    const timePattern = /(\d+):(\d+)/; // 12:30 format
    const minutesPattern = /(\d+)\s*(?:minutes?|mins?|m)(?!\w)/i;
    const hoursPattern = /(\d+)\s*(?:hours?|hrs?|h)(?!\w)/i;
    const hoursMinutesPattern = /(\d+)h\s*(\d+)m/i;
    const plainNumberPattern = /^\d+$/; // just a number

    let totalMinutes = 0;

    if (timePattern.test(durationStr)) {
      const match = durationStr.match(timePattern);
      totalMinutes = Number.parseInt(match[1]) * 60 + Number.parseInt(match[2]);
    } else if (hoursMinutesPattern.test(durationStr)) {
      const match = durationStr.match(hoursMinutesPattern);
      totalMinutes = Number.parseInt(match[1]) * 60 + Number.parseInt(match[2]);
    } else if (hoursPattern.test(durationStr)) {
      const match = durationStr.match(hoursPattern);
      totalMinutes = Number.parseInt(match[1]) * 60;
    } else if (minutesPattern.test(durationStr)) {
      const match = durationStr.match(minutesPattern);
      totalMinutes = Number.parseInt(match[1]);
    } else if (plainNumberPattern.test(durationStr)) {
      totalMinutes = Number.parseInt(durationStr); // treat as minutes
    }

    return totalMinutes;
  };

  // Enhanced validation functions
  const validateCourseFeatures = () => {
    const errors = {};

    // Check if PDF is available but no PDF content exists
    if (course.pdf_available) {
      const hasPdfContent = course.course_content.some(
        (session) =>
          Array.isArray(session.content) &&
          session.content.some((content) => content.type === "pdf")
      );
      if (!hasPdfContent) {
        errors.pdf_available =
          "You must add at least one PDF content item when PDF materials are enabled.";
      }
    }

    return errors;
  };

  const validateForm = () => {
    const errors = {};

    // Basic required fields
    if (!course.course_name?.trim()) {
      errors.course_name = "Course name is required.";
    }

    if (!course.level) {
      errors.level = "Course level is required.";
    }

    if (!course.language?.trim()) {
      errors.language = "Language is required.";
    }

    // Fixed price validation - allows 0 for free courses
    if (
      course.price === undefined ||
      course.price === null ||
      course.price === "" ||
      course.price < 0
    ) {
      errors.price = "Price is required and cannot be negative.";
    }

    // Validate skills
    const validSkills = Array.isArray(course.about_course.skills)
      ? course.about_course.skills.filter((skill) => skill && skill.trim())
      : [];
    if (validSkills.length === 0) {
      errors.skills = "At least one skill is required.";
    }

    if (!course.about_course.complete_description?.trim()) {
      errors.complete_description = "Course description is required.";
    }

    // Validate outcomes
    const validOutcomes = Array.isArray(course.outcome)
      ? course.outcome.filter((outcome) => outcome && outcome.trim())
      : [];
    if (validOutcomes.length === 0) {
      errors.outcome = "At least one learning outcome is required.";
    }

    // Validate sessions
    if (
      !Array.isArray(course.course_content) ||
      course.course_content.length === 0
    ) {
      errors.course_content = "At least one session is required.";
    } else {
      // Validate each session
      course.course_content.forEach((session, sessionIndex) => {
        if (!session.session?.trim()) {
          errors[`session_${sessionIndex}_title`] = `Session ${
            sessionIndex + 1
          } title is required.`;
        }
        if (!session.module_description?.trim()) {
          errors[`session_${sessionIndex}_description`] = `Session ${
            sessionIndex + 1
          } description is required.`;
        }
        if (!Array.isArray(session.content) || session.content.length === 0) {
          errors[`session_${sessionIndex}_content`] = `Session ${
            sessionIndex + 1
          } must have at least one content item.`;
        } else {
          // Validate content items
          session.content.forEach((content, contentIndex) => {
            if (!content.title?.trim()) {
              errors[
                `content_${sessionIndex}_${contentIndex}_title`
              ] = `Content item ${contentIndex + 1} in session ${
                sessionIndex + 1
              } must have a title.`;
            }
            if (!content.type) {
              errors[
                `content_${sessionIndex}_${contentIndex}_type`
              ] = `Content item ${contentIndex + 1} in session ${
                sessionIndex + 1
              } must have a type.`;
            }
          });
        }
      });
    }

    // Validate course features
    const featureErrors = validateCourseFeatures();
    Object.assign(errors, featureErrors);

    return errors;
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setCourse((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    // Clear validation error when user starts typing
    if (validationErrors[name]) {
      setValidationErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleFileChange = async (e) => {
    const { name, files } = e.target;
    if (files && files[0]) {
      const file = files[0];

      // Validate file size (100MB limit)
      const sizeValidation = validateFileSize(file, 100);
      if (!sizeValidation.valid) {
        showError("File Too Large", sizeValidation.error);
        // Clear the input
        e.target.value = "";
        return;
      }

      if (name === "image_file") {
        // Validate image file type
        const typeValidation = validateFileType(file, [
          "image/jpeg",
          "image/jpg",
          "image/png",
          "image/webp",
        ]);
        if (!typeValidation.valid) {
          showError("Invalid File Type", typeValidation.error);
          // Clear the input
          e.target.value = "";
          return;
        }

        // Upload image to Cloudinary
        await handleImageUpload(file);
      } else if (name === "video_file") {
        // Validate video file type
        const typeValidation = validateFileType(file, [
          "video/mp4",
          "video/avi",
          "video/mov",
          "video/wmv",
          "video/flv",
        ]);
        if (!typeValidation.valid) {
          showError("Invalid File Type", typeValidation.error);
          // Clear the input
          e.target.value = "";
          return;
        }

        // Upload video to Cloudinary
        await handleVideoUpload(file);
      }
    }
  };

  const handleImageUpload = async (file) => {
    setIsUploadingImage(true);
    setUploadProgress((prev) => ({ ...prev, image: 0 }));

    try {
      showLoading("Uploading image ...");

      const result = await uploadImageToCloudinary(file);

      if (result.success) {
        setCourse((prev) => ({
          ...prev,
          image_file: file,
          image_url: result.url,
          image_public_id: result.publicId,
        }));

        showSuccess("Image Uploaded!", "Image has been successfully Added.");
        console.log("Image upload result:", result);
      } else {
        showError("Upload Failed", result.error || "Failed to upload image");
        // Clear the file from state if upload failed
        setCourse((prev) => ({
          ...prev,
          image_file: null,
          image_url: null,
          image_public_id: null,
        }));
      }
    } catch (error) {
      console.error("Error uploading image:", error);
      showError("Upload Error", "An error occurred while uploading the image");
      // Clear the file from state if upload failed
      setCourse((prev) => ({
        ...prev,
        image_file: null,
        image_url: null,
        image_public_id: null,
      }));
    } finally {
      setIsUploadingImage(false);
      setUploadProgress((prev) => ({ ...prev, image: 0 }));
      closeLoading();
    }
  };

  const handleVideoUpload = async (file) => {
    setIsUploadingVideo(true);
    setUploadProgress((prev) => ({ ...prev, video: 0 }));

    try {
      showLoading("Uploading video...");

      const result = await uploadVideoToCloudinary(file);

      if (result.success) {
        setCourse((prev) => ({
          ...prev,
          video_file: file,
          video_url: result.url,
          video_public_id: result.publicId,
          video_duration: result.duration,
        }));

        showSuccess("Video Uploaded!", "Video has been successfully Added.");
        console.log("Video upload result:", result);
      } else {
        showError("Upload Failed", result.error || "Failed to upload video");
        // Clear the file from state if upload failed
        setCourse((prev) => ({
          ...prev,
          video_file: null,
          video_url: null,
          video_public_id: null,
          video_duration: null,
        }));
      }
    } catch (error) {
      console.error("Error uploading video:", error);
      showError("Upload Error", "An error occurred while uploading the video");
      // Clear the file from state if upload failed
      setCourse((prev) => ({
        ...prev,
        video_file: null,
        video_url: null,
        video_public_id: null,
        video_duration: null,
      }));
    } finally {
      setIsUploadingVideo(false);
      setUploadProgress((prev) => ({ ...prev, video: 0 }));
      closeLoading();
    }
  };

  const removeFile = (fileType) => {
    if (fileType === "image") {
      setCourse((prev) => ({
        ...prev,
        image_file: null,
        image_url: null,
        image_public_id: null,
      }));
      // Clear the file input
      const imageInput = document.querySelector('input[name="image_file"]');
      if (imageInput) imageInput.value = "";
    } else if (fileType === "video") {
      setCourse((prev) => ({
        ...prev,
        video_file: null,
        video_url: null,
        video_public_id: null,
        video_duration: null,
      }));
      // Clear the file input
      const videoInput = document.querySelector('input[name="video_file"]');
      if (videoInput) videoInput.value = "";
    }
  };

  const handleAboutChange = (e) => {
    setCourse((prev) => ({
      ...prev,
      about_course: {
        ...prev.about_course,
        [e.target.name]: e.target.value,
      },
    }));

    // Clear validation error
    if (validationErrors[e.target.name]) {
      setValidationErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[e.target.name];
        return newErrors;
      });
    }
  };

  const handleSkillsChange = (e) => {
    const skillsArray = e.target.value
      .split(",")
      .map((skill) => skill.trim())
      .filter((skill) => skill);
    setCourse((prev) => ({
      ...prev,
      about_course: {
        ...prev.about_course,
        skills: skillsArray,
      },
    }));

    // Clear validation error
    if (validationErrors.skills) {
      setValidationErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.skills;
        return newErrors;
      });
    }
  };

  const handleAddOutcome = () => {
    setCourse((prev) => ({
      ...prev,
      outcome: [...prev.outcome, ""],
    }));
  };

  const handleOutcomeChange = (index, value) => {
    const updated = [...course.outcome];
    updated[index] = value;
    setCourse((prev) => ({ ...prev, outcome: updated }));

    // Clear validation error
    if (validationErrors.outcome) {
      setValidationErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.outcome;
        return newErrors;
      });
    }
  };

  const handleRemoveOutcome = (index) => {
    if (course.outcome.length > 1) {
      const updated = [...course.outcome];
      updated.splice(index, 1);
      setCourse((prev) => ({ ...prev, outcome: updated }));
    }
  };

  const handleCancel = async () => {
    const result = await showConfirm(
      "Cancel Course Creation",
      "Are you sure you want to cancel? All unsaved changes will be lost.",
      "Yes, Cancel",
      "Continue Editing"
    );

    if (result.isConfirmed) {
      localStorage.removeItem("editingCourse");
      navigate("/instructor/dashboard");
    }
  };

  const extractFileNameFromUrl = (url) => {
    if (typeof url !== "string" || !url.trim()) return "Unknown file";

    try {
      // Use the built-in URL API for safe parsing
      const parsedUrl = new URL(url);

      // Get last path segment (filename with extension)
      let fileName = parsedUrl.pathname.split("/").pop() || "";

      // Remove Cloudinary transformations (e.g., versions or params in path)
      fileName = fileName.split("?")[0].split("#")[0];

      // Decode if possible
      try {
        fileName = decodeURIComponent(fileName);
      } catch {
        // If decoding fails, keep original
      }

      // Fallback if fileName is empty
      return fileName || "Uploaded file";
    } catch (error) {
      console.error("Error extracting filename from URL:", error);
      return "Uploaded file";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    // CONSOLE LOG WHEN SAVE COURSE IS CLICKED
    console.log("=== SAVE COURSE CLICKED ===");
    console.log("Full Course Data:", JSON.stringify(course, null, 2));
    console.log("Validation Errors:", validationErrors);
    console.log("Total Calculated Hours:", totalCalculatedHours);
    console.log("Is Editing:", isEditing);
    console.log("Course ID from params:", courseId);
    console.log("Course ID from state:", course.id);
    console.log("Cloudinary URLs:", {
      image_url: course.image_url,
      video_url: course.video_url,
      image_public_id: course.image_public_id,
      video_public_id: course.video_public_id,
      video_duration: course.video_duration,
    });
    console.log("Course Content Sessions:", course.course_content?.length || 0);
    console.log("===========================");

    setIsSubmitting(true);

    try {
      // Validate form
      const errors = validateForm();
      if (Object.keys(errors).length > 0) {
        setValidationErrors(errors);

        console.log("VALIDATION FAILED:", errors);

        // Scroll to first error
        setTimeout(() => {
          const firstErrorElement = document.querySelector(".error-field");
          if (firstErrorElement) {
            firstErrorElement.scrollIntoView({
              behavior: "smooth",
              block: "center",
            });
          }
        }, 100);

        showValidationError(errors);
        return;
      }

      // Clean and prepare course data
      const cleanedOutcomes = course.outcome.filter(
        (outcome) => outcome && outcome.trim()
      );
      const cleanedSkills = course.about_course.skills.filter(
        (skill) => skill && skill.trim()
      );

      // FIXED: Ensure ID is properly set for both new and existing courses
      const courseDataId = isEditing
        ? course.course_id || courseId
        : Date.now();

      const courseData = {
        ...course,
        id: courseDataId, // Ensure ID is always set
        title: course.course_name,
        description: course.about_course.complete_description,
        no_of_sessions: course.course_content.length,
        created_at: isEditing ? course.created_at : new Date().toISOString(),
        updated_at: new Date().toISOString(),
        status: course.status || "draft",
        rating: course.rating || 0,
        students: course.students || 0,
        calculated_hours: totalCalculatedHours,
        outcome: cleanedOutcomes,
        about_course: {
          ...course.about_course,
          skills: cleanedSkills,
        },

        // Store URLs instead of File objects for backend compatibility
        image_file: course.image_url || null,
        video_file: course.video_url || null,

        // Ensure Cloudinary URLs are included
        image_url: course.image_url,
        image_public_id: course.image_public_id,
        video_url: course.video_url,
        video_public_id: course.video_public_id,
        video_duration: course.video_duration,
      };

      // Get current instructor ID
      const getCurrentInstructorId = () => {
        const userId = localStorage.getItem("userId");
        return userId ? Number(userId) : null;
      };

      const getCurrentInstructorName = () => {
        const username = localStorage.getItem("username");
        return username || null;
      };

      console.log(
        "PREPARED COURSE DATA FOR API:",
        JSON.stringify(courseData, null, 2)
      );

      try {
        if (isEditing) {
          console.log("UPDATING COURSE via API...");
          // FIXED: Use the correct ID from courseData which is guaranteed to exist
          const updateId = courseData.id || courseId;
          console.log("Update ID:", updateId);

          await axios.put(
            `http://localhost:8080/api/v1/courses/${updateId}`,
            courseData
          );

          console.log("COURSE UPDATED SUCCESSFULLY via API");
        } else {
          console.log("CREATING NEW COURSE via API...");
          const instructorId = getCurrentInstructorId();
          const instructorName = getCurrentInstructorName();
          const createData = {
            ...courseData,
            instructor_id: instructorId, // Keep original field name
            instructor_name: instructorName,
          };
          console.log(
            "CREATE DATA WITH INSTRUCTOR_ID:",
            JSON.stringify(createData, null, 2)
          );

          await axios.post("http://localhost:8080/api/v1/courses", createData);
          console.log("COURSE CREATED SUCCESSFULLY via API");
        }

        // Also save to localStorage as backup
        const savedCourses = localStorage.getItem("instructorCourses");
        let courses = [];

        if (savedCourses) {
          try {
            courses = JSON.parse(savedCourses);
            if (!Array.isArray(courses)) {
              courses = [];
            }
          } catch (error) {
            console.error("Error parsing saved courses:", error);
            courses = [];
          }
        }

        if (isEditing) {
          // Update existing course - FIXED: Use courseData.id which is guaranteed to exist
          const courseIndex = courses.findIndex(
            (c) => c.id && c.id.toString() === courseData.id.toString()
          );
          if (courseIndex !== -1) {
            courses[courseIndex] = courseData;
          } else {
            // If course not found in custom courses, add it
            courses.push(courseData);
          }
        } else {
          // Add new course
          courses.push(courseData);
        }

        // Save updated courses to localStorage
        localStorage.setItem("instructorCourses", JSON.stringify(courses));
        localStorage.removeItem("editingCourse");

        // Trigger storage event to update the dashboard
        window.dispatchEvent(new Event("storage"));

        showSuccess(
          isEditing ? "Course Updated!" : "Course Created!",
          isEditing
            ? "Your course has been updated successfully."
            : "Your course has been created successfully."
        );

        navigate("/instructor/dashboard");
      } catch (apiError) {
        console.error("API Error:", apiError);
        console.log("FALLING BACK TO LOCALSTORAGE ONLY...");

        // Fallback to localStorage only if API fails
        const savedCourses = localStorage.getItem("instructorCourses");
        let courses = [];

        if (savedCourses) {
          try {
            courses = JSON.parse(savedCourses);
            if (!Array.isArray(courses)) {
              courses = [];
            }
          } catch (error) {
            console.error("Error parsing saved courses:", error);
            courses = [];
          }
        }

        if (isEditing) {
          // FIXED: Use courseData.id which is guaranteed to exist
          const courseIndex = courses.findIndex(
            (c) => c.id && c.id.toString() === courseData.id.toString()
          );
          if (courseIndex !== -1) {
            courses[courseIndex] = courseData;
          } else {
            courses.push(courseData);
          }
        } else {
          courses.push(courseData);
        }

        localStorage.setItem("instructorCourses", JSON.stringify(courses));
        localStorage.removeItem("editingCourse");
        window.dispatchEvent(new Event("storage"));

        showSuccess(
          isEditing ? "Course Updated!" : "Course Created!",
          "Course saved locally (API unavailable)."
        );

        navigate("/instructor/dashboard");
      }
    } catch (error) {
      console.error("Error saving course:", error);
      showError(
        "Save Error",
        "An error occurred while saving the course. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-screen py-12 px-4 mt-16"
      style={{ backgroundColor: "#EBEDDF" }}
    >
      <div className="max-w-5xl mx-auto">
        {/* Header with back button and title */}
        <div className="flex flex-col md:flex-row items-center justify-between mb-10 gap-4">
          <button
            onClick={handleCancel}
            className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-gray-900 transition-colors self-start md:self-auto"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Courses
          </button>

          <div className="text-center flex-1">
            <h1
              className="text-2xl md:text-4xl font-bold mb-2 md:mb-4"
              style={{ color: "#333A2F" }}
            >
              {isEditing ? "Edit Course" : "Create New Course"}
            </h1>
            <p className="text-lg md:text-xl" style={{ color: "#333A2F" }}>
              {isEditing
                ? "Update your course information"
                : "Build an engaging learning experience for your students"}
            </p>
          </div>

          {/* Placeholder div to balance layout on desktop */}
          <div className="hidden md:block w-32"></div>
        </div>

        {/* Validation Summary */}
        {Object.keys(validationErrors).length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <h3 className="text-lg font-semibold text-red-800">
                Please fix the following errors:
              </h3>
            </div>
            <ul className="list-disc list-inside space-y-1 text-red-700">
              {Object.values(validationErrors).map((error, index) => (
                <li key={index} className="text-sm">
                  {error}
                </li>
              ))}
            </ul>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Course Basic Information */}
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="flex items-center gap-3 mb-6">
              <BookOpen className="w-6 h-6" style={{ color: "#333A2F" }} />
              <h2 className="text-2xl font-bold" style={{ color: "#333A2F" }}>
                Course Information
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label
                  className="block text-sm font-semibold"
                  style={{ color: "#333A2F" }}
                >
                  Course Name *
                </label>
                <input
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-all duration-200 ${
                    validationErrors.course_name
                      ? "border-red-500 error-field"
                      : "border-gray-300"
                  }`}
                  style={{ "--tw-ring-color": "#333A2F" }}
                  type="text"
                  name="course_name"
                  placeholder="Enter course name"
                  value={course.course_name}
                  onChange={handleInputChange}
                  required
                />
                {validationErrors.course_name && (
                  <p className="text-red-500 text-sm">
                    {validationErrors.course_name}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label
                  className="block text-sm font-semibold"
                  style={{ color: "#333A2F" }}
                >
                  Level *
                </label>
                <select
                  name="level"
                  value={course.level}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-all duration-200 ${
                    validationErrors.level
                      ? "border-red-500 error-field"
                      : "border-gray-300"
                  }`}
                  style={{ "--tw-ring-color": "#333A2F" }}
                  required
                >
                  <option value="">Select Level</option>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
                {validationErrors.level && (
                  <p className="text-red-500 text-sm">
                    {validationErrors.level}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label
                  className="flex items-center gap-2 text-sm font-semibold"
                  style={{ color: "#333A2F" }}
                >
                  <Globe className="w-4 h-4" />
                  Language *
                </label>
                <input
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-all duration-200 ${
                    validationErrors.language
                      ? "border-red-500 error-field"
                      : "border-gray-300"
                  }`}
                  style={{ "--tw-ring-color": "#333A2F" }}
                  type="text"
                  name="language"
                  placeholder="Enter language"
                  value={course.language}
                  onChange={handleInputChange}
                  required
                />
                {validationErrors.language && (
                  <p className="text-red-500 text-sm">
                    {validationErrors.language}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label
                  className="flex items-center gap-2 text-sm font-semibold"
                  style={{ color: "#333A2F" }}
                >
                  <Clock className="w-4 h-4" />
                  Total Hours
                  {totalCalculatedHours > 0 && (
                    <span className="text-xs text-gray-500">
                      (Auto-calculated:{" "}
                      {Math.round(totalCalculatedHours * 10) / 10}h)
                    </span>
                  )}
                </label>
                <input
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed transition-all duration-200"
                  style={{ "--tw-ring-color": "#333A2F" }}
                  type="text"
                  name="total_no_hours"
                  placeholder="Auto-calculated from content durations"
                  value={course.total_no_hours}
                  disabled
                />
                <p className="text-xs text-gray-500">
                  Total hours are automatically calculated from your content
                  durations
                </p>
              </div>

              <div className="space-y-2">
                <label
                  className="flex items-center gap-2 text-sm font-semibold"
                  style={{ color: "#333A2F" }}
                >
                  <IndianRupee className="w-4 h-4" />
                  Price (INR) *
                </label>
                <input
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-all duration-200 ${
                    validationErrors.price
                      ? "border-red-500 error-field"
                      : "border-gray-300"
                  }`}
                  style={{ "--tw-ring-color": "#333A2F" }}
                  type="number"
                  name="price"
                  placeholder="Enter course price (0 for free)"
                  min="0"
                  value={course.price}
                  onChange={handleInputChange}
                  required
                />
                {validationErrors.price && (
                  <p className="text-red-500 text-sm">
                    {validationErrors.price}
                  </p>
                )}
                <p className="text-xs text-gray-500">
                  Enter 0 for free courses
                </p>
              </div>

              {/* Course Video Upload */}
              <div className="space-y-2">
                <label
                  className="flex items-center gap-2 text-sm font-semibold"
                  style={{ color: "#333A2F" }}
                >
                  <Video className="w-4 h-4" />
                  Course Video File
                </label>
                <div className="space-y-2">
                  {/* Show file input only when no file is selected */}
                  {!course.video_file && !course.video_url ? (
                    <input
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:border-transparent transition-all duration-200"
                      style={{ "--tw-ring-color": "#333A2F" }}
                      type="file"
                      name="video_file"
                      accept="video/*"
                      onChange={handleFileChange}
                      disabled={isUploadingVideo}
                    />
                  ) : (
                    /* Show selected file or uploaded file from Cloudinary */
                    <div className="w-full px-4 py-3 border border-blue-300 bg-blue-50 rounded-lg flex items-center justify-between">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <Video className="w-5 h-5 text-blue-600 flex-shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-blue-900 truncate">
                            {course.video_file?.name ||
                              (course.video_url
                                ? extractFileNameFromUrl(course.video_url)
                                : `${course.course_name} Video`)}
                          </p>
                          <div className="flex gap-3 text-xs text-blue-600">
                            {course.video_duration && (
                              <span>
                                Duration: {Math.round(course.video_duration)}s
                              </span>
                            )}
                            {course.video_file?.size && (
                              <span>
                                Size:{" "}
                                {(
                                  course.video_file.size /
                                  (1024 * 1024)
                                ).toFixed(1)}
                                MB
                              </span>
                            )}
                            {(course.video_url || course.video_file) && (
                              <span className="text-green-600 font-medium">
                                ✓ Uploaded
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile("video")}
                        className="px-3 py-1 text-blue-600 hover:text-red-500 hover:bg-white rounded transition-all duration-200 flex-shrink-0 text-sm"
                        title="Remove and choose different file"
                      >
                        Change
                      </button>
                    </div>
                  )}

                  {/* Upload Progress */}
                  {isUploadingVideo && (
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-[#333A2F] h-2 rounded-full transition-all duration-300"
                        style={{ width: `${uploadProgress.video}%` }}
                      ></div>
                    </div>
                  )}
                </div>
              </div>

              {/* Course Image Upload */}
              <div className="space-y-2">
                <label
                  className="flex items-center gap-2 text-sm font-semibold"
                  style={{ color: "#333A2F" }}
                >
                  <ImageIcon className="w-4 h-4" />
                  Course Image File
                </label>
                <div className="space-y-2">
                  {/* Show file input only when no file is selected */}
                  {!course.image_file && !course.image_url ? (
                    <input
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:border-transparent transition-all duration-200"
                      style={{ "--tw-ring-color": "#333A2F" }}
                      type="file"
                      name="image_file"
                      accept="image/*"
                      onChange={handleFileChange}
                      disabled={isUploadingImage}
                    />
                  ) : (
                    /* Show selected file or uploaded file from Cloudinary */
                    <div className="w-full px-4 py-3 border border-purple-300 bg-purple-50 rounded-lg flex items-center justify-between">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <ImageIcon className="w-5 h-5 text-purple-600 flex-shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-purple-900 truncate">
                            {course.image_file?.name ||
                              (course.image_url
                                ? extractFileNameFromUrl(course.image_url)
                                : `${course.course_name} Image`)}
                          </p>
                          <div className="flex gap-3 text-xs text-purple-600">
                            {course.image_file?.size && (
                              <span>
                                Size:{" "}
                                {(
                                  course.image_file.size /
                                  (1024 * 1024)
                                ).toFixed(1)}
                                MB
                              </span>
                            )}
                            {(course.image_url || course.image_file) && (
                              <span className="text-green-600 font-medium">
                                ✓ Uploaded
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile("image")}
                        className="px-3 py-1 text-purple-600 hover:text-red-500 hover:bg-white rounded transition-all duration-200 flex-shrink-0 text-sm"
                        title="Remove and choose different file"
                      >
                        Change
                      </button>
                    </div>
                  )}

                  {/* Upload Progress */}
                  {isUploadingImage && (
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-[#333A2F] h-2 rounded-full transition-all duration-200"
                        style={{ width: `${uploadProgress.image}%` }}
                      ></div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Course Features */}
            <div className="mt-8 pt-6 border-t border-gray-200">
              <h3
                className="text-lg font-semibold mb-4"
                style={{ color: "#333A2F" }}
              >
                Course Features
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200 cursor-pointer">
                  <input
                    type="checkbox"
                    name="certification"
                    checked={course.certification}
                    onChange={handleInputChange}
                    className="w-5 h-5 rounded"
                    style={{ accentColor: "#333A2F" }}
                  />
                  <Award className="w-5 h-5" style={{ color: "#333A2F" }} />
                  <span
                    className="text-sm font-medium"
                    style={{ color: "#333A2F" }}
                  >
                    Certification Included
                  </span>
                </label>

                <label
                  className={`flex items-center gap-3 p-4 border rounded-lg hover:bg-gray-50 transition-colors duration-200 cursor-pointer ${
                    validationErrors.pdf_available
                      ? "border-red-500"
                      : "border-gray-200"
                  }`}
                >
                  <input
                    type="checkbox"
                    name="pdf_available"
                    checked={course.pdf_available}
                    onChange={handleInputChange}
                    className="w-5 h-5 rounded"
                    style={{ accentColor: "#333A2F" }}
                  />
                  <FileText className="w-5 h-5" style={{ color: "#333A2F" }} />
                  <span
                    className="text-sm font-medium"
                    style={{ color: "#333A2F" }}
                  >
                    PDF Materials
                  </span>
                </label>
              </div>

              {/* Display validation errors for features */}
              {validationErrors.pdf_available && (
                <p className="text-red-500 text-sm mt-2">
                  {validationErrors.pdf_available}
                </p>
              )}
            </div>
          </div>

          {/* About Course */}
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="flex items-center gap-3 mb-6">
              <BookOpen className="w-6 h-6" style={{ color: "#333A2F" }} />
              <h2 className="text-2xl font-bold" style={{ color: "#333A2F" }}>
                About the Course
              </h2>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <label
                  className="block text-sm font-semibold"
                  style={{ color: "#333A2F" }}
                >
                  Skills (comma separated) *
                </label>
                <input
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-all duration-200 ${
                    validationErrors.skills
                      ? "border-red-500 error-field"
                      : "border-gray-300"
                  }`}
                  style={{ "--tw-ring-color": "#333A2F" }}
                  type="text"
                  name="skills"
                  placeholder="e.g., JavaScript, React, Node.js"
                  value={
                    Array.isArray(course.about_course.skills)
                      ? course.about_course.skills.join(", ")
                      : ""
                  }
                  onChange={handleSkillsChange}
                  required
                />
                {validationErrors.skills && (
                  <p className="text-red-500 text-sm">
                    {validationErrors.skills}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label
                  className="block text-sm font-semibold"
                  style={{ color: "#333A2F" }}
                >
                  Complete Description *
                </label>
                <textarea
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-all duration-200 resize-none ${
                    validationErrors.complete_description
                      ? "border-red-500 error-field"
                      : "border-gray-300"
                  }`}
                  style={{ "--tw-ring-color": "#333A2F" }}
                  name="complete_description"
                  placeholder="Describe the course in detail..."
                  value={course.about_course.complete_description}
                  onChange={handleAboutChange}
                  rows={4}
                  required
                />
                {validationErrors.complete_description && (
                  <p className="text-red-500 text-sm">
                    {validationErrors.complete_description}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Learning Outcomes */}
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="flex items-center gap-3 mb-6">
              <Target className="w-6 h-6" style={{ color: "#333A2F" }} />
              <h2 className="text-2xl font-bold" style={{ color: "#333A2F" }}>
                Learning Outcomes
              </h2>
            </div>

            <div className="space-y-4">
              {course.outcome.map((item, i) => (
                <div key={i} className="flex gap-3 items-start">
                  <div className="flex-1 space-y-2">
                    <label
                      className="block text-sm font-semibold"
                      style={{ color: "#333A2F" }}
                    >
                      Outcome {i + 1} *
                    </label>
                    <input
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-all duration-200 ${
                        validationErrors.outcome
                          ? "border-red-500 error-field"
                          : "border-gray-300"
                      }`}
                      style={{ "--tw-ring-color": "#333A2F" }}
                      type="text"
                      value={item}
                      placeholder="What will students learn?"
                      onChange={(e) => handleOutcomeChange(i, e.target.value)}
                      required
                    />
                  </div>
                  {course.outcome.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveOutcome(i)}
                      className="mt-8 px-3 py-2 hover:bg-red-50 rounded-lg transition-colors duration-200"
                      style={{ color: "#333A2F" }}
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
              {validationErrors.outcome && (
                <p className="text-red-500 text-sm">
                  {validationErrors.outcome}
                </p>
              )}
              <button
                type="button"
                onClick={handleAddOutcome}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg transition-colors duration-200"
                style={{ color: "#333A2F", backgroundColor: "#EBEDDF" }}
              >
                <span className="text-lg">+</span>
                Add Outcome
              </button>
            </div>
          </div>

          {/* Course Sessions */}
          <SessionFormList
            course={course}
            setCourse={setCourse}
            validationErrors={validationErrors}
            setValidationErrors={setValidationErrors}
          />

          {/* Submit Button */}
          <div className="flex justify-center gap-4">
            <button
              type="button"
              onClick={handleCancel}
              className="px-8 py-4 text-gray-700 font-semibold rounded-xl border border-gray-300 hover:bg-gray-50 transition-all duration-200"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-3 px-8 py-4 text-white font-semibold rounded-xl shadow-lg hover:opacity-90 transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              style={{ backgroundColor: "#333A2F" }}
            >
              <BookOpen className="w-5 h-5" />
              {isSubmitting
                ? isEditing
                  ? "Updating..."
                  : "Saving..."
                : isEditing
                ? "Update Course"
                : "Save Course"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CourseAddingForm;
