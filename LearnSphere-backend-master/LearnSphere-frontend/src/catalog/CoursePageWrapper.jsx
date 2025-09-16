// // // catalog/CoursePageWrapper.jsx
// // import { useParams, useLocation } from "react-router-dom";
// // import { getCourseById } from "../hooks/useSelectedCourse";
// // import Enrollment from "./Enrollment";
// // import CourseInfo from "./CourseInfo";
// // import CourseTabs from "./CourseTabs";
// // import CourseInstructor from "./CourseInstructor";

// // const CoursePageWrapper = () => {
// //   const { id } = useParams();
// //   console.log('CoursePageWrapper param id:', id);
// //   const course = getCourseById(id);
// //   console.log('CoursePageWrapper found course:', course);
// //   const location = useLocation();

// //   if (!course) {
// //     return (
// //       <div className="text-center p-6 text-gray-700">Course not found</div>
// //     );
// //   }

// //   // Only show payment page on /course/:id/payment route (handled by a separate component/route)

// //   return (
// //     <div className="max-w-10xl mx-auto px-4 bg-[#EBEDDF] pb-10">
// //       <Enrollment />
// //       <CourseInfo courseData={course} />
// //       <CourseTabs courseData={course} />
// //       <CourseInstructor courseData={course} />
// //     </div>
// //   );
// // };

// // export default CoursePageWrapper;
// import { useParams, useLocation } from "react-router-dom";
// import { getCourseById } from "../hooks/useSelectedCourse";
// import Enrollment from "./Enrollment";
// import CourseInfo from "./CourseInfo";
// import CourseTabs from "./CourseTabs";
// import CourseInstructor from "./CourseInstructor";

// const CoursePageWrapper = () => {
//   const { id } = useParams();
//   // console.log("CoursePageWrapper param id:", id);
//   // console.log("CoursePageWrapper param id type:", typeof id);

//   const course = getCourseById(id);
//   // console.log("CoursePageWrapper found course:", course);
//   const location = useLocation();

//   if (!course) {
//     return (
//       <div className="min-h-screen bg-[#EBEDDF] flex items-center justify-center">
//         <div className="text-center p-8 bg-white rounded-lg shadow-md">
//           <h2 className="text-2xl font-bold text-gray-800 mb-4">
//             Course Not Found
//           </h2>
//           <p className="text-gray-600 mb-4">
//             Could not find course with ID:{" "}
//             <code className="bg-gray-100 px-2 py-1 rounded">{id}</code>
//           </p>
//           <p className="text-sm text-gray-500">
//             Please check the URL or navigate back to the course catalog.
//           </p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="max-w-10xl mx-auto px-4 bg-[#EBEDDF] pb-10">
//       <Enrollment />
//       <CourseInfo courseData={course} />
//       <CourseTabs courseData={course} />
//       <CourseInstructor courseData={course} />
//     </div>
//   );
// };

// export default CoursePageWrapper;
// catalog/CoursePageWrapper.jsx
import { useParams, useLocation } from "react-router-dom";
import useSelectedCourse from "../hooks/useSelectedCourse";
import { useCourseById } from "../hooks/useCourseApi";
import Enrollment from "./Enrollment";
import CourseInfo from "./CourseInfo";
import CourseTabs from "./CourseTabs";
import CourseInstructor from "./CourseInstructor";

const CoursePageWrapper = () => {
  const { id } = useParams();
  const [courseFromHook] = useSelectedCourse();
  const { data: apiCourse } = useCourseById(id);
  

  // Prefer selected course from local state; fallback to API
  const course = courseFromHook?.id === id ? courseFromHook : apiCourse;
  

  const location = useLocation();

  if (!course) {
    return (
      <div className="text-center p-6 text-gray-700">Course not found</div>
    );
  }

  // Only show payment page on /course/:id/payment route (handled by a separate component/route)

  return (
    <div className="max-w-10xl mx-auto px-4 bg-[#EBEDDF] pb-10">
      <Enrollment />
      <CourseInfo courseData={course} />
      <CourseTabs courseData={course} />
      <CourseInstructor courseData={course} />
    </div>
  );
};

export default CoursePageWrapper;
