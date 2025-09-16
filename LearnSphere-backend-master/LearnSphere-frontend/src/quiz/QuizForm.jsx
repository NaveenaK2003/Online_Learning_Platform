// import React, { useState } from 'react';
// import { Plus, Trash2, Save } from 'lucide-react';

// const QuizForm = ({ quizData, onSave, onCancel }) => {
//   const [questions, setQuestions] = useState(quizData?.questions || [
//     {
//       question: '',
//       options: ['', '', '', ''],
//       correct: 0
//     }
//   ]);

//   const addQuestion = () => {
//     setQuestions([...questions, {
//       question: '',
//       options: ['', '', '', ''],
//       correct: 0
//     }]);
//   };

//   const removeQuestion = (index) => {
//     if (questions.length > 1) {
//       setQuestions(questions.filter((_, i) => i !== index));
//     }
//   };

//   const updateQuestion = (index, field, value) => {
//     const updatedQuestions = [...questions];
//     updatedQuestions[index] = { ...updatedQuestions[index], [field]: value };
//     setQuestions(updatedQuestions);
//   };

//   const updateOption = (questionIndex, optionIndex, value) => {
//     const updatedQuestions = [...questions];
//     updatedQuestions[questionIndex].options[optionIndex] = value;
//     setQuestions(updatedQuestions);
//   };

//   const handleSave = () => {
//     const quizConfig = {
//       topic: quizData?.topic || 'Quiz',
//       questions: questions.filter(q => q.question.trim() !== '')
//     };
//     onSave(quizConfig);
//   };

//   return (
//     <div className="bg-white rounded-lg shadow-lg p-6 max-w-4xl mx-auto">
//       <div className="flex justify-between items-center mb-6">
//         <h2 className="text-2xl font-bold text-gray-900">Quiz Builder</h2>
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
//             Save Quiz
//           </button>
//         </div>
//       </div>

//       <div className="space-y-6">
//         {questions.map((question, questionIndex) => (
//           <div key={questionIndex} className="border border-gray-200 rounded-lg p-4">
//             <div className="flex justify-between items-start mb-4">
//               <h3 className="text-lg font-semibold text-gray-900">
//                 Question {questionIndex + 1}
//               </h3>
//               {questions.length > 1 && (
//                 <button
//                   onClick={() => removeQuestion(questionIndex)}
//                   className="text-red-500 hover:text-red-700"
//                 >
//                   <Trash2 className="w-4 h-4" />
//                 </button>
//               )}
//             </div>

//             <div className="space-y-4">
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Question Text *
//                 </label>
//                 <textarea
//                   value={question.question}
//                   onChange={(e) => updateQuestion(questionIndex, 'question', e.target.value)}
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//                   rows={2}
//                   placeholder="Enter your question here..."
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                   Options *
//                 </label>
//                 <div className="space-y-2">
//                   {question.options.map((option, optionIndex) => (
//                     <div key={optionIndex} className="flex items-center gap-3">
//                       <input
//                         type="radio"
//                         name={`correct-${questionIndex}`}
//                         checked={question.correct === optionIndex}
//                         onChange={() => updateQuestion(questionIndex, 'correct', optionIndex)}
//                         className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
//                       />
//                       <input
//                         type="text"
//                         value={option}
//                         onChange={(e) => updateOption(questionIndex, optionIndex, e.target.value)}
//                         className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//                         placeholder={`Option ${optionIndex + 1}`}
//                       />
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             </div>
//           </div>
//         ))}

//         <button
//           onClick={addQuestion}
//           className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:text-gray-800 hover:border-gray-400 flex items-center justify-center gap-2"
//         >
//           <Plus className="w-4 h-4" />
//           Add Question
//         </button>
//       </div>
//     </div>
//   );
// };

// export default QuizForm;

import React, { useState } from "react";
import { Plus, Trash2, Save } from "lucide-react";

