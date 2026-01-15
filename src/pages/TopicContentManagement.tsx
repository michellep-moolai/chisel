import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Trash2, ArrowLeft } from "lucide-react";

const TopicContentManagement = () => {
  const { topicId } = useParams<{ topicId: string }>();
  const navigate = useNavigate();
  const [openCreateDialog, setOpenCreateDialog] = useState(false);

  const topicNames: Record<string, string> = {
    reading: "Reading",
    writing: "Writing",
    listening: "Listening",
    speech: "Speech",
    behaviour: "Behaviour",
  };

  const topicTitle = topicNames[topicId || ""] || "Topic";

  // Mock existing content
  const existingContent = [
    { id: 1, title: `${topicTitle} Material 1`, description: "Introduction to basics", date: "2 days ago" },
    { id: 2, title: `${topicTitle} Material 2`, description: "Advanced concepts", date: "5 days ago" },
    { id: 3, title: `${topicTitle} Material 3`, description: "Practice exercises", date: "1 week ago" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => navigate("/evaluator/content")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h2 className="text-3xl font-bold mb-2">{topicTitle} Content Management</h2>
          <p className="text-muted-foreground">Create and manage {topicTitle.toLowerCase()} training materials</p>
        </div>
      </div>

      <Dialog open={openCreateDialog} onOpenChange={setOpenCreateDialog}>
        <DialogTrigger asChild>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Create Content
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New {topicTitle} Content</DialogTitle>
            <DialogDescription>Add new training material for {topicTitle.toLowerCase()}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title">Content Title</Label>
              <Input id="title" placeholder="Enter content title" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="desc">Description</Label>
              <Textarea id="desc" placeholder="Enter description" className="min-h-24" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="file">Upload File</Label>
              <Input id="file" type="file" />
            </div>
            <Button className="w-full" onClick={() => setOpenCreateDialog(false)}>Create Content</Button>
          </div>
        </DialogContent>
      </Dialog>

      <div className="grid gap-4">
        {existingContent.map((content) => (
          <Card key={content.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>{content.title}</CardTitle>
                  <CardDescription>{content.description} • {content.date}</CardDescription>
                </div>
                <Button variant="outline" size="icon">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="flex gap-2">
              <Button variant="outline">Edit</Button>
              <Button variant="outline">View</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default TopicContentManagement;
