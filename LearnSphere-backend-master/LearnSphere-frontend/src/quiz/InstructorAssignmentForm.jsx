// import React, { useState } from "react";
// import { Save, FileText, Calendar, Award } from "lucide-react";

// const AssignmentForm = ({ assignmentData, onSave, onCancel }) => {
//   const [assignment, setAssignment] = useState({
//     title: assignmentData?.title || "",
//     instructions: assignmentData?.instructions || "",
//     requirements: assignmentData?.requirements || "",
//     submissionGuidelines: assignmentData?.submissionGuidelines || "",
//     points: assignmentData?.points || 100,
//     allowFileUpload: assignmentData?.allowFileUpload !== false,
//     allowTextSubmission: assignmentData?.allowTextSubmission !== false,
//     maxFileSize: assignmentData?.maxFileSize || "10MB",
//     allowedFileTypes: assignmentData?.allowedFileTypes || [
//       ".pdf",
//       ".doc",
//       ".docx",
//       ".txt",
//     ],
//   });

//   const handleInputChange = (field, value) => {
//     setAssignment((prev) => ({ ...prev, [field]: value }));
//   };

//   const handleFileTypeChange = (fileType, checked) => {
//     if (checked) {
//       setAssignment((prev) => ({
//         ...prev,
//         allowedFileTypes: [...prev.allowedFileTypes, fileType],
//       }));
//     } else {
//       setAssignment((prev) => ({
//         ...prev,
//         allowedFileTypes: prev.allowedFileTypes.filter(
//           (type) => type !== fileType
//         ),
//       }));
//     }
//   };

//   const handleSave = () => {
//     onSave(assignment);
//   };

//   const fileTypes = [
//     { value: ".pdf", label: "PDF" },
//     { value: ".doc", label: "Word Document (.doc)" },
//     { value: ".docx", label: "Word Document (.docx)" },
//     { value: ".txt", label: "Text File" },
//     { value: ".jpg", label: "Image (.jpg)" },
//     { value: ".png", label: "Image (.png)" },
//     { value: ".zip", label: "ZIP Archive" },
//   ];

//   return (
//     <div className="bg-white rounded-lg shadow-lg p-6 max-w-4xl mx-auto">
//       <div className="flex justify-between items-center mb-6">
//         <h2 className="text-2xl font-bold text-gray-900">Assignment Builder</h2>
//         <div className="flex gap-2">
//           <button
//             onClick={onCancel}
//             className="px-4 py-2 text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg"
//           >
//             Cancel
//           </button>
//           <button
//             onClick={handleSave}
//             className="px-4 py-2 bg-[#333A2F] text-white rounded-lg hover:bg-[#2a3028] flex items-center gap-2"
//           >
//             <Save className="w-4 h-4" />
//             Save Assignment
//           </button>
//         </div>
//       </div>

//       <div className="space-y-6">
//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-2">
//             Assignment Title *
//           </label>
//           <input
//             type="text"
//             value={assignment.title}
//             onChange={(e) => handleInputChange("title", e.target.value)}
//             className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//             placeholder="Enter assignment title..."
//           />
//         </div>

//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-2">
//             Instructions *
//           </label>
//           <textarea
//             value={assignment.instructions}
//             onChange={(e) => handleInputChange("instructions", e.target.value)}
//             className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//             rows={4}
//             placeholder="Provide clear instructions for the assignment..."
//           />
//         </div>

//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-2">
//             Requirements
//           </label>
//           <textarea
//             value={assignment.requirements}
//             onChange={(e) => handleInputChange("requirements", e.target.value)}
//             className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//             rows={3}
//             placeholder="List specific requirements or deliverables..."
//           />
//         </div>

//         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-2">
//               Points
//             </label>
//             <input
//               type="number"
//               value={assignment.points}
//               onChange={(e) =>
//                 handleInputChange("points", parseInt(e.target.value))
//               }
//               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//               min="1"
//               max="1000"
//             />
//           </div>
//         </div>

//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-2">
//             Submission Guidelines
//           </label>
//           <textarea
//             value={assignment.submissionGuidelines}
//             onChange={(e) =>
//               handleInputChange("submissionGuidelines", e.target.value)
//             }
//             className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//             rows={3}
//             placeholder="Provide guidelines for submission format, naming conventions, etc..."
//           />
//         </div>

//         <div className="border border-gray-200 rounded-lg p-4">
//           <h3 className="text-lg font-semibold text-gray-900 mb-4">
//             Submission Options
//           </h3>

//           <div className="space-y-4">
//             <div className="flex items-center gap-3">
//               <input
//                 type="checkbox"
//                 checked={assignment.allowTextSubmission}
//                 onChange={(e) =>
//                   handleInputChange("allowTextSubmission", e.target.checked)
//                 }
//                 className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
//               />
//               <label className="text-sm font-medium text-gray-700">
//                 Allow text submission
//               </label>
//             </div>

//             <div className="flex items-center gap-3">
//               <input
//                 type="checkbox"
//                 checked={assignment.allowFileUpload}
//                 onChange={(e) =>
//                   handleInputChange("allowFileUpload", e.target.checked)
//                 }
//                 className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
//               />
//               <label className="text-sm font-medium text-gray-700">
//                 Allow file upload
//               </label>
//             </div>

//             {assignment.allowFileUpload && (
//               <div className="ml-7 space-y-3">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">
//                     Maximum File Size
//                   </label>
//                   <select
//                     value={assignment.maxFileSize}
//                     onChange={(e) =>
//                       handleInputChange("maxFileSize", e.target.value)
//                     }
//                     className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//                   >
//                     <option value="5MB">5MB</option>
//                     <option value="10MB">10MB</option>
//                     <option value="25MB">25MB</option>
//                     <option value="50MB">50MB</option>
//                   </select>
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">
//                     Allowed File Types
//                   </label>
//                   <div className="grid grid-cols-2 gap-2">
//                     {fileTypes.map((fileType) => (
//                       <div
//                         key={fileType.value}
//                         className="flex items-center gap-2"
//                       >
//                         <input
//                           type="checkbox"
//                           checked={assignment.allowedFileTypes.includes(
//                             fileType.value
//                           )}
//                           onChange={(e) =>
//                             handleFileTypeChange(
//                               fileType.value,
//                               e.target.checked
//                             )
//                           }
//                           className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
//                         />
//                         <label className="text-sm text-gray-700">
//                           {fileType.label}
//                         </label>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default AssignmentForm;

import React, { useState } from "react";
import { Save, FileText, Calendar, Award, Plus, Trash2 } from "lucide-react";

const AssignmentForm = ({ assignmentData, onSave, onCancel }) => {
  const [assignment, setAssignment] = useState({
    title: assignmentData?.title || "",
    instructions: assignmentData?.instructions || "",
    requirements: assignmentData?.requirements || "",
    submissionGuidelines: assignmentData?.submissionGuidelines || "",
    points: assignmentData?.points || 100,
    allowFileUpload: assignmentData?.allowFileUpload !== false,
    allowTextSubmission: assignmentData?.allowTextSubmission !== false,
    maxFileSize: assignmentData?.maxFileSize || "10MB",
    allowedFileTypes: assignmentData?.allowedFileTypes || [
      ".pdf",
      ".doc",
      ".docx",
      ".txt",
    ],
    rubric: assignmentData?.rubric || [
      { criteria: "Content Quality", points: 40, description: "" },
      { criteria: "Organization", points: 30, description: "" },
      { criteria: "Grammar & Style", points: 30, description: "" },
    ],
    dueDate: assignmentData?.dueDate || "",
    lateSubmissionPolicy: assignmentData?.lateSubmissionPolicy || "accept_late",
    lateDeductionPercentage: assignmentData?.lateDeductionPercentage || 10,
  });

  const handleInputChange = (field, value) => {
    setAssignment((prev) => ({ ...prev, [field]: value }));
  };

  const handleFileTypeChange = (fileType, checked) => {
    if (checked) {
      setAssignment((prev) => ({
        ...prev,
        allowedFileTypes: [...prev.allowedFileTypes, fileType],
      }));
    } else {
      setAssignment((prev) => ({
        ...prev,
        allowedFileTypes: prev.allowedFileTypes.filter(
          (type) => type !== fileType
        ),
      }));
    }
  };

  const addRubricItem = () => {
    setAssignment((prev) => ({
      ...prev,
      rubric: [...prev.rubric, { criteria: "", points: 0, description: "" }],
    }));
  };

  const removeRubricItem = (index) => {
    if (assignment.rubric.length > 1) {
      setAssignment((prev) => ({
        ...prev,
        rubric: prev.rubric.filter((_, i) => i !== index),
      }));
    }
  };

  const updateRubricItem = (index, field, value) => {
    setAssignment((prev) => ({
      ...prev,
      rubric: prev.rubric.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const handleSave = () => {
    // Calculate total points from rubric
    const totalRubricPoints = assignment.rubric.reduce(
      (sum, item) => sum + (item.points || 0),
      0
    );

    // Filter out empty rubric items
    const validRubric = assignment.rubric.filter(
      (item) => item.criteria.trim() !== "" && item.points > 0
    );

    const finalAssignment = {
      ...assignment,
      rubric: validRubric,
      totalRubricPoints: totalRubricPoints,
    };

    console.log("Saving assignment:", finalAssignment); // Debug log
    onSave(finalAssignment);
  };

  const fileTypes = [
    { value: ".pdf", label: "PDF" },
    { value: ".doc", label: "Word Document (.doc)" },
    { value: ".docx", label: "Word Document (.docx)" },
    { value: ".txt", label: "Text File" },
    { value: ".jpg", label: "Image (.jpg)" },
    { value: ".png", label: "Image (.png)" },
    { value: ".zip", label: "ZIP Archive" },
    { value: ".ppt", label: "PowerPoint (.ppt)" },
    { value: ".pptx", label: "PowerPoint (.pptx)" },
  ];

  const totalRubricPoints = assignment.rubric.reduce(
    (sum, item) => sum + (item.points || 0),
    0
  );

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Assignment Builder</h2>
        <div className="flex gap-2">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-[#333A2F] text-white rounded-lg hover:bg-[#2a3028] flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            Save Assignment
          </button>
        </div>
      </div>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Assignment Title *
          </label>
          <input
            type="text"
            value={assignment.title}
            onChange={(e) => handleInputChange("title", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter assignment title..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Instructions *
          </label>
          <textarea
            value={assignment.instructions}
            onChange={(e) => handleInputChange("instructions", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            rows={4}
            placeholder="Provide clear instructions for the assignment..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Requirements
          </label>
          <textarea
            value={assignment.requirements}
            onChange={(e) => handleInputChange("requirements", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            rows={3}
            placeholder="List specific requirements or deliverables..."
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Points
            </label>
            <input
              type="number"
              value={assignment.points}
              onChange={(e) =>
                handleInputChange("points", parseInt(e.target.value) || 0)
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              min="1"
              max="1000"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Due Date
            </label>
            <input
              type="datetime-local"
              value={assignment.dueDate}
              onChange={(e) => handleInputChange("dueDate", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Submission Guidelines
          </label>
          <textarea
            value={assignment.submissionGuidelines}
            onChange={(e) =>
              handleInputChange("submissionGuidelines", e.target.value)
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            rows={3}
            placeholder="Provide guidelines for submission format, naming conventions, etc..."
          />
        </div>

        {/* Late Submission Policy */}
        <div className="border border-gray-200 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Late Submission Policy
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Policy
              </label>
              <select
                value={assignment.lateSubmissionPolicy}
                onChange={(e) =>
                  handleInputChange("lateSubmissionPolicy", e.target.value)
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="accept_late">Accept late submissions</option>
                <option value="no_late">Do not accept late submissions</option>
                <option value="penalty">Accept with penalty</option>
              </select>
            </div>

            {assignment.lateSubmissionPolicy === "penalty" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Late Deduction (% per day)
                </label>
                <input
                  type="number"
                  value={assignment.lateDeductionPercentage}
                  onChange={(e) =>
                    handleInputChange(
                      "lateDeductionPercentage",
                      parseInt(e.target.value) || 0
                    )
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  min="0"
                  max="100"
                />
              </div>
            )}
          </div>
        </div>

        {/* Grading Rubric */}
        <div className="border border-gray-200 rounded-lg p-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Grading Rubric
            </h3>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">
                Total: {totalRubricPoints} points
              </span>
              <button
                onClick={addRubricItem}
                className="px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                Add Criteria
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {assignment.rubric.map((item, index) => (
              <div
                key={index}
                className="border border-gray-200 rounded-lg p-3 bg-gray-50"
              >
                <div className="flex justify-between items-start mb-2">
                  <h4 className="text-sm font-medium text-gray-700">
                    Criteria {index + 1}
                  </h4>
                  {assignment.rubric.length > 1 && (
                    <button
                      onClick={() => removeRubricItem(index)}
                      className="text-red-500 hover:text-red-700 p-1 rounded"
                      title="Remove criteria"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Criteria Name *
                    </label>
                    <input
                      type="text"
                      value={item.criteria}
                      onChange={(e) =>
                        updateRubricItem(index, "criteria", e.target.value)
                      }
                      className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                      placeholder="e.g., Content Quality"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Points *
                    </label>
                    <input
                      type="number"
                      value={item.points}
                      onChange={(e) =>
                        updateRubricItem(
                          index,
                          "points",
                          parseInt(e.target.value) || 0
                        )
                      }
                      className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                      min="0"
                      max="1000"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Description
                    </label>
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) =>
                        updateRubricItem(index, "description", e.target.value)
                      }
                      className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                      placeholder="Grading criteria description..."
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border border-gray-200 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Submission Options
          </h3>

          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={assignment.allowTextSubmission}
                onChange={(e) =>
                  handleInputChange("allowTextSubmission", e.target.checked)
                }
                className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
              />
              <label className="text-sm font-medium text-gray-700">
                Allow text submission
              </label>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={assignment.allowFileUpload}
                onChange={(e) =>
                  handleInputChange("allowFileUpload", e.target.checked)
                }
                className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
              />
              <label className="text-sm font-medium text-gray-700">
                Allow file upload
              </label>
            </div>

            {assignment.allowFileUpload && (
              <div className="ml-7 space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Maximum File Size
                  </label>
                  <select
                    value={assignment.maxFileSize}
                    onChange={(e) =>
                      handleInputChange("maxFileSize", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="5MB">5MB</option>
                    <option value="10MB">10MB</option>
                    <option value="25MB">25MB</option>
                    <option value="50MB">50MB</option>
                    <option value="100MB">100MB</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Allowed File Types
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {fileTypes.map((fileType) => (
                      <div
                        key={fileType.value}
                        className="flex items-center gap-2"
                      >
                        <input
                          type="checkbox"
                          checked={assignment.allowedFileTypes.includes(
                            fileType.value
                          )}
                          onChange={(e) =>
                            handleFileTypeChange(
                              fileType.value,
                              e.target.checked
                            )
                          }
                          className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                        />
                        <label className="text-sm text-gray-700">
                          {fileType.label}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssignmentForm;
