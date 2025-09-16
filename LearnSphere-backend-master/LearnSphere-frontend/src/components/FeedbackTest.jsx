"use client"

import React, { useState } from 'react'
import CourseFeedbackForm from '../dashboard/components/CourseFeedbackForm'
import FeedbackDisplay from '../dashboard/components/FeedbackDisplay'
import EnrollmentApiService from '../services/enrollmentApi'

export default function FeedbackTest() {
  const [showForm, setShowForm] = useState(false)
  const [showDisplay, setShowDisplay] = useState(false)
  const [currentFeedback, setCurrentFeedback] = useState(null)
  const [enrollmentId, setEnrollmentId] = useState('1') // Test enrollment ID

  const handleFeedbackSubmit = (feedbackData, apiResponse) => {

    setCurrentFeedback(apiResponse.enrollment)
    setShowForm(false)
    setShowDisplay(true)
  }

  const handleFeedbackEdit = () => {
    setShowForm(true)
    setShowDisplay(false)
  }

  const handleFeedbackDelete = () => {
    setCurrentFeedback(null)
    setShowDisplay(false)
  }

  const handleFeedbackCancel = () => {
    setShowForm(false)
    if (currentFeedback) {
      setShowDisplay(true)
    }
  }

  const testSubmitFeedback = async () => {
    try {
      const response = await EnrollmentApiService.submitFeedback(enrollmentId, 5, "Excellent course!")

      setCurrentFeedback(response.enrollment)
      setShowDisplay(true)
    } catch (error) {
      console.error('Test feedback error:', error)
    }
  }

  const testGetFeedback = async () => {
    try {
      const response = await EnrollmentApiService.getFeedback(enrollmentId)

      setCurrentFeedback(response.enrollment)
      setShowDisplay(true)
    } catch (error) {
      console.error('Test get feedback error:', error)
    }
  }

  return (
    <div className="p-8 space-y-4">
      <h1 className="text-2xl font-bold">Feedback System Test</h1>
      
      <div className="space-y-2">
        <button 
          onClick={() => setShowForm(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded"
        >
          Show Feedback Form
        </button>
        
        <button 
          onClick={testSubmitFeedback}
          className="px-4 py-2 bg-green-600 text-white rounded ml-2"
        >
          Test Submit Feedback
        </button>
        
        <button 
          onClick={testGetFeedback}
          className="px-4 py-2 bg-purple-600 text-white rounded ml-2"
        >
          Test Get Feedback
        </button>
      </div>

      {/* Feedback Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-[#333A2F]">Course Feedback</h2>
                <button
                  onClick={handleFeedbackCancel}
                  className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
                >
                  ×
                </button>
              </div>
              <CourseFeedbackForm 
                enrollmentId={enrollmentId}
                onSubmit={handleFeedbackSubmit} 
                onCancel={handleFeedbackCancel}
                isUpdate={false}
              />
            </div>
          </div>
        </div>
      )}

      {/* Feedback Display Modal */}
      {showDisplay && currentFeedback && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-[#333A2F]">Your Feedback</h2>
                <button
                  onClick={() => setShowDisplay(false)}
                  className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
                >
                  ×
                </button>
              </div>
              <FeedbackDisplay 
                enrollmentId={enrollmentId}
                feedback={currentFeedback}
                onEdit={handleFeedbackEdit}
                onDelete={handleFeedbackDelete}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
} 