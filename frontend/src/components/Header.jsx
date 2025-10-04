import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { FaUser, FaSignOutAlt, FaUserShield } from 'react-icons/fa';

const Header = () => {
  const { user, logout, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="p-3 text-bg-dark">
      <div className="container">
        <div className="d-flex flex-wrap align-items-center justify-content-center justify-content-lg-start">
          <a
            href="/dashboard"
            className="d-flex align-items-center mb-2 mb-lg-0 text-white text-decoration-none"
          >
            <h4 className="mb-0">Social Media</h4>
          </a>

          <ul className="nav col-12 col-lg-auto me-lg-auto mb-2 justify-content-center mb-md-0 ms-lg-4">
            <li>
              <a href="/dashboard" className="nav-link px-2 text-secondary">
                Home
              </a>
            </li>
            <li>
              <a href="#" className="nav-link px-2 text-white">
                Explore
              </a>
            </li>
            <li>
              <a href="#" className="nav-link px-2 text-white">
                Messages
              </a>
            </li>
            <li>
              <a href="#" className="nav-link px-2 text-white">
                Notifications
              </a>
            </li>
          </ul>

          <form
            className="col-12 col-lg-auto mb-3 mb-lg-0 me-lg-3"
            role="search"
          >
            <input
              type="search"
              className="form-control form-control-dark text-bg-dark"
              placeholder="Search posts, users..."
              aria-label="Search"
            />
          </form>

          {isAuthenticated() && (
            <div className="text-end d-flex align-items-center">
              <div className="dropdown me-3">
                <button
                  className="btn btn-outline-light dropdown-toggle d-flex align-items-center"
                  type="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <FaUser className="me-2" />
                  {user?.username}
                  {user?.role === 'admin' && (
                    <span className="badge bg-warning text-dark ms-2">Admin</span>
                  )}
                </button>
                <ul className="dropdown-menu dropdown-menu-end">
                  <li>
                    <a className="dropdown-item" href="#profile">
                      <FaUser className="me-2" />
                      Profile
                    </a>
                  </li>
                  <li>
                    <a className="dropdown-item" href="#settings">
                      Settings
                    </a>
                  </li>
                  {isAdmin() && (
                    <>
                      <li><hr className="dropdown-divider" /></li>
                      <li>
                        <a 
                          className="dropdown-item text-warning"
                          href="/admin"
                          onClick={(e) => {
                            e.preventDefault();
                            navigate('/admin');
                          }}
                        >
                          <FaUserShield className="me-2" />
                          Admin Dashboard
                        </a>
                      </li>
                    </>
                  )}
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <button 
                      className="dropdown-item text-danger"
                      onClick={handleLogout}
                    >
                      <FaSignOutAlt className="me-2" />
                      Logout
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
