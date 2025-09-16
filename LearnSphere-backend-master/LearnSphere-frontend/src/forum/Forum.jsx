import React, { useState, useEffect } from "react";
import ThreadList from "./ThreadList";
import { useNavigate, useParams } from "react-router-dom";
import UploadSection from "./UploadSection";
import { discussionApi } from "../services/discussionApi";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import { FaSyncAlt, FaPlusCircle } from "react-icons/fa";
import Swal from "sweetalert2";
import LoadingSpinner from "../components/LoadingSpinner";

const Forum = ({ courseId: propCourseId }) => {
  const { courseId: paramCourseId } = useParams();
  const courseId = paramCourseId || propCourseId;
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showPostForm, setShowPostForm] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tag, setTag] = useState("");
  const [uploadData, setUploadData] = useState({});
  const navigate = useNavigate();

  const currentUser = localStorage.getItem("userId") || "";
  const currentUserName = localStorage.getItem("username") || "User";

  useEffect(() => {
    if (courseId) {
      fetchDiscussions();
    } else {
      setLoading(false);
    }
  }, [courseId]);

  const fetchDiscussions = async () => {
    try {
      setLoading(true);
      const discussions = await discussionApi.getAllDiscussions(courseId);
      setThreads(discussions);
    } catch (error) {
      setThreads([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredThreads = threads.filter((t) =>
    [
      t.title,
      t.description,
      t.tag,
      // prefer a user name if available
      t.userName ||
        t.username ||
        (t.user && (t.user.name || t.user.username)) ||
        t.userId,
    ].some((field) => field?.toLowerCase().includes(search.toLowerCase()))
  );

  const handlePostSubmit = async () => {
    if (!title.trim() || !content.trim()) {
      toast.warn("Please fill in all required fields");
      return;
    }

    try {
      const postData = {
        title,
        description: content,
        tag,
        referenceLink: uploadData.link || null,
        image: uploadData.imageFile
          ? URL.createObjectURL(uploadData.imageFile)
          : null,
        // include userName to backend for persistence
        userName: currentUserName,
      };

      const imageFile = uploadData.imageFile || null;
      const pdfFile = uploadData.pdfFile || null;

      const newPost = await discussionApi.createDiscussion(
        currentUser,
        courseId,
        postData,
        imageFile,
        pdfFile
      );

      setThreads([newPost, ...threads]);
      setTitle("");
      setContent("");
      setTag("");
      setUploadData({});
      setShowPostForm(false);
      Swal.fire(
        "Posted!",
        "Your discussion has been posted successfully.",
        "success"
      );
    } catch (error) {
      Swal.fire("Error!", "Failed to post discussion.", "error");
    }
  };

  const handleRefresh = () => {
    fetchDiscussions();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading discussions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 text-[#333A2F] min-h-screen">
      {/* Search + Create Post Header */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-6 mb-10">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="🔍 Search title, content, tag, or author..."
          className="w-full sm:w-2/3 px-5 py-3 border border-[#333A2F] rounded-lg bg-white shadow-md focus:outline-none focus:ring-2 focus:ring-[#333A2F]"
        />

        <div className="flex gap-2">
          <button
            onClick={handleRefresh}
            className="refresh-button flex items-center gap-2 bg-gray-300 rounded px-4 py-2 shadow-md"
          >
            <FaSyncAlt className="text-blue-500" /> Refresh
          </button>
          <button
            onClick={() => setShowPostForm(true)}
            className="bg-[#EBEDDF] text-[#333A2F] text-lg px-5 py-3 rounded-lg hover:opacity-90 shadow-md cursor-pointer flex items-center gap-2"
          >
            <FaPlusCircle className="text-blue-500" /> Create Post
          </button>
        </div>
      </div>

      {/* Modal */}
      {/* Modal */}
      {showPostForm && (
        <div className="fixed inset-0 backdrop-blur-sm bg-opacity-40 flex items-center justify-center z-[100]">
          <div className="bg-[#EBEDDF] border border-[#333A2F] p-6 rounded-lg w-full max-w-2xl shadow-xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-5"> Create New Post</h2>

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter post title"
              className="w-full p-3 border border-[#333A2F] rounded mb-3 bg-white"
            />
            {/* CKEditor for rich text content */}
            <CKEditor
              editor={ClassicEditor}
              data={content}
              onChange={(event, editor) => setContent(editor.getData())}
            />
            <input
              type="text"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              placeholder="Enter tag (optional)"
              className="w-full mt-3 p-3 border border-[#333A2F] rounded bg-white"
            />

            <UploadSection
              uploadData={uploadData}
              setUploadData={setUploadData}
            />

            <div className="flex justify-end gap-3 mt-5">
              <button
                onClick={() => setShowPostForm(false)}
                className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handlePostSubmit}
                className="px-4 py-2 bg-[#333A2F] text-[#EBEDDF] rounded hover:opacity-90 cursor-pointer"
              >
                Post
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Thread List */}
      <ThreadList
        threads={filteredThreads}
        setThreads={setThreads}
        currentUser={currentUser}
        courseId={courseId}
        onRefresh={handleRefresh}
      />
    </div>
  );
};

export default Forum;
