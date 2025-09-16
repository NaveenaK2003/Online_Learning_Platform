import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { ForumProvider } from './context/ForumContext';
import Forum from './Forum';
// import AdminFlaggedDiscussions from './AdminFlaggedDiscussions';

const ForumIntegration = () => {
    const [currentUser, setCurrentUser] = React.useState({
        userId: '11',
        role: 'STUDENT'
    });

    const [currentCourse, setCurrentCourse] = React.useState({
        id: 'course123',
        name: 'React Fundamentals'
    });

    const handleLogin = (userData) => {
        setCurrentUser(userData);
        // Store in localStorage for persistence
        localStorage.setItem('userId', userData.userId);
        localStorage.setItem('userRole', userData.role);
    };

    const handleCourseSelect = (courseData) => {
        setCurrentCourse(courseData);
        // Store in localStorage for persistence
        localStorage.setItem('currentCourseId', courseData.id);
        localStorage.setItem('currentCourseName', courseData.name);
    };

    return (
        <ForumProvider>
            <Router>
                <div className="min-h-screen bg-gray-50">
                    {/* Navigation Header */}
                    <nav className="bg-white shadow-sm border-b">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                            <div className="flex justify-between items-center h-16">
                                <div className="flex items-center">
                                    <h1 className="text-xl font-semibold text-gray-900">
                                        LearnSphere Forum
                                    </h1>
                                </div>

                                <div className="flex items-center space-x-4">
                                    {/* User Info */}
                                    <div className="text-sm text-gray-600">
                                        Logged in as: <span className="font-medium">{currentUser.userId}</span>
                                        <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                                            {currentUser.role}
                                        </span>
                                    </div>

                                    {/* Course Selector */}
                                    <select
                                        value={currentCourse.id}
                                        onChange={(e) => {
                                            const courseId = e.target.value;
                                            const courseName = e.target.options[e.target.selectedIndex].text;
                                            handleCourseSelect({ id: courseId, name: courseName });
                                        }}
                                        className="border border-gray-300 rounded px-3 py-1 text-sm"
                                    >
                                        <option value="course123">React Fundamentals</option>
                                        <option value="course456">JavaScript Basics</option>
                                        <option value="course789">Node.js Advanced</option>
                                    </select>

                                    {/* Navigation Links */}
                                    <div className="flex space-x-4">
                                        <Link
                                            to={`/forum/${currentCourse.id}`}
                                            className="text-blue-600 hover:text-blue-800 px-3 py-2 rounded-md text-sm font-medium"
                                        >
                                            Forum
                                        </Link>
                                        {/* Admin link removed */}
                                    </div>

                                    {/* Role Toggle (for demo) */}
                                    <button
                                        onClick={() => {
                                            const newRole = currentUser.role === 'STUDENT' ? 'ADMIN' : 'STUDENT';
                                            handleLogin({ ...currentUser, role: newRole });
                                        }}
                                        className="bg-gray-200 hover:bg-gray-300 px-3 py-1 rounded text-sm"
                                    >
                                        Switch to {currentUser.role === 'STUDENT' ? 'Admin' : 'Student'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </nav>

                    {/* Main Content */}
                    <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                        <Routes>
                            <Route path="/forum/:courseId" element={<Forum currentUser={currentUser} currentCourse={currentCourse} />} />
                            {/* Admin route removed */}
                            <Route path="/" element={
                                <div className="text-center py-12">
                                    <h2 className="text-2xl font-bold text-gray-900 mb-4">
                                        Welcome to LearnSphere Forum
                                    </h2>
                                    <p className="text-gray-600 mb-8">
                                        Select a course above and click "Forum" to start participating in discussions.
                                    </p>
                                    <div className="bg-white rounded-lg shadow p-6 max-w-md mx-auto">
                                        <h3 className="font-semibold mb-2">Current Settings:</h3>
                                        <p className="text-sm text-gray-600">
                                            User: {currentUser.userId}<br />
                                            Role: {currentUser.role}<br />
                                            Course: {currentCourse.name}
                                        </p>
                                    </div>
                                </div>
                            } />
                        </Routes>
                    </main>
                </div>
            </Router>
        </ForumProvider>
    );
};

export default ForumIntegration; 