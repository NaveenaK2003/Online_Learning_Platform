import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Pencil } from 'lucide-react';
import { FaLinkedin, FaGithub, FaTwitter } from 'react-icons/fa';

// Inline logout button component to avoid import issues
const LogoutButton = ({ className = "" }) => {
  const navigate = useNavigate();
  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('jwtToken');
      if (token) {
        // Call logout endpoint
        await fetch("http://localhost:8080/api/learnsphere/auth/logout", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        });
      }
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      // Clear all local storage
      localStorage.removeItem('jwtToken');
      localStorage.removeItem('isAuthenticated');
      localStorage.removeItem('username');
      localStorage.removeItem('userEmail');
      localStorage.removeItem('userId');
      localStorage.removeItem('isInstructor');
      localStorage.removeItem('user');
      localStorage.removeItem('instructorData');
      localStorage.removeItem('signupData');
      navigate('/login');
    }
  };
  return (
    <button
      onClick={handleLogout}
      className={`bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors ${className}`}
    >
      Logout
    </button>
  );
};

const Profile = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [isInstructor, setIsInstructor] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Helper function to continue profile fetching after determining instructor status
  const continueProfileFetch = async (userId, token, isInstructorUser, userData) => {
    try {
      // If userData is not provided, fetch it first
      if (!userData && userId) {
        const userResponse = await fetch(`http://localhost:8070/api/learnsphere/auth/user/${userId}`, {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        });
        
        if (userResponse.ok) {
          userData = await userResponse.json();
        } else {
          console.error('Failed to fetch user data');
          setIsLoading(false);
          return;
        }
      }
      
      // Set profile data based on user type
      if (isInstructorUser) {
        // For instructors, fetch additional instructor data
        const instructorResponse = await fetch(`http://localhost:8070/api/learnsphere/auth/instructor/${userData.id}`, {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        });

        if (instructorResponse.ok) {
          const instructorData = await instructorResponse.json();
          setProfile({
            userId: userData.id,
            fullName: userData.fullName || '',
            email: userData.email || '',
            phone: instructorData.contactNumber || '',
            address: instructorData.address || '',
            website: instructorData.portfolio || '',
            about: instructorData.about || '',
            profileImage: "https://i.pravatar.cc/300",
            // Instructor specific fields
            highestQualification: instructorData.highestQualification || '',
            yearsOfExperience: instructorData.yearsOfExperience || '',
            areaOfInterest: instructorData.areaOfInterest || '',
            linkedin: instructorData.linkedin || '',
            github: instructorData.github || '',
            twitter: instructorData.twitter || '',
            skills: instructorData.skills || [],
            certificates: instructorData.certificates || [],
            // Bank details
            bankHolderName: instructorData.bankHolderName || '',
            accountNumber: instructorData.accountNumber || '',
            ifscCode: instructorData.ifscCode || '',
            panNumber: instructorData.panNumber || '',
            aadharNumber: instructorData.aadharNumber || ''
          });
        } else {
          // Fallback to basic user data
          setProfile({
            userId: userData.id,
            fullName: userData.fullName || '',
            email: userData.email || '',
            phone: '',
            address: '',
            website: '',
            about: '',
            profileImage: "https://i.pravatar.cc/300"
          });
        }
      } else {
        // For students, fetch student data
        const studentResponse = await fetch(`http://localhost:8070/api/learnsphere/users/students/${userData.id}`, {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        });

        if (studentResponse.ok) {
          const studentData = await studentResponse.json();
          setProfile({
            userId: userData.id,
            fullName: userData.fullName || '',
            email: userData.email || '',
            phone: studentData.phoneNumber || '',
            address: studentData.address || '',
            website: studentData.portfolioWebsiteUrl || '',
            about: studentData.about || '',
            profileImage: "https://i.pravatar.cc/300"
          });
        } else {
          // Fallback to basic user data
          setProfile({
            userId: userData.id,
            fullName: userData.fullName || '',
            email: userData.email || '',
            phone: '',
            address: '',
            website: '',
            about: '',
            profileImage: "https://i.pravatar.cc/300"
          });
        }
      }
    } catch (error) {
      console.error('Error in continueProfileFetch:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        // Check if user is authenticated
        const token = localStorage.getItem('jwtToken');
        const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
        
        if (!token || !isAuthenticated) {
          navigate('/login');
          return;
        }

        // Get user ID from localStorage or fetch it using email first
        let userId = localStorage.getItem('userId');
        const userEmail = localStorage.getItem('userEmail') || localStorage.getItem('username');
        
        // Check if user is an instructor using authService
        let isInstructorUser = false;
        try {
          import('../services/authService').then(module => {
            const authService = module.default;
            isInstructorUser = authService.isInstructor();
            setIsInstructor(isInstructorUser);
            
            // Continue with profile data fetching after determining instructor status
            continueProfileFetch(userId, token, isInstructorUser, null);
          });
          // Return early as we'll continue in the callback after instructor status is determined
          return;
        } catch (error) {
          console.error('Error importing authService:', error);
          // Continue with non-instructor profile if there's an error
        }
        
        if (!userEmail) {
          navigate('/login');
          return;
        }

        // If we don't have userId, get it from the backend using email
        if (!userId) {
    
          
          const userResponse = await fetch(`http://localhost:8070/api/learnsphere/auth/user/email/${userEmail}`, {
            headers: {
              "Content-Type": "application/json"
            }
          });
          
          if (!userResponse.ok) {
            const errorText = await userResponse.text();
            console.error('User endpoint error:', errorText);
            navigate('/login');
            return;
          }
          
          const userData = await userResponse.json();
          userId = userData.id;
          localStorage.setItem('userId', userId);
        }

        // Now get user data using ID

        
        const response = await fetch(`http://localhost:8070/api/learnsphere/auth/user/${userId}`, {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        });
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error('User endpoint error:', errorText);
          navigate('/login');
          return;
        }

        const userData = await response.json();
        
        // Call the helper function to continue profile fetching
        continueProfileFetch(userId, token, false, userData);
      } catch (error) {
        console.error('Error fetching profile:', error);
        navigate('/login');
      }
      };

    fetchUserProfile();
  }, [navigate]);

  // Helper function to get correct student DTO structure
  function getStudentDTOFromProfile(profile) {
    return {
      userId: profile.userId,
      fullName: profile.fullName || "",
      email: profile.email || "",
      phoneNumber: profile.phone || "",
      address: profile.address || "",
      about: profile.about || "",
      portfolioWebsiteUrl: profile.website || ""
    };
  }

  // Helper function to get correct instructor DTO structure
  function getInstructorDTOFromProfile(profile) {
    return {
      userId: profile.userId,
      fullName: profile.fullName || "",
      email: profile.email || "",
      contactNumber: profile.phone || "",
      address: profile.address || "",
      about: profile.about || "",
      portfolio: profile.website || "",
      highestQualification: profile.highestQualification || "",
      yearsOfExperience: profile.yearsOfExperience || "",
      areaOfInterest: profile.areaOfInterest || "",
      linkedin: profile.linkedin || "",
      github: profile.github || "",
      twitter: profile.twitter || "",
      skills: profile.skills || [],
      certificates: profile.certificates || [],
      bankHolderName: profile.bankHolderName || "",
      accountNumber: profile.accountNumber || "",
      ifscCode: profile.ifscCode || "",
      panNumber: profile.panNumber || "",
      aadharNumber: profile.aadharNumber || ""
    };
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  // Modify handleSave to call backend for both student and instructor
  const handleSave = async () => {
    const token = localStorage.getItem('jwtToken');
    if (!token) {
      alert("Authentication required. Please login again.");
      navigate('/login');
      return;
    }

    if (isInstructor) {
      // ---------- INSTRUCTOR MODE: API CALL ---------------
      try {
        const instructorDTO = getInstructorDTOFromProfile(profile);
        if (!instructorDTO.userId) {
          alert("Something went wrong: user ID missing.");
          return;
        }
        const response = await fetch("http://localhost:8070/api/learnsphere/auth/update-instructor", {
          method: "PUT",
          headers: { 
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify(instructorDTO),
        });
        if (!response.ok) {
          const errMsg = await response.text();
          alert("Could not update: " + errMsg);
          return;
        }
        // Update successful, update localStorage
        const updatedInstructor = await response.json();
        setProfile({
          ...profile,
          ...updatedInstructor,
        });
        localStorage.setItem('instructorData', JSON.stringify({ ...profile, ...updatedInstructor }));
        localStorage.setItem('user', JSON.stringify({ ...profile, ...updatedInstructor }));
        setIsEditing(false);
        alert("Profile updated successfully!");
      } catch (e) {
        alert("Failed to update profile: " + e.message);
      }
    } else {
      // ---------- STUDENT MODE: API CALL ---------------
      try {
        const studentDTO = getStudentDTOFromProfile(profile);
        if (!studentDTO.userId) {
          alert("Something went wrong: user ID missing.");
          return;
        }
        const response = await fetch("http://localhost:8070/api/learnsphere/users/update-student", {
          method: "PUT",
          headers: { 
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify(studentDTO),
        });
        if (!response.ok) {
          const errMsg = await response.text();
          alert("Could not update: " + errMsg);
          return;
        }
        // Update successful, update localStorage
        const updatedUser = await response.json();
        setProfile({
          ...profile,
          ...updatedUser,
        });
        localStorage.setItem('user', JSON.stringify({ ...profile, ...updatedUser }));
        setIsEditing(false);
        alert("Profile updated successfully!");
      } catch (e) {
        alert("Failed to update profile: " + e.message);
      }
    }
  };

  const handleEdit = () => setIsEditing(true);

  if (isLoading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!profile) return <div className="min-h-screen flex items-center justify-center">Profile not found</div>;

  const renderInfoField = (label, value) => (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      <div className="px-4 py-2 bg-gray-50 rounded-lg text-gray-800">{value || 'N/A'}</div>
    </div>
  );

  const renderInputField = (label, name, value, type = 'text') => (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      <input
        type={type}
        name={name}
        value={value || ''}
        onChange={handleChange}
        className="w-full px-4 py-2 border border-gray-300 rounded-lg"
      />
    </div>
  );
  
  const renderTextareaField = (label, name, value) => (
      <div className="md:col-span-2 space-y-2">
        <label className="block text-sm font-medium text-gray-700">{label}</label>
        <textarea
            name={name}
            value={value || ''}
            onChange={handleChange}
            rows={4}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg resize-none"
        />
      </div>
  );

  return (
    <div className="min-h-screen p-6 mt-20">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <p className="text-2xl font-bold text-gray-800">
            {isInstructor ? 'Instructor Profile' : 'Student Profile'}
          </p>
          <LogoutButton />
        </div>
        <div className="flex min-h-[600px] bg-white rounded-lg shadow-lg overflow-hidden">
          {/* --- LEFT PANEL --- */}
          <div className="w-1/3 bg-[#EBEDDF] p-6 relative">
            {!isEditing && <button className="absolute top-4 right-4 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md" onClick={handleEdit}><Pencil className="w-4 h-4 text-[#333A2F]" /></button>}
            <div className="flex flex-col items-center text-center">
              <div className="relative mb-4"><div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-lg"><img src={profile.profileImage} alt="Profile" className="w-full h-full object-cover" /></div></div>
              <h2 className="text-2xl font-bold text-gray-800">{profile.fullName}</h2>
              <p className="text-sm text-gray-600 mb-4">{profile.email}</p>

              <div className="w-full text-left my-4">
                <h3 className="text-lg font-semibold text-gray-700 mb-2">About Me</h3>
                <p className="text-sm text-gray-800">{profile.about}</p>
              </div>

              {isInstructor && (
                <div className="w-full text-left my-4">
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">Professional Info</h3>
                  <p className="text-sm"><strong>Qualification:</strong> {profile.highestQualification}</p>
                  <p className="text-sm"><strong>Experience:</strong> {profile.yearsOfExperience} years</p>
                </div>
              )}

              {isInstructor && (
                <div className="w-full text-left my-4">
                  <h3 className="text-lg font-semibold text-gray-700 mb-3">Skills</h3>
                  <div className="flex flex-wrap gap-2">{profile.skills?.map((skill, i) => <span key={i} className="bg-white px-3 py-1 rounded-full text-sm shadow-sm">{skill}</span>)}</div>
                </div>
              )}

              {isInstructor && (
                 <div className="mt-4 flex justify-center gap-4">
                    {profile.linkedin && <a href={profile.linkedin} target="_blank" rel="noopener noreferrer"><FaLinkedin size={24} /></a>}
                    {profile.github && <a href={profile.github} target="_blank" rel="noopener noreferrer"><FaGithub size={24} /></a>}
                    {profile.twitter && <a href={profile.twitter} target="_blank" rel="noopener noreferrer"><FaTwitter size={24} /></a>}
                 </div>
              )}
            </div>
          </div>

          {/* --- RIGHT PANEL --- */}
          <div className="w-2/3 bg-white p-8 overflow-y-auto">
            <h1 className="text-2xl font-bold text-gray-800 mb-6">Profile Settings</h1>
            {isEditing ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {renderInputField('Full Name', 'fullName', profile.fullName)}
                {renderInputField('Email', 'email', profile.email, 'email')}
                {renderInputField('Phone', 'phone', profile.phone)}
                {renderInputField('Website', 'website', profile.website, 'url')}
                <div className="md:col-span-2">{renderInputField('Address', 'address', profile.address)}</div>
                {renderTextareaField('About', 'about', profile.about)}

                {isInstructor && (
                  <>
                    <h3 className="md:col-span-2 text-xl font-bold text-gray-800 mt-4 -mb-2">Instructor Details</h3>
                    {renderInputField('Highest Qualification', 'highestQualification', profile.highestQualification)}
                    {renderInputField('Years of Experience', 'yearsOfExperience', profile.yearsOfExperience)}
                    {renderInputField('Area of Interest', 'areaOfInterest', profile.areaOfInterest)}
                    <div className="md:col-span-2">{renderInputField('LinkedIn Profile', 'linkedin', profile.linkedin, 'url')}</div>
                    
                    <h3 className="md:col-span-2 text-xl font-bold text-gray-800 mt-4 -mb-2">Bank Details</h3>
                    {renderInputField('Bank Holder Name', 'bankHolderName', profile.bankHolderName)}
                    {renderInputField('Account Number', 'accountNumber', profile.accountNumber)}
                    {renderInputField('IFSC Code', 'ifscCode', profile.ifscCode)}
                    {renderInputField('PAN Number', 'panNumber', profile.panNumber)}
                    {renderInputField('Aadhar Number', 'aadharNumber', profile.aadharNumber)}
                  </>
                )}

                <div className="md:col-span-2 mt-4"><button className="bg-[#333A2F] text-white px-6 py-2 rounded-lg" onClick={handleSave}>Save Changes</button></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {renderInfoField('Phone', profile.phone)}
                {renderInfoField('Website', profile.website)}
                <div className="md:col-span-2">{renderInfoField('Address', profile.address)}</div>

                {isInstructor && (
                  <>
                     <h3 className="md:col-span-2 text-xl font-bold text-gray-800 mt-4 -mb-2">Additional Info</h3>
                     {renderInfoField('Area of Interest', profile.areaOfInterest)}
                     <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700">Certifications</label>
                        <div className="space-y-2 mt-2">
                            {profile.certificates?.map((cert, index) => (
                                <div key={index} className="p-3 rounded border bg-gray-50 flex justify-between items-center">
                                    <span>{cert.name}</span>
                                    <span className="text-sm text-gray-500">ID: {cert.referenceId}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <h3 className="md:col-span-2 text-xl font-bold text-gray-800 mt-4 -mb-2">Bank Details</h3>
                    {renderInfoField('Bank Holder Name', profile.bankHolderName)}
                    {renderInfoField('Account Number', profile.accountNumber)}
                    {renderInfoField('IFSC Code', profile.ifscCode)}
                    {renderInfoField('PAN Number', profile.panNumber)}
                    {renderInfoField('Aadhar Number', profile.aadharNumber)}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;