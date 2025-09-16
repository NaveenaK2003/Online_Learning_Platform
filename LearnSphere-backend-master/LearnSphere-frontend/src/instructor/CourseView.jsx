"use client";

import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { DashboardHeader } from "./DashboardHeader.jsx";
import { MetricsCards } from "./MetricsCards.jsx";
import { DashboardTabs } from "./DashboardTabs.jsx";

export default function CourseView() {
  const { id } = useParams();
  const [selectedTimeRange, setSelectedTimeRange] = useState("7d");
  const [course, setCourse] = useState(null);
  const [students, setStudents] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const [courseRes, studentsRes, assignmentsRes] = await Promise.all([
          axios.get(`http://localhost:8080/api/instructor/courses/${id}`),
          axios.get(
            `http://localhost:8080/api/instructor/courses/${id}/students`
          ),
          axios.get(
            `http://localhost:8080/api/instructor/courses/${id}/assignments`
          ),
        ]);
        console.log("Assignments dddd:", assignmentsRes.data);

        console.log(courseRes.data);
        setCourse(courseRes.data);
        setStudents(studentsRes.data);
        setAssignments(assignmentsRes.data);
      } catch (error) {
        console.error("Error fetching data:", error);
        setCourse(null);
        setStudents([]);
        setAssignments([]);
      } finally {
        setLoading(false);
      }
    }
    if (id) fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#EBEDDF] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#333A2F] mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading course data...</p>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-[#EBEDDF] flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 text-lg">
            Course not found or failed to load.
          </p>
        </div>
      </div>
    );
  }

  // Example export handler (can be passed to a button)
  const handleExport = async () => {
    try {
      const response = await axios.get(`/api/instructor/courses/${id}/export`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", ` course_${id}_data.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error("Export error:", error);
    }
  };

  return (
    <div className="min-h-screen bg-[#EBEDDF]">
      {/* Header Section */}
      <div className="pt-32 pb-8">
        <DashboardHeader
          selectedTimeRange={selectedTimeRange}
          onTimeRangeChange={setSelectedTimeRange}
          course={course}
          onExport={handleExport}
        />
      </div>
      {/* Main Content Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="space-y-8">
          {/* Metrics Cards */}
          <div className="w-full">
            <MetricsCards
              course={course}
              students={students}
              assignments={assignments}
            />
          </div>
          {/* Dashboard Tabs */}
          <div className="w-full">
            <DashboardTabs
              course={course}
              students={students}
              assignments={assignments}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
