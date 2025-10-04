import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import postService from "../services/postService";
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const CreatePost = ({ onPostCreated }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    image: '',
    tags: []
  });
  const [tagInput, setTagInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleTagInput = (e) => {
    setTagInput(e.target.value);
  };

  const addTag = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const tag = tagInput.trim();
      if (tag && !formData.tags.includes(tag) && formData.tags.length < 5) {
        setFormData(prev => ({
          ...prev,
          tags: [...prev.tags, tag]
        }));
        setTagInput('');
      }
    }
  };

  const removeTag = (tagToRemove) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    } else if (formData.title.length > 200) {
      newErrors.title = 'Title must be less than 200 characters';
    }

    if (!formData.content.trim()) {
      newErrors.content = 'Content is required';
    } else if (formData.content.length > 5000) {
      newErrors.content = 'Content must be less than 5000 characters';
    }

    if (formData.image && !isValidUrl(formData.image)) {
      newErrors.image = 'Please enter a valid image URL';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidUrl = (string) => {
    try {
      new URL(string);
      return true;
    } catch (_) {
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const postData = {
        title: formData.title.trim(),
        content: formData.content.trim(),
        ...(formData.image && { image: formData.image.trim() }),
        tags: formData.tags
      };

      const response = await postService.createPost(postData);

      if (response.success) {
        toast.success('Post created successfully!');
        
        // Reset form
        setFormData({
          title: '',
          content: '',
          image: '',
          tags: []
        });
        setTagInput('');
        setErrors({});

        // Call callback if provided (to refresh post list)
        if (onPostCreated) {
          onPostCreated(response.post);
        }

        // Navigate back to home/posts view
        navigate('/dashboard');
      }
    } catch (error) {
      console.error('Error creating post:', error);
      // Error handling is done by the API interceptor
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      content: '',
      image: '',
      tags: []
    });
    setTagInput('');
    setErrors({});
  };

  return (
    <div className="create-post-container">
      <div className="card">
        <div className="card-header">
          <h4 className="mb-0">Create New Post</h4>
          <small className="text-muted">Share your thoughts with the community</small>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            {/* Post Title */}
            <div className="mb-3">
              <label htmlFor="title" className="form-label">
                Post Title <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                className={`form-control ${errors.title ? 'is-invalid' : ''}`}
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="What's on your mind?"
                maxLength={200}
              />
              {errors.title && <div className="invalid-feedback">{errors.title}</div>}
              <div className="form-text">
                {formData.title.length}/200 characters
              </div>
            </div>

            {/* Post Content */}
            <div className="mb-3">
              <label htmlFor="content" className="form-label">
                Content <span className="text-danger">*</span>
              </label>
              <textarea
                className={`form-control ${errors.content ? 'is-invalid' : ''}`}
                id="content"
                name="content"
                value={formData.content}
                onChange={handleChange}
                rows="6"
                placeholder="Tell us more about it..."
                maxLength={5000}
              />
              {errors.content && <div className="invalid-feedback">{errors.content}</div>}
              <div className="form-text">
                {formData.content.length}/5000 characters
              </div>
            </div>

            {/* Image URL */}
            <div className="mb-3">
              <label htmlFor="image" className="form-label">
                Image URL (Optional)
              </label>
              <input
                type="url"
                className={`form-control ${errors.image ? 'is-invalid' : ''}`}
                id="image"
                name="image"
                value={formData.image}
                onChange={handleChange}
                placeholder="https://example.com/image.jpg"
              />
              {errors.image && <div className="invalid-feedback">{errors.image}</div>}
            </div>

            {/* Tags */}
            <div className="mb-3">
              <label htmlFor="tags" className="form-label">
                Tags (Optional)
              </label>
              <input
                type="text"
                className="form-control"
                id="tags"
                value={tagInput}
                onChange={handleTagInput}
                onKeyDown={addTag}
                placeholder="Type a tag and press Enter or Space (max 5 tags)"
                disabled={formData.tags.length >= 5}
              />
              <div className="form-text">
                Press Enter or Space to add a tag. Maximum 5 tags allowed.
              </div>
              
              {/* Display tags */}
              {formData.tags.length > 0 && (
                <div className="mt-2">
                  {formData.tags.map((tag, index) => (
                    <span key={index} className="badge bg-primary me-2 mb-2">
                      #{tag}
                      <button
                        type="button"
                        className="btn-close btn-close-white ms-2"
                        style={{ fontSize: '0.7rem' }}
                        onClick={() => removeTag(tag)}
                      ></button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Form Actions */}
            <div className="d-flex justify-content-between">
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={resetForm}
                disabled={isLoading}
              >
                Reset
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    Creating...
                  </>
                ) : (
                  'Create Post'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreatePost;
