// [Imports remain unchanged]
import { useState, useEffect } from "react";
import DashboardLayout from "@/admin/components/admin/DashboardLayout";
import { Card, CardContent } from "@/admin/components/ui/card";
import { Button } from "@/admin/components/ui/button";
import { Input } from "@/admin/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/admin/components/ui/avatar";
import { StudentProfile } from "@/admin/components/students/StudentProfile";
import { StudentManagement } from "@/admin/components/students/StudentManagement";
import { AddStudentDialog } from "@/admin/components/students/AddStudentDialog";
import {
  Users,
  Search,
  MoreVertical,
  Eye,
  AlertTriangle,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/admin/components/ui/dropdown-menu";

const Students = () => {
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [managementOpen, setManagementOpen] = useState(false);
  const [addStudentOpen, setAddStudentOpen] = useState(false);
  const [managementAction, setManagementAction] = useState("manage");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const studentsPerPage = 12;

  const reloadFromBackend = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/learnsphere/students");
      const data = await response.json();
      setStudents(data);
      setFilteredStudents(data);
    } catch (error) {
      console.error("Failed to fetch students:", error);
    }
  };

  useEffect(() => {
    reloadFromBackend();
  }, []);

  const handleSearch = (value) => {
    setSearchTerm(value);
    const keyword = value.toLowerCase();
    const filtered = students.filter(
        (student) =>
            student.name.toLowerCase().includes(keyword) ||
            student.email.toLowerCase().includes(keyword)
    );
    setFilteredStudents(filtered);
    setCurrentPage(1);
  };

  const handleViewProfile = (student) => {
    setSelectedStudent(student);
    setProfileOpen(true);
  };

  const handleManageStudent = (student, action) => {
    setSelectedStudent(student);
    setManagementAction(action);
    setManagementOpen(true);
  };

  const paginatedStudents = filteredStudents.slice(
      (currentPage - 1) * studentsPerPage,
      currentPage * studentsPerPage
  );
  const totalPages = Math.ceil(filteredStudents.length / studentsPerPage);

  return (
      <DashboardLayout>
        <div className="space-y-6 animate-fade-in p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
                <Users className="w-8 h-8 text-primary" />
                Students Management
              </h1>
              <p className="text-muted-foreground">
                Comprehensive student administration and progress tracking
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 w-full sm:w-auto sm:min-w-[250px]">
              <Card className="bg-white border shadow-sm h-[70px]">
                <CardContent className="p-2 text-center">
                  <div className="text-xl font-bold text-primary leading-tight">
                    {filteredStudents.length}
                  </div>
                  <div className="text-xs text-muted-foreground">Total Students</div>
                </CardContent>
              </Card>
            </div>
          </div>

          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                    placeholder="Search students by name or email..."
                    className="pl-10"
                    value={searchTerm}
                    onChange={(e) => handleSearch(e.target.value)}
                />
              </div>
              <div className="flex flex-col items-end">
                <Button
                    className="bg-black text-white hover:bg-gray-900"
                    onClick={() => setAddStudentOpen(true)}
                >
                  ➕ Add Student
                </Button>

              </div>
            </div>
          </CardContent>

          <div className="flex flex-col justify-between min-h-[calc(100vh-250px)]">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {paginatedStudents.map((student) => (
                  <Card key={student.id} className="bg-white border shadow-sm hover:shadow-md transition">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={student.avatar} />
                            <AvatarFallback>
                              {(student.name && student.name.trim() !== ""
                                  ? student.name.split(" ").map((n) => n[0]).join("")
                                  : student.email.split("@")[0][0] || "?")}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <h3 className="font-semibold text-foreground text-sm">
                              {student.name && student.name.trim() !== ""
                                  ? student.name
                                  : student.email.split("@")[0]}
                            </h3>
                            <p className="text-xs text-muted-foreground">{student.email}</p>
                          </div>
                        </div>

                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-7 w-7">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuItem onClick={() => handleViewProfile(student)}>
                              <Eye className="w-4 h-4 mr-2" />
                              View Profile
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleManageStudent(student, "message")}>
                              <AlertTriangle className="w-4 h-4 mr-2" />
                              Message
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                      <div className="mt-2 flex justify-between items-center">
                        <div className="text-xs text-muted-foreground">
                          {student.coursesEnrolled || 0} courses
                        </div>
                      </div>
                    </CardContent>
                  </Card>
              ))}
            </div>

            <div className="flex justify-center gap-2 pt-6">
              <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              >
                Previous
              </Button>
              <span className="px-4 text-sm text-muted-foreground">
              Page {currentPage} of {totalPages}
            </span>
              <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              >
                Next
              </Button>
            </div>
          </div>

          {selectedStudent && (
              <StudentProfile
                  open={profileOpen}
                  onOpenChange={setProfileOpen}
                  student={selectedStudent}
              />
          )}

          {selectedStudent && (
              <StudentManagement
                  open={managementOpen}
                  onOpenChange={setManagementOpen}
                  student={selectedStudent}
                  action={managementAction}
              />
          )}

          <AddStudentDialog
              open={addStudentOpen}
              onOpenChange={setAddStudentOpen}
              refreshStudents={reloadFromBackend}
          />
        </div>
      </DashboardLayout>
  );
};

export default Students;