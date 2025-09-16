import { jwtDecode } from "jwt-decode";


/**
 * Authentication service to handle JWT token verification and user authentication
 */
const authService = {
  /**
   * Get the JWT token from localStorage
   * @returns {string|null} The JWT token or null if not found
   */
  getToken: () => {
    return localStorage.getItem('jwtToken');
  },

  
  /**
   * Check if the user is authenticated by verifying the JWT token
   * @returns {boolean} True if the user is authenticated, false otherwise
   */
  isAuthenticated: () => {
    const token = authService.getToken();
    if (!token) return false;
    
    // Special case for admin mock token
    if (token === 'admin_mock_token') {
      return true; // Admin is always authenticated
    }
    
    try {
      const decoded = jwtDecode(token);
      // Check if token is expired
      const currentTime = Date.now() / 1000;
      return decoded.exp > currentTime;
    } catch (error) {
      console.error('Error decoding token:', error);
      return false;
    }
  },

  /**
   * Check if the user is an instructor by verifying the JWT token
   * @returns {boolean} True if the user is an instructor, false otherwise
   */
  isInstructor: () => {
    const token = authService.getToken();
    if (!token) return false;
    
    // Special case for admin mock token
    if (token === 'admin_mock_token') {
      return false; // Admin is not an instructor
    }
    
    try {
      const decoded = jwtDecode(token);
      return decoded.isInstructor === true;
    } catch (error) {
      console.error('Error decoding token:', error);
      return false;
    }
  },

  /**
   * Get user information from the JWT token
   * @returns {Object|null} User information or null if not authenticated
   */
  getUserInfo: () => {
    const token = authService.getToken();
    if (!token) return null;
    
    // Special case for admin mock token
    if (token === 'admin_mock_token') {
      return {
        email: 'admin@learnsphere.com',
        username: 'admin',
        role: 'admin',
        isInstructor: false,
        exp: Date.now() / 1000 + 86400 // 24 hours from now
      };
    }
    
    try {
      return jwtDecode(token);
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  },

  /**
   * Logout the user by clearing localStorage
   */
  logout: () => {
    localStorage.clear();
    sessionStorage.clear();
  }
};

export default authService;