import React from 'react';
import { useParams } from 'react-router-dom';
import CoursePayment from '../components/CoursePayment';
import useSelectedCourse from '../hooks/useSelectedCourse';
import { useCourseById } from '../hooks/useCourseApi';

function CoursePaymentWrapper() {
  const { id } = useParams();
  const [selectedCourse] = useSelectedCourse();
  const { data: apiCourse } = useCourseById(id);
  const course = selectedCourse?.id === id ? selectedCourse : apiCourse;
  if (!course) return <div className="text-center p-6 text-gray-700">Course not found</div>;
  return <CoursePayment course={course} />;
}

export default CoursePaymentWrapper; 