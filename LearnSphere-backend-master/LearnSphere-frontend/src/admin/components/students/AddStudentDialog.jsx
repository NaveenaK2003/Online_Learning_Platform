// [All your imports stay the same]
import React, { useState, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/admin/components/ui/dialog";
import { Button } from "@/admin/components/ui/button";
import { Input } from "@/admin/components/ui/input";
import { Label } from "@/admin/components/ui/label";
import { Upload, X, FileText, Users } from "lucide-react";
import { useToast } from "@/admin/hooks/use-toast";
import Papa from "papaparse";

export const AddStudentDialog = ({ open, onOpenChange, refreshStudents }) => {
  const [uploadMethod, setUploadMethod] = useState("single");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    enrollmentDate: ""
  });
  const [csvFile, setCsvFile] = useState(null);
  const [csvData, setCsvData] = useState([]);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);
  const { toast } = useToast();

  const handleSingleStudentSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch("http://localhost:8080/api/learnsphere/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          enrollmentDate: formData.enrollmentDate,
          password: "learnsphere",
        }),
      });
      if (!response.ok) throw new Error("Add student failed");

      toast({
        title: "Success",
        description: `Student ${formData.name} has been added successfully!`,
      });

      setFormData({ name: "", email: "", phone: "", enrollmentDate: "" });
      onOpenChange(false);
      refreshStudents && await refreshStudents();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add student. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCSVUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setCsvFile(file);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: function (results) {
        const validRows = results.data.filter((row) => row.email?.trim());
        setCsvData(validRows);
        toast({
          title: "File Uploaded",
          description: `${validRows.length} students found in CSV file.`,
        });
      },
      error: function () {
        toast({
          title: "Error",
          description: "Failed to parse CSV file. Please check the format.",
          variant: "destructive"
        });
      }
    });
  };

  const handleBulkUpload = async () => {
    if (csvData.length === 0) {
      toast({
        title: "Error",
        description: "Please upload a CSV file first.",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("http://localhost:8080/api/learnsphere/students/bulk-upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
            csvData.map((row) => ({
              name: row.name?.trim() || "",
              email: row.email?.trim(),
              phone: row.phone?.trim() || "",
              enrollmentDate: row.enrollmentDate?.trim() || "",
              password: "learnsphere",
            }))
        ),
      });

      if (!response.ok) throw new Error("Upload failed");

      toast({
        title: "Success",
        description: `${csvData.length} students have been added successfully!`,
      });

      setCsvFile(null);
      setCsvData([]);
      onOpenChange(false);
      refreshStudents && await refreshStudents();
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to upload students. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-gray-50">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Add Students
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            <div className="flex gap-4">
              <Button
                  onClick={() => setUploadMethod("single")}
                  className={`flex-1 border-2 rounded-lg font-semibold ${
                      uploadMethod === "single"
                          ? "!bg-[#2C322A] !text-white !border-[#2C322A]"
                          : "!bg-[#FFF9E6] !text-[#2C322A] !border-[#2C322A]"
                  }`}
              >
                Single Student
              </Button>

              <Button
                  onClick={() => setUploadMethod("bulk")}
                  className={`flex-1 border-2 rounded-lg font-semibold ${
                      uploadMethod === "bulk"
                          ? "!bg-[#2C322A] !text-white !border-[#2C322A]"
                          : "!bg-[#FFF9E6] !text-[#2C322A] !border-[#2C322A]"
                  }`}
              >
                Bulk Upload
              </Button>

            </div>

            {uploadMethod === "single" ? (
                <form onSubmit={handleSingleStudentSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Full Name *</Label>
                    <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Enter student's full name"
                        required
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email Address *</Label>
                    <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="Enter email address"
                        required
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                        id="phone"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="Enter phone number"
                    />
                  </div>
                  <div>
                    <Label htmlFor="enrollmentDate">Enrollment Date</Label>
                    <Input
                        id="enrollmentDate"
                        type="date"
                        value={formData.enrollmentDate}
                        onChange={(e) => setFormData({ ...formData, enrollmentDate: e.target.value })}
                    />
                  </div>
                  <div className="flex gap-2 pt-4">
                    <Button type="submit" disabled={loading}
                            className="bg-black text-white hover:bg-gray-900">
                      {loading ? "Adding..." : "Add Student"}
                    </Button>
                    <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                      Cancel
                    </Button>
                  </div>
                </form>
            ) : (
                <div className="space-y-6">
                  <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center">
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".csv"
                        onChange={handleCSVUpload}
                        className="hidden"
                    />

                    {!csvFile ? (
                        <div>
                          <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                          <h3 className="font-semibold mb-2">Upload CSV File</h3>
                          <p className="text-sm text-muted-foreground mb-4">
                            Click to browse or drag and drop your CSV file here
                          </p>
                          <Button onClick={() => fileInputRef.current?.click()}>
                           <p className="bg-black text-white hover:bg-gray-900">
                            Choose File</p>
                          </Button>
                        </div>
                    ) : (
                        <div>
                          <FileText className="w-12 h-12 mx-auto mb-4 text-primary" />
                          <h3 className="font-semibold mb-2">{csvFile.name}</h3>
                          <p className="text-sm text-muted-foreground mb-4">
                            {csvData.length} students ready to import
                          </p>
                          <div className="flex gap-2 justify-center">
                            <Button onClick={handleBulkUpload} disabled={loading}>
                              {loading ? "Uploading..." : "Import Students"}
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => {
                                  setCsvFile(null);
                                  setCsvData([]);
                                }}
                            >
                              <X className="w-4 h-4 mr-2" />
                              Remove
                            </Button>
                          </div>
                        </div>
                    )}
                  </div>

                  {csvData.length > 0 && (
                      <div className="space-y-2">
                        <h3 className="font-semibold">Preview (First 5 rows)</h3>
                        <div className="border rounded-lg overflow-hidden">
                          <div className="overflow-x-auto">
                            <table className="w-full">
                              <thead className="bg-muted/50">
                              <tr>
                                <th className="px-4 py-2 text-left">Name</th>
                                <th className="px-4 py-2 text-left">Email</th>
                                <th className="px-4 py-2 text-left">Phone</th>
                                <th className="px-4 py-2 text-left">Enrollment Date</th>
                              </tr>
                              </thead>
                              <tbody>
                              {csvData.slice(0, 5).map((row, index) => (
                                  <tr key={index} className="border-t">
                                    <td className="px-4 py-2">{row.name || "-"}</td>
                                    <td className="px-4 py-2">{row.email}</td>
                                    <td className="px-4 py-2">{row.phone || "-"}</td>
                                    <td className="px-4 py-2">{row.enrollmentDate || "-"}</td>
                                  </tr>
                              ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                        {csvData.length > 5 && (
                            <p className="text-sm text-muted-foreground">
                              ... and {csvData.length - 5} more students
                            </p>
                        )}
                      </div>
                  )}

                  <div className="flex gap-2 pt-4">
                    <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
                      Cancel
                    </Button>
                  </div>
                </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
  );
};
