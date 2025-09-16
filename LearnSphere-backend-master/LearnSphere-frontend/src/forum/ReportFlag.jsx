import React, { useState, useRef, useEffect } from "react";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import { toast, ToastContainer } from "react-toastify";
import { flagApi } from "../services/discussionApi";
import "react-toastify/dist/ReactToastify.css";
import { Flag } from 'lucide-react'

const ReportFlag = ({ thread, setThreads, currentUser, courseId }) => {
  const [showOptions, setShowOptions] = useState(false);
  const [customReason, setCustomReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [isFlagged, setIsFlagged] = useState(false);
  const dropdownRef = useRef();

  // Check if user has already flagged this post
  useEffect(() => {
    const checkIfFlagged = async () => {
      try {
        const flags = await flagApi.getFlagsByDiscussionId(thread.id);
        const userFlagged = flags.some(flag => flag.userId === (currentUser.userId || currentUser));
        setIsFlagged(userFlagged);
      } catch (error) {
        console.error('Error checking flag status:', error);
      }
    };

    if (thread.id && currentUser) {
      checkIfFlagged();
    }
  }, [thread.id, currentUser]);

  // Flag the post
  const handleFlag = async (type) => {
    const finalType = type === "Other" && customReason ? customReason : type;

    try {
      setLoading(true);
      const flagData = {
        reason: finalType
      };

      await flagApi.createFlag(currentUser.userId || currentUser, courseId, thread.id, flagData);

      // Update the thread's flag count locally
      setThreads((prev) =>
        prev.map((t) =>
          t.id === thread.id ? { ...t, flagCount: (t.flagCount || 0) + 1 } : t
        )
      );

      setIsFlagged(true);
      setShowOptions(false);
      setCustomReason("");

      toast.success(`🚩 Post flagged as '${finalType}'`, {
        position: "top-right",
        autoClose: 2500,
      });
    } catch (error) {
      console.error('Error flagging post:', error);
      if (error.message.includes('already flagged')) {
        toast.error('You have already flagged this post');
      } else {
        toast.error('Failed to flag post');
      }
    } finally {
      setLoading(false);
    }
  };

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowOptions(false);
        setCustomReason("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="mt-4 relative" ref={dropdownRef}>
      <ToastContainer />

      <button
        onClick={() => !isFlagged && setShowOptions(!showOptions)}
        className={`text-red-500 underline font-semibold transition-all duration-200 ${isFlagged ? "opacity-60 cursor-not-allowed" : "hover:text-red-700"
          }`}
        disabled={isFlagged || loading}
        aria-haspopup="true"
        aria-expanded={showOptions}
      >
        <Flag className="w-4 h-4 inline mr-1" />
        {isFlagged ? `Flagged (${thread.flagCount || 0} flags)` : "Report Post"}
      </button>

      {showOptions && (
        <div className="absolute bg-white shadow-xl border rounded-md mt-2 z-20 w-64 animate-fade-in">
          {["Spam", "Misinformation", "Off-topic", "Other"].map((type) => (
            <button
              key={type}
              onClick={() => type !== "Other" ? handleFlag(type) : null}
              className="block w-full px-4 py-2 text-left text-sm hover:bg-gray-100 disabled:opacity-50"
              disabled={loading}
            >
              {type}
            </button>
          ))}

          {/* CKEditor for "Other" reason */}
          <div className="px-4 py-2 border-t mt-2">
            <label className="text-sm font-semibold mb-1 block">Other reason:</label>
            <CKEditor
              editor={ClassicEditor}
              data={customReason}
              onChange={(event, editor) => {
                const data = editor.getData();
                setCustomReason(data);
              }}
              disabled={isFlagged || loading}
            />
            <button
              className="mt-2 text-xs text-blue-600 hover:underline disabled:opacity-50"
              onClick={() => handleFlag("Other")}
              disabled={!customReason.trim() || loading}
            >
              {loading ? 'Submitting...' : 'Submit Custom Reason'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportFlag; 