import { useState, useEffect, useCallback } from 'react';
import { discussionApiService, flagApiService } from '../services/discussionApi';
import { toast } from 'react-toastify';

export const useDiscussionApi = () => {
  const [discussions, setDiscussions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch all discussions
  const fetchDiscussions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // First check if the service is running
      try {
        await discussionApiService.healthCheck();
    
      } catch (healthError) {
        console.error('Discussion service health check failed:', healthError);
        setError('Discussion service is not available');
        setLoading(false);
        return;
      }
      
      const data = await discussionApiService.getAllDiscussions();
      setDiscussions(data);
    } catch (err) {
      setError(err.message);
      toast.error('Failed to fetch discussions');
    } finally {
      setLoading(false);
    }
  }, []);

  // Create new discussion
  const createDiscussion = useCallback(async (userId, courseId, postData) => {
    setLoading(true);
    setError(null);
    try {
      const newDiscussion = await discussionApiService.createDiscussion(userId, courseId, postData);
      setDiscussions(prev => [newDiscussion, ...prev]);
      toast.success('Discussion created successfully!');
      return newDiscussion;
    } catch (err) {
      setError(err.message);
      toast.error('Failed to create discussion');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Update discussion (add comment)
  const updateDiscussion = useCallback(async (discussionId, comment) => {
    setLoading(true);
    setError(null);
    try {
      const updatedDiscussion = await discussionApiService.updateDiscussion(discussionId, comment);
      setDiscussions(prev => 
        prev.map(discussion => 
          discussion.id === discussionId ? updatedDiscussion : discussion
        )
      );
      toast.success('Comment added successfully!');
      return updatedDiscussion;
    } catch (err) {
      setError(err.message);
      toast.error('Failed to add comment');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Add nested reply
  const addNestedReply = useCallback(async (discussionId, parentReplyId, nestedReply) => {
    setLoading(true);
    setError(null);
    try {
      const updatedDiscussion = await discussionApiService.addNestedReply(discussionId, parentReplyId, nestedReply);
      setDiscussions(prev => 
        prev.map(discussion => 
          discussion.id === discussionId ? updatedDiscussion : discussion
        )
      );
      toast.success('Reply added successfully!');
      return updatedDiscussion;
    } catch (err) {
      setError(err.message);
      toast.error('Failed to add reply');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Upvote discussion
  const upvoteDiscussion = useCallback(async (discussionId) => {
    setLoading(true);
    setError(null);
    try {
      const updatedDiscussion = await discussionApiService.upvoteDiscussion(discussionId);
      setDiscussions(prev => 
        prev.map(discussion => 
          discussion.id === discussionId ? updatedDiscussion : discussion
        )
      );
      toast.success('Discussion upvoted!');
      return updatedDiscussion;
    } catch (err) {
      setError(err.message);
      toast.error('Failed to upvote discussion');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Delete discussion
  const deleteDiscussion = useCallback(async (discussionId) => {
    setLoading(true);
    setError(null);
    try {
      await discussionApiService.deleteDiscussion(discussionId);
      setDiscussions(prev => prev.filter(discussion => discussion.id !== discussionId));
      toast.success('Discussion deleted successfully!');
    } catch (err) {
      setError(err.message);
      toast.error('Failed to delete discussion');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Create flag
  const createFlag = useCallback(async (userId, courseId, discussionId, flagData) => {
    setLoading(true);
    setError(null);
    try {
      const flag = await flagApiService.createFlag(userId, courseId, discussionId, flagData);
      toast.success('Post flagged successfully!');
      return flag;
    } catch (err) {
      setError(err.message);
      toast.error('Failed to flag post');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get flags by discussion
  const getFlagsByDiscussion = useCallback(async (discussionId) => {
    try {
      const flags = await flagApiService.getFlagsByDiscussionId(discussionId);
      return flags;
    } catch (err) {
      console.error('Failed to fetch flags:', err);
      return [];
    }
  }, []);

  // Get flagged discussions by user
  const getFlaggedDiscussionsByUser = useCallback(async (userId) => {
    try {
      const flaggedDiscussions = await flagApiService.getFlaggedDiscussionsByUser(userId);
      return flaggedDiscussions;
    } catch (err) {
      console.error('Failed to fetch flagged discussions:', err);
      return [];
    }
  }, []);

  // Load discussions on mount
  useEffect(() => {
    fetchDiscussions();
  }, [fetchDiscussions]);

  return {
    discussions,
    loading,
    error,
    fetchDiscussions,
    createDiscussion,
    updateDiscussion,
    addNestedReply,
    upvoteDiscussion,
    deleteDiscussion,
    createFlag,
    getFlagsByDiscussion,
    getFlaggedDiscussionsByUser,
  };
}; 