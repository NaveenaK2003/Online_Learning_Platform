import React from "react";
import OverviewOfCourse from "./OverviewOfCourse.jsx";
import { useParams } from "react-router-dom";
import useSelectedCourse from "../hooks/useSelectedCourse"; // ✅ selected course from local storage/react-query
import { useCourseById } from "../hooks/useCourseApi";
import bgImage from "../assets/course_enrollement_background_image2.png";

const Enrollment = () => {
  const [selectedCourse] = useSelectedCourse();
  const { id } = useParams();
  const { data: apiCourse } = useCourseById(id);

  // Use selectedCourse if it matches current id; otherwise use API data
  const courseToDisplay =
    selectedCourse?.id === id ? selectedCourse : apiCourse;
  // console.log(JSON.stringify(courseToDisplay, null, 2));
  if (!courseToDisplay) {
    return <div className="text-white text-center p-4">Loading...</div>;
  }

  return (
    <div
      className="relative w-full bg-cover bg-center flex items-center justify-center mt-32"
      style={{
        backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.3), rgba(0,0,0,0.6)), url(${bgImage})`,
      }}
    >
      <div className="relative z-10 text-white p-4 w-full mx-auto lg:-ml-15">
        <OverviewOfCourse course={courseToDisplay} />
      </div>
    </div>
  );
};

export default Enrollment;
