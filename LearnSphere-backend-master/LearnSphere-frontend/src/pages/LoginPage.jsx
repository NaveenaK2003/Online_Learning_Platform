import React, { useState, useEffect } from "react";
import { FaGoogle, FaEyeSlash, FaEye, FaUser, FaUserTag, FaCheck } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import bgTop from "../assets/bg-top.png";
import bgBottom from "../assets/bg-bottom.png";
import bgLeft from "../assets/bg-left.webp";
import LoadingSpinner from "../components/LoadingSpinner";

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showLoadingScreen, setShowLoadingScreen] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  // Prevent background scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    // Admin shortcut: admin@learnsphere.com / 12345
    if (username === 'admin@learnsphere.com' && password === '12345') {
      try {
        localStorage.setItem("isAuthenticated", "true");
        localStorage.setItem("username", "admin@learnsphere.com");
        localStorage.setItem("userEmail", "admin@learnsphere.com");
        // Optional: mark explicit role
        localStorage.setItem("role", "admin");
        // Create a mock JWT token for admin
        const mockAdminToken = "admin_mock_token";
        localStorage.setItem("jwtToken", mockAdminToken);

        if (rememberMe) {
          localStorage.setItem("rememberMe", "true");
        }

        setShowLoadingScreen(true);
        setIsLoading(false);
        setTimeout(() => navigate("/admin"), 800);
        return;
      } catch (e) {
        // fall through to normal flow on any unexpected error
      }
    }

    try {
      const loginRequest = {
        email: username,
        password: password
      };

      // Use OAuth service endpoint directly (OAuth runs on 8070)
      const response = await fetch("http://localhost:8070/api/learnsphere/auth/login", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json"
        },
        body: JSON.stringify(loginRequest),
      });

      
      
      if (!response.ok) {
        const errorData = await response.text();
        console.error("Login failed with status:", response.status, "Error:", errorData);
        setError(errorData || `Login failed! Server returned status ${response.status}.`);
        setIsLoading(false);
        return;
      }

      let data;
      try {
        data = await response.json();

      } catch (parseError) {
        console.error("Failed to parse response:", parseError);
        setError("Invalid response format from server. Please try again.");
        setIsLoading(false);
        return;
      }
      
      // Check if the response contains the expected fields
      if (!data || !data.token) {
        setError("Invalid response from server. Please try again.");
        setIsLoading(false);
        return;
      }
      
      // Store authentication data
      localStorage.setItem("jwtToken", data.token);
      // No need to store isInstructor flag as it's now verified from JWT token
      localStorage.setItem("isAuthenticated", "true");
      localStorage.setItem("userEmail", username);
      
      // Get user data to store full name as username
      try {
        const userResponse = await fetch(`http://localhost:8070/api/learnsphere/auth/user/email/${username}`, {
          headers: {
            "Authorization": `Bearer ${data.token}`,
            "Content-Type": "application/json"
          }
        });
        
        if (userResponse.ok) {
          const userData = await userResponse.json();
          localStorage.setItem("userId", userData.id);

          // Always store full name as username for display
          localStorage.setItem("username", userData.fullName || username);

          // Try to resolve instructorId from OAuth service (by userId)
          try {
            const resp = await fetch(`http://localhost:8070/api/instructor/user/${userData.id}`);
            if (resp.ok) {
              const inst = await resp.json();
              if (inst.success && inst.instructorId) {
                localStorage.setItem("instructorId", inst.instructorId.toString());
              }
            }
          } catch (e) {
            // ignore; instructorId optional
          }

          // If token already says user is instructor, we keep role-based redirect
          if (data.isInstructor && !localStorage.getItem("instructorId")) {
            // fallback: set instructorId to user id only as a temp placeholder
            // but backend will resolve correctly when needed
            localStorage.setItem("instructorId", String(userData.id));
          }
        } else {
          // Fallback to email if user data fetch fails
          localStorage.setItem("username", username);
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
        // Fallback to email if user data fetch fails
        localStorage.setItem("username", username);
      }

      // If remember me is checked, store additional data
      if (rememberMe) {
        localStorage.setItem("rememberMe", "true");
      }

      // Show loading screen for 2 seconds
      setShowLoadingScreen(true);
      setIsLoading(false);
      
      setTimeout(() => {
        // Navigate based on user type
        if (data.isInstructor) {
          navigate("/instructor/dashboard");
        } else {
          navigate("/");
        }
      }, 2000);

    } catch (error) {
      console.error("Login error:", error);
      console.error("Error details:", {
        message: error.message,
        stack: error.stack,
        name: error.name
      });
      setError("Network error, please try again.");
      setIsLoading(false);
    }
  };

  // Show loading screen overlay
  if (showLoadingScreen) {
    return (
      <div className="fixed inset-0 w-full h-full z-50 flex items-center justify-center bg-[#EBEDDF]">
        <LoadingSpinner size="default"/>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 w-full h-full z-50 flex items-center justify-center"
      style={{
        backgroundColor: '#EBEDDF',
        backgroundImage: `url(${bgTop}), url(${bgBottom})`,
        backgroundPosition: '20px -70px, 800px 90px',
        backgroundSize: 'contain, contain',
        backgroundRepeat: 'no-repeat, no-repeat',
      }}
    >
      {/* Left Panel - Aside (25%) - Hidden on mobile */}
      <aside
        className="hidden md:flex flex-col items-center justify-center w-1/4 h-full relative overflow-hidden"
        style={{
          backgroundColor: '#333A2F',
          backgroundImage: `url(${bgLeft})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        <div
          className="absolute inset-0"
          style={{ backgroundColor: 'rgba(51, 58, 47, 0.9)' }}
        ></div>
        <div className="text-center z-10 relative">
          <div className="mb-16">
            <p className="text-white text-4xl font-semibold leading-snug mb-0 ">
              Instant learning, <br />
              one click away
            </p>
            <img src={logo} alt="LearnSphere Logo" className="w-100 h-100" />
          </div>
        </div>
      </aside>
      {/* Right Panel - Main (75% on desktop, 100% on mobile) */}
      <main className="flex-1 w-full flex items-center justify-center p-6 md:p-12 relative">
        <div className="w-full max-w-xl p-8 z-10">
          <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">Sign In</h1>
          <form className="auth-form space-y-4">
            {/* Email Field */}
            <div className="auth-form__span-2">
              <label className="label block text-base font-medium text-gray-700 mb-2" htmlFor="email">
                Username or Email
              </label>
              <input
                id="txtLoginEmailId"
                name="txtLoginEmailId"
                type="text"
                className="input w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#333A2F] focus:border-[#333A2F] outline-none transition-colors"
                placeholder="Enter E-mail Address"
                autoFocus
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={isLoading}
              />
            </div>
            {/* Password Field */}
            <div className="auth-form__span-2 relative">
              <label className="label block text-base font-medium text-gray-700 mb-2" htmlFor="password">
                Enter Password
              </label>
              <div className="relative">
                <input
                  name="txtLoginPassword"
                  id="txtLoginPassword"
                  type={showPassword ? "text" : "password"}
                  className="input w-full px-4 py-3 pr-12 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#333A2F] focus:border-[#333A2F] outline-none transition-colors"
                  placeholder="Enter Password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                />
                <span
                  className="login-wrap-hide-pwd togglePassword absolute right-4 top-1/2 transform -translate-y-1/2 cursor-pointer text-gray-500 hover:text-gray-700 text-lg"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <FaEye /> : <FaEyeSlash />}
                </span>
              </div>
            </div>
            {/* Remember Me & Forgot Password */}
            <div className="flex justify-between items-center">
              <div>
                <label className="checkbox flex items-center cursor-pointer">
                  <div
                    className="custom-checkbox w-5 h-5 border-gray-300 rounded flex items-center justify-center cursor-pointer transition-all duration-200"
                    style={{
                      backgroundColor: rememberMe ? '#333A2F' : 'white',
                      borderColor: rememberMe ? '#333A2F' : '#d1d5db',
                    }}
                    onClick={() => setRememberMe(!rememberMe)}
                  >
                    {rememberMe && (
                      <FaCheck
                        className="text-white text-xs font-bold"
                        style={{ color: 'white' }}
                      />
                    )}
                  </div>
                  <span className="checkmark text-sm text-gray-700 ml-2">Remember Me</span>
                </label>
              </div>
              <div>
                <Link to="/forgot-password" className="text-secondary text-sm text-[#333A2F] hover:text-[#2a3128] flex items-center">
                  <FaUserTag className="mr-1" />
                  Forgot password?
                </Link>
              </div>
            </div>
            
            {/* Error Message */}
            {error && (
              <div className="text-red-600 text-sm font-medium text-center bg-red-50 p-3 rounded-lg">
                {error}
              </div>
            )}
            
            {/* Sign In Button */}
            <button
              id="submitLogin"
              name="submitLogin"
              type="button"
              className="login-btn auth-form__button w-full text-white py-3 px-4 text-base font-medium transition-colors duration-200 flex items-center justify-center rounded-lg"
              style={{ backgroundColor: '#333A2F' }}
              onClick={handleLogin}
              disabled={isLoading}
            >
              {isLoading ? "Logging In..." : "Sign In"}
            </button>
          </form>
          {/* Divider */}
          <div className="text-center form-text mt-6">
            <p className="or-divider text-gray-500 text-sm">or</p>
            {/* Google Sign In Button */}
            <div className="signin-flex-group mt-4 flex-wrap justify-center">
              <button
                className="w-full flex items-center justify-center gap-2 border border-gray-300 py-3 px-4 rounded-lg hover:bg-gray-50 transition-colors text-sm"
              >
                <FaGoogle className="text-[#333A2F] text-lg" />
                <span className="text-gray-700">Sign in with Google</span>
              </button>
            </div>
          </div>
          {/* Sign Up Link */}
          <div className="text-center form-text mt-6">
            <span className="text-gray-600 text-sm">Don't have an account?</span>
            <Link to="/signup" className="ps-2 text-[#333A2F] hover:text-[#2a3128] font-semibold flex items-center justify-center mt-2 text-sm">
              <FaUser className="mr-1" />
              Sign Up
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default LoginPage;
