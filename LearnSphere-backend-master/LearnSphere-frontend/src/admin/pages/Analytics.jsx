import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";
import { DashboardLayout } from "../components/admin/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { BarChart3, TrendingUp, Users, BookOpen, Award } from "lucide-react";
import { analyticsService } from "../services/analyticsService";

const Analytics = () => {
  const [analyticsData, setAnalyticsData] = useState({
    totalEnrollments: 0,
    courseCompletionRate: 0,
    activeCourses: 0,
    averageStudyTime: 2.4,
    enrollmentTrend: 0,
    completionTrend: 0,
    activeCoursesTrend: 0,
    studyTimeTrend: 0,
  });

  const [coursePerformanceData, setCoursePerformanceData] = useState({
    avgCompletionRate: 0,
    avgCourseRating: 0,
    highPerformingCourses: 0,
    needsImprovementCourses: 0,
    courseDetails: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      const [metrics, performanceMetrics] = await Promise.all([
        analyticsService.getAnalyticsMetrics(),
        analyticsService.getCoursePerformanceMetrics(),
      ]);
      setAnalyticsData(metrics);
      setCoursePerformanceData(performanceMetrics);
      setError(null);
    } catch (err) {
      console.error("Error fetching analytics data:", err);
      setError("Failed to load analytics data");
      Swal.fire({
        title: "Error",
        text: "Failed to load analytics data.",
        icon: "error",
        confirmButtonText: "OK"
      });
    } finally {
      setLoading(false);
    }
  };

  const overviewStats = [
    {
      title: "Total Enrollments",
      value: loading ? "Loading..." : analyticsData.totalEnrollments?.toLocaleString() || "0",
      change: loading ? "..." : `${analyticsData.enrollmentTrend >= 0 ? '+' : ''}${analyticsData.enrollmentTrend?.toFixed(1) || 0}%`,
      trend: analyticsData.enrollmentTrend >= 0 ? "up" : "down",
      icon: Users,
    },
    {
      title: "Course Completion",
      value: loading ? "Loading..." : `${analyticsData.courseCompletionRate?.toFixed(1) || 0}%`,
      change: loading ? "..." : `${analyticsData.completionTrend >= 0 ? '+' : ''}${analyticsData.completionTrend?.toFixed(1) || 0}%`,
      trend: analyticsData.completionTrend >= 0 ? "up" : "down",
      icon: Award,
    },
    {
      title: "Active Courses",
      value: loading ? "Loading..." : analyticsData.activeCourses?.toString() || "0",
      change: loading ? "..." : `${analyticsData.activeCoursesTrend >= 0 ? '+' : ''}${analyticsData.activeCoursesTrend?.toFixed(1) || 0}%`,
      trend: analyticsData.activeCoursesTrend >= 0 ? "up" : "down",
      icon: BookOpen,
    },
  ];

  const topCourses = coursePerformanceData.courseDetails
    ?.filter((course) => course.enrollments > 0)
    ?.sort((a, b) => b.enrollments - a.enrollments)
    ?.slice(0, 5)
    ?.map((course) => ({
      name: course.courseName,
      enrollments: course.enrollments,
      completion: Math.round(course.completionRate),
    })) || [
    { name: "Loading...", enrollments: 0, completion: 0 },
    { name: "Loading...", enrollments: 0, completion: 0 },
    { name: "Loading...", enrollments: 0, completion: 0 },
    { name: "Loading...", enrollments: 0, completion: 0 },
    { name: "Loading...", enrollments: 0, completion: 0 },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6 sm:space-y-8 p-4 sm:p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#333A2F]">Analytics</h1>
            <p className="text-sm sm:text-base text-gray-600">Comprehensive learning insights and metrics</p>
          </div>
          <button
            onClick={fetchAnalyticsData}
            disabled={loading}
            className="px-4 py-2 bg-[#333A2F] text-white rounded-lg hover:bg-[#2a2f26] disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          >
            {loading ? "Refreshing..." : "Refresh Data"}
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Overview Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {overviewStats.map((stat, index) => (
            <Card key={index} className="bg-white rounded-xl shadow-xl border border-gray-200 transition-all duration-300 hover:shadow-2xl">
              <CardContent className="p-4 sm:p-6 lg:p-8">
                <div className="flex items-center justify-between mb-3 sm:mb-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">{stat.title}</p>
                    <p className="text-xl sm:text-2xl font-bold text-[#333A2F] truncate">{stat.value}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <TrendingUp
                        className={`w-3 h-3 sm:w-4 sm:h-4 ${stat.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}
                      />
                      <span
                        className={`text-xs sm:text-sm font-medium ${stat.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}
                      >
                        {stat.change}
                      </span>
                    </div>
                  </div>
                  <div className="p-2 sm:p-3 bg-[#C8CBB8] rounded-lg flex-shrink-0 ml-3">
                    <stat.icon className="w-5 h-5 sm:w-6 sm:h-6 text-[#333A2F]" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Course Performance Section */}
        <div className="space-y-4 sm:space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-bold text-[#333A2F]">Course Performance</h2>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
            {/* Top Performing Courses */}
            <Card className="bg-white rounded-xl shadow-xl border border-gray-200">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-[#333A2F] text-sm sm:text-base">
                  <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5 text-[#333A2F]" />
                  Top Performing Courses
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 sm:space-y-4">
                  {topCourses.map((course, index) => (
                    <div key={index} className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 bg-[#EBEDDF] rounded-lg gap-2 sm:gap-0">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-xs sm:text-sm text-[#333A2F] truncate">{course.name}</p>
                        <p className="text-xs text-gray-600">{course.enrollments} enrollments</p>
                      </div>
                      <Badge variant="outline" className="border-[#C8CBB8] text-[#fff] bg-[#333A2F] text-xs w-fit">
                        {course.completion}% completion
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Course Performance Metrics */}
            <Card className="bg-white rounded-xl shadow-xl border border-gray-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-[#333A2F] text-sm sm:text-base">Course Performance Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3 sm:gap-4">
                    <div className="p-3 bg-[#EBEDDF] rounded-lg text-center">
                      <p className="text-xl sm:text-2xl font-bold text-[#333A2F]">
                        {loading ? "..." : `${coursePerformanceData.avgCompletionRate?.toFixed(1) || 0}%`}
                      </p>
                      <p className="text-xs sm:text-sm text-gray-600">Avg Completion Rate</p>
                    </div>
                    <div className="p-3 bg-[#C8CBB8] rounded-lg text-center">
                      <p className="text-xl sm:text-2xl font-bold text-[#333A2F]">
                        {loading ? "..." : coursePerformanceData.avgCourseRating?.toFixed(1) || 0}
                      </p>
                      <p className="text-xs sm:text-sm text-gray-600">Avg Course Rating</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex flex-col sm:flex-row sm:justify-between text-xs sm:text-sm gap-1 sm:gap-0">
                      <span className="text-[#333A2F]">High Performing Courses</span>
                      <span className="font-medium text-[#333A2F]">
                        {loading ? "..." : `${coursePerformanceData.highPerformingCourses || 0} courses (>85% completion)`}
                      </span>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:justify-between text-xs sm:text-sm gap-1 sm:gap-0">
                      <span className="text-[#333A2F]">Needs Improvement</span>
                      <span className="font-medium text-[#333A2F]">
                        {loading ? "..." : `${coursePerformanceData.needsImprovementCourses || 0} courses (<75% completion)`}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Analytics;
