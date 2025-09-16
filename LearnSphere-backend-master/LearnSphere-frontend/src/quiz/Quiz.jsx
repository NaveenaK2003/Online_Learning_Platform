import React, { useEffect, useState, useRef } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";

const defaultQuestionsData = [
  {
    question: "What does HTML stand for?",
    options: [
      { text: "A. Hyper Text Markup Language", correct: true },
      { text: "B. Home Tool Markup Language", correct: false },
      { text: "C. Hyperlinks and Text Markup Language", correct: false },
      { text: "D. High Tech Multi Language", correct: false },
    ],
  },
  {
    question: "What does CSS stand for?",
    options: [
      { text: "A. Cascading Style Sheets", correct: true },
      { text: "B. Creative Style Syntax", correct: false },
      { text: "C. Computer Style Sheets", correct: false },
      { text: "D. Colorful Style Sheets", correct: false },
    ],
  },
  {
    question: "Which tag is used to link an external CSS file?",
    options: [
      { text: "A. <link>", correct: true },
      { text: "B. <style>", correct: false },
      { text: "C. <script>", correct: false },
      { text: "D. <css>", correct: false },
    ],
  },
  {
    question: "What is the correct way to apply a class in CSS?",
    options: [
      { text: "A. .classname {}", correct: true },
      { text: "B. #classname {}", correct: false },
      { text: "C. classname {}", correct: false },
      { text: "D. *classname {}", correct: false },
    ],
  },
  {
    question: "What is the default display value for a <div>?",
    options: [
      { text: "A. inline", correct: false },
      { text: "B. inline-block", correct: false },
      { text: "C. block", correct: true },
      { text: "D. flex", correct: false },
    ],
  },
];

