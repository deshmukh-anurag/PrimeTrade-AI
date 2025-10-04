import { useState, useEffect } from 'react';
import Post from './Post';
import { useAuth } from '../context/AuthContext';
import postService from '../services/postService';
import { LoadingSpinner, ErrorMessage, EmptyState, CardSkeleton } from './UIComponents';
import { FaFileAlt } from 'react-icons/fa';
import { toast } from 'react-toastify';

const PostList = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [totalPosts, setTotalPosts] = useState(0);

  // Fetch posts
  const fetchPosts = async (pageNumber = 1, append = false) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await postService.getPosts({
        page: pageNumber,
        limit: 10
      });

      if (response.success) {
        const newPosts = response.posts || [];
        
        if (append) {
          setPosts(prev => [...prev, ...newPosts]);
        } else {
          setPosts(newPosts);
        }
        
        setTotalPosts(response.total || 0);
        setHasMore(pageNumber < (response.pages || 1));
      } else {
        setError('Failed to fetch posts');
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch posts');
      console.error('Error fetching posts:', err);
    } finally {
      setLoading(false);
    }
  };

  // Load initial posts
  useEffect(() => {
    fetchPosts(1, false);
  }, []);

  // Load more posts
  const loadMorePosts = () => {
    if (!loading && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchPosts(nextPage, true);
    }
  };

  // Refresh posts
  const refreshPosts = () => {
    setPage(1);
    fetchPosts(1, false);
  };

  // Handle post update (like, comment, etc.)
  const handlePostUpdate = (updatedPost) => {
    setPosts(prev => prev.map(post => 
      post._id === updatedPost._id ? updatedPost : post
    ));
  };

  // Handle post delete
  const handlePostDelete = (deletedPostId) => {
    setPosts(prev => prev.filter(post => post._id !== deletedPostId));
    setTotalPosts(prev => prev - 1);
    toast.success('Post deleted successfully');
  };

  if (loading && posts.length === 0) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '200px' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading posts...</span>
        </div>
      </div>
    );
  }

  if (error && posts.length === 0) {
    return (
      <div className="alert alert-danger text-center" role="alert">
        <h4>Error Loading Posts</h4>
        <p>{error}</p>
        <button className="btn btn-primary" onClick={refreshPosts}>
          Try Again
        </button>
      </div>
    );
  }

  if (!loading && posts.length === 0) {
    return (
      <div className="text-center py-5">
        <h3 className="text-muted">No Posts Yet</h3>
        <p className="text-muted">Be the first to create a post!</p>
        <button className="btn btn-primary" onClick={refreshPosts}>
          Refresh
        </button>
      </div>
    );
  }

  return (
    <div className="post-list">
      {/* Posts count */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5 className="mb-0">
          {totalPosts > 0 ? `${totalPosts} Posts` : 'Posts'}
        </h5>
        <button 
          className="btn btn-outline-primary btn-sm" 
          onClick={refreshPosts}
          disabled={loading}
        >
          <i className="fas fa-sync-alt"></i> Refresh
        </button>
      </div>

      {/* Posts */}
      {posts.map((post) => (
        <Post 
          key={post._id} 
          post={post} 
          onUpdate={handlePostUpdate}
          onDelete={handlePostDelete}
        />
      ))}

      {/* Load more button */}
      {hasMore && (
        <div className="text-center mt-4">
          <button 
            className="btn btn-outline-primary" 
            onClick={loadMorePosts}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                Loading...
              </>
            ) : (
              'Load More Posts'
            )}
          </button>
        </div>
      )}

      {/* End of posts message */}
      {!hasMore && posts.length > 0 && (
        <div className="text-center mt-4 text-muted">
          <p>You've reached the end of the posts!</p>
        </div>
      )}
    </div>
  );
};

export default PostList;
