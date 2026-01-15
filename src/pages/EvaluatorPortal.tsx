import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { PortalSidebar } from "@/components/PortalSidebar";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { Users, BookOpen, FileText, UserCheck, TrendingUp, Layers } from "lucide-react";
import TopicContentManagement from "./TopicContentManagement";
import TopicTestManagement from "./TopicTestManagement";
import EvaluatorStudentManagement from "./evaluator/StudentManagement";
import EvaluatorBatchManagement from "./evaluator/BatchManagement";
import EvaluatorManagement from "./evaluator/EvaluatorManagement";
import { StatsCard } from "@/components/StatsCard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { WebSocketProvider, useWebSocket, useWebSocketStatus } from "@/contexts/WebSocketContext";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

const allSidebarItems = [
  { title: "Student Management", url: "/evaluator/students", icon: Users, permission: "manage_evaluations" },
  { title: "Batch Management", url: "/evaluator/batches", icon: Layers, permission: "manage_evaluations" },
  { title: "Evaluator Management", url: "/evaluator/evaluators", icon: UserCheck, permission: "manage_evaluators" },
  { title: "Training Content", url: "/evaluator/content", icon: BookOpen, permission: "manage_evaluations" },
  { title: "Test Management", url: "/evaluator/tests", icon: FileText, permission: "manage_evaluations" },
  { title: "Human Evaluation", url: "/evaluator/evaluation", icon: UserCheck, permission: "manage_evaluations" },
  { title: "Performance Monitoring", url: "/evaluator/monitoring", icon: TrendingUp, permission: "manage_evaluations" },
];

const trainingTopics = [
  { id: "reading", title: "Reading" },
  { id: "writing", title: "Writing" },
  { id: "listening", title: "Listening" },
  { id: "speech", title: "Speech" },
  { id: "behaviour", title: "Behaviour" },
];

const TrainingContent = () => {
  const navigate = useNavigate();
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold mb-2">Training Content Management</h2>
        <p className="text-muted-foreground">Select a topic to manage training materials</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {trainingTopics.map((topic) => (
          <Card
            key={topic.id}
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => navigate(`/evaluator/content/${topic.id}`)}
          >
            <CardHeader>
              <CardTitle>{topic.title}</CardTitle>
              <CardDescription>Manage {topic.title.toLowerCase()} content</CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full">Manage Content</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

const TestManagement = () => {
  const navigate = useNavigate();
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold mb-2">Test Management</h2>
        <p className="text-muted-foreground">Create and manage student assessments</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {trainingTopics.map((topic) => (
          <Card
            key={topic.id}
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => navigate(`/evaluator/tests/${topic.id}`)}
          >
            <CardHeader>
              <CardTitle>{topic.title} Tests</CardTitle>
              <CardDescription>Manage {topic.title.toLowerCase()} assessments</CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full">Manage Tests</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

const PerformanceMonitoring = () => (
  <div className="space-y-6">
    <div>
      <h2 className="text-3xl font-bold mb-2">Students Performance Monitoring</h2>
      <p className="text-muted-foreground">Track and analyze student performance metrics</p>
    </div>

    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatsCard
        title="Class Average"
        value="78%"
        description="Overall performance"
        icon={TrendingUp}
        trend={{ value: "+3%", isPositive: true }}
      />
      <StatsCard
        title="Pass Rate"
        value="92%"
        description="Students passing"
        icon={UserCheck}
        trend={{ value: "+5%", isPositive: true }}
      />
      <StatsCard
        title="Completion Rate"
        value="85%"
        description="Course completion"
        icon={BookOpen}
        trend={{ value: "-2%", isPositive: false }}
      />
      <StatsCard
        title="Active Learners"
        value="142"
        description="Currently studying"
        icon={Users}
      />
    </div>

    <Card>
      <CardHeader>
        <CardTitle>Performance Trends</CardTitle>
        <CardDescription>Student performance over the last 6 months</CardDescription>
      </CardHeader>
      <CardContent className="h-64 flex items-center justify-center text-muted-foreground">
        Performance chart visualization would appear here
      </CardContent>
    </Card>
  </div>
);

const HumanEvaluation = () => {
  const ws = useWebSocket();
  const isConnected = useWebSocketStatus();

  const handleReview = (studentName: string, assignment: string) => {
    if (!isConnected) {
      toast.error("Cannot start evaluation: WebSocket Disconnected");
      return;
    }

    // Simulate LLM interaction
    ws.send("LLM_EVALUATION_START", {
      evaluator: "Current User",
      student: studentName,
      assignment: assignment,
      timestamp: new Date().toISOString()
    });

    toast.success("Evaluation started with AI assistance");
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold mb-2">Human Evaluation</h2>
        <p className="text-muted-foreground">Review and evaluate student submissions</p>
      </div>

      <div className="grid gap-4">
        {[
          { student: "John Smith", assignment: "Essay Assignment", submitted: "2 hours ago" },
          { student: "Sarah Johnson", assignment: "Project Report", submitted: "5 hours ago" },
          { student: "Mike Chen", assignment: "Research Paper", submitted: "1 day ago" },
        ].map((submission, i) => (
          <Card key={i}>
            <CardHeader>
              <CardTitle>{submission.student}</CardTitle>
              <CardDescription>
                {submission.assignment} • Submitted {submission.submitted}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex gap-2">
              <Button onClick={() => handleReview(submission.student, submission.assignment)}>
                Review Submission
              </Button>
              <Button variant="outline">Download</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};



const EvaluatorPortal = () => {
  const isConnected = useWebSocketStatus();
  const permissions = JSON.parse(localStorage.getItem("permissions") || "[]");

  const sidebarItems = allSidebarItems.filter(item => {
    if (item.permission) {
      return permissions.includes(item.permission);
    }
    return true;
  });

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <PortalSidebar title="Evaluator Portal" items={sidebarItems} />
        <main className="flex-1">
          <header className="sticky top-0 z-10 flex h-14 items-center justify-between gap-4 border-b bg-background px-4">
            <div className="flex items-center gap-4">
              <SidebarTrigger />
              <h1 className="text-xl font-semibold">Performance Management System</h1>
            </div>
            <div className="flex items-center gap-2">
              {permissions.includes("manage_evaluators") && (
                <div className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium">
                  Super User
                </div>
              )}
            </div>
          </header>
          <div className="p-6">
            <Routes>
              <Route
                path="/"
                element={
                  <Navigate
                    to={permissions.includes("manage_students") ? "/evaluator/students" : "/evaluator/content"}
                    replace
                  />
                }
              />
              <Route path="/students" element={<EvaluatorStudentManagement />} />
              <Route path="/batches" element={<EvaluatorBatchManagement />} />
              <Route path="/evaluators" element={<EvaluatorManagement />} />
              <Route path="/content" element={<TrainingContent />} />
              <Route path="/content/:topicId" element={<TopicContentManagement />} />
              <Route path="/tests" element={<TestManagement />} />
              <Route path="/tests/:topicId" element={<TopicTestManagement />} />
              <Route path="/evaluation" element={<HumanEvaluation />} />
              <Route path="/monitoring" element={<PerformanceMonitoring />} />
            </Routes>
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
};

const EvaluatorPortalWrapper = () => (
  <WebSocketProvider>
    <EvaluatorPortal />
  </WebSocketProvider>
);

export default EvaluatorPortalWrapper;