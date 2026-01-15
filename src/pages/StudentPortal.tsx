import { useState } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { PortalSidebar } from "@/components/PortalSidebar";
import { Routes, Route, Navigate } from "react-router-dom";
import { BookOpen, FileText, TrendingUp, MessageSquare } from "lucide-react";
import { StatsCard } from "@/components/StatsCard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const sidebarItems = [
  { title: "Training Material", url: "/student/training", icon: BookOpen },
  { title: "New Tests", url: "/student/tests", icon: FileText },
  { title: "Performance", url: "/student/performance", icon: TrendingUp },
  { title: "Feedback", url: "/student/feedback", icon: MessageSquare },
];

const trainingTopics = [
  { id: "reading", title: "Reading" },
  { id: "writing", title: "Writing" },
  { id: "listening", title: "Listening" },
  { id: "speech", title: "Speech" },
  { id: "behaviour", title: "Behaviour" },
];

const TrainingMaterial = () => {
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);

  const selectedTopicData = trainingTopics.find(t => t.id === selectedTopic);

  if (selectedTopic && selectedTopicData) {
    return (
      <div className="space-y-6">
        <Button variant="outline" onClick={() => setSelectedTopic(null)}>
          Back to Topics
        </Button>
        <div>
          <h2 className="text-3xl font-bold mb-2">{selectedTopicData.title} Modules</h2>
          <p className="text-muted-foreground">Access {selectedTopicData.title.toLowerCase()} learning resources</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardHeader>
                <CardTitle>Module {i}</CardTitle>
                <CardDescription>{selectedTopicData.title} - Level {i}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full">Start Learning</Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold mb-2">Training Material</h2>
        <p className="text-muted-foreground">Select a topic to access learning resources</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {trainingTopics.map((topic) => (
          <Card
            key={topic.id}
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => setSelectedTopic(topic.id)}
          >
            <CardHeader>
              <CardTitle>{topic.title}</CardTitle>
              <CardDescription>View {topic.title.toLowerCase()} modules</CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full">View Modules</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

const NewTests = () => {
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);

  const availableTests = [
    { id: 1, title: "Midterm Evaluation", category: "Reading", duration: 45, questions: 25 },
    { id: 2, title: "Vocabulary Assessment", category: "Writing", duration: 30, questions: 20 },
    { id: 3, title: "Audio Comprehension", category: "Listening", duration: 40, questions: 15 },
    { id: 4, title: "Oral Presentation", category: "Speech", duration: 20, questions: 5 },
    { id: 5, title: "Situational Response", category: "Behaviour", duration: 30, questions: 10 },
    // Add more mock tests for demonstration
    { id: 6, title: "Comprehension Check", category: "Reading", duration: 20, questions: 10 },
    { id: 7, title: "Grammar Quiz", category: "Writing", duration: 15, questions: 10 },
  ];

  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case 'reading': return 'bg-blue-100 text-blue-800 hover:bg-blue-200';
      case 'writing': return 'bg-green-100 text-green-800 hover:bg-green-200';
      case 'listening': return 'bg-purple-100 text-purple-800 hover:bg-purple-200';
      case 'speech': return 'bg-orange-100 text-orange-800 hover:bg-orange-200';
      case 'behaviour': return 'bg-pink-100 text-pink-800 hover:bg-pink-200';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (selectedTopic) {
    const topicTitle = trainingTopics.find(t => t.id === selectedTopic)?.title || selectedTopic;
    const filteredTests = availableTests.filter(test => test.category.toLowerCase() === topicTitle.toLowerCase());

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => setSelectedTopic(null)}>
            Back to Topics
          </Button>
          <div>
            <h2 className="text-3xl font-bold">{topicTitle} Assessments</h2>
            <p className="text-muted-foreground">Available tests for {topicTitle.toLowerCase()}</p>
          </div>
        </div>

        <div className="grid gap-4">
          {filteredTests.length > 0 ? (
            filteredTests.map((test) => (
              <Card key={test.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className={getCategoryColor(test.category)} variant="secondary">
                          {test.category}
                        </Badge>
                        <CardTitle className="text-xl">{test.title}</CardTitle>
                      </div>
                      <CardDescription>Duration: {test.duration} minutes • Questions: {test.questions}</CardDescription>
                    </div>
                    <Button>Start Test</Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-muted-foreground">
                    Status: <span className="text-primary font-medium">Available</span>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              No assessments available for this topic yet.
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold mb-2">Available Tests</h2>
        <p className="text-muted-foreground">Select a topic to view assessments</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {trainingTopics.map((topic) => (
          <Card
            key={topic.id}
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => setSelectedTopic(topic.id)}
          >
            <CardHeader>
              <CardTitle>{topic.title}</CardTitle>
              <CardDescription>View {topic.title.toLowerCase()} assessments</CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full">View Tests</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

const Performance = () => (
  <div className="space-y-6">
    <div>
      <h2 className="text-3xl font-bold mb-2">Your Performance</h2>
      <p className="text-muted-foreground">Track your progress and achievements</p>
    </div>

    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatsCard
        title="Tests Completed"
        value="12"
        description="Total assessments finished"
        icon={FileText}
        trend={{ value: "+3 this month", isPositive: true }}
      />
      <StatsCard
        title="Average Score"
        value="85%"
        description="Overall performance"
        icon={TrendingUp}
        trend={{ value: "+5%", isPositive: true }}
      />
      <StatsCard
        title="Courses Enrolled"
        value="8"
        description="Active learning paths"
        icon={BookOpen}
      />
      <StatsCard
        title="Study Hours"
        value="45"
        description="Total time invested"
        icon={TrendingUp}
        trend={{ value: "+12 hrs", isPositive: true }}
      />
    </div>

    <Card>
      <CardHeader>
        <CardTitle>Recent Test Results</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {[
            { name: "Math Assessment", score: 92, date: "2 days ago" },
            { name: "Science Quiz", score: 88, date: "5 days ago" },
            { name: "History Test", score: 78, date: "1 week ago" },
          ].map((test, i) => (
            <div key={i} className="flex justify-between items-center p-3 border rounded-lg">
              <div>
                <p className="font-medium">{test.name}</p>
                <p className="text-sm text-muted-foreground">{test.date}</p>
              </div>
              <div className="text-2xl font-bold text-primary">{test.score}%</div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  </div>
);

const Feedback = () => (
  <div className="space-y-6">
    <div>
      <h2 className="text-3xl font-bold mb-2">Portal Feedback</h2>
      <p className="text-muted-foreground">Share your thoughts and suggestions</p>
    </div>

    <Card>
      <CardHeader>
        <CardTitle>Submit Feedback</CardTitle>
        <CardDescription>Help us improve your learning experience</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <textarea
          className="w-full min-h-32 p-3 border rounded-md"
          placeholder="Share your feedback here..."
        />
        <Button>Submit Feedback</Button>
      </CardContent>
    </Card>
  </div>
);

const StudentPortal = () => {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <PortalSidebar title="Student Portal" items={sidebarItems} />
        <main className="flex-1">
          <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-background px-4">
            <SidebarTrigger />
            <h1 className="text-xl font-semibold">Performance Management System</h1>
          </header>
          <div className="p-6">
            <Routes>
              <Route path="/" element={<Navigate to="/student/training" replace />} />
              <Route path="/training" element={<TrainingMaterial />} />
              <Route path="/tests" element={<NewTests />} />
              <Route path="/performance" element={<Performance />} />
              <Route path="/feedback" element={<Feedback />} />
            </Routes>
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
};

export default StudentPortal;
