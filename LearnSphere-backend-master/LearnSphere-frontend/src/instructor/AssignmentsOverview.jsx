// "use client"

// import { BookOpen, TrendingUp, Award } from "lucide-react"

// // const defaultAssignments = [
// //   {
// //     title: "React Component Project",
// //     description: "Build a todo app",
// //     submissions: "45/50 submitted",
// //     evaluated: "45 auto-evaluated",
// //     avgGrade: "85%",
// //     type: "Project",
// //   },
// //   {
// //     title: "State Management Quiz",
// //     description: "Redux & Context API",
// //     submissions: "38/50 submitted",
// //     evaluated: "38 auto-evaluated",
// //     avgGrade: "92%",
// //     type: "Quiz",
// //   },
// //   {
// //     title: "Final Assessment",
// //     description: "Comprehensive React evaluation",
// //     submissions: "15/50 submitted",
// //     evaluated: "15 auto-evaluated",
// //     avgGrade: "89%",
// //     type: "Assessment",
// //   },
// // ]

// export function AssignmentsOverview({ assignments, course }) {
//   // Use props if available, otherwise fallback to default data
//   // Log the incoming props to check data
//   console.log("Assignments prop:", assignments);
//   console.log("Course prop:", course);
//   const assignmentsData = assignments ;
  
//  // For now, keep static stats

//   return (
//     <div className="space-y-6">
      

//       <div className="rounded-lg border-0 shadow-sm bg-white overflow-hidden">
//         <div className="p-6 pb-4">
//           <h2 className="text-[#333A2F] text-lg font-semibold">Assignment Overview</h2>
//         </div>
//         <table className="w-full caption-bottom text-sm">
//           <thead className="[&_tr]:border-b">
//             <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
//               <th className="h-12 px-4 text-left align-middle font-medium text-gray-600 [&:has([role=checkbox])]:pr-0">
//                 Assignment
//               </th>
//               <th className="h-12 px-4 text-left align-middle font-medium text-gray-600 [&:has([role=checkbox])]:pr-0">
//                 Type
//               </th>
//               <th className="h-12 px-4 text-left align-middle font-medium text-gray-600 [&:has([role=checkbox])]:pr-0">
//                 Submissions
//               </th>
           
//               <th className="h-12 px-4 text-left align-middle font-medium text-gray-600 [&:has([role=checkbox])]:pr-0">
//                 Average Grade
//               </th>
              
//             </tr>
//           </thead>
//           <tbody className="[&_tr:last-child]:border-0">
//             {assignmentsData.map((assignment, index) => (
//               <tr key={index} className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
//                 <td className="p-4 align-middle [&:has([role=checkbox])]:pr-0">
//                   <div>
//                     <p className="font-medium text-[#333A2F]">{assignment.title}</p>
//                     <p className="text-sm text-gray-500">{assignment.description}</p>
//                   </div>
//                 </td>
//                 <td className="p-4 align-middle [&:has([role=checkbox])]:pr-0">
//                   <span className="inline-flex items-center rounded-full border border-[#333A2F] px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 text-[#333A2F]">
//                     {assignment.type}
//                   </span>
//                 </td>
//                 <td className="p-4 align-middle [&:has([role=checkbox])]:pr-0">
//                   <span className="inline-flex items-center rounded-full border border-transparent px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 bg-white/50 text-[#333A2F]">
//                     {assignment.submissions}
//                   </span>
//                 </td>
             
//                 <td className="p-4 align-middle [&:has([role=checkbox])]:pr-0 text-gray-600">{assignment.avgGrade}</td>
            
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   )
// }
"use client";

import { BookOpen, TrendingUp, Award } from "lucide-react";

export function AssignmentsOverview({ assignments, course }) {
  // Check if assignments exist and is not empty
  const hasAssignments = assignments && assignments.length > 0;

  // Calculate stats from actual assignments data if available
  const assignmentStats = hasAssignments
    ? [
        {
          title: "Total Assignments",
          value: assignments.length.toString(),
          color: "text-[#333A2F]",
          icon: BookOpen,
        },
      
        {
          title: "Average Grade",
          value:
            assignments.length > 0
              ? Math.round(
                  assignments.reduce(
                    (acc, a) => acc + parseFloat(a.avgGrade || 0),
                    0
                  ) / assignments.length
                ) + "%"
              : "N/A",
          color: "text-gray-800",
          icon: Award,
        },
      ]
    : [];

  // If no assignments, show empty state
  if (!hasAssignments) {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-lg border-0 shadow-sm p-12">
          <div className="text-center">
            <div className="mx-auto h-12 w-12 text-gray-400 mb-4">
              <BookOpen className="w-12 h-12" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No Assignments Available
            </h3>
            <p className="text-gray-500">
              This course doesn't have any assignments yet. Check back later or
              contact your instructor.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {assignmentStats.map((stat, index) => (
          <div
            key={index}
            className="rounded-lg border-0 shadow-sm bg-white p-6"
          >
            <div className="pb-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-gray-600">
                  {stat.title}
                </h3>
                <div className="p-2 bg-white/50 rounded-lg">
                  <stat.icon className="h-4 w-4 text-[#333A2F]" />
                </div>
              </div>
            </div>
            <div>
              <div className={`text-2xl font-bold ${stat.color}`}>
                {stat.value}
              </div>
              <p className="text-xs text-gray-500">
                {stat.title === "Average Grade"
                  ? "Class average"
                  : stat.title === "Total Assignments"
                  ? "Created assignments"
                  : "Automatically processed"}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-lg border-0 shadow-sm bg-white overflow-hidden">
        <div className="p-6 pb-4">
          <h2 className="text-[#333A2F] text-lg font-semibold">
            Assignment Overview
          </h2>
        </div>
        <table className="w-full caption-bottom text-sm">
          <thead className="[&_tr]:border-b">
            <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
              <th className="h-12 px-4 text-left align-middle font-medium text-gray-600 [&:has([role=checkbox])]:pr-0">
                Assignment
              </th>
              <th className="h-12 px-4 text-left align-middle font-medium text-gray-600 [&:has([role=checkbox])]:pr-0">
                Type
              </th>
              <th className="h-12 px-4 text-left align-middle font-medium text-gray-600 [&:has([role=checkbox])]:pr-0">
                Submissions
              </th>
             
              <th className="h-12 px-4 text-left align-middle font-medium text-gray-600 [&:has([role=checkbox])]:pr-0">
                Average Grade
              </th>
             
            </tr>
          </thead>
          <tbody className="[&_tr:last-child]:border-0">
            {assignments.map((assignment, index) => (
              <tr
                key={assignment.id || index}
                className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted"
              >
                <td className="p-4 align-middle [&:has([role=checkbox])]:pr-0">
                  <div>
                    <p className="font-medium text-[#333A2F]">
                      {assignment.title}
                    </p>
                    <p className="text-sm text-gray-500">
                      {assignment.description}
                    </p>
                  </div>
                </td>
                <td className="p-4 align-middle [&:has([role=checkbox])]:pr-0">
                  <span className="inline-flex items-center rounded-full border border-[#333A2F] px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 text-[#333A2F]">
                    {assignment.type}
                  </span>
                </td>
                <td className="p-4 align-middle [&:has([role=checkbox])]:pr-0">
                  <span className="inline-flex items-center rounded-full border border-transparent px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 bg-white/50 text-[#333A2F]">
                    {assignment.submissions || "N/A"}
                  </span>
                </td>
               
                <td className="p-4 align-middle [&:has([role=checkbox])]:pr-0 text-gray-600">
                  {assignment.avgGrade || "N/A"}
                </td>
               
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