const Quiz = ({ onComplete }) => {
  const { courseId, lessonId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  // Get data from navigation state
  const quizData = location.state?.quizData;
  const lessonInfo = location.state?.lessonInfo;
  
  // Process questions data from the backend format
  const questionsData = 
    quizData?.questions?.length > 0
      ? quizData.questions.map((q) => ({
          question: q.question,
          options: (q.options || []).map((opt, i) =>
            typeof opt === "string"
              ? {
                  text: opt,
                  correct:
                    q.type === "checkbox"
                      ? (q.correctCheckbox || []).includes(i)
                      : q.correct === i,
                }
              : opt
          ),
          type: q.type || "multiple",
          correct: q.correct,
          correctCheckbox: q.correctCheckbox,
        }))
      : defaultQuestionsData;

  const topic = quizData?.topic || lessonInfo?.title || "Quiz";

  const [currentQ, setCurrentQ] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [score, setScore] = useState(null);
  const [timeLeft, setTimeLeft] = useState(120);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isTimeUp, setIsTimeUp] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [showInsufficientAnswers, setShowInsufficientAnswers] = useState(false);
  const [timerVersion, setTimerVersion] = useState(0);
  const timerRef = useRef(null);

  // Handle missing data - redirect back if no quiz data provided
  useEffect(() => {
    if (!quizData) {
      console.error("No quiz data provided to Quiz component");
      alert("Quiz data not found. Redirecting back to course.");
      navigate(`/user/course/${courseId}`);
      return;
    }

    if (!quizData.questions || quizData.questions.length === 0) {
      console.error("Quiz has no questions");
      alert("This quiz has no questions. Redirecting back to course.");
      navigate(`/user/course/${courseId}`);
      return;
    }
  }, [quizData, courseId, navigate]);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setIsTimeUp(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [timerVersion]);

  useEffect(() => {
    if (showResult) {
      clearInterval(timerRef.current);
    }
  }, [showResult]);

  const handleOptionSelect = (index) => {
    const currentQuestion = questionsData[currentQ];

    if (currentQuestion.type === "checkbox") {
      // Handle multiple selection for checkbox questions
      const currentSelections = selectedAnswers[currentQ] || [];
      let newSelections;

      if (currentSelections.includes(index)) {
        // Remove selection
        newSelections = currentSelections.filter((i) => i !== index);
      } else {
        // Add selection
        newSelections = [...currentSelections, index];
      }

      setSelectedAnswers({
        ...selectedAnswers,
        [currentQ]: newSelections,
      });
    } else {
      // Handle single selection for multiple choice questions
      setSelectedAnswers({ ...selectedAnswers, [currentQ]: index });
    }
  };

  const handleSubmitConfirmed = () => {
    setShowConfirm(false);
    setShowInsufficientAnswers(false);

    const answered = Object.keys(selectedAnswers).length;
    const percentage = (answered / questionsData.length) * 100;

    if (percentage < 80) {
      setShowInsufficientAnswers(true);
      return;
    }

    let correct = 0;
    questionsData.forEach((q, i) => {
      if (q.type === "checkbox") {
        // For checkbox questions, check if selected matches correctCheckbox
        const selected = selectedAnswers[i] || [];
        const correctSet = new Set(q.correctCheckbox || []);
        if (
          Array.isArray(selected) &&
          selected.length === correctSet.size &&
          selected.every((idx) => correctSet.has(idx))
        ) {
          correct++;
        }
      } else {
        // For multiple choice questions
        const selectedIndex = selectedAnswers[i];
        if (selectedIndex !== undefined && q.options[selectedIndex]?.correct) {
          correct++;
        }
      }
    });

    const scorePercentage = (correct / questionsData.length) * 100;
    const passed = scorePercentage >= 70; // 70% pass threshold

    setScore(correct);
    setShowResult(true);
    clearInterval(timerRef.current); // Stop timer on submit

    // Store results in localStorage for persistence
    const quizResults = JSON.parse(localStorage.getItem("quizResults") || "{}");
    quizResults[lessonId] = {
      score: scorePercentage,
      passed: passed,
      attempts: (quizResults[lessonId]?.attempts || 0) + 1,
      lastAttempt: new Date().toISOString(),
      lessonId: lessonId,
    };
    localStorage.setItem("quizResults", JSON.stringify(quizResults));

    // Call onComplete callback if provided
    if (onComplete) {
      onComplete(lessonId, scorePercentage, passed);
    }
  };

  const restartQuiz = () => {
    setSelectedAnswers({});
    setScore(null);
    setTimeLeft(120);
    setShowConfirm(false);
    setIsTimeUp(false);
    setShowResult(false);
    setShowInsufficientAnswers(false);
    setCurrentQ(0);
    setTimerVersion((v) => v + 1);
    
    // Reset completion state when restarting
    if (onComplete) {
      onComplete(lessonId, 0, false);
    }
  };

  const goBackToCourse = () => {
    navigate(`/user/course/${courseId}`);
  };

  // Don't render anything if no questions data
  if (!questionsData || questionsData.length === 0) {
    return (
      <div className="min-h-screen bg-[#F7F9F4] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-[#333A2F] mb-4">
            Loading Quiz...
          </h2>
          <p className="text-gray-600">Please wait while we load your quiz.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F9F4] text-[#333A2F] pb-16">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 w-full z-50 flex justify-between items-center bg-[#F7F9F4] border-b border-gray-300 px-8 py-4 shadow-sm">
        <div className="text-xl font-bold tracking-wide">LearnSphere</div>
        <div className="flex items-center gap-4">
          <div
            className={`font-semibold px-4 py-1 rounded-lg ${
              timeLeft <= 30
                ? "bg-red-500 text-white"
                : timeLeft <= 60
                ? "bg-yellow-300 text-black"
                : "bg-green-200 text-green-800"
            }`}
          >
            {String(Math.floor(timeLeft / 60)).padStart(2, "0")}:
            {String(timeLeft % 60).padStart(2, "0")}
          </div>
          <button
            onClick={() => setShowConfirm(true)}
            className="bg-[#333A2F] text-white px-5 py-2 rounded-lg shadow hover:bg-black transition"
            disabled={showResult || isTimeUp}
          >
            Submit
          </button>
        </div>
      </nav>

      {/* Quiz Title */}
      <div className="pt-24 text-center">
        <h1 className="text-3xl font-bold mb-2">{topic}</h1>
        <p className="text-gray-500">
          Answer at least 80% of the questions before submission
        </p>
      </div>

      {/* Progress Bar */}
      <div className="max-w-2xl mx-auto mt-6 mb-4 px-4">
        <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#333A2F] transition-all duration-500"
            style={{ width: `${((currentQ + 1) / questionsData.length) * 100}%` }}
          ></div>
        </div>
      </div>

      {!showResult && !isTimeUp && (
        <div className="max-w-2xl mx-auto px-4 py-6">
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <div className="flex justify-between items-center mb-4">
              <span className="text-lg font-semibold">Question {currentQ + 1} of {questionsData.length}</span>
              <span className="px-3 py-1 bg-[#333A2F] text-white rounded-full text-sm">
                {questionsData[currentQ].type === "checkbox" ? "Multiple Select" : "Single Choice"}
              </span>
            </div>
            
            <div className="text-lg font-medium mb-6">{questionsData[currentQ].question}</div>
            
            <div className="space-y-3">
              {questionsData[currentQ].options.map((option, i) => {
                const currentQuestion = questionsData[currentQ];
                let isSelected = false;

                if (currentQuestion.type === "checkbox") {
                  const selections = selectedAnswers[currentQ] || [];
                  isSelected = selections.includes(i);
                } else {
                  isSelected = selectedAnswers[currentQ] === i;
                }

                return (
                  <button
                    key={i}
                    type="button"
                    className={`flex items-center w-full p-4 rounded-lg border transition-all ${isSelected 
                      ? "bg-green-50 border-green-500 text-green-900" 
                      : "border-gray-300 hover:bg-gray-50"}`}
                    onClick={() => handleOptionSelect(i)}
                  >
                    <div className={`flex-shrink-0 w-6 h-6 mr-3 rounded-full border flex items-center justify-center ${isSelected 
                      ? "bg-green-500 border-green-500 text-white" 
                      : "border-gray-400"}`}>
                      {isSelected && (
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                    <span>{option.text}</span>
                  </button>
                );
              })}
            </div>

            {questionsData[currentQ].type === "checkbox" && (
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-700">
                  <strong>Note:</strong> This question allows multiple selections. Choose all correct answers.
                </p>
              </div>
            )}
          </div>

          <div className="flex justify-between mt-6">
            <button
              onClick={() => setCurrentQ((prev) => Math.max(prev - 1, 0))}
              className={`px-5 py-2 rounded-lg font-medium ${currentQ === 0 
                ? "bg-gray-200 text-gray-500 cursor-not-allowed" 
                : "bg-gray-800 text-white hover:bg-black"}`}
              disabled={currentQ === 0}
            >
              Previous
            </button>
            {currentQ < questionsData.length - 1 ? (
              <button
                onClick={() => setCurrentQ((prev) => prev + 1)}
                className="px-5 py-2 rounded-lg font-medium bg-[#333A2F] text-white hover:bg-black"
              >
                Next
              </button>
            ) : (
              <button
                onClick={() => setShowConfirm(true)}
                className="px-5 py-2 rounded-lg font-medium bg-green-600 text-white hover:bg-green-700"
              >
                Finish Quiz
              </button>
            )}
          </div>
        </div>
      )}

      {/* Insufficient Answers Alert */}
      {showInsufficientAnswers && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full mx-4">
            <h3 className="text-xl font-semibold mb-4 text-red-600">Not Enough Answers</h3>
            <p className="mb-6">
              You need to answer at least 80% of the questions ({Math.ceil(questionsData.length * 0.8)} out of {questionsData.length}) before submitting.
            </p>
            <div className="flex justify-center">
              <button
                onClick={() => setShowInsufficientAnswers(false)}
                className="bg-[#333A2F] text-white px-6 py-2 rounded-lg hover:bg-black"
              >
                Continue Quiz
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Submit Modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full mx-4">
            <h3 className="text-xl font-semibold mb-4">Are you sure?</h3>
            <p className="mb-4">
              You still have <strong>{timeLeft} seconds</strong> left. Do you
              want to submit the quiz now?
            </p>
            <p className="text-sm text-gray-600 mb-6">
              You have answered {Object.keys(selectedAnswers).length} out of{" "}
              {questionsData.length} questions.
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={handleSubmitConfirmed}
                className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 font-semibold"
              >
                Yes, Submit
              </button>
              <button
                onClick={() => setShowConfirm(false)}
                className="bg-gray-300 text-black px-6 py-2 rounded hover:bg-gray-400 font-semibold"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Time Up Modal */}
      {isTimeUp && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full mx-4">
            <h3 className="text-2xl font-bold text-red-600 mb-4">
              ⏱ Time's Up!
            </h3>
            <p className="mb-6">
              You ran out of time before submitting the quiz.
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={restartQuiz}
                className="bg-[#333A2F] text-white py-2 px-6 rounded-md font-semibold hover:bg-black"
              >
                Retake Quiz
              </button>
              <button
                onClick={goBackToCourse}
                className="bg-gray-600 text-white py-2 px-6 rounded-md font-semibold hover:bg-gray-700"
              >
                Back to Course
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Results Display */}
      {showResult && (
        <div className="max-w-3xl mx-auto px-4 py-6">
          <div className="bg-white rounded-xl shadow-lg p-8 mb-10">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold mb-4">🎉 Your Score</h3>
              <div className="text-5xl font-bold mb-2">
                {Math.round((score / questionsData.length) * 100)}%
              </div>
              <p className="text-lg mb-2">
                <strong>{score}</strong> out of <strong>{questionsData.length}</strong> correct
              </p>
              
              {score / questionsData.length >= 0.7 ? (
                <div className="text-green-600 font-semibold text-lg mt-4 mb-6">
                  🎊 Congratulations! You passed the quiz!
                </div>
              ) : (
                <div className="text-red-600 font-semibold text-lg mt-4 mb-6">
                  You need 70% or higher to pass this quiz.
                </div>
              )}
            </div>

            <div className="flex justify-center gap-4 mb-8">
              <button
                onClick={restartQuiz}
                className="bg-[#333A2F] text-white py-2 px-6 rounded-lg font-medium hover:bg-black"
              >
                Retake Quiz
              </button>
              <button
                onClick={goBackToCourse}
                className="bg-blue-600 text-white py-2 px-6 rounded-lg font-medium hover:bg-blue-700"
              >
                Back to Course
              </button>
            </div>

            {/* Answer Review */}
            <div className="mt-10">
              <h4 className="text-xl font-bold mb-6 text-center">Review Your Answers</h4>
              <div className="space-y-6">
                {questionsData.map((q, idx) => {
                  const userAnswer = selectedAnswers[idx];
                  let isCorrect = false;

                  if (q.type === "checkbox") {
                    const userSelections = userAnswer || [];
                    const correctSelections = new Set(q.correctCheckbox || []);
                    isCorrect =
                      userSelections.length === correctSelections.size &&
                      userSelections.every((sel) => correctSelections.has(sel));
                  } else {
                    isCorrect =
                      userAnswer !== undefined && q.options[userAnswer]?.correct;
                  }

                  return (
                    <div key={idx} className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start gap-2 mb-3">
                        <span className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-white ${isCorrect ? "bg-green-500" : "bg-red-500"}`}>
                          {isCorrect ? "✓" : "✗"}
                        </span>
                        <span className="font-medium">{q.question}</span>
                      </div>

                      <div className="ml-8 space-y-2">
                        {q.options.map((opt, i) => {
                          const isUserChoice =
                            q.type === "checkbox"
                              ? (userAnswer || []).includes(i)
                              : userAnswer === i;
                          const isCorrectAnswer = opt.correct;

                          let optionClass = "px-3 py-2 rounded-md flex items-center gap-2 ";
                          if (isCorrectAnswer) {
                            optionClass += "bg-green-100 border border-green-300";
                          } else if (isUserChoice && !isCorrectAnswer) {
                            optionClass += "bg-red-100 border border-red-300";
                          } else {
                            optionClass += "bg-white border border-gray-200";
                          }

                          return (
                            <div key={i} className={optionClass}>
                              {isUserChoice && (
                                <span className="text-sm">
                                  {isCorrectAnswer ? "✅" : "❌"}
                                </span>
                              )}
                              <span className="flex-1">{opt.text}</span>
                              {isCorrectAnswer && (
                                <span className="text-green-600 text-xs font-semibold">
                                  Correct
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Quiz;
