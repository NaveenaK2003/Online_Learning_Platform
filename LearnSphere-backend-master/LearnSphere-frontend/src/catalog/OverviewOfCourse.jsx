import React, { useState, useEffect } from "react";
import Button from "./Button";
import PreviewVideo from "./PreviewVideo";
import CourseStats from "./CourseStats";
import { FaCreditCard } from "react-icons/fa";
import { HiCurrencyRupee } from "react-icons/hi";
import { useNavigate } from "react-router-dom";
import EnrollmentApiService from "../services/enrollmentApi";

// Function to format snake_case text to proper readable text
const formatText = (text) => {
  if (!text) return "";

  // Replace underscores with spaces and capitalize first letter of each word
  return text
    .replace(/_/g, " ")
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

// Helper to extract YouTube ID from URL
const extractVideoId = (url) => {
  if (!url || typeof url !== "string") return null;
  const regExp = /^.(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
};

// Determine video source & thumbnail image from course data
const getVideoSource = (course) => {
  // Check if direct video url exists (Cloudinary etc)
  const cloudinaryVideoUrl = course.video_file || course.course_video_url;

  if (cloudinaryVideoUrl) {
    return {
      type: "cloudinary",
      url: cloudinaryVideoUrl,
      imageUrl: course.image_file || course.thumbnail_url || null,
      duration: course.video_duration,
    };
  }

  // Fallback: use YouTube video ID (legacy or preview)
  const youtubeVideoId = extractVideoId(course.preview || course.preview_video);

  if (youtubeVideoId) {
    return {
      type: "youtube",
      videoId: youtubeVideoId,
      imageUrl: course.image_url || course.thumbnail_url || null,
    };
  }

  // Final fallback: default YouTube video + thumbnail
  return {
    type: "youtube",
    videoId: "dQw4w9WgXcQ",
    imageUrl: course.image_url || course.thumbnail_url || null,
  };
};

const CourseMetadata = ({ course }) => {
  if (!course) {
    return (
      <header className="mt-4 space-y-1 text-white">
        <div className="text-center text-gray-300">
          Loading course information...
        </div>
      </header>
    );
  }

  const courseName = course.course_name || course.title || "Untitled Course";
  const description =
    course.description ||
    course.about_course?.complete_description ||
    "No description available";
  const instructorName = course?.instructor_name || "Unknown Instructor";
  const price = course.price || 0;
  // console.log(JSON.stringify(course, null, 2));
  return (
    <header className="mt-4 space-y-1 text-white">
      <h2 className="font-bold text-3xl md:text-4xl lg:text-5xl leading-tight">
        {formatText(courseName)}
      </h2>
      <p className="mt-4 font-semibold text-base md:text-lg">
        {formatText(description)}
      </p>
      <p className="text-base md:text-lg">{`Instructor: ${formatText(
        instructorName
      )}`}</p>
      <p className="text-base md:text-lg flex items-center text-xl">
        Price:
        {price > 0 ? (
          <span className="flex items-center">
            <HiCurrencyRupee className="inline-block mx-1 text-xl" />
            {price}
          </span>
        ) : (
          <span className="ml-1">Free</span>
        )}
      </p>
      <p className="text-base md:text-base">
        Last updated details: {new Date(course.updatedAt).toLocaleString()}
      </p>
    </header>
  );
};

const ActionButtons = ({ price, course }) => {
  const [isEnrolled, setIsEnrolled] = React.useState(false);
  const navigate = useNavigate();

  if (!course) {
    return (
      <div className="flex flex-col sm:flex-row gap-3 sm:gap-5 mt-6">
        <div className="text-gray-300">Loading...</div>
      </div>
    );
  }

  const courseId = course.id || course._id || course.course_id;

  React.useEffect(() => {
    const checkEnrollment = () => {
      try {
        const storedEnrollments = JSON.parse(
          localStorage.getItem("enrolledCourses") || "{}"
        );
        setIsEnrolled(!!storedEnrollments[courseId]);
      } catch (error) {
        console.error("Error reading enrollment status:", error);
      }
    };

    checkEnrollment();

    const handleEnrollmentChange = (e) => {
      if (e.key === "enrolledCourses") {
        try {
          const newEnrollments = JSON.parse(e.newValue || "{}");
          setIsEnrolled(!!newEnrollments[courseId]);
        } catch (error) {
          console.error("Error parsing enrollment data:", error);
        }
      }
    };

    window.addEventListener("storage", handleEnrollmentChange);
    return () => window.removeEventListener("storage", handleEnrollmentChange);
  }, [courseId]);

  const handleToggleEnroll = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "null");
      const userId = user?.id || user?.userId || user?.user_id || "1";

      // If not enrolled, call backend to enroll, then mark local
      if (!isEnrolled) {
        try {
          await EnrollmentApiService.safeEnrollUser(userId, courseId);
        } catch (enrollmentError) {
          // If enrollment fails due to already enrolled, still update local state
          if (
            enrollmentError.message &&
            (enrollmentError.message.includes("already enrolled") ||
              enrollmentError.message.includes("non unique result") ||
              enrollmentError.message.includes("duplicate"))
          ) {
            // User is already enrolled - continue with local state update
          } else {
            throw enrollmentError; // Re-throw other errors
          }
        }
      }

      const newStatus = !isEnrolled;
      const storedEnrollments = JSON.parse(
        localStorage.getItem("enrolledCourses") || "{}"
      );
      const updatedEnrollments = {
        ...storedEnrollments,
        [courseId]: newStatus,
      };
      localStorage.setItem(
        "enrolledCourses",
        JSON.stringify(updatedEnrollments)
      );
      setIsEnrolled(newStatus);
      window.dispatchEvent(new Event("storage"));
    } catch (error) {
      // Silently handle error without logging to console
    }
  };

  const handleStartLearning = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "null");
      const userId = user?.id || user?.userId || user?.user_id || "1";

      // If we already know the user is enrolled locally, just navigate
      if (isEnrolled) {
        navigate(`/user/course/${courseId}/dashboard`);
        return;
      }

      // If not enrolled locally, try to enroll (this will handle already enrolled case gracefully)
      try {
        await EnrollmentApiService.safeEnrollUser(userId, courseId);
        // Update local storage to reflect enrollment
        const storedEnrollments = JSON.parse(
          localStorage.getItem("enrolledCourses") || "{}"
        );
        const updatedEnrollments = {
          ...storedEnrollments,
          [courseId]: true,
        };
        localStorage.setItem(
          "enrolledCourses",
          JSON.stringify(updatedEnrollments)
        );
        setIsEnrolled(true);
      } catch (enrollmentError) {
        console.error("Enrollment error:", enrollmentError);
        // Even if enrollment fails, try to navigate (user might already be enrolled)
      }

      navigate(`/user/course/${courseId}/dashboard`);
    } catch (e) {
      console.error("Failed to ensure enrollment before navigation:", e);
      // Navigate anyway to avoid blocking UX
      navigate(`/user/course/${courseId}/dashboard`);
    }
  };
  const handleBuyNow = () => navigate(`/user/course/${courseId}/payment`);

  return (
    <div className="flex flex-col sm:flex-row gap-3 sm:gap-5 mt-6">
      {price > 0 ? (
        <Button onClick={handleBuyNow}>
          <FaCreditCard className="inline-block text-blue-400 mr-2" />
          Buy Now
        </Button>
      ) : isEnrolled ? (
        <Button onClick={handleStartLearning}>Start Learning</Button>
      ) : (
        <Button onClick={handleToggleEnroll}>Enroll for Free</Button>
      )}
    </div>
  );
};

