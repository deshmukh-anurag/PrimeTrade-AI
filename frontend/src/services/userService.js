import api from './api.js';

class UserService {
  // Get all users (Admin only)
  async getUsers(params = {}) {
    try {
      const queryParams = new URLSearchParams();
      
      // Add pagination parameters
      if (params.page) queryParams.append('page', params.page);
      if (params.limit) queryParams.append('limit', params.limit);
      
      // Add filter parameters
      if (params.role) queryParams.append('role', params.role);
      if (params.isActive !== undefined) queryParams.append('isActive', params.isActive);
      if (params.search) queryParams.append('search', params.search);
      
      const queryString = queryParams.toString();
      const url = queryString ? `/users?${queryString}` : '/users';
      
      const response = await api.get(url);
      return response;
    } catch (error) {
      throw error;
    }
  }

  // Get single user (Admin only)
  async getUser(userId) {
    try {
      const response = await api.get(`/users/${userId}`);
      return response;
    } catch (error) {
      throw error;
    }
  }

  // Update user (Admin only)
  async updateUser(userId, userData) {
    try {
      const response = await api.put(`/users/${userId}`, userData);
      return response;
    } catch (error) {
      throw error;
    }
  }

  // Delete user (Admin only)
  async deleteUser(userId) {
    try {
      const response = await api.delete(`/users/${userId}`);
      return response;
    } catch (error) {
      throw error;
    }
  }

  // Toggle user active status (Admin only)
  async toggleUserStatus(userId) {
    try {
      const response = await api.patch(`/users/${userId}/toggle-status`);
      return response;
    } catch (error) {
      throw error;
    }
  }

  // Get user statistics (Admin only)
  async getUserStats() {
    try {
      const response = await api.get('/users/stats');
      return response;
    } catch (error) {
      throw error;
    }
  }

  // Search users with debounced search
  async searchUsers(searchTerm, options = {}) {
    try {
      const params = {
        search: searchTerm,
        limit: options.limit || 10,
        page: options.page || 1,
        ...options
      };
      
      return await this.getUsers(params);
    } catch (error) {
      throw error;
    }
  }

  // Get users by role
  async getUsersByRole(role, options = {}) {
    try {
      const params = {
        role,
        limit: options.limit || 10,
        page: options.page || 1,
        ...options
      };
      
      return await this.getUsers(params);
    } catch (error) {
      throw error;
    }
  }

  // Get active/inactive users
  async getUsersByStatus(isActive, options = {}) {
    try {
      const params = {
        isActive,
        limit: options.limit || 10,
        page: options.page || 1,
        ...options
      };
      
      return await this.getUsers(params);
    } catch (error) {
      throw error;
    }
  }

  // Bulk operations (for future enhancement)
  async bulkUpdateUsers(userIds, updateData) {
    try {
      const promises = userIds.map(userId => 
        this.updateUser(userId, updateData)
      );
      
      const results = await Promise.allSettled(promises);
      
      const successful = results.filter(result => result.status === 'fulfilled');
      const failed = results.filter(result => result.status === 'rejected');
      
      return {
        successful: successful.length,
        failed: failed.length,
        results
      };
    } catch (error) {
      throw error;
    }
  }

  // Bulk delete users
  async bulkDeleteUsers(userIds) {
    try {
      const promises = userIds.map(userId => 
        this.deleteUser(userId)
      );
      
      const results = await Promise.allSettled(promises);
      
      const successful = results.filter(result => result.status === 'fulfilled');
      const failed = results.filter(result => result.status === 'rejected');
      
      return {
        successful: successful.length,
        failed: failed.length,
        results
      };
    } catch (error) {
      throw error;
    }
  }
}

// Export singleton instance
export default new UserService();