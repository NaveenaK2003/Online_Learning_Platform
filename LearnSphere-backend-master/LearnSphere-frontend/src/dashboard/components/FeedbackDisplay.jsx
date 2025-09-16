"use client"

import React, { useState } from "react"
import EnrollmentApiService from "../../services/enrollmentApi"

// Star display component
const StarDisplay = ({ rating, size = "w-4 h-4" }) => {
  return (
    <div className="flex space-x-1">
      {[1, 2, 3, 4, 5].map((starIndex) => (
        <svg
          key={starIndex}
          className={`${size} ${starIndex <= rating ? 'text-yellow-400' : 'text-gray-300'}`}
          viewBox="0 0 24 24"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.27l-6.18 3.25L7 14.14l-5-4.87 7.91-1.01L12 2z" />
        </svg>
      ))}
    </div>
  )
}

export default function FeedbackDisplay({ enrollmentId, feedback, onEdit, onDelete, onRefresh, isNewSubmission = false }) {
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete your feedback? This action cannot be undone.')) {
      return
    }

    setIsDeleting(true)
    try {
      await EnrollmentApiService.deleteFeedback(enrollmentId)
      if (onDelete) {
        onDelete()
      } else if (onRefresh) {
        onRefresh()
      }
    } catch (error) {
      console.error('Error deleting feedback:', error)
      alert(`Error deleting feedback: ${error.message}`)
    } finally {
      setIsDeleting(false)
    }
  }

  if (!feedback) {
    return null
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
      {/* Success message for new submissions */}
      {isNewSubmission && (
        <div className="bg-green-50 border border-green-200 rounded-md p-4 mb-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-green-800">
                Feedback submitted successfully!
              </h3>
              <p className="mt-1 text-sm text-green-700">
                Thank you for your feedback. You can now download your certificate.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-800">Your Course Feedback</h3>
        <div className="flex space-x-2">
          <button
            onClick={() => onEdit && onEdit()}
            className="px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
          >
            Edit Feedback
          </button>
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="px-4 py-2 text-sm bg-red-600 text-white rounded hover:bg-red-700 transition-colors disabled:opacity-50"
          >
            {isDeleting ? 'Deleting...' : 'Delete Feedback'}
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {/* Rating Display */}
        <div className="flex items-center space-x-3">
          <span className="text-sm font-medium text-gray-700">Rating:</span>
          <StarDisplay rating={feedback.rating} />
          <span className="text-sm text-gray-600">({feedback.rating}/5)</span>
        </div>

        {/* Feedback Text */}
        <div>
          <span className="text-sm font-medium text-gray-700">Feedback:</span>
          <p className="mt-1 text-gray-800 bg-gray-50 p-3 rounded-md">
            {feedback.feedbackText}
          </p>
        </div>

        {/* Submission Date */}
        {feedback.feedbackDate && (
          <div className="text-sm text-gray-500">
            Submitted on: {formatDate(feedback.feedbackDate)}
          </div>
        )}
      </div>
    </div>
  )
} 