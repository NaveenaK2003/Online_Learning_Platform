import React, { useState } from "react";
import { toast } from "react-toastify";
import { MessageSquare, ThumbsUp } from "lucide-react";
import { discussionApi } from "../services/discussionApi";
import "react-toastify/dist/ReactToastify.css";

const UpvoteReply = ({ thread, setThreads, currentUser, courseId, onRefresh }) => {
  const [showReplyBox, setShowReplyBox] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleUpvote = async () => {
  try {
    setLoading(true);

    const updatedThread = await discussionApi.upvoteDiscussion(thread.id, 23); // or currentUser.userId

    setThreads((prev) =>
      prev.map((t) =>
        t.id === thread.id ? updatedThread : t
      )
    );

    toast.success("Upvoted successfully!");
  } catch (error) {
    console.error('Error upvoting:', error);
    // Try to detect duplicate upvote from error message or backend error
    let msg = error?.message?.toLowerCase() || '';
    // If error has a status property (from fetch), check for 409 Conflict
    if (error.status === 409) {
      toast.error('You have already upvoted this post');
    } else if (
      msg.includes('already upvoted') ||
      msg.includes('user has already upvoted') ||
      msg.includes('illegalstateexception')
    ) {
      toast.error('You have already upvoted this post');
    } else {
      toast.error('Failed to upvote');
    }
  } finally {
    setLoading(false);
  }
};


  const addReply = async (text, parentId = null) => {
    if (!text.trim()) {
      toast.warn("Please enter your reply.");
      return;
    }

    try {
      setLoading(true);
      const comment = {
        replyId: Date.now().toString(),
        userId: currentUser,
        content: text,
        repliedAt: new Date().toISOString()
      };

      let updatedThread;
      if (parentId) {
        // Add nested reply
        updatedThread = await discussionApi.addNestedReply(thread.id, parentId, comment);
      } else {
        // Add top-level comment
        updatedThread = await discussionApi.addComment(thread.id, comment);
      }

      setThreads((prev) =>
        prev.map((t) =>
          t.id === thread.id ? updatedThread : t
        )
      );
      toast.success("💬 Reply posted!");
    } catch (error) {
      console.error('Error adding reply:', error);
      toast.error('Failed to post reply');
    } finally {
      setLoading(false);
    }
  };

  const ReplyInput = ({ parentId = null, onDone }) => {
    const [text, setText] = useState("");

    const handlePost = async () => {
      if (!text.trim()) {
        toast.warn("✏️ Please enter your reply.");
        return;
      }
      await addReply(text, parentId);
      setText("");
      if (onDone) onDone();
    };

    const handleKeyPress = (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handlePost();
      }
    };

    return (
      <div className="mt-2 flex gap-2 ml-6">
        <textarea
          placeholder="Write a reply..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyPress={handleKeyPress}
          className="flex-1 border p-1 rounded bg-[#F5F5F5]"
          disabled={loading}
        />
        <button
          onClick={handlePost}
          className="bg-[#333A2F] text-white px-3 py-1 rounded disabled:opacity-50"
          disabled={loading}
        >
          {loading ? "Posting..." : "Post"}
        </button>
      </div>
    );
  };

  const RenderReplies = ({ replies }) => {
    if (!replies || replies.length === 0) return null;

    return replies.map((reply) => (
      <Reply key={reply.replyId} reply={reply} />
    ));
  };

  const Reply = ({ reply }) => {
    const [showNestedInput, setShowNestedInput] = useState(false);

    const formatDate = (dateString) => {
      if (!dateString) return "Just now";
      const date = new Date(dateString);
      return date.toLocaleString();
    };

    return (
      <div className="ml-4 mt-3 border-l-[2px] border-gray-300 pl-4">
        <div className="text-sm text-gray-700">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-semibold">@{reply.userId}</span>
            <span className="text-xs text-gray-500">{formatDate(reply.repliedAt)}</span>
          </div>
          <div className="ml-1">{reply.content}</div>
          <button
            onClick={() => setShowNestedInput(!showNestedInput)}
            className="text-sm text-blue-600 hover:underline mt-1"
            disabled={loading}
          >
            ↪ Reply
          </button>
          {showNestedInput && (
            <ReplyInput parentId={reply.replyId} onDone={() => setShowNestedInput(false)} />
          )}
          {reply.nestedReplies?.length > 0 && (
            <RenderReplies replies={reply.nestedReplies} />
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="mt-4">
      <button
        onClick={handleUpvote}
        className="text-green-600 font-semibold hover:underline mb-2 flex items-center gap-1 disabled:opacity-50"
        disabled={loading}
      >
        <ThumbsUp className="w-4 h-4" /> Upvote ({thread.upvoteCount || 0})
      </button>

      <button
        onClick={() => setShowReplyBox(!showReplyBox)}
        className="text-blue-600 ml-4 hover:text-blue-800 disabled:opacity-50"
        title="Reply"
        disabled={loading}
      >
        <span className="flex items-center gap-1">
          <MessageSquare size={18} />
          Reply
        </span>
      </button>

      {showReplyBox && <ReplyInput onDone={() => setShowReplyBox(false)} />}

      {thread.replies?.length > 0 && (
        <div className="mt-3 ml-4 border-l-2 border-gray-300 pl-4">
          <h4 className="text-sm font-semibold mb-1 text-gray-600">Replies:</h4>
          <RenderReplies replies={thread.replies} />
        </div>
      )}
    </div>
  );
};

export default UpvoteReply;