const OverviewOfCourse = ({ course }) => {
  if (!course) {
    return (
      <div className="flex flex-col lg:flex-row mx-auto px-4 py-8 lg:-mt-32">
        <div className="w-full pt-4 lg:pt-[60px] lg:w-[62.5%] lg:ml-40 mb-8 lg:mb-0">
          <div className="text-center text-gray-300">
            Loading course information...
          </div>
        </div>
      </div>
    );
  }

  const [videoSource, setVideoSource] = useState(getVideoSource(course));

  useEffect(() => {
    setVideoSource(getVideoSource(course));
  }, [course]);

  return (
    <div className="flex flex-col lg:flex-row mx-auto px-4 py-8 lg:-mt-20">
      <div className="w-full pt-4 lg:pt-[60px] lg:w-[62.5%] lg:ml-40 mb-8 lg:mb-0">
        <CourseMetadata course={course} />
        <ActionButtons price={course.price} course={course} />
      </div>

      <div className="w-full lg:w-[37.5%] flex flex-col justify-center lg:justify-start lg:mt-5">
        <PreviewVideo
          videoSource={videoSource}
          videoId={videoSource.type === "youtube" ? videoSource.videoId : null}
          thumbnailUrl={videoSource.imageUrl}
          videoUrl={videoSource.type === "cloudinary" ? videoSource.url : null}
        />
        <CourseStats course={course} />
      </div>
    </div>
  );
};

export default OverviewOfCourse;
