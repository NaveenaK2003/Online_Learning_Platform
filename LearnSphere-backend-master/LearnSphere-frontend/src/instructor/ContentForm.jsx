"use client";
import React, { useState } from "react";
import {
  Trash2,
  Eye,
  Video,
  FileText,
  HelpCircle,
  ClipboardList,
  Zap,
  CodeIcon,
  Upload,
  X,
} from "lucide-react";
import QuizForm from "../quiz/QuizForm";
import InstructorAssignmentForm from "../quiz/InstructorAssignmentForm";
import InstructorCodingExerciseForm from "../quiz/InstructorCodingExerciseForm";
import {
  uploadImageToCloudinary,
  uploadVideoToCloudinary,
  uploadDocumentToCloudinary,
  validateFileSize,
  validateFileType,
} from "../services/cloudinaryService";
import {
  showLoading,
  closeLoading,
  showSuccess,
  showError,
} from "../lib/sweetalert";

const ContentForm = ({
  index,
  content,
  onChange,
  onRemove,
  sessionIndex,
  validationErrors,
  setValidationErrors,
}) => {
  const [showQuizBuilder, setShowQuizBuilder] = useState(false);
  const [showAssignmentBuilder, setShowAssignmentBuilder] = useState(false);
  const [showCodingBuilder, setShowCodingBuilder] = useState(false);

  // Cloudinary upload states
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleInputChange = async (e) => {
    const { name, value, type, checked } = e.target;
    let newValue;

    if (type === "checkbox") {
      newValue = checked;
    } else if (type === "file") {
      const file = e.target.files[0];
      if (file) {
        // Handle file upload to Cloudinary
        await handleFileUpload(file, name);
        return; // Don't update content yet, wait for upload
      }
      newValue = file;
    } else {
      newValue = value;
    }

    // Update content
    const updatedContent = { ...content, [name]: newValue };

    // Auto-set time limits for assignment and coding content types
    if (
      name === "duration" &&
      (content.type === "assignment" || content.type === "coding")
    ) {
      const durationInMinutes = parseDurationToMinutes(value);
      if (durationInMinutes > 0) {
        if (content.type === "assignment") {
          // For assignment, set due date to current date + duration
          const dueDate = new Date();
          dueDate.setMinutes(dueDate.getMinutes() + durationInMinutes);
          updatedContent.dueDate = dueDate.toISOString().slice(0, 16); // Format for datetime-local input
        } else if (content.type === "coding") {
          // For coding, set time limit in minutes
          updatedContent.timeLimit = durationInMinutes;
        }
      }
    }

    onChange(updatedContent);

    // Clear validation error for this field
    const errorKey = `content_${sessionIndex}_${index}_${name}`;
    if (validationErrors?.[errorKey]) {
      const newErrors = { ...validationErrors };
      delete newErrors[errorKey];
      setValidationErrors(newErrors);
    }
  };

  const handleFileUpload = async (file, fieldName) => {
    setIsUploading(true);
    setUploadProgress(0);

    try {
      showLoading("Uploading file...");
      // Validate file size (100MB limit)
      const sizeValidation = validateFileSize(file, 100);
      if (!sizeValidation.valid) {
        showError("File Too Large", sizeValidation.error);
        return;
      }

      let result;

      if (content.type === "video") {
        // Validate video file type
        const typeValidation = validateFileType(file, [
          "video/mp4",
          "video/avi",
          "video/mov",
          "video/wmv",
          "video/flv",
        ]);
        if (!typeValidation.valid) {
          showError("Invalid File Type", typeValidation.error);
          return;
        }
        result = await uploadVideoToCloudinary(file);
      } else if (content.type === "pdf") {
        // Validate PDF file type
        const typeValidation = validateFileType(file, ["application/pdf"]);
        if (!typeValidation.valid) {
          showError("Invalid File Type", typeValidation.error);
          return;
        }
        result = await uploadDocumentToCloudinary(file);
      } else if (content.type === "assignment") {
        // Validate assignment file types
        const typeValidation = validateFileType(file, [
          "application/pdf",
          "application/msword",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          "text/plain",
        ]);
        if (!typeValidation.valid) {
          showError("Invalid File Type", typeValidation.error);
          return;
        }
        result = await uploadDocumentToCloudinary(file);
      } else {
        // Default to document upload
        result = await uploadDocumentToCloudinary(file);
      }

      if (result.success) {
        const updatedContent = {
          ...content,
          [fieldName]: file,
          url: result.url,
          public_id: result.publicId,
          file_size: result.size
            ? `${(result.size / (1024 * 1024)).toFixed(2)} MB`
            : undefined,
        };

        // Add duration for video content
        if (content.type === "video" && result.duration) {
          const minutesFromSeconds = Math.max(
            1,
            Math.ceil(Number(result.duration) / 60)
          );
          updatedContent.duration = `${minutesFromSeconds}m`;
        }

        onChange(updatedContent);

        // Show different success message based on whether this is updating existing content
        if (content.url && content.url !== result.url) {
          showSuccess(
            "File Updated!",
            "New file has been successfully uploaded and will replace the existing one."
          );
        } else {
          showSuccess("Uploaded!", "File has been successfully added.");
        }
      } else {
        showError("Upload Failed", result.error || "Unknown error");
      }
    } catch (error) {
      console.error("Error uploading file:", error);
      showError("Upload Error", "An error occurred while uploading the file");
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
      closeLoading();
    }
  };

  const removeFile = (fieldName) => {
    const updatedContent = {
      ...content,
      [fieldName]: null,
      url: null,
      public_id: null,
      file_size: null,
    };
    onChange(updatedContent);
  };

  // Helper function to check if content is valid (has either existing URL or new file)
  const isContentValid = () => {
    // For content types that require files
    if (["video", "pdf", "assignment"].includes(content.type)) {
      return content.url || content.file;
    }
    // For other content types (quiz, coding), no file is required
    return true;
  };

  // Helper function to get validation error for file requirement
  const getFileValidationError = () => {
    if (
      ["video", "pdf", "assignment"].includes(content.type) &&
      !content.url &&
      !content.file
    ) {
      return "File is required for this content type";
    }
    return null;
  };

  // Helper function to parse duration to minutes
  const parseDurationToMinutes = (durationStr) => {
    if (!durationStr || typeof durationStr !== "string") return 0;

    const timePattern = /(\d+):(\d+)/; // 12:30 format
    const minutesPattern = /(\d+)\s*(?:minutes?|mins?|m)(?!\w)/i;
    const hoursPattern = /(\d+)\s*(?:hours?|hrs?|h)(?!\w)/i;
    const hoursMinutesPattern = /(\d+)h\s*(\d+)m/i;
    const secondsPattern = /(\d+)\s*(?:seconds?|secs?|s)(?!\w)/i;
    const plainNumberPattern = /^\d+$/; // just a number

    let totalMinutes = 0;

    if (timePattern.test(durationStr)) {
      const match = durationStr.match(timePattern);
      totalMinutes = Number.parseInt(match[1]) * 60 + Number.parseInt(match[2]);
    } else if (hoursMinutesPattern.test(durationStr)) {
      const match = durationStr.match(hoursMinutesPattern);
      totalMinutes = Number.parseInt(match[1]) * 60 + Number.parseInt(match[2]);
    } else if (hoursPattern.test(durationStr)) {
      const match = durationStr.match(hoursPattern);
      totalMinutes = Number.parseInt(match[1]) * 60;
    } else if (minutesPattern.test(durationStr)) {
      const match = durationStr.match(minutesPattern);
      totalMinutes = Number.parseInt(match[1]);
    } else if (secondsPattern.test(durationStr)) {
      const match = durationStr.match(secondsPattern);
      totalMinutes = Math.max(1, Math.ceil(Number.parseInt(match[1]) / 60));
    } else if (plainNumberPattern.test(durationStr)) {
      totalMinutes = Number.parseInt(durationStr); // treat as minutes
    }

    return totalMinutes;
  };

  const handleQuizSave = (quiz_config) => {
    console.log("Quiz config received in ContentForm:", quiz_config); // Debug log

    const updatedContent = {
      ...content,
      quiz_config: {
        ...quiz_config,
        // Ensure all required fields are present
        topic: quiz_config.topic || "Quiz",
        timeLimit: quiz_config.timeLimit || 30,
        passingScore: quiz_config.passingScore || 70,
        questions: quiz_config.questions || [],
        totalQuestions: quiz_config.questions?.length || 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    };

    console.log("Updated content with quiz:", updatedContent); // Debug log
    onChange(updatedContent);
    setShowQuizBuilder(false);
  };

  const handleAssignmentSave = (assignment_config) => {
    console.log(
      "Assignment config received in ContentForm:",
      assignment_config
    ); // Debug log

    const updatedContent = {
      ...content,
      assignment_config: {
        ...assignment_config,
        // Ensure all required fields are present
        title: assignment_config.title || content.title || "Assignment",
        instructions: assignment_config.instructions || "",
        points: assignment_config.points || 100,
        allowFileUpload: assignment_config.allowFileUpload !== false,
        allowTextSubmission: assignment_config.allowTextSubmission !== false,
        maxFileSize: assignment_config.maxFileSize || "10MB",
        allowedFileTypes: assignment_config.allowedFileTypes || [
          ".pdf",
          ".doc",
          ".docx",
        ],
      },
    };

    console.log("Updated content with assignment:", updatedContent); // Debug log
    onChange(updatedContent);
    setShowAssignmentBuilder(false);
  };

  const handleCodingSave = (coding_config) => {
    console.log("Coding config received in ContentForm:", coding_config); // Debug log

    const updatedContent = {
      ...content,
      coding_config: {
        ...coding_config,
        // Ensure all required fields are present
        title: coding_config.title || content.title || "Coding Exercise",
        instructions: coding_config.instructions || "",
        starter_code: coding_config.starterCode || "",
        expected_output: coding_config.expectedOutput || "",
        hint: coding_config.hint || "",
        language: coding_config.language || "JavaScript",
        difficulty_level: coding_config.difficulty || "Beginner",
        time_limit: coding_config.timeLimit || 30,
        points: coding_config.points || 100,
        test_cases: coding_config.testCases || [],
        total_test_case: coding_config.testCases?.length || 0,
      },
    };

    console.log("Updated content with coding exercise:", updatedContent); // Debug log
    onChange(updatedContent);
    setShowCodingBuilder(false);
  };

  const getIconForType = (type) => {
    switch (type) {
      case "video":
        return <Video className="w-5 h-5" />;
      case "pdf":
        return <FileText className="w-5 h-5" />;
      case "quiz":
        return <HelpCircle className="w-5 h-5" />;
      case "assignment":
        return <ClipboardList className="w-5 h-5" />;
      case "coding":
        return <CodeIcon className="w-5 h-5" />;
      default:
        return <FileText className="w-5 h-5" />;
    }
  };

  const renderTypeSpecificFields = () => {
    switch (content.type) {
      case "video":
        return (
          <>
            <div className="space-y-2">
              <label className="block text-xs sm:text-sm font-semibold text-[#333A2F]">
                Video File{" "}
                {content.url ? "(Optional - Keep existing or upload new)" : "*"}
              </label>

              {/* Show existing video info if available */}
              {content.url && !content.file && (
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-200 mb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-blue-800 mb-1">
                        📹 Current Video
                      </p>
                      <p className="text-xs text-blue-700 break-all">
                        {content.url}
                      </p>
                      {content.file_size && (
                        <p className="text-xs text-blue-600 mt-1">
                          Size: {content.file_size}
                        </p>
                      )}
                      {content.duration && (
                        <p className="text-xs text-blue-600">
                          Duration: {content.duration}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFile("file")}
                      className="p-2 text-blue-400 hover:text-red-500 transition-colors bg-white rounded-lg border border-blue-200"
                      title="Remove current video"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <input
                  type="file"
                  name="file"
                  accept="video/*"
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 sm:py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#333A2F] bg-white text-sm sm:text-base min-h-[44px]"
                  required={!content.url} // Only required if no existing URL
                  disabled={isUploading}
                />

                {/* Upload Progress */}
                {isUploading && (
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-[#333A2F] h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                )}

                {/* Selected File Info */}
                {content.file && (
                  <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">
                          {content.file.name}
                        </p>
                        {content.file_size && (
                          <p className="text-xs text-gray-500">
                            Size: {content.file_size}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile("file")}
                        className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Cloudinary URL Display for new uploads */}
                {content.url && content.file && (
                  <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                    <p className="text-xs text-green-800 font-medium mb-1">
                      ✓ New video uploaded to Cloudinary
                    </p>
                    <p className="text-xs text-green-700 break-all">
                      {content.url}
                    </p>
                  </div>
                )}

                {/* File validation error */}
                {getFileValidationError() && (
                  <p className="text-red-500 text-xs mt-1">
                    {getFileValidationError()}
                  </p>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <label className="block text-xs sm:text-sm font-semibold text-[#333A2F]">
                Duration *
              </label>
              <input
                type="text"
                name="duration"
                placeholder="e.g., 12:30, 12 minutes, 1h 30m"
                value={content.duration || ""}
                onChange={handleInputChange}
                className="w-full px-3 py-2 sm:py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#333A2F] bg-white text-sm sm:text-base min-h-[44px]"
                required
              />
              <p className="text-xs text-gray-500">
                Formats: "12:30", "12 minutes", "1h 30m", or "90 minutes"
              </p>
            </div>
          </>
        );

      case "pdf":
        return (
          <>
            <div className="space-y-2">
              <label className="block text-xs sm:text-sm font-semibold text-[#333A2F]">
                PDF File{" "}
                {content.url ? "(Optional - Keep existing or upload new)" : "*"}
              </label>

              {/* Show existing PDF info if available */}
              {content.url && !content.file && (
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-200 mb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-blue-800 mb-1">
                        📄 Current PDF Document
                      </p>
                      <p className="text-xs text-blue-700 break-all">
                        {content.url}
                      </p>
                      {content.file_size && (
                        <p className="text-xs text-blue-600 mt-1">
                          Size: {content.file_size}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFile("file")}
                      className="p-2 text-blue-400 hover:text-red-500 transition-colors bg-white rounded-lg border border-blue-200"
                      title="Remove current PDF"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <input
                  type="file"
                  name="file"
                  accept=".pdf"
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 sm:py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#333A2F] bg-white text-sm sm:text-base min-h-[44px]"
                  required={!content.url} // Only required if no existing URL
                  disabled={isUploading}
                />

                {/* Upload Progress */}
                {isUploading && (
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-[#333A2F] h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                )}

                {/* Selected File Info */}
                {content.file && (
                  <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">
                          {content.file.name}
                        </p>
                        {content.file_size && (
                          <p className="text-xs text-gray-500">
                            Size: {content.file_size}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile("file")}
                        className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Cloudinary URL Display for new uploads */}
                {content.url && content.file && (
                  <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                    <p className="text-xs text-green-800 font-medium mb-1">
                      ✓ New PDF uploaded to Cloudinary
                    </p>
                    <p className="text-xs text-green-700 break-all">
                      {content.url}
                    </p>
                  </div>
                )}

                {/* File validation error */}
                {getFileValidationError() && (
                  <p className="text-red-500 text-xs mt-1">
                    {getFileValidationError()}
                  </p>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <label className="block text-xs sm:text-sm font-semibold text-[#333A2F]">
                File Size
              </label>
              <input
                type="text"
                name="file_size"
                placeholder="e.g., 2.5 MB"
                value={content.file_size || ""}
                onChange={handleInputChange}
                className="w-full px-3 py-2 sm:py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#333A2F] bg-white text-sm sm:text-base min-h-[44px]"
              />
            </div>
          </>
        );

      case "assignment":
        return (
          <>
            <div className="space-y-2">
              <label className="block text-xs sm:text-sm font-semibold text-[#333A2F]">
                Assignment File{" "}
                {content.url ? "(Optional - Keep existing or upload new)" : "*"}
              </label>

              {/* Show existing assignment info if available */}
              {content.url && !content.file && (
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-200 mb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-blue-800 mb-1">
                        📋 Current Assignment File
                      </p>
                      <p className="text-xs text-blue-700 break-all">
                        {content.url}
                      </p>
                      {content.file_size && (
                        <p className="text-xs text-blue-600 mt-1">
                          Size: {content.file_size}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFile("file")}
                      className="p-2 text-blue-400 hover:text-red-500 transition-colors bg-white rounded-lg border border-blue-200"
                      title="Remove current assignment file"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <input
                  type="file"
                  name="file"
                  accept=".pdf,.doc,.docx,.txt"
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 sm:py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#333A2F] bg-white text-sm sm:text-base min-h-[44px]"
                  required={!content.url} // Only required if no existing URL
                  disabled={isUploading}
                />

                {/* Upload Progress */}
                {isUploading && (
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-[#333A2F] h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                )}

                {/* Selected File Info */}
                {content.file && (
                  <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">
                          {content.file.name}
                        </p>
                        {content.file_size && (
                          <p className="text-xs text-gray-500">
                            Size: {content.file_size}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile("file")}
                        className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Cloudinary URL Display for new uploads */}
                {content.url && content.file && (
                  <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                    <p className="text-xs text-green-800 font-medium mb-1">
                      ✓ New assignment file uploaded to Cloudinary
                    </p>
                    <p className="text-xs text-green-700 break-all">
                      {content.url}
                    </p>
                  </div>
                )}

                {/* File validation error */}
                {getFileValidationError() && (
                  <p className="text-red-500 text-xs mt-1">
                    {getFileValidationError()}
                  </p>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <label className="block text-xs sm:text-sm font-semibold text-[#333A2F]">
                Duration *
              </label>
              <input
                type="text"
                name="duration"
                placeholder="e.g., 2 hours, 90 minutes, 1h 30m"
                value={content.duration || ""}
                onChange={handleInputChange}
                className="w-full px-3 py-2 sm:py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#333A2F] bg-white text-sm sm:text-base min-h-[44px]"
                required
              />
              <p className="text-xs text-gray-500">
                Formats: "2 hours", "90 minutes", "1h 30m", or "120"
              </p>
            </div>
          </>
        );
        return (
          <>
            <div className="space-y-2">
              <label className="block text-xs sm:text-sm font-semibold text-[#333A2F]">
                Assignment File{" "}
                {content.url ? "(Optional - Keep existing or upload new)" : "*"}
              </label>

              {/* Show existing assignment info if available */}
              {content.url && !content.file && (
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-200 mb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-blue-800 mb-1">
                        📋 Current Assignment File
                      </p>
                      <p className="text-xs text-blue-700 break-all">
                        {content.url}
                      </p>
                      {content.file_size && (
                        <p className="text-xs text-blue-600 mt-1">
                          Size: {content.file_size}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFile("file")}
                      className="p-2 text-blue-400 hover:text-red-500 transition-colors bg-white rounded-lg border border-blue-200"
                      title="Remove current assignment file"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <input
                  type="file"
                  name="file"
                  accept=".pdf,.doc,.docx,.txt"
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 sm:py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#333A2F] bg-white text-sm sm:text-base min-h-[44px]"
                  required={!content.url} // Only required if no existing URL
                  disabled={isUploading}
                />

                {/* Upload Progress */}
                {isUploading && (
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-[#333A2F] h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                )}

                {/* Selected File Info */}
                {content.file && (
                  <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">
                          {content.file.name}
                        </p>
                        {content.file_size && (
                          <p className="text-xs text-gray-500">
                            Size: {content.file_size}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile("file")}
                        className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Cloudinary URL Display for new uploads */}
                {content.url && content.file && (
                  <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                    <p className="text-xs text-green-800 font-medium mb-1">
                      ✓ New assignment file uploaded to Cloudinary
                    </p>
                    <p className="text-xs text-green-700 break-all">
                      {content.url}
                    </p>
                  </div>
                )}

                {/* File validation error */}
                {getFileValidationError() && (
                  <p className="text-red-500 text-xs mt-1">
                    {getFileValidationError()}
                  </p>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <label className="block text-xs sm:text-sm font-semibold text-[#333A2F]">
                Estimated Duration *
              </label>
              <input
                type="text"
                name="duration"
                placeholder="e.g., 2 hours, 90 minutes, 1h 30m"
                value={content.duration || ""}
                onChange={handleInputChange}
                className="w-full px-3 py-2 sm:py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#333A2F] bg-white text-sm sm:text-base min-h-[44px]"
                required
              />
              <p className="text-xs text-gray-500">
                Due date will be auto-set based on this duration
              </p>
            </div>
            <div className="space-y-2">
              <label className="block text-xs sm:text-sm font-semibold text-[#333A2F]">
                Assignment Configuration
              </label>
              <button
                type="button"
                onClick={() => setShowAssignmentBuilder(true)}
                className="w-full px-3 py-2 bg-[#333A2F] text-white rounded-lg hover:bg-[#2a3028] text-sm font-medium"
              >
                Open Assignment Builder
              </button>
              {content.assignment_config && (
                <p className="text-xs text-green-600 p-2 bg-green-50 rounded">
                  ✓ Assignment configured with{" "}
                  {content.assignment_config.points || 0} points
                </p>
              )}
            </div>
          </>
        );

      case "quiz":
        return (
          <>
            <div className="space-y-2">
              <label className="block text-xs sm:text-sm font-semibold text-[#333A2F]">
                Quiz Duration
              </label>
              <input
                type="text"
                name="duration"
                placeholder="e.g., 30 minutes"
                value={content.duration || ""}
                onChange={handleInputChange}
                className="w-full px-3 py-2 sm:py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#333A2F] bg-white text-sm sm:text-base min-h-[44px]"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-xs sm:text-sm font-semibold text-[#333A2F]">
                Quiz Configuration
              </label>
              <button
                type="button"
                onClick={() => setShowQuizBuilder(true)}
                className="w-full px-3 py-2 bg-[#333A2F] text-white rounded-lg hover:bg-[#2a3028] text-sm font-medium"
              >
                Open Quiz Builder
              </button>
              {content.quiz_config && (
                <p className="text-xs text-green-600 p-2 bg-green-50 rounded">
                  ✓ Quiz configured with{" "}
                  {content.quiz_config.questions?.length || 0} questions
                </p>
              )}
            </div>
          </>
        );

      case "coding":
        return (
          <>
            <div className="space-y-2">
              <label className="block text-xs sm:text-sm font-semibold text-[#333A2F]">
                Estimated Duration *
              </label>
              <input
                type="text"
                name="duration"
                placeholder="e.g., 45 minutes, 1h 30m, 90"
                value={content.duration || ""}
                onChange={handleInputChange}
                className="w-full px-3 py-2 sm:py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#333A2F] bg-white text-sm sm:text-base min-h-[44px]"
                required
              />
              <p className="text-xs text-gray-500">
                Time limit will be auto-set based on this duration
              </p>
            </div>
            <div className="space-y-2">
              <label className="block text-xs sm:text-sm font-semibold text-[#333A2F]">
                Coding Exercise Configuration
              </label>
              <button
                type="button"
                onClick={() => setShowCodingBuilder(true)}
                className="w-full px-3 py-2 bg-[#333A2F] text-white rounded-lg hover:bg-[#2a3028] text-sm font-medium"
              >
                Open Coding Exercise Builder
              </button>
              {content.coding_config && (
                <p className="text-xs text-green-600 p-2 bg-green-50 rounded">
                  ✓ Exercise configured with{" "}
                  {content.coding_config.testCases?.length || 0} test cases
                </p>
              )}
            </div>
          </>
        );

      default:
        return null;
    }
  };

  const IconComponent = getIconForType(content.type);

  // Get validation errors for this content item
  const contentTitleError =
    validationErrors?.[`content_${sessionIndex}_${index}_title`];
  const contentTypeError =
    validationErrors?.[`content_${sessionIndex}_${index}_type`];

  return (
    <div className="bg-white rounded-lg shadow-md border p-5 mb-6 transition-all hover:shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{IconComponent}</span>
          <div>
            <h3 className="text-sm sm:text-base font-semibold text-[#333A2F]">
              {content.type} {index + 1}
            </h3>
            <p className="text-xs text-gray-500">
              {content.title || "Untitled content"}
            </p>
            {/* Existing File Status */}
            {content.url && !content.file && (
              <p className="text-xs text-blue-600 font-medium">
                📁 Has existing file
              </p>
            )}
            {/* Configuration Status */}
            {content.quiz_config && (
              <p className="text-xs text-green-600 font-medium">
                ✓ Quiz: {content.quiz_config.questions?.length || 0} questions
              </p>
            )}
            {content.assignment_config && (
              <p className="text-xs text-purple-600 font-medium">
                ✓ Assignment: {content.assignment_config.points || 0} points
              </p>
            )}
            {content.coding_config && (
              <p className="text-xs text-green-600 font-medium">
                ✓ Coding: {content.coding_config.testCases?.length || 0} test
                cases
              </p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={onRemove}
          className="flex items-center justify-center gap-1 px-2 sm:px-3 py-2 hover:bg-red-50 rounded-lg transition-colors duration-200 text-[#333A2F] self-start sm:self-auto min-h-[44px] touch-manipulation"
        >
          <Trash2 className="w-4 h-4" />
          <span className="text-xs sm:text-sm">Remove</span>
        </button>
      </div>

      {/* Instructions for existing content */}
      {content.url && !content.file && (
        <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-xs text-blue-800 font-medium mb-1">
            💡 Content Update Instructions
          </p>
          <p className="text-xs text-blue-700">
            This content already has a file uploaded. You can:
          </p>
          <ul className="text-xs text-blue-700 mt-1 ml-4 list-disc">
            <li>Keep the existing file by leaving the file upload empty</li>
            <li>Upload a new file to replace the existing one</li>
            <li>Remove the existing file using the X button above</li>
          </ul>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:gap-4">
        <div className="space-y-2">
          <label className="block text-xs sm:text-sm font-semibold text-[#333A2F]">
            Title *
          </label>
          <input
            type="text"
            name="title"
            placeholder="Enter content title"
            value={content.title || ""}
            onChange={handleInputChange}
            className={`w-full px-3 py-2 sm:py-2.5 border rounded-lg focus:ring-2 focus:ring-[#333A2F] bg-white text-sm sm:text-base min-h-[44px] ${
              contentTitleError ? "border-red-500" : "border-gray-300"
            }`}
            required
          />
          {contentTitleError && (
            <p className="text-red-500 text-sm">{contentTitleError}</p>
          )}
        </div>

        <div className="space-y-2">
          <label className="block text-xs sm:text-sm font-semibold text-[#333A2F]">
            Content Type *
          </label>
          <select
            name="type"
            value={content.type || ""}
            onChange={handleInputChange}
            className={`w-full px-3 py-2 sm:py-2.5 border rounded-lg focus:ring-2 focus:ring-[#333A2F] bg-white text-sm sm:text-base min-h-[44px] ${
              contentTypeError ? "border-red-500" : "border-gray-300"
            }`}
            required
          >
            <option value="">Select Type</option>
            <option value="video">Video</option>
            <option value="pdf">PDF Document</option>
            <option value="coding">Coding Exercise</option>
            <option value="assignment">Assignment</option>
            <option value="quiz">Quiz</option>
          </select>
          {contentTypeError && (
            <p className="text-red-500 text-sm">{contentTypeError}</p>
          )}
        </div>

        {/* Type-specific fields */}
        {renderTypeSpecificFields()}

        <div className="space-y-2">
          <label className="block text-xs sm:text-sm font-semibold text-[#333A2F]">
            Description
          </label>
          <textarea
            name="description"
            placeholder="Describe this content item..."
            value={content.description || ""}
            onChange={handleInputChange}
            className="w-full px-3 py-2 sm:py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#333A2F] bg-white text-sm sm:text-base resize-none"
            rows={2}
          />
        </div>
      </div>

      {/* Preview option for applicable content types */}
      {(content.type === "video" || content.type === "pdf") && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <label className="flex items-center gap-3 p-3 rounded-lg transition-colors duration-200 cursor-pointer bg-[#EBEDDF] hover:bg-[#EBEDDF]/80">
            <input
              type="checkbox"
              name="preview"
              checked={content.preview || false}
              onChange={handleInputChange}
              className="w-4 h-4 sm:w-5 sm:h-5 rounded accent-[#333A2F] flex-shrink-0"
            />
            <Eye className="w-4 h-4 text-[#333A2F] flex-shrink-0" />
            <span className="text-xs sm:text-sm font-medium text-[#333A2F]">
              Allow preview for non-enrolled students
            </span>
          </label>
        </div>
      )}

      {/* Modal Dialogs */}
      {showQuizBuilder && (
        <div className="fixed inset-0 backdrop-blur-sm bg-[#EBEDDF]/50 flex items-center justify-center z-[9999] p-4 top-0">
          <div className="bg-[#EBEDDF]/95 backdrop-blur-md rounded-lg max-w-4xl w-full max-h-[85vh] overflow-y-auto shadow-2xl border border-[#C8CBB8]">
            <QuizForm
              quizData={content.quiz_config}
              onSave={handleQuizSave}
              onCancel={() => setShowQuizBuilder(false)}
            />
          </div>
        </div>
      )}

      {showAssignmentBuilder && (
        <div className="fixed inset-0 backdrop-blur-sm bg-[#EBEDDF]/50 flex items-center justify-center z-[9999] p-4 top-0">
          <div className="bg-[#EBEDDF]/95 backdrop-blur-md rounded-lg max-w-4xl w-full max-h-[85vh] overflow-y-auto shadow-2xl border border-[#C8CBB8]">
            <InstructorAssignmentForm
              assignmentData={content.assignment_config}
              onSave={handleAssignmentSave}
              onCancel={() => setShowAssignmentBuilder(false)}
            />
          </div>
        </div>
      )}

      {showCodingBuilder && (
        <div className="fixed inset-0 backdrop-blur-sm bg-[#EBEDDF]/50 flex items-center justify-center z-[9999] p-4 top-0">
          <div className="bg-[#EBEDDF]/95 backdrop-blur-md rounded-lg max-w-4xl w-full max-h-[85vh] overflow-y-auto shadow-2xl border border-[#C8CBB8]">
            <InstructorCodingExerciseForm
              exerciseData={content.coding_config}
              onSave={handleCodingSave}
              onCancel={() => setShowCodingBuilder(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ContentForm;
