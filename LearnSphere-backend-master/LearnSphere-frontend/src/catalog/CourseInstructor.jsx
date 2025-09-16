// import { Star } from "lucide-react";
// import { Link } from "react-router-dom";

// const CourseInstructor = ({ courseData }) => {
//   return (
//     <div className="bg-white rounded-lg shadow-md p-6 mt-5 ">
//       <div className="space-y-2">
//         <h4 className="font-semibold text-gray-900">Instructor:</h4>
//         <div className="flex items-center space-x-3">
//           <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
//             <span className="text-600 font-semibold text-lg ">
//               {courseData.instructor.name
//                 .split(" ")
//                 .map((n) => n[0])
//                 .join("")}
//             </span>
//           </div>
//           <div>
//             <Link
//               to={`/instructor/${courseData.id}`}
//               className="font-medium text-600 hover:underline text-[#333A2F]"
//             >
//               {courseData.instructor.name}
//             </Link>
//             <div className="text-sm text-gray-600">
//               {courseData.instructor.summary}
//             </div>
//             <div className="flex items-center text-sm text-gray-500">
//               <Star className="h-3 w-3 fill-yellow-400 text-yellow-400 mr-1" />
//               <span>
//                 {courseData.instructor.overall_rating} •{" "}
//                 {courseData.instructor.no_of_courses_released} courses
//               </span>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default CourseInstructor;
import { Star } from "lucide-react";
import { Link } from "react-router-dom";

const CourseInstructor = ({ courseData }) => {
  // Safety check for courseData
  if (!courseData) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 mt-5">
        <div className="text-center text-gray-500">
          Loading instructor information...
        </div>
      </div>
    );
  }

  // Safety check for instructor data
  if (!courseData.instructor) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 mt-5">
        <div className="text-center text-gray-500">
          Instructor information not available
        </div>
      </div>
    );
  }

  const instructorName = courseData.instructor.name || "Unknown Instructor";
  const instructorSummary =
    courseData.instructor.summary || "No summary available";
  const instructorRating = courseData.instructor.overall_rating || "N/A";
  const instructorCourses =
    courseData.instructor.no_of_courses_released || "N/A";

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mt-5 ">
      <div className="space-y-2">
        <h4 className="font-semibold text-gray-900">Instructor:</h4>
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
            <span className="text-600 font-semibold text-lg ">
              {instructorName
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </span>
          </div>
          <div>
            <Link
              to={`/instructor/${
                courseData.id || courseData.course_id || courseData._id
              }`}
              className="font-medium text-600 hover:underline text-[#333A2F]"
            >
              {instructorName}
            </Link>
            <div className="text-sm text-gray-600">{instructorSummary}</div>
            <div className="flex items-center text-sm text-gray-500">
              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400 mr-1" />
              <span>
                {instructorRating} • {instructorCourses} courses
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseInstructor;
