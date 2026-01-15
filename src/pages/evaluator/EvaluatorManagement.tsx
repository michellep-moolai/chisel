import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatsCard } from "@/components/StatsCard";
import { UserCheck, ClipboardCheck, BarChart3, Plus, Loader2 } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";

interface Evaluator {
    id: string | number;
    email: string;
    name: string;
    status: string;
    students?: number;
    evaluations?: number;
}

const EvaluatorManagement = () => {
    const { toast } = useToast();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [newEvaluator, setNewEvaluator] = useState({ email: "", name: "" });
    const [evaluators, setEvaluators] = useState<Evaluator[]>([]);
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(false);

    useEffect(() => {
        fetchEvaluators();
    }, []);

    const fetchEvaluators = async () => {
        setFetching(true);
        try {
            const response = await fetch('http://localhost:8081/api/evaluators', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('access_token')}`
                }
            });
            if (response.ok) {
                const data = await response.json();
                setEvaluators(data);
            }
        } catch (error) {
            console.error("Failed to fetch evaluators", error);
        } finally {
            setFetching(false);
        }
    };

    const handleAddEvaluator = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await fetch('http://localhost:8081/api/evaluators', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('access_token')}`
                },
                body: JSON.stringify({
                    email: newEvaluator.email,
                    role: 'evaluator'
                })
            });

            if (!response.ok) {
                throw new Error('Failed to create evaluator');
            }

            toast({
                title: "Evaluator Created",
                description: `${newEvaluator.email} has been added successfully.`,
            });
            setIsDialogOpen(false);
            setNewEvaluator({ email: "", name: "" });
            fetchEvaluators();
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Failed to create evaluator. Please try again.",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold mb-2">Evaluators Management</h2>
                    <p className="text-muted-foreground">Manage and monitor evaluator accounts</p>
                </div>

                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" /> Add New Evaluator
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Add New Evaluator</DialogTitle>
                            <DialogDescription>
                                Create a new evaluator account. They can log in via Google SSO.
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleAddEvaluator} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Full Name (Optional)</Label>
                                <Input
                                    id="name"
                                    value={newEvaluator.name}
                                    onChange={(e) => setNewEvaluator({ ...newEvaluator, name: e.target.value })}
                                    placeholder="Dr. Jane Doe"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={newEvaluator.email}
                                    onChange={(e) => setNewEvaluator({ ...newEvaluator, email: e.target.value })}
                                    placeholder="jane@university.edu"
                                    required
                                />
                            </div>
                            <DialogFooter>
                                <Button type="submit" disabled={loading}>
                                    {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Create Account"}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatsCard
                    title="Total Evaluators"
                    value={evaluators.length.toString()}
                    description="Active accounts"
                    icon={UserCheck}
                />
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Evaluator List</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        {fetching ? (
                            <div className="flex justify-center p-8">
                                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                            </div>
                        ) : evaluators.map((evaluator, i) => (
                            <div key={i} className="flex justify-between items-center p-3 border rounded-lg">
                                <div className="flex-1">
                                    <p className="font-medium">{evaluator.name || evaluator.email}</p>
                                    <p className="text-sm text-muted-foreground">
                                        {evaluator.email}
                                    </p>
                                </div>
                                <div className="flex gap-2 items-center">
                                    <Badge variant={evaluator.status === "Active" ? "default" : "secondary"}>
                                        {evaluator.status}
                                    </Badge>
                                    <Button variant="outline" size="sm">Manage</Button>
                                </div>
                            </div>
                        ))}
                        {!fetching && evaluators.length === 0 && (
                            <p className="text-center py-8 text-muted-foreground">No evaluators found.</p>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default EvaluatorManagement;
