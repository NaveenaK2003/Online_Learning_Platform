"use client";

import { useState } from "react";

import { StudentsTable } from "./StudentsTable";
import { AssignmentsOverview } from "./AssignmentsOverview";
import {
  CourseContentOverview,
  CourseOverviewStats,
} from "./CourseContentOverview";
import Forum from "../forum/Forum.jsx";

export function DashboardTabs({ course, students, assignments }) {
  const [activeTab, setActiveTab] = useState("assignments");

  const tabs = [
    { name: "Assignments", value: "assignments" },
    { name: "Discussions", value: "discussions" },
    { name: "Content", value: "content" },
  ];
  console.log("Assignments :", assignments);
  console.log("Course prop:", course);

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="flex flex-wrap sm:flex-nowrap">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={`flex-1 py-4 px-4 text-sm font-medium text-center transition-colors duration-200 border-b-2 ${
                activeTab === tab.value
                  ? "bg-[#EBEDDF] text-[#333A2F] border-[#333A2F]"
                  : "text-gray-600 hover:bg-gray-50 border-transparent hover:border-gray-300"
              }`}
            >
              {tab.name}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="min-h-[400px]">
        {activeTab === "students" && (
          <div className="space-y-6">
            <StudentsTable students={students} />
          </div>
        )}

        {activeTab === "assignments" && (
          <div className="space-y-6">
            <AssignmentsOverview assignments={assignments} course={course} />
          </div>
        )}

        {activeTab === "discussions" && (
          <div className="bg-white rounded-lg border shadow-sm">
            <Forum
              courseId={
                course?.id ||
                course?._id ||
                course?.courseId ||
                course?.course_id
              }
            />
          </div>
        )}

        {activeTab === "content" && (
          <div className="space-y-6">
            <CourseOverviewStats course={course} />
            <CourseContentOverview course={course} />
          </div>
        )}
      </div>
    </div>
  );
}
