import { useState } from "react";
import { AiFillDelete, AiFillHeart, AiOutlineHeart } from "react-icons/ai";
import { FaComment, FaUser, FaCalendarAlt } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import postService from "../services/postService";
import { toast } from 'react-toastify';

const Post = ({ post, onUpdate, onDelete }) => {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const [isLiked, setIsLiked] = useState(
    post.likes && user ? post.likes.some(like => like._id === user.id || like === user.id) : false
  );
  const [likesCount, setLikesCount] = useState(post.likes ? post.likes.length : 0);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [comments, setComments] = useState(post.comments || []);
  const [loading, setLoading] = useState(false);

  // Check if current user can delete this post
  const canDelete = () => {
    if (!isAuthenticated() || !user) return false;
    return user.id === post.author._id || user.id === post.author.id || isAdmin();
  };

  // Handle like/unlike
  const handleLike = async () => {
    if (!isAuthenticated()) {
      toast.error('Please login to like posts');
      return;
    }

    try {
      setLoading(true);
      const response = await postService.toggleLike(post._id);
      
      if (response.success) {
        setIsLiked(response.isLiked);
        setLikesCount(response.likesCount);
        
        // Update parent component
        if (onUpdate) {
          const updatedPost = {
            ...post,
            likes: response.isLiked 
              ? [...(post.likes || []), { _id: user.id }]
              : (post.likes || []).filter(like => like._id !== user.id && like !== user.id)
          };
          onUpdate(updatedPost);
        }
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle delete post
  const handleDelete = async () => {
    if (!canDelete()) return;

    const confirmDelete = window.confirm('Are you sure you want to delete this post?');
    if (!confirmDelete) return;

    try {
      setLoading(true);
      const response = await postService.deletePost(post._id);
      
      if (response.success && onDelete) {
        onDelete(post._id);
      }
    } catch (error) {
      console.error('Error deleting post:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle add comment
  const handleAddComment = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated()) {
      toast.error('Please login to comment');
      return;
    }

    if (!newComment.trim()) {
      toast.error('Please enter a comment');
      return;
    }

    try {
      setLoading(true);
      const response = await postService.addComment(post._id, newComment.trim());
      
      if (response.success && response.comment) {
        setComments(prev => [response.comment, ...prev]);
        setNewComment('');
        toast.success('Comment added successfully');
        
        // Update parent component
        if (onUpdate) {
          const updatedPost = {
            ...post,
            comments: [response.comment, ...comments]
          };
          onUpdate(updatedPost);
        }
      }
    } catch (error) {
      console.error('Error adding comment:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle delete comment
  const handleDeleteComment = async (commentId) => {
    try {
      const response = await postService.deleteComment(post._id, commentId);
      
      if (response.success) {
        setComments(prev => prev.filter(comment => comment._id !== commentId));
        toast.success('Comment deleted successfully');
        
        // Update parent component
        if (onUpdate) {
          const updatedPost = {
            ...post,
            comments: comments.filter(comment => comment._id !== commentId)
          };
          onUpdate(updatedPost);
        }
      }
    } catch (error) {
      console.error('Error deleting comment:', error);
    }
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="card post-card mb-4" style={{ maxWidth: "100%" }}>
      {/* Post Header */}
      <div className="card-header d-flex justify-content-between align-items-start">
        <div className="d-flex align-items-center">
          <div className="me-3">
            {post.author.avatar ? (
              <img 
                src={post.author.avatar} 
                alt={post.author.username}
                className="rounded-circle"
                style={{ width: '40px', height: '40px', objectFit: 'cover' }}
              />
            ) : (
              <div 
                className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center"
                style={{ width: '40px', height: '40px' }}
              >
                <FaUser />
              </div>
            )}
          </div>
          <div>
            <h6 className="mb-0">
              {post.author.username}
              {post.author.role === 'admin' && (
                <span className="badge bg-warning text-dark ms-2">Admin</span>
              )}
            </h6>
            <small className="text-muted">
              <FaCalendarAlt className="me-1" />
              {formatDate(post.createdAt)}
              {post.updatedAt && post.updatedAt !== post.createdAt && (
                <span className="ms-2">(edited)</span>
              )}
            </small>
          </div>
        </div>
        
        {/* Delete button */}
        {canDelete() && (
          <button
            className="btn btn-outline-danger btn-sm"
            onClick={handleDelete}
            disabled={loading}
            title="Delete post"
          >
            <AiFillDelete />
          </button>
        )}
      </div>

      <div className="card-body">
        {/* Post Title */}
        <h5 className="card-title">{post.title}</h5>
        
        {/* Post Content */}
        <p className="card-text">{post.content}</p>
        
        {/* Post Image */}
        {post.image && (
          <div className="mb-3">
            <img 
              src={post.image} 
              alt="Post image" 
              className="img-fluid rounded"
              style={{ maxHeight: '400px', width: '100%', objectFit: 'cover' }}
            />
          </div>
        )}
        
        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="mb-3">
            {post.tags.map((tag, index) => (
              <span key={index} className="badge bg-primary me-2 mb-1">
                #{tag}
              </span>
            ))}
          </div>
        )}
        
        {/* Post Stats */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <span className="text-muted">
              {likesCount} {likesCount === 1 ? 'like' : 'likes'}
            </span>
            <span className="text-muted ms-3">
              {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="d-flex gap-2 mb-3">
          <button
            className={`btn ${isLiked ? 'btn-danger' : 'btn-outline-danger'} btn-sm`}
            onClick={handleLike}
            disabled={loading || !isAuthenticated()}
          >
            {isLiked ? <AiFillHeart /> : <AiOutlineHeart />}
            {isLiked ? ' Liked' : ' Like'}
          </button>
          
          <button
            className="btn btn-outline-primary btn-sm"
            onClick={() => setShowComments(!showComments)}
          >
            <FaComment /> Comment
          </button>
        </div>

        {/* Comments Section */}
        {showComments && (
          <div className="comments-section">
            {/* Add Comment Form */}
            {isAuthenticated() && (
              <form onSubmit={handleAddComment} className="mb-3">
                <div className="input-group">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Write a comment..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    maxLength={500}
                  />
                  <button 
                    className="btn btn-primary" 
                    type="submit"
                    disabled={loading || !newComment.trim()}
                  >
                    Post
                  </button>
                </div>
              </form>
            )}

            {/* Comments List */}
            <div className="comments-list">
              {comments.length === 0 ? (
                <p className="text-muted text-center">No comments yet. Be the first to comment!</p>
              ) : (
                comments.map((comment) => (
                  <div key={comment._id} className="comment mb-3 p-3 bg-light rounded">
                    <div className="d-flex justify-content-between align-items-start">
                      <div className="flex-grow-1">
                        <div className="d-flex align-items-center mb-2">
                          <strong className="me-2">{comment.user.username}</strong>
                          <small className="text-muted">
                            {formatDate(comment.createdAt)}
                          </small>
                        </div>
                        <p className="mb-0">{comment.text}</p>
                      </div>
                      
                      {/* Delete comment button */}
                      {(user && (user.id === comment.user._id || isAdmin())) && (
                        <button
                          className="btn btn-outline-danger btn-sm ms-2"
                          onClick={() => handleDeleteComment(comment._id)}
                          title="Delete comment"
                        >
                          <AiFillDelete size={12} />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Post;
