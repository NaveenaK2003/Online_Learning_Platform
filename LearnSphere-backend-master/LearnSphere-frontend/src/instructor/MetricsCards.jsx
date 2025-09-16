"use client";

import { Users, DollarSign, TrendingUp, Star } from "lucide-react";

export function MetricsCards({ course, students, assignments }) {
  if (!course) {
    return null;
  }

  // Ensure students and assignments are arrays, even if API returns null/undefined
  const studentsArray = Array.isArray(students) ? students : [];
  const assignmentsArray = Array.isArray(assignments) ? assignments : [];

  // Use actual API data from course object
  const totalStudents = course.students || 0;
  const completionRate = course.completion_rate || 0;
  const averageRating = course.average_rating || 0;
  const totalReviews = course.total_reviews || 0;

  // Calculate assignments metrics from API data
  const totalAssignments = assignmentsArray.length || 0;
  const completedAssignments =
    assignmentsArray.filter((a) => a.status === "completed").length || 0;

  const metrics = [
    {
      title: "Total Students",
      value: totalStudents,
      change: totalStudents > 0 ? `+${totalStudents} enrolled` : "No students",
      changeType: "positive",
      icon: Users,
      description: "currently enrolled",
    },
    {
      title: "Completion Rate",
      value: `${Math.round(completionRate * 100)}%`,
      change: "Total",
      changeType: completionRate >= 0.7 ? "positive" : "neutral",
      icon: TrendingUp,
      description: "course completion",
    },
    {
      title: "Average Rating",
      value: averageRating > 0 ? `${averageRating}` : "0",
      change: "reviews",
      changeType: "neutral",
      icon: Star,
      description: "student feedback",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {metrics.map((metric, index) => (
        <div key={index} className="rounded-lg border-0 shadow-sm bg-white p-6">
          <div className="flex flex-row items-center justify-between space-y-0 pb-2">
            <h3 className="text-sm font-medium text-gray-600">
              {metric.title}
            </h3>
            <div className="p-2 bg-white/50 rounded-lg">
              <metric.icon className="h-4 w-4 text-[#333A2F]" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-800">
              {metric.value}
            </div>
            <p className="text-xs text-gray-500">
              <span
                className={`${
                  metric.changeType === "positive"
                    ? "text-[#333A2F]"
                    : "text-gray-600"
                }`}
              >
                {metric.change}
              </span>{" "}
              {metric.description}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
