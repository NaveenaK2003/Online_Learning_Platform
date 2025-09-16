import React, { useState } from "react";
import UpvoteReply from "./ReplySystem";
import ReportFlag from "./ReportFlag";
import { FileText, Link as LinkIcon, Trash2 } from 'lucide-react';
import { discussionApi } from "../services/discussionApi";
import "react-toastify/dist/ReactToastify.css";
import Swal from "sweetalert2";

const ThreadList = ({ threads, setThreads, currentUser, courseId, onRefresh }) => {
  const [selectedImage, setSelectedImage] = useState(null);

  const handleDelete = async (discussionId) => {
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await discussionApi.deleteDiscussion(discussionId);
          setThreads((prev) => prev.filter((thread) => thread.id !== discussionId));
          Swal.fire("Deleted!", "Your discussion has been deleted.", "success");
        } catch (error) {
          Swal.fire("Error!", "Failed to delete discussion.", "error");
        }
      }
    });
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Just now";
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  return (
    <div>
      {threads.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-gray-500 text-lg">No discussions found for this course.</p>
          <p className="text-gray-400 text-sm mt-2">Be the first to start a discussion!</p>
        </div>
      ) : (
        threads.map((thread) => (
          <div
            key={thread.id}
            className="bg-white rounded-lg shadow-md border p-5 mb-6 transition-all hover:shadow-xl"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-blue-500 text-white flex items-center justify-center rounded-full font-bold">
                  {(
                    (thread.userName || thread.username || thread.user?.name || thread.user?.username || thread.userId || 'U')
                      .toString()
                      .trim()
                  )[0]?.toUpperCase() || "U"}
                </div>
                <div>
                  <h3 className="text-xl font-bold">{thread.title}</h3>
                  <p className="text-sm text-gray-500">
                    by {thread.userName || thread.username || thread.user?.name || thread.user?.username || thread.userId} • {formatDate(thread.createdAt)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {thread.tag && (
                  <span className="text-sm bg-gray-200 px-2 py-1 rounded-full">
                    #{thread.tag}
                  </span>
                )}
                {currentUser === (thread.userId || thread.user?.id || thread.user?.userId) && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleDelete(thread.id)}
                      className="text-red-500 hover:text-red-700 p-1"
                      title="Delete post"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div
              className="text-gray-800 mb-3"
              dangerouslySetInnerHTML={{ __html: thread.description }}
            />

            {/* Uploaded Content */}
            {thread.image && (
              <img
                src={thread.image}
                alt="uploaded"
                className="rounded max-h-64 mb-2 cursor-pointer"
                onClick={() => setSelectedImage(thread.image)} // Open image in the current page
              />
            )}
            {thread.pdfUrl && (
              <a
                href={`${thread.pdfUrl}?fl_attachment=false`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 underline mb-1 block flex items-center gap-1"
              >
                <FileText className="w-4 h-4" /> View PDF
              </a>
            )}
            {thread.referenceLink && (
              <a
                href={thread.referenceLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-purple-600 underline block flex items-center gap-1"
              >
                <LinkIcon className="w-4 h-4" /> Reference Link
              </a>
            )}

            <UpvoteReply
              thread={thread}
              setThreads={setThreads}
              currentUser={currentUser}
              courseId={courseId}
              onRefresh={onRefresh}
            />
            <ReportFlag
              thread={thread}
              setThreads={setThreads}
              currentUser={currentUser}
              courseId={courseId}
            />

            {selectedImage && (
              <div
                className="fixed inset-0 backdrop-blur-sm bg-opacity-40 flex items-center justify-center z-[100]"
                onClick={() => setSelectedImage(null)}
              >
                <div
                  className="bg-[#EBEDDF] border border-[#333A2F] p-6 rounded-lg w-full max-w-2xl shadow-xl max-h-[90vh] overflow-y-auto"
                  onClick={(e) => e.stopPropagation()} // Prevent closing when clicking on the image
                >
                  <img
                    src={selectedImage}
                    alt="Preview"
                    className="w-full h-auto rounded"
                  />
                  <button
                    className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500 cursor-pointer mt-4"
                    onClick={() => setSelectedImage(null)}
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
};

export default ThreadList;
