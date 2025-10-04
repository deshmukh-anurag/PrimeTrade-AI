import { useState, useEffect } from 'react';
import { FaUsers, FaUserCheck, FaUserTimes, FaUserShield, FaTrash, FaEdit, FaToggleOn, FaToggleOff } from 'react-icons/fa';
import userService from '../services/userService';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const AdminDashboard = () => {
  const { user, isAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Redirect if not admin
  if (!isAdmin()) {
    return (
      <div className="container mt-5">
        <div className="alert alert-danger text-center">
          <h4>Access Denied</h4>
          <p>You don't have permission to access the admin dashboard.</p>
        </div>
      </div>
    );
  }

  // Fetch users and stats
  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch users
      const params = {
        page,
        limit: 10,
        ...(searchTerm && { search: searchTerm }),
        ...(filterRole && { role: filterRole }),
        ...(filterStatus !== '' && { isActive: filterStatus === 'active' })
      };

      const [usersResponse, statsResponse] = await Promise.all([
        userService.getUsers(params),
        userService.getUserStats()
      ]);

      // Handle users response
      if (usersResponse && usersResponse.users) {
        setUsers(usersResponse.users || []);
        setTotalPages(usersResponse.pages || 1);
      }

      // Handle stats response
      if (statsResponse && statsResponse.stats) {
        setStats(statsResponse.stats);
      }

    } catch (error) {
      console.error('Error fetching admin data:', error);
      toast.error('Failed to fetch admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [page, searchTerm, filterRole, filterStatus]);

  // Handle user actions
  const handleToggleStatus = async (userId) => {
    try {
      const response = await userService.toggleUserStatus(userId);
      if (response && response.message) {
        toast.success(response.message);
        fetchData(); // Refresh data
      }
    } catch (error) {
      console.error('Error toggling user status:', error);
      toast.error('Failed to toggle user status');
    }
  };

  const handleDeleteUser = async (userId, username) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete user "${username}"? This action cannot be undone.`
    );
    
    if (!confirmDelete) return;

    try {
      const response = await userService.deleteUser(userId);
      if (response) {
        toast.success('User deleted successfully');
        fetchData(); // Refresh data
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      toast.error('Failed to delete user');
    }
  };

  const handleUpdateRole = async (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    const confirmUpdate = window.confirm(
      `Are you sure you want to change this user's role to "${newRole}"?`
    );
    
    if (!confirmUpdate) return;

    try {
      const response = await userService.updateUser(userId, { role: newRole });
      if (response) {
        toast.success(`User role updated to ${newRole}`);
        fetchData(); // Refresh data
      }
    } catch (error) {
      console.error('Error updating user role:', error);
      toast.error('Failed to update user role');
    }
  };

  // Handle search with debounce
  useEffect(() => {
    const delayedSearch = setTimeout(() => {
      setPage(1); // Reset to first page on search
    }, 500);

    return () => clearTimeout(delayedSearch);
  }, [searchTerm]);

  return (
    <div className="admin-dashboard">
      <div className="container-fluid">
        <div className="row">
          <div className="col-12">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h2>Admin Dashboard</h2>
              <span className="badge bg-warning text-dark">Admin Panel</span>
            </div>

            {/* Stats Cards */}
            {stats && (
              <div className="row mb-4">
                <div className="col-md-3">
                  <div className="card bg-primary text-white">
                    <div className="card-body">
                      <div className="d-flex justify-content-between">
                        <div>
                          <h5 className="card-title">Total Users</h5>
                          <h3>{stats.totalUsers || 0}</h3>
                        </div>
                        <div className="align-self-center">
                          <FaUsers size={40} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="col-md-3">
                  <div className="card bg-success text-white">
                    <div className="card-body">
                      <div className="d-flex justify-content-between">
                        <div>
                          <h5 className="card-title">Active Users</h5>
                          <h3>{stats.activeUsers || 0}</h3>
                        </div>
                        <div className="align-self-center">
                          <FaUserCheck size={40} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="col-md-3">
                  <div className="card bg-danger text-white">
                    <div className="card-body">
                      <div className="d-flex justify-content-between">
                        <div>
                          <h5 className="card-title">Inactive Users</h5>
                          <h3>{stats.inactiveUsers || 0}</h3>
                        </div>
                        <div className="align-self-center">
                          <FaUserTimes size={40} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="col-md-3">
                  <div className="card bg-warning text-dark">
                    <div className="card-body">
                      <div className="d-flex justify-content-between">
                        <div>
                          <h5 className="card-title">Admins</h5>
                          <h3>{stats.admins || 0}</h3>
                        </div>
                        <div className="align-self-center">
                          <FaUserShield size={40} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Filters and Search */}
            <div className="card mb-4">
              <div className="card-body">
                <div className="row">
                  <div className="col-md-4">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Search users..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <div className="col-md-3">
                    <select
                      className="form-select"
                      value={filterRole}
                      onChange={(e) => {
                        setFilterRole(e.target.value);
                        setPage(1);
                      }}
                    >
                      <option value="">All Roles</option>
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  <div className="col-md-3">
                    <select
                      className="form-select"
                      value={filterStatus}
                      onChange={(e) => {
                        setFilterStatus(e.target.value);
                        setPage(1);
                      }}
                    >
                      <option value="">All Status</option>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                  <div className="col-md-2">
                    <button
                      className="btn btn-outline-primary w-100"
                      onClick={fetchData}
                    >
                      Refresh
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Users Table */}
            <div className="card">
              <div className="card-header">
                <h5 className="mb-0">User Management</h5>
              </div>
              <div className="card-body">
                {loading ? (
                  <div className="text-center py-4">
                    <div className="spinner-border" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                  </div>
                ) : users.length === 0 ? (
                  <div className="text-center py-4">
                    <p className="text-muted">No users found.</p>
                  </div>
                ) : (
                  <>
                    <div className="table-responsive">
                      <table className="table table-hover">
                        <thead className="table-light">
                          <tr>
                            <th>Avatar</th>
                            <th>Username</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Status</th>
                            <th>Joined</th>
                            <th>Last Login</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {users.map((userData) => (
                            <tr key={userData._id}>
                              <td>
                                {userData.avatar ? (
                                  <img
                                    src={userData.avatar}
                                    alt={userData.username}
                                    className="rounded-circle"
                                    style={{ width: '40px', height: '40px', objectFit: 'cover' }}
                                  />
                                ) : (
                                  <div
                                    className="rounded-circle bg-secondary text-white d-flex align-items-center justify-content-center"
                                    style={{ width: '40px', height: '40px' }}
                                  >
                                    {userData.username.charAt(0).toUpperCase()}
                                  </div>
                                )}
                              </td>
                              <td>
                                <strong>{userData.username}</strong>
                                {userData._id === user.id && (
                                  <span className="badge bg-info text-dark ms-2">You</span>
                                )}
                              </td>
                              <td>{userData.email}</td>
                              <td>
                                <span 
                                  className={`badge ${userData.role === 'admin' ? 'bg-warning text-dark' : 'bg-primary'}`}
                                >
                                  {userData.role}
                                </span>
                              </td>
                              <td>
                                <span 
                                  className={`badge ${userData.isActive ? 'bg-success' : 'bg-danger'}`}
                                >
                                  {userData.isActive ? 'Active' : 'Inactive'}
                                </span>
                              </td>
                              <td>
                                {new Date(userData.createdAt).toLocaleDateString()}
                              </td>
                              <td>
                                {userData.lastLogin ? 
                                  new Date(userData.lastLogin).toLocaleDateString() : 
                                  'Never'
                                }
                              </td>
                              <td>
                                <div className="btn-group btn-group-sm">
                                  {/* Toggle Status */}
                                  {userData._id !== user.id && (
                                    <button
                                      className={`btn ${userData.isActive ? 'btn-outline-danger' : 'btn-outline-success'}`}
                                      onClick={() => handleToggleStatus(userData._id)}
                                      title={userData.isActive ? 'Deactivate' : 'Activate'}
                                    >
                                      {userData.isActive ? <FaToggleOn /> : <FaToggleOff />}
                                    </button>
                                  )}
                                  
                                  {/* Toggle Role */}
                                  {userData._id !== user.id && (
                                    <button
                                      className="btn btn-outline-warning"
                                      onClick={() => handleUpdateRole(userData._id, userData.role)}
                                      title={`Make ${userData.role === 'admin' ? 'User' : 'Admin'}`}
                                    >
                                      <FaEdit />
                                    </button>
                                  )}
                                  
                                  {/* Delete User */}
                                  {userData._id !== user.id && (
                                    <button
                                      className="btn btn-outline-danger"
                                      onClick={() => handleDeleteUser(userData._id, userData.username)}
                                      title="Delete User"
                                    >
                                      <FaTrash />
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                      <nav>
                        <ul className="pagination justify-content-center">
                          <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
                            <button
                              className="page-link"
                              onClick={() => setPage(page - 1)}
                              disabled={page === 1}
                            >
                              Previous
                            </button>
                          </li>
                          
                          {[...Array(totalPages)].map((_, i) => (
                            <li key={i + 1} className={`page-item ${page === i + 1 ? 'active' : ''}`}>
                              <button
                                className="page-link"
                                onClick={() => setPage(i + 1)}
                              >
                                {i + 1}
                              </button>
                            </li>
                          ))}
                          
                          <li className={`page-item ${page === totalPages ? 'disabled' : ''}`}>
                            <button
                              className="page-link"
                              onClick={() => setPage(page + 1)}
                              disabled={page === totalPages}
                            >
                              Next
                            </button>
                          </li>
                        </ul>
                      </nav>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;