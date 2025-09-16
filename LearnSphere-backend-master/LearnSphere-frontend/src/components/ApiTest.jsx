import React from 'react';
import useAllCourses from '../hooks/useAllCourses';

const ApiTest = () => {
  const { courses, isLoading, error, refetch } = useAllCourses();

  if (isLoading) {
    return (
      <div className="p-4">
        <h2 className="text-xl font-bold mb-4">API Test - Loading...</h2>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#333A2F]"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4">
        <h2 className="text-xl font-bold mb-4 text-red-600">API Test - Error</h2>
        <p className="text-red-800 mb-4">Error: {error.message}</p>
        <button 
          onClick={refetch}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">API Test - Success!</h2>
      <p className="mb-4">Total courses fetched: {courses?.length || 0}</p>
      
      <div className="space-y-4">
        {courses && courses.length > 0 ? (
          courses.slice(0, 3).map((course) => (
            <div key={course.id} className="border p-4 rounded">
              <h3 className="font-semibold">{course.courseName}</h3>
              <p className="text-sm text-gray-600">ID: {course.id}</p>
              <p className="text-sm text-gray-600">Instructor: {course.instructorId}</p>
              <p className="text-sm text-gray-600">Level: {course.level}</p>
              <p className="text-sm text-gray-600">Rating: {course.rating}</p>
              <p className="text-sm text-gray-600">Students: {course.students}</p>
            </div>
          ))
        ) : (
          <p className="text-gray-500">No courses found</p>
        )}
      </div>
      
      <button 
        onClick={refetch}
        className="mt-4 bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
      >
        Refresh Data
      </button>
    </div>
  );
};

export default ApiTest; 