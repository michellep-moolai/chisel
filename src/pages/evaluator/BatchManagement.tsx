import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Layers, Plus, Users, Calendar, Eye, Upload } from "lucide-react";

const EvaluatorBatchManagement = () => {
    const [openCreateDialog, setOpenCreateDialog] = useState(false);
    const [selectedBatch, setSelectedBatch] = useState<any>(null);
    const [openViewDialog, setOpenViewDialog] = useState(false);
    const [openAddStudentDialog, setOpenAddStudentDialog] = useState(false);

    // Data states
    const [batches, setBatches] = useState<any[]>([]);
    const [allStudents, setAllStudents] = useState<any[]>([]);
    const [batchStudents, setBatchStudents] = useState<any[]>([]);
    const [selectedStudentIds, setSelectedStudentIds] = useState<number[]>([]);

    // Form states
    const [newBatchName, setNewBatchName] = useState("");
    const [newBatchDate, setNewBatchDate] = useState("");
    const [newBatchDesc, setNewBatchDesc] = useState("");

    const fetchBatches = async () => {
        try {
            const token = localStorage.getItem("access_token");
            const res = await fetch("http://localhost:8081/api/batches", {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) setBatches(await res.json());
        } catch (error) {
            console.error("Failed to fetch batches", error);
        }
    };

    const fetchAllStudents = async () => {
        try {
            const token = localStorage.getItem("access_token");
            const res = await fetch("http://localhost:8081/api/students", {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) setAllStudents(await res.json());
        } catch (error) {
            console.error("Failed to fetch students", error);
        }
    };

    const fetchBatchStudents = async (batchId: string) => {
        try {
            const token = localStorage.getItem("access_token");
            const res = await fetch(`http://localhost:8081/api/batches/${batchId}/students`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) setBatchStudents(await res.json());
        } catch (error) {
            console.error("Failed to fetch batch students", error);
        }
    };

    // Initial load
    useState(() => {
        fetchBatches();
    });

    const handleCreateBatch = async () => {
        try {
            const token = localStorage.getItem("access_token");
            const res = await fetch("http://localhost:8081/api/batches", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    name: newBatchName,
                    start_date: newBatchDate,
                    description: newBatchDesc
                })
            });

            if (res.ok) {
                setOpenCreateDialog(false);
                fetchBatches();
                setNewBatchName("");
                setNewBatchDate("");
                setNewBatchDesc("");
            }
        } catch (error) {
            console.error("Failed to create batch", error);
        }
    };

    const handleViewStudents = (batch: any) => {
        setSelectedBatch(batch);
        fetchBatchStudents(batch.id);
        setOpenViewDialog(true);
    };

    const handleAddStudents = async () => {
        if (!selectedBatch) return;
        try {
            const token = localStorage.getItem("access_token");
            const res = await fetch(`http://localhost:8081/api/batches/${selectedBatch.id}/students`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ student_ids: selectedStudentIds })
            });

            if (res.ok) {
                setOpenAddStudentDialog(false);
                fetchBatchStudents(selectedBatch.id); // Refresh list
                fetchBatches(); // Refresh counts
                setSelectedStudentIds([]);
            }
        } catch (error) {
            console.error("Failed to add students", error);
        }
    };

    const toggleStudentSelection = (id: number) => {
        setSelectedStudentIds(prev =>
            prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
        );
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold mb-2">Batch Management</h2>
                    <p className="text-muted-foreground">Create and manage student batches for bulk assignments</p>
                </div>
                <Dialog open={openCreateDialog} onOpenChange={setOpenCreateDialog}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Create Batch
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Create New Batch</DialogTitle>
                            <DialogDescription>Create a new batch to group students together.</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label htmlFor="batch-name">Batch Name</Label>
                                <Input
                                    id="batch-name"
                                    placeholder="e.g., College A - Batch 1"
                                    value={newBatchName}
                                    onChange={e => setNewBatchName(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="start-date">Start Date</Label>
                                <Input
                                    id="start-date"
                                    type="date"
                                    value={newBatchDate}
                                    onChange={e => setNewBatchDate(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="description">Description (Optional)</Label>
                                <Input
                                    id="description"
                                    placeholder="Additional details..."
                                    value={newBatchDesc}
                                    onChange={e => setNewBatchDesc(e.target.value)}
                                />
                            </div>
                            <Button className="w-full" onClick={handleCreateBatch}>Create Batch</Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            <Dialog open={openViewDialog} onOpenChange={setOpenViewDialog}>
                <DialogContent className="max-w-3xl">
                    <DialogHeader>
                        <div className="flex justify-between items-center">
                            <div>
                                <DialogTitle>Students in {selectedBatch?.name}</DialogTitle>
                                <DialogDescription>List of students currently assigned to this batch.</DialogDescription>
                            </div>
                            <Button onClick={() => {
                                fetchAllStudents();
                                setOpenAddStudentDialog(true);
                            }}>
                                <Plus className="h-4 w-4 mr-2" /> Add Students
                            </Button>
                        </div>
                    </DialogHeader>
                    <div className="py-4">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Student ID</TableHead>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Email</TableHead>
                                    <TableHead>Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {batchStudents.map((student) => (
                                    <TableRow key={student.id}>
                                        <TableCell className="font-medium">{student.id}</TableCell>
                                        <TableCell>{student.name}</TableCell>
                                        <TableCell>{student.email}</TableCell>
                                        <TableCell>
                                            <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-700">
                                                Active
                                            </span>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {batchStudents.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center text-muted-foreground">
                                            No students in this batch yet.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </DialogContent>
            </Dialog>

            <Dialog open={openAddStudentDialog} onOpenChange={setOpenAddStudentDialog}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Select Students</DialogTitle>
                        <DialogDescription>Choose students to add to {selectedBatch?.name}.</DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                        <div className="max-h-[300px] overflow-y-auto border rounded-md">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-[50px]"></TableHead>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Email</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {allStudents.map((student) => (
                                        <TableRow key={student.id}>
                                            <TableCell>
                                                <Input
                                                    type="checkbox"
                                                    className="h-4 w-4"
                                                    checked={selectedStudentIds.includes(student.id)}
                                                    onChange={() => toggleStudentSelection(student.id)}
                                                />
                                            </TableCell>
                                            <TableCell>{student.name}</TableCell>
                                            <TableCell>{student.email}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                        <div className="mt-4 flex justify-between">
                            <div>
                                <input
                                    type="file"
                                    accept=".csv"
                                    id="csv-upload"
                                    className="hidden"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (!file) return;

                                        const reader = new FileReader();
                                        reader.onload = (event) => {
                                            const text = event.target?.result as string;
                                            const emails = text.split(/[\n,]/).map(e => e.trim()).filter(e => e);

                                            const matchedIds: number[] = [];
                                            let matchCount = 0;

                                            allStudents.forEach(student => {
                                                if (emails.includes(student.email)) {
                                                    matchedIds.push(student.id);
                                                    matchCount++;
                                                }
                                            });

                                            setSelectedStudentIds(prev => Array.from(new Set([...prev, ...matchedIds])));
                                            alert(`Found and selected ${matchCount} students from CSV.`);
                                        };
                                        reader.readAsText(file);
                                        e.target.value = ''; // Reset input
                                    }}
                                />
                                <Button variant="outline" onClick={() => document.getElementById('csv-upload')?.click()}>
                                    <Upload className="h-4 w-4 mr-2" />
                                    Import CSV
                                </Button>
                            </div>
                            <Button onClick={handleAddStudents} disabled={selectedStudentIds.length === 0}>
                                Add Selected Students ({selectedStudentIds.length})
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {batches.map((batch) => (
                    <Card key={batch.id}>
                        <CardHeader>
                            <div className="flex justify-between items-start">
                                <div>
                                    <CardTitle>{batch.name}</CardTitle>
                                    <CardDescription>ID: {batch.id}</CardDescription>
                                </div>
                                <div className={`px-2 py-1 rounded text-xs font-medium ${batch.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                    }`}>
                                    {batch.status}
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Users className="h-4 w-4" />
                                    <span>{batch.students} Students</span>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Calendar className="h-4 w-4" />
                                    <span>Started: {batch.startDate}</span>
                                </div>
                                <div className="flex gap-2 mt-4">
                                    <Button
                                        variant="outline"
                                        className="flex-1"
                                        onClick={() => handleViewStudents(batch)}
                                    >
                                        <Eye className="h-4 w-4 mr-2" />
                                        View Students
                                    </Button>
                                    <Button variant="outline" className="flex-1">Edit</Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
};

export default EvaluatorBatchManagement;