const QuizForm = ({ quizData, onSave, onCancel }) => {
  const [quizConfig, setQuizConfig] = useState({
    topic: quizData?.topic || "Quiz",
    timeLimit: quizData?.timeLimit || 30,
    passingScore: quizData?.passingScore || 70,
    questions: quizData?.questions || [
      {
        question: "",
        options: ["", "", "", ""],
        correct: 0,
      },
    ],
  });

  const addQuestion = () => {
    setQuizConfig((prev) => ({
      ...prev,
      questions: [
        ...prev.questions,
        {
          question: "",
          options: ["", "", "", ""],
          correct: 0,
        },
      ],
    }));
  };

  const removeQuestion = (index) => {
    if (quizConfig.questions.length > 1) {
      setQuizConfig((prev) => ({
        ...prev,
        questions: prev.questions.filter((_, i) => i !== index),
      }));
    }
  };

  const updateQuestion = (index, field, value) => {
    setQuizConfig((prev) => ({
      ...prev,
      questions: prev.questions.map((q, i) =>
        i === index ? { ...q, [field]: value } : q
      ),
    }));
  };

  const updateOption = (questionIndex, optionIndex, value) => {
    setQuizConfig((prev) => ({
      ...prev,
      questions: prev.questions.map((q, i) =>
        i === questionIndex
          ? {
              ...q,
              options: q.options.map((opt, j) =>
                j === optionIndex ? value : opt
              ),
            }
          : q
      ),
    }));
  };

  const handleSave = () => {
    // Filter out empty questions and ensure data integrity
    const validQuestions = quizConfig.questions.filter(
      (q) =>
        q.question.trim() !== "" && q.options.some((opt) => opt.trim() !== "")
    );

    const finalQuizConfig = {
      ...quizConfig,
      questions: validQuestions,
    };

    console.log("Saving quiz config:", finalQuizConfig); // Debug log
    onSave(finalQuizConfig);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Quiz Builder</h2>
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
            Save Quiz
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {/* Quiz Settings */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Quiz Topic
            </label>
            <input
              type="text"
              value={quizConfig.topic}
              onChange={(e) =>
                setQuizConfig((prev) => ({ ...prev, topic: e.target.value }))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Quiz topic..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Time Limit (minutes)
            </label>
            <input
              type="number"
              value={quizConfig.timeLimit}
              onChange={(e) =>
                setQuizConfig((prev) => ({
                  ...prev,
                  timeLimit: parseInt(e.target.value) || 30,
                }))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              min="1"
              max="180"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Passing Score (%)
            </label>
            <input
              type="number"
              value={quizConfig.passingScore}
              onChange={(e) =>
                setQuizConfig((prev) => ({
                  ...prev,
                  passingScore: parseInt(e.target.value) || 70,
                }))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              min="0"
              max="100"
            />
          </div>
        </div>

        {/* Questions */}
        {quizConfig.questions.map((question, questionIndex) => (
          <div
            key={questionIndex}
            className="border border-gray-200 rounded-lg p-4"
          >
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Question {questionIndex + 1}
              </h3>
              {quizConfig.questions.length > 1 && (
                <button
                  onClick={() => removeQuestion(questionIndex)}
                  className="text-red-500 hover:text-red-700 p-1 rounded"
                  title="Remove question"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Question Text *
                </label>
                <textarea
                  value={question.question}
                  onChange={(e) =>
                    updateQuestion(questionIndex, "question", e.target.value)
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  rows={2}
                  placeholder="Enter your question here..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Options * (Select the correct answer)
                </label>
                <div className="space-y-2">
                  {question.options.map((option, optionIndex) => (
                    <div key={optionIndex} className="flex items-center gap-3">
                      <input
                        type="radio"
                        name={`correct-${questionIndex}`}
                        checked={question.correct === optionIndex}
                        onChange={() =>
                          updateQuestion(questionIndex, "correct", optionIndex)
                        }
                        className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                      />
                      <span className="text-sm font-medium text-gray-600 w-8">
                        {String.fromCharCode(65 + optionIndex)}:
                      </span>
                      <input
                        type="text"
                        value={option}
                        onChange={(e) =>
                          updateOption(
                            questionIndex,
                            optionIndex,
                            e.target.value
                          )
                        }
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder={`Option ${optionIndex + 1}`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}

        <button
          onClick={addQuestion}
          className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:text-gray-800 hover:border-gray-400 flex items-center justify-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Question
        </button>
      </div>
    </div>
  );
};

export default QuizForm;
