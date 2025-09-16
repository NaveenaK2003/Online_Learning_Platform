"use client";

import {
  PlayCircle,
  Clock,
  Users,
  BookOpen,
  FileText,
  Code,
  Video,
} from "lucide-react";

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

export function CourseContentOverview({ course }) {
  if (!course || !course.modules) {
    return (
      <div className="rounded-lg border-0 shadow-sm bg-white p-6">
        <div className="text-center py-8">
          <p className="text-gray-500">No course content available</p>
        </div>
      </div>
    );
  }

  const getContentIcon = (type) => {
    switch (type) {
      case "video":
        return <Video className="w-4 h-4 text-[#333A2F]" />;
      case "assignment":
        return <Code className="w-4 h-4 text-[#333A2F]" />;
      case "pdf":
        return <FileText className="w-4 h-4 text-[#333A2F]" />;
      case "coding":
        return <Code className="w-4 h-4 text-[#333A2F]" />;
      case "quiz":
        return <FileText className="w-4 h-4 text-[#333A2F]" />;
      default:
        return <PlayCircle className="w-4 h-4 text-[#333A2F]" />;
    }
  };

  const renderCourseContent = () => (
    <div>
      <h3 className="text-xl font-semibold text-[#333A2F] mb-6">
        Course Curriculum
      </h3>
      <div className="space-y-6">
        {course.modules.map((module, moduleIndex) => (
          <div
            key={module.module_id || moduleIndex}
            className="border border-gray-200 rounded-lg overflow-hidden bg-white"
          >
            <div className="bg-[#EBEDDF] p-4">
              <h4 className="font-semibold text-[#333A2F] text-lg">
                {formatText(module.module_title)}
              </h4>
              <p className="text-sm text-gray-600 mt-1">
                {formatText(module.module_description)}
              </p>
            </div>
            <div className="p-4">
              <div className="space-y-3">
                {module.contents &&
                  module.contents.map((item, itemIndex) => (
                    <div
                      key={item.content_id || itemIndex}
                      className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 rounded-md px-2 transition-colors"
                    >
                      <div className="flex items-center space-x-3 flex-1">
                        {getContentIcon(item.type)}
                        <div className="flex-1">
                          <p className="text-sm font-medium text-[#333A2F]">
                            {formatText(item.title)}
                          </p>
                          <div className="flex items-center space-x-2 text-xs text-gray-500 mt-1">
                            <Clock className="w-3 h-3" />
                            <span>{item.duration} min</span>
                            <span className="capitalize bg-[#EBEDDF] px-2 py-0.5 rounded text-[#333A2F] text-xs font-semibold">
                              {item.type}
                            </span>
                            {item.url && (
                              <span className="inline-flex items-center rounded-full border border-[#333A2F] px-2.5 py-0.5 text-xs font-semibold text-[#333A2F]">
                                Available
                              </span>
                            )}
                          </div>
                          {item.description && (
                            <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                              {formatText(item.description)}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="rounded-lg border-0 shadow-sm bg-white p-6">
      {renderCourseContent()}
    </div>
  );
}

export function CourseOverviewStats({ course }) {
  if (!course) {
    return null;
  }

  // Calculate total content from modules
  const totalContent =
    course.modules?.reduce(
      (acc, module) => acc + (module.contents?.length || 0),
      0
    ) || 0;

  const totalModules = course.modules?.length || 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <div className="rounded-lg border-0 shadow-sm bg-white p-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-[#EBEDDF] rounded-lg">
            <BookOpen className="h-5 w-5 text-[#333A2F]" />
          </div>
          <div>
            <p className="text-sm text-gray-600">Total Modules</p>
            <p className="text-lg font-semibold text-[#333A2F]">
              {totalModules}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-lg border-0 shadow-sm bg-white p-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-[#EBEDDF] rounded-lg">
            <Clock className="h-5 w-5 text-[#333A2F]" />
          </div>
          <div>
            <p className="text-sm text-gray-600">Total Hours</p>
            <p className="text-lg font-semibold text-[#333A2F]">
              {course.total_hours || "N/A"}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-lg border-0 shadow-sm bg-white p-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-[#EBEDDF] rounded-lg">
            <Users className="h-5 w-5 text-[#333A2F]" />
          </div>
          <div>
            <p className="text-sm text-gray-600">Enrolled Students</p>
            <p className="text-lg font-semibold text-[#333A2F]">
              {/* {console.log(course.students)} */}
              {course.students || "N/A"}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-lg border-0 shadow-sm bg-white p-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-[#EBEDDF] rounded-lg">
            <PlayCircle className="h-5 w-5 text-[#333A2F]" />
          </div>
          <div>
            <p className="text-sm text-gray-600">Total Content</p>
            <p className="text-lg font-semibold text-[#333A2F]">
              {totalContent}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
