import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Plus, Trash2, UserPlus } from "lucide-react";
import { toast } from "sonner";

const trainingTopics: Record<string, string> = {
  reading: "Reading",
  writing: "Writing",
  listening: "Listening",
  speech: "Speech",
  behaviour: "Behaviour"
};

const TopicTestManagement = () => {
  const { topicId } = useParams<{ topicId: string }>();
  const navigate = useNavigate();
  const [openCreateDialog, setOpenCreateDialog] = useState(false);
  const [openAssignDialog, setOpenAssignDialog] = useState(false);
  const [selectedTestId, setSelectedTestId] = useState<number | null>(null);

  const topicTitle = topicId ? trainingTopics[topicId] : "Unknown Topic";

  const mockTests = [
    { id: 1, title: `${topicTitle} Assessment 1`, duration: 30, questions: 20 },
    { id: 2, title: `${topicTitle} Assessment 2`, duration: 45, questions: 25 },
  ];

  const mockBatches = [
    { id: "B001", name: "College A - Batch 1" },
    { id: "B002", name: "College A - Batch 2" },
    { id: "B003", name: "College B - Batch 1" },
  ];

  const handleAssignClick = (testId: number) => {
    setSelectedTestId(testId);
    setOpenAssignDialog(true);
  };

  const handleAssignSubmit = () => {
    toast.success("Test assigned successfully to the batch");
    setOpenAssignDialog(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate("/evaluator/tests")}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h2 className="text-3xl font-bold">{topicTitle} Tests</h2>
          <p className="text-muted-foreground">Manage {topicTitle.toLowerCase()} assessments</p>
        </div>
      </div>

      <div className="flex justify-end">
        <Dialog open={openCreateDialog} onOpenChange={setOpenCreateDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Test
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New {topicTitle} Test</DialogTitle>
              <DialogDescription>Create a new assessment for {topicTitle.toLowerCase()}</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="test-title">Test Title</Label>
                <Input id="test-title" placeholder="Enter test title" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="test-duration">Duration (minutes)</Label>
                <Input id="test-duration" type="number" placeholder="30" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="test-questions">Number of Questions</Label>
                <Input id="test-questions" type="number" placeholder="20" />
              </div>
              {/* Note: Content upload (Audio/Text) would go here based on topic */}
              <Button className="w-full" onClick={() => setOpenCreateDialog(false)}>Create Test</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Dialog open={openAssignDialog} onOpenChange={setOpenAssignDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Test</DialogTitle>
            <DialogDescription>Assign this test to a student batch.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Select Batch</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select a batch" />
                </SelectTrigger>
                <SelectContent>
                  {mockBatches.map((batch) => (
                    <SelectItem key={batch.id} value={batch.id}>
                      {batch.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button className="w-full" onClick={handleAssignSubmit}>Confirm Assignment</Button>
          </div>
        </DialogContent>
      </Dialog>

      <div className="space-y-4">
        <h3 className="text-xl font-semibold">Existing Tests</h3>
        {mockTests.map((test) => (
          <Card key={test.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>{test.title}</CardTitle>
                  <CardDescription>
                    Duration: {test.duration} minutes • Questions: {test.questions}
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleAssignClick(test.id)}>
                    <UserPlus className="h-4 w-4 mr-2" />
                    Assign
                  </Button>
                  <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default TopicTestManagement;

