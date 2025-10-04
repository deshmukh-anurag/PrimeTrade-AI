import api from './api.js';

class PostService {
  // Get all posts
  async getPosts(params = {}) {
    try {
      const queryParams = new URLSearchParams();
      
      // Add pagination parameters
      if (params.page) queryParams.append('page', params.page);
      if (params.limit) queryParams.append('limit', params.limit);
      
      // Add filter parameters
      if (params.author) queryParams.append('author', params.author);
      if (params.tags) queryParams.append('tags', params.tags);
      if (params.search) queryParams.append('search', params.search);
      
      const queryString = queryParams.toString();
      const url = queryString ? `/posts?${queryString}` : '/posts';
      
      const response = await api.get(url);
      return response;
    } catch (error) {
      throw error;
    }
  }

  // Get single post
  async getPost(postId) {
    try {
      const response = await api.get(`/posts/${postId}`);
      return response;
    } catch (error) {
      throw error;
    }
  }

  // Create new post
  async createPost(postData) {
    try {
      const response = await api.post('/posts', postData);
      return response;
    } catch (error) {
      throw error;
    }
  }

  // Update post
  async updatePost(postId, postData) {
    try {
      const response = await api.put(`/posts/${postId}`, postData);
      return response;
    } catch (error) {
      throw error;
    }
  }

  // Delete post
  async deletePost(postId) {
    try {
      const response = await api.delete(`/posts/${postId}`);
      return response;
    } catch (error) {
      throw error;
    }
  }

  // Get current user's posts
  async getMyPosts(params = {}) {
    try {
      const queryParams = new URLSearchParams();
      
      if (params.page) queryParams.append('page', params.page);
      if (params.limit) queryParams.append('limit', params.limit);
      
      const queryString = queryParams.toString();
      const url = queryString ? `/posts/user/my-posts?${queryString}` : '/posts/user/my-posts';
      
      const response = await api.get(url);
      return response;
    } catch (error) {
      throw error;
    }
  }

  // Like/Unlike post
  async toggleLike(postId) {
    try {
      const response = await api.put(`/posts/${postId}/like`);
      return response;
    } catch (error) {
      throw error;
    }
  }

  // Add comment to post
  async addComment(postId, commentText) {
    try {
      const response = await api.post(`/posts/${postId}/comments`, {
        text: commentText
      });
      return response;
    } catch (error) {
      throw error;
    }
  }

  // Delete comment
  async deleteComment(postId, commentId) {
    try {
      const response = await api.delete(`/posts/${postId}/comments/${commentId}`);
      return response;
    } catch (error) {
      throw error;
    }
  }

  // Search posts
  async searchPosts(searchTerm, options = {}) {
    try {
      const params = {
        search: searchTerm,
        limit: options.limit || 10,
        page: options.page || 1,
        ...options
      };
      
      return await this.getPosts(params);
    } catch (error) {
      throw error;
    }
  }

  // Get posts by author
  async getPostsByAuthor(authorUsername, options = {}) {
    try {
      const params = {
        author: authorUsername,
        limit: options.limit || 10,
        page: options.page || 1,
        ...options
      };
      
      return await this.getPosts(params);
    } catch (error) {
      throw error;
    }
  }

  // Get posts by tags
  async getPostsByTags(tags, options = {}) {
    try {
      const tagString = Array.isArray(tags) ? tags.join(',') : tags;
      const params = {
        tags: tagString,
        limit: options.limit || 10,
        page: options.page || 1,
        ...options
      };
      
      return await this.getPosts(params);
    } catch (error) {
      throw error;
    }
  }

  // Get trending posts (posts with most likes/comments)
  async getTrendingPosts(options = {}) {
    try {
      // For now, just get recent posts - can be enhanced later
      const params = {
        limit: options.limit || 10,
        page: options.page || 1,
        ...options
      };
      
      return await this.getPosts(params);
    } catch (error) {
      throw error;
    }
  }

  // Validate post data before submission
  validatePostData(postData) {
    const errors = [];
    
    if (!postData.title || postData.title.trim().length === 0) {
      errors.push('Title is required');
    } else if (postData.title.length > 200) {
      errors.push('Title must be less than 200 characters');
    }
    
    if (!postData.content || postData.content.trim().length === 0) {
      errors.push('Content is required');
    } else if (postData.content.length > 5000) {
      errors.push('Content must be less than 5000 characters');
    }
    
    if (postData.tags && Array.isArray(postData.tags)) {
      postData.tags.forEach(tag => {
        if (tag.length > 30) {
          errors.push('Each tag must be less than 30 characters');
        }
      });
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Format post data for display
  formatPostData(post) {
    return {
      ...post,
      createdAt: new Date(post.createdAt).toLocaleDateString(),
      updatedAt: post.updatedAt ? new Date(post.updatedAt).toLocaleDateString() : null,
      likesCount: post.likes ? post.likes.length : 0,
      commentsCount: post.comments ? post.comments.length : 0,
    };
  }
}

// Export singleton instance
export default new PostService();