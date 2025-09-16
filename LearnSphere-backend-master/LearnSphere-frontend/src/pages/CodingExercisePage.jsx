import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import CodeEditor from '../quiz/CodeEditor';
import courseData from '../catalog/CourseData';
import CourseApiService from '../services/courseApi';

// Coding exercise data for different topics (same as in dashboard)
const codingExerciseData = {
  'Building a Simple Model': {
    instructions: "Create a simple function that returns 'Hello World'",
    starter: `function helloWorld() {
  // Write your code here
  return "Hello World";
}

// Test your function
console.log(helloWorld());`,
    language: 'JavaScript',
    expectedOutput: 'Hello World',
    hint: 'Make sure to return the exact string "Hello World"'
  },
  'React Component Exercise': {
    instructions: "Create a simple React component that displays 'Hello React'",
    starter: `function App() {
  return (
    <div>
      <h1>Hello React</h1>
    </div>
  );
}`,
    language: 'React',
    expectedOutput: 'Hello React',
    hint: 'Use JSX to create a div with an h1 element'
  },
  'Python Function Exercise': {
    instructions: "Write a Python function that adds two numbers",
    starter: `def add_numbers(a, b):
    # Write your code here
    return a + b

# Test your function
print(add_numbers(5, 3))`,
    language: 'Python',
    expectedOutput: '8',
    hint: 'Use the + operator to add the two parameters'
  }
};

const CodingExercisePage = () => {
  const { courseId, lessonId } = useParams();
  const navigate = useNavigate();
  const [lesson, setLesson] = useState(null);
  const [course, setCourse] = useState(null);

  useEffect(() => {
    const setupFromCourse = (foundCourse) => {
      setCourse(foundCourse);
      let foundLesson = null;
      (foundCourse.course_content || foundCourse.courseSession || []).forEach(session => {
        (session.content || session.lessons || []).forEach(content => {
          if (String(content.id) === String(lessonId)) {
            foundLesson = content;
          }
        });
      });
      if (foundLesson) {
        setLesson(foundLesson);
      } else {
        setLesson({ id: lessonId, title: 'Coding Exercise', type: 'coding-exercise' });
      }
    };

    const foundCourse = courseData.find(c => String(c.id) === String(courseId));
    if (foundCourse) {
      setupFromCourse(foundCourse);
    } else {
      CourseApiService.getCourseById(courseId)
        .then((c) => {
          if (c) {
            setupFromCourse(c);
          } else {
            setCourse({ id: courseId, course_name: 'Course' });
            setLesson({ id: lessonId, title: 'Coding Exercise', type: 'coding-exercise' });
          }
        })
        .catch(() => {
          setCourse({ id: courseId, course_name: 'Course' });
          setLesson({ id: lessonId, title: 'Coding Exercise', type: 'coding-exercise' });
        });
    }
  }, [courseId, lessonId, navigate]);

  const getCodingExerciseData = (lessonTitle) => {
    return codingExerciseData[lessonTitle] || {
      instructions: "Complete the coding exercise as described.",
      starter: "// Write your code here",
      language: 'JavaScript',
      expectedOutput: '',
      hint: 'Follow the instructions carefully'
    };
  };

  const handleCodingExerciseComplete = async (passed) => {
    try {
      // Get instructor ID from localStorage or fetch it
      let instructorId = localStorage.getItem('instructorId');
      if (!instructorId) {
        const userId = localStorage.getItem('userId');
        if (userId) {
          const { getAndStoreInstructorId } = await import('../services/quizResultApi');
          instructorId = await getAndStoreInstructorId(userId);
        }
      }

      // Save coding exercise result to backend
      const { quizResultApi } = await import('../services/quizResultApi');
      const codingResultData = {
        userId: localStorage.getItem('userId'),
        courseId: courseId,
        lessonId: lessonId,
        quizType: 'coding',
        score: passed ? 100 : 0,
        totalQuestions: 1,
        passed: passed,
        instructorId: instructorId
      };

      await quizResultApi.saveQuizResult(codingResultData);

      const codingResults = JSON.parse(localStorage.getItem('codingResults') || '{}');
      codingResults[lessonId] = { passed, completedAt: new Date().toISOString() };
      localStorage.setItem('codingResults', JSON.stringify(codingResults));
      
      setTimeout(() => {
        navigate(`/user/course/${courseId}/dashboard`);
      }, 2000);
    } catch (error) {
      console.error('Error saving coding exercise result:', error);
      setTimeout(() => {
        navigate(`/user/course/${courseId}/dashboard`);
      }, 2000);
    }
  };

  if (!lesson || !course) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading coding exercise...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-white">
      <div className="h-full flex flex-col">
        <div className="flex-shrink-0 p-4 border-b border-gray-200">
          <button
            onClick={() => navigate(`/user/course/${courseId}/dashboard`)}
            className="flex items-center text-blue-600 hover:text-blue-800"
          >
            ← Back to Course
          </button>
        </div>
        
        <div className="flex-1 overflow-hidden">
          <CodeEditor
            instructions={getCodingExerciseData(lesson.title).instructions}
            expectedOutput={getCodingExerciseData(lesson.title).expectedOutput}
            hint={getCodingExerciseData(lesson.title).hint}
            starter={getCodingExerciseData(lesson.title).starter}
            language={getCodingExerciseData(lesson.title).language}
            onComplete={handleCodingExerciseComplete}
          />
        </div>
      </div>
    </div>
  );
};

export default CodingExercisePage; 