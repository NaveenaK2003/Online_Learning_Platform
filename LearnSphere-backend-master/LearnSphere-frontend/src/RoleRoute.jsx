import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import authService from './services/authService';

function getUserRole() {
  const username = localStorage.getItem('username');
  const userEmail = localStorage.getItem('userEmail');
  
  // Check authentication using authService instead of localStorage
  if (!authService.isAuthenticated()) {
    return 'unauthenticated';
  }
  
  // Check for admin role - either username is 'admin' or email is 'admin@learnsphere.com'
  if (userEmail === 'admin@learnsphere.com' || username === 'admin') return 'admin';
  
  // Check instructor status from JWT token instead of localStorage
  if (authService.isInstructor()) return 'instructor';
  return 'student';
}

const RoleRoute = ({ allowedRoles }) => {
  const userRole = getUserRole();
  const location = useLocation();
  
  
  if (userRole === 'unauthenticated') {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  
  // Admin has full access to everything
  if (userRole === 'admin') {
    return <Outlet />;
  }
  
  // Check if user has access to the requested route
  if (allowedRoles.includes(userRole)) {
    return <Outlet />;
  }
  
  // User (student) trying to access instructor or admin routes
  if (userRole === 'student' && (allowedRoles.includes('instructor') || allowedRoles.includes('admin'))) {
    return <Navigate to="/not-authorized" replace />;
  }
  
  // Instructor trying to access admin-only routes
  if (userRole === 'instructor' && allowedRoles.includes('admin')) {
    return <Navigate to="/not-authorized" replace />;
  }
  
  // For any other unauthorized access
  return <Navigate to="/not-authorized" replace />;
};

export default RoleRoute;