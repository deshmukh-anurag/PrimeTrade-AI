import { createContext, useContext, useState, useEffect } from 'react';
import authService from '../services/authService.js';
import { toast } from 'react-toastify';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize auth state and verify token on mount
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const storedToken = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');

        if (storedToken && storedUser) {
          try {
            const parsedUser = JSON.parse(storedUser);
            setToken(storedToken);
            setUser(parsedUser);

            // Verify token by fetching current user
            try {
              const response = await authService.getCurrentUser();
              if (response.success && response.user) {
                setUser(response.user);
              }
            } catch (error) {
              // Token might be invalid, clear auth data
              console.warn('Token verification failed:', error);
              authService.clearAuth();
              setUser(null);
              setToken(null);
            }
          } catch (error) {
            console.error('Error parsing stored user data:', error);
            // Clear invalid data
            authService.clearAuth();
          }
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (credentials) => {
    try {
      setLoading(true);
      const response = await authService.login(credentials);
      
      if (response.success && response.user && response.token) {
        setUser(response.user);
        setToken(response.token);
        toast.success(`Welcome back, ${response.user.username}!`);
        return response;
      } else {
        throw new Error('Invalid login response');
      }
    } catch (error) {
      // Error is handled by the API interceptor
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    try {
      setLoading(true);
      const response = await authService.register(userData);
      
      if (response.success && response.user && response.token) {
        setUser(response.user);
        setToken(response.token);
        toast.success(`Account created successfully! Welcome, ${response.user.username}!`);
        return response;
      } else {
        throw new Error('Invalid registration response');
      }
    } catch (error) {
      // Error is handled by the API interceptor
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      setLoading(true);
      await authService.logout();
      setUser(null);
      setToken(null);
      toast.success('Logged out successfully');
    } catch (error) {
      console.error('Logout error:', error);
      // Even if server logout fails, clear local state
      setUser(null);
      setToken(null);
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (profileData) => {
    try {
      const response = await authService.updateProfile(profileData);
      
      if (response.success && response.user) {
        setUser(response.user);
        toast.success('Profile updated successfully');
        return response;
      } else {
        throw new Error('Invalid profile update response');
      }
    } catch (error) {
      // Error is handled by the API interceptor
      throw error;
    }
  };

  const changePassword = async (passwordData) => {
    try {
      const response = await authService.changePassword(passwordData);
      
      if (response.success) {
        toast.success('Password changed successfully');
        return response;
      } else {
        throw new Error('Invalid password change response');
      }
    } catch (error) {
      // Error is handled by the API interceptor
      throw error;
    }
  };

  const refreshUser = async () => {
    try {
      const response = await authService.getCurrentUser();
      
      if (response.success && response.user) {
        setUser(response.user);
        return response.user;
      }
    } catch (error) {
      console.error('Error refreshing user:', error);
      // If refresh fails, might need to re-authenticate
      if (error.status === 401) {
        await logout();
      }
      throw error;
    }
  };

  const isAuthenticated = () => {
    return Boolean(token && user);
  };

  const isAdmin = () => {
    return user?.role === 'admin';
  };

  const hasRole = (role) => {
    return user?.role === role;
  };

  const isActive = () => {
    return user?.isActive === true;
  };

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    refreshUser,
    isAuthenticated,
    isAdmin,
    hasRole,
    isActive
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};