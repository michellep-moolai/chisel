import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Upload, Plus, Users, Search, FileSpreadsheet, Loader2 } from "lucide-react";
import { StatsCard } from "@/components/StatsCard";
import { useToast } from "@/components/ui/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Student {
  id: string | number;
  email: string;
  name?: string;
  batch?: string;
  status?: string;
  progress?: number;
}

interface Batch {
  id: string;
  name: string;
}

const EvaluatorStudentManagement = () => {
  const { toast } = useToast();
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [openBulkDialog, setOpenBulkDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const [students, setStudents] = useState<Student[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  const [newStudent, setNewStudent] = useState({ email: "", batchId: "" });
  const [bulkFile, setBulkFile] = useState<File | null>(null);

  useEffect(() => {
    fetchStudents();
    fetchBatches();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await fetch('http://localhost:8081/api/students', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setStudents(data);
      }
    } catch (error) {
      console.error("Failed to fetch students", error);
    }
  };

  const fetchBatches = async () => {
    try {
      const response = await fetch('http://localhost:8081/api/batches', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setBatches(data);
      }
    } catch (error) {
      console.error("Failed to fetch batches", error);
    }
  };

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8081/api/students', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify({
          email: newStudent.email,
          role: 'student',
          batch_id: newStudent.batchId ? parseInt(newStudent.batchId) : null
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to create student');
      }

      toast({
        title: "Student Created",
        description: `${newStudent.email} has been added successfully.`,
      });
      setOpenAddDialog(false);
      setNewStudent({ email: "", batchId: "" });
      fetchStudents();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to create student.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleBulkImport = async () => {
    if (!bulkFile) return;
    setLoading(true);

    try {
      const text = await bulkFile.text();
      // Simple CSV parse: assume first row is header or skip it if it looks like header
      const lines = text.split('\n');
      const emails = lines
        .map(line => line.split(',')[0].trim()) // Assume email is first column
        .filter(email => email && email.includes('@') && !email.toLowerCase().includes('email')); // Basic validation & header skip

      const response = await fetch('http://localhost:8081/api/students/bulk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify({
          emails,
          batch_id: newStudent.batchId ? parseInt(newStudent.batchId) : null
        })
      });

      if (!response.ok) throw new Error('Bulk import failed');

      const result = await response.json();
      toast({
        title: "Import Successful",
        description: `Created ${result.created} students. Errors: ${result.errors.length}`,
      });
      setOpenBulkDialog(false);
      setBulkFile(null);
      fetchStudents();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to process bulk import.",
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredStudents = students.filter(s =>
    s.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (s.name && s.name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold mb-2">Student Management</h2>
          <p className="text-muted-foreground">Manage students, enrollments, and bulk imports</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={openBulkDialog} onOpenChange={setOpenBulkDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <FileSpreadsheet className="h-4 w-4 mr-2" />
                Bulk Import
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Bulk Import Students</DialogTitle>
                <DialogDescription>
                  Upload a CSV file containing student emails.
                  <br />
                  <span className="text-xs text-muted-foreground">Format: email (one per line or first column)</span>
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div
                  onClick={() => document.getElementById('file-upload')?.click()}
                  className="border-2 border-dashed rounded-lg p-8 text-center space-y-2 hover:bg-muted/50 transition-colors cursor-pointer"
                >
                  <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
                  <p className="text-sm font-medium">
                    {bulkFile ? bulkFile.name : "Click to upload or drag and drop"}
                  </p>
                  <p className="text-xs text-muted-foreground">CSV, XLS, XLSX up to 10MB</p>
                  <input
                    id="file-upload"
                    type="file"
                    className="hidden"
                    accept=".csv"
                    onChange={(e) => setBulkFile(e.target.files?.[0] || null)}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Assign to Batch (Target)</Label>
                  <Select value={newStudent.batchId} onValueChange={(v) => setNewStudent({ ...newStudent, batchId: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Batch" />
                    </SelectTrigger>
                    <SelectContent>
                      {batches.map(b => (
                        <SelectItem key={b.id} value={b.id.toString()}>{b.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button className="w-full" onClick={handleBulkImport} disabled={loading || !bulkFile}>
                  {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Import Students"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={openAddDialog} onOpenChange={setOpenAddDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Student
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Student</DialogTitle>
                <DialogDescription>Manually add a single student to the system.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddStudent} className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="john@example.com"
                    value={newStudent.email}
                    onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="batch">Assign Batch (Optional)</Label>
                  <Select value={newStudent.batchId} onValueChange={(v) => setNewStudent({ ...newStudent, batchId: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select or enter batch ID" />
                    </SelectTrigger>
                    <SelectContent>
                      {batches.map(b => (
                        <SelectItem key={b.id} value={b.id.toString()}>{b.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button className="w-full" type="submit" disabled={loading}>
                  {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Add Student"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Students"
          value={students.length.toString()}
          description="Across all batches"
          icon={Users}
        />
        <StatsCard
          title="Active Batches"
          value={batches.length.toString()}
          description="Currently running"
          icon={Users}
        />
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Student Directory</CardTitle>
            <div className="relative w-64">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search students..."
                className="pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStudents.map((student) => (
                <TableRow key={student.id}>
                  <TableCell className="font-medium text-xs text-muted-foreground">{student.id}</TableCell>
                  <TableCell>{student.email}</TableCell>
                  <TableCell>
                    <Badge variant="default">Active</Badge>
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm">Manage</Button>
                  </TableCell>
                </TableRow>
              ))}
              {filteredStudents.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                    No students found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default EvaluatorStudentManagement;
