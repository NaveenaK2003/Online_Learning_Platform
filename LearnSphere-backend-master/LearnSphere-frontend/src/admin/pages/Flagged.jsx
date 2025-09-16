// src/admin/pages/Flagged.jsx
import React, { useState, useEffect } from "react";
import { DashboardLayout } from "../components/admin/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "../components/ui/dropdown-menu";
import { MoreVertical } from "lucide-react";
import Swal from "sweetalert2";


import {
  Flag,
  User,
  MessageSquare,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  Mail,
  AlertTriangle
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";

const FlaggedContent = () => {
  // Simplified flagged content data with only requested fields
  const flaggedContent = [
    {
      id: 1,
      courseName: "Python Programming Basics",
      userId: "user_12345",
      userName: "John Doe",
      userEmail: "john.doe@email.com",
      discussionContent: "This course is absolutely terrible! The instructor doesn't explain anything clearly. Waste of money!",
      flagCount: 15,
      status: "active"
    },
    {
      id: 2,
      courseName: "JavaScript Fundamentals",
      userId: "user_67890",
      userName: "Sarah Wilson",
      userEmail: "sarah.wilson@email.com",
      discussionContent: "Check out this amazing website: http://spam-link.com - you won't believe the deals!",
      flagCount: 8,
      status: "active"
    },
    {
      id: 3,
      courseName: "React Development",
      userId: "user_11111",
      userName: "Mike Johnson",
      userEmail: "mike.johnson@email.com",
      discussionContent: "@user_12345 you're so stupid, you don't know anything about programming!",
      flagCount: 12,
      status: "active"
    },
    {
      id: 4,
      courseName: "Data Science with Python",
      userId: "user_22222",
      userName: "Emily Davis",
      userEmail: "emily.davis@email.com",
      discussionContent: "This course is amazing! The instructor explains everything so well. Highly recommend!",
      flagCount: 3,
      status: "inactive"
    },
    {
      id: 5,
      courseName: "Machine Learning Basics",
      userId: "user_33333",
      userName: "Alex Chen",
      userEmail: "alex.chen@email.com",
      discussionContent: "I'm selling my course notes for $50. DM me if interested!",
      flagCount: 6,
      status: "active"
    },
    {
      id: 6,
      courseName: "Web Development Bootcamp",
      userId: "user_44444",
      userName: "Lisa Brown",
      userEmail: "lisa.brown@email.com",
      discussionContent: "This is the worst course ever! The instructor is incompetent and the material is outdated.",
      flagCount: 20,
      status: "inactive"
    }
  ];

  const [filteredContent, setFilteredContent] = useState(flaggedContent);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [emailContent, setEmailContent] = useState("");

  useEffect(() => {
    let filtered = flaggedContent;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.courseName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.discussionContent.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter(item => item.status === statusFilter);
    }

    setFilteredContent(filtered);
  }, [searchTerm, statusFilter]);

  const handleStatusChange = (userId, newStatus) => {
    Swal.fire({
      title: "Change Status?",
      text: `Are you sure you want to change status to ${newStatus}?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, change",
      cancelButtonText: "Cancel",
    }).then((result) => {
      if (result.isConfirmed) {
        // Update the status in the flagged content
        const updatedContent = flaggedContent.map(item => 
          item.userId === userId ? { ...item, status: newStatus } : item
        );
        
        // Find the user details
        const user = flaggedContent.find(item => item.userId === userId);
        
        if (user) {
          setSelectedUser(user);
          setEmailContent(generateEmailContent(user, newStatus));
          setShowEmailModal(true);
        }

        Swal.fire("Changed!", "Status updated successfully.", "success");
      }
    });
  };

  const generateEmailContent = (user, status) => {
    if (status === "inactive") {
      return `Dear ${user.userName},

We regret to inform you that your account has been temporarily deactivated due to multiple flagged content violations in our learning platform.

Account Details:
- User ID: ${user.userId}
- Email: ${user.userEmail}

Reason for Deactivation:
Your recent posts in the course "${user.courseName}" have received multiple flags from the community for inappropriate content.

What this means:
- You will not be able to access course discussions or post new content
- Your enrolled courses remain accessible for learning
- You can still view course materials and complete assignments

To reactivate your account:
1. Review our community guidelines
2. Contact support if you believe this was an error
3. Submit an appeal through your account settings

We encourage you to review our community standards to ensure a positive learning environment for all users.

If you have any questions or concerns, please contact our support team.

Best regards,
LearnSphere Support Team`;
    } else {
      return `Dear ${user.userName},

Great news! Your account has been reactivated and you now have full access to all platform features.

Account Details:
- User ID: ${user.userId}
- Email: ${user.userEmail}

Your account is now active and you can:
- Participate in course discussions
- Post comments and questions
- Interact with other learners
- Access all platform features

We appreciate your understanding and cooperation in maintaining a positive learning environment.

If you have any questions, please don't hesitate to contact our support team.

Best regards,
LearnSphere Support Team`;
    }
  };

  const sendEmail = () => {
    // Simulate sending email
    
    
    // In a real application, you would integrate with an email service
    // For now, we'll just show a success message
    Swal.fire({
      title: "Email Sent!",
      text: `Email sent successfully to ${selectedUser.userEmail}`,
      icon: "success",
      confirmButtonText: "OK"
    });
    setShowEmailModal(false);
    
    // Update the local state to reflect the change
    setFilteredContent(prev => 
      prev.map(item => 
        item.userId === selectedUser.userId 
          ? { ...item, status: selectedUser.status === "active" ? "inactive" : "active" }
          : item
      )
    );
  };

  const handleRemoveContent = (contentId) => {
    Swal.fire({
      title: "Remove Content?",
      text: "Are you sure you want to remove this content from the discussion?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, remove",
      cancelButtonText: "Cancel",
    }).then((result) => {
      if (result.isConfirmed) {
        const updated = filteredContent.filter(item => item.id !== contentId);
        setFilteredContent(updated);
        Swal.fire("Removed!", "Content removed from discussion.", "success");
      }
    });
  };

// const handleBlockUser = (userId) => {
//   const updated = filteredContent.map(item =>
//     item.userId === userId ? { ...item, status: "inactive" } : item
//   );
//   setFilteredContent(updated);
//   alert(`User ${userId} has been blocked.`);
// };


  const getStatusColor = (status) => {
    return status === "active" 
      ? "bg-green-100 text-green-700" 
      : "bg-red-100 text-red-700";
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 p-4">
        {/* Header */}
        {/* <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-[#333A2F] flex items-center gap-3">
              <Flag className="w-8 h-8 text-red-600" />
              Flagged Content Management
            </h1>
            <p className="text-gray-600">
              Review flagged discussions and manage user status
            </p>
          </div>
        </div> */}
        {/* Header + Filters Row */}
<div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 flex-wrap">
  <div className="space-y-2">
    <h1 className="text-3xl font-bold text-[#333A2F] flex items-center gap-3">
      Flagged Content Management
    </h1>
    <p className="text-gray-600">
      Review flagged discussions and manage user status
    </p>
  </div>

  <div className="flex flex-wrap gap-4 items-center">
    <div className="flex items-center gap-2 text-[#333A2F] font-semibold">
      <Filter className="w-4 h-4" />
      Filters & Search
    </div>

    <div className="relative">
      <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
      <input
        type="text"
        placeholder="Search content..."
        className="pl-10 py-2 w-64 rounded-lg bg-[#EBEDDF] focus:ring-2 focus:ring-[#C8CBB8] outline-none"
        style={{ border: 'none', boxShadow: 'none' }}
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
    </div>

    <Select value={statusFilter} onValueChange={setStatusFilter}>
<SelectTrigger className="w-36 bg-[#333A2F] text-[#EBEDDF] border-none shadow-none ring-0 focus:ring-0 focus:outline-none">
        <SelectValue placeholder="Filter by status"  className="border-none"/>
      </SelectTrigger>
      <SelectContent className="bg-[#EBEDDF] border-none">
        <SelectItem value="all">All Status</SelectItem>
        <SelectItem value="active">Active</SelectItem>
        <SelectItem value="inactive">Inactive</SelectItem>
      </SelectContent>
    </Select>
  </div>
</div>

        {/* Flagged Content List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredContent.map((item) => (
            <Card
  key={item.id}
  className="bg-white rounded-xl shadow-xl border border-gray-200 hover:shadow-2xl transition-all duration-300 relative"
>
  {/* Top-right Dropdown */}
  <div className="absolute top-4 right-4 z-10">
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <MoreVertical className="w-5 h-5 text-[#333A2F]" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-48 bg-[#EBEDDF] shadow-lg border-none rounded-md">
        {item.status === "active" ? (
          <DropdownMenuItem
            onClick={() => handleStatusChange(item.userId, "inactive")}
            className="cursor-pointer text-[#333A2F] hover:bg-[#C8CBB8]"
          >
            <XCircle className="w-4 h-4 mr-2" />
            Make Inactive
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem
            onClick={() => handleStatusChange(item.userId, "active")}
            className="cursor-pointer text-[#333A2F] hover:bg-[#C8CBB8]"
          >
            <CheckCircle className="w-4 h-4 mr-2" />
            Make Active
          </DropdownMenuItem>
        )}
        <DropdownMenuItem
          onClick={() => handleRemoveContent(item.id)}
          className="cursor-pointer text-[#333A2F] hover:bg-[#C8CBB8]"
        >
          <AlertTriangle className="w-4 h-4 mr-2" />
          Remove Content
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>

  <CardContent className="p-6">
    <div className="space-y-4">
      {/* Header with Course Name and Status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h3 className="text-lg font-bold text-[#333A2F]">{item.courseName}</h3>
          <Badge className={getStatusColor(item.status)}>{item.status}</Badge>
        </div>
        <div className="flex items-center">
        <div className="flex items-center gap-2 mr-7">
          <span className="text-sm text-gray-600">Flag Count:</span>
          <Badge className="bg-red-100 text-red-700 font-bold ">{item.flagCount}</Badge>
        </div>
        </div>
      </div>

      {/* User Info */}
      <div className="flex items-center gap-2">
        <User className="w-4 h-4 text-gray-600" />
        <span className="font-medium text-[#333A2F]">{item.userName}</span>
        <span className="text-gray-500">({item.userId})</span>
      </div>

      {/* Discussion Content */}
      <div className="bg-[#EBEDDF] rounded-lg p-4">
        <div className="flex items-start gap-2">
          <MessageSquare className="w-4 h-4 text-[#333A2F] mt-1" />
          <div className="flex-1">
            <p className="text-sm text-gray-800">{item.discussionContent}</p>
          </div>
        </div>
      </div>
    </div>
  </CardContent>
</Card>

          ))}
        </div>

        {/* Email Modal */}
        {showEmailModal && selectedUser && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/30 backdrop-blur-sm">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-[#333A2F] flex items-center gap-2">
                  <Mail className="w-5 h-5" />
                  Send Email Notification
                </h2>
                <Button
                  variant="outline"
                  onClick={() => setShowEmailModal(false)}
                >
                  Close
                </Button>
              </div>
              
              <div className="space-y-4">
                <div className="bg-[#C8CBB8] rounded-lg p-4">
                  <h3 className="font-semibold text-[#333A2F] mb-2">Email Details</h3>
                  <div className="space-y-2 text-sm">
                    <div><strong>To:</strong> {selectedUser.userEmail}</div>
                    <div><strong>Subject:</strong> Account Status Update - LearnSphere</div>
                    <div><strong>Status Change:</strong> {selectedUser.status === "active" ? "Active → Inactive" : "Inactive → Active"}</div>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Email Content:</label>
                  <textarea
                    value={emailContent}
                    onChange={(e) => setEmailContent(e.target.value)}
                    rows={15}
                    className="w-full border bg-[#C8CBB8] border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#C8CBB8]"
                  />
                </div>

                <div className="flex justify-end space-x-3">
                  <Button
                    variant="outline"
                    onClick={() => setShowEmailModal(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    className="bg-[#333A2F] hover:bg-[#2a3028] text-white"
                    onClick={sendEmail}
                  >
                    <Mail className="w-4 h-4 mr-2" />
                    Send Email
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {filteredContent.length === 0 && (
          <Card className="bg-white rounded-xl shadow-xl border border-gray-200">
            <CardContent className="p-12 text-center">
              <Flag className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-[#333A2F] mb-2">No Flagged Content Found</h3>
              <p className="text-gray-600">
                No content matches your current filters. Try adjusting your search criteria.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
};

export default FlaggedContent;