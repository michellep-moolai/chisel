import { useState } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { PortalSidebar } from "@/components/PortalSidebar";
import { Routes, Route, Navigate } from "react-router-dom";
import { Cpu, Database, Activity, GitBranch, Settings, RefreshCw, Play, BarChart3, Layers } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatsCard } from "@/components/StatsCard";
import { WebSocketProvider, useWebSocketListener } from "@/contexts/WebSocketContext";
import { toast } from "sonner";

const sidebarItems = [
  { title: "Model Configuration", url: "/admin/models", icon: Cpu },
  { title: "Fine-tuning Params", url: "/admin/finetuning", icon: Settings },
  { title: "Data Pipeline", url: "/admin/pipeline", icon: Database },
  { title: "Feedback Integration", url: "/admin/feedback", icon: GitBranch },
  { title: "Model Performance", url: "/admin/performance", icon: Activity },
];

const evaluationDomains = [
  { id: "reading", name: "Reading Comprehension", currentModel: "GPT-4o", status: "Active" },
  { id: "writing", name: "Writing Skills", currentModel: "Claude 3.5 Sonnet", status: "Active" },
  { id: "listening", name: "Listening Analysis", currentModel: "Whisper V3 + GPT-4", status: "Active" },
  { id: "speech", name: "Speech Evaluation", currentModel: "Custom Audio-LLM v2", status: "Training" },
  { id: "behaviour", name: "Behavioural Assessment", currentModel: "Llama 3 70B (Fine-tuned)", status: "Active" },
];

const ModelConfiguration = () => (
  <div className="space-y-6">
    <div>
      <h2 className="text-3xl font-bold mb-2">Base Model Configuration</h2>
      <p className="text-muted-foreground">Select and configure base LLMs for each evaluation domain</p>
    </div>

    <div className="grid gap-4">
      {evaluationDomains.map((domain) => (
        <Card key={domain.id}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="space-y-1">
              <CardTitle className="text-xl">{domain.name}</CardTitle>
              <CardDescription>Current Base: {domain.currentModel}</CardDescription>
            </div>
            <Badge variant={domain.status === "Active" ? "default" : "secondary"}>
              {domain.status}
            </Badge>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="flex items-end gap-4">
              <div className="flex-1 space-y-2">
                <Label>Select Base Model</Label>
                <Select defaultValue={domain.currentModel.split(' ')[0]}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select model" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GPT-4o">GPT-4o (OpenAI)</SelectItem>
                    <SelectItem value="Claude">Claude 3.5 Sonnet (Anthropic)</SelectItem>
                    <SelectItem value="Llama">Llama 3 70B (Meta)</SelectItem>
                    <SelectItem value="Gemini">Gemini 1.5 Pro (Google)</SelectItem>
                    <SelectItem value="Custom">Custom Fine-tuned Model</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1 space-y-2">
                <Label>Fallback Model</Label>
                <Select defaultValue="Llama">
                  <SelectTrigger>
                    <SelectValue placeholder="Select fallback" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GPT-3.5">GPT-3.5 Turbo</SelectItem>
                    <SelectItem value="Llama">Llama 3 8B</SelectItem>
                    <SelectItem value="Mistral">Mistral 7B</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button>Update Configuration</Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  </div>
);

const FineTuningParams = () => (
  <div className="space-y-6">
    <div>
      <h2 className="text-3xl font-bold mb-2">Fine-tuning Parameters</h2>
      <p className="text-muted-foreground">Configure hyperparameters for model training and adaptation</p>
    </div>

    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Training Hyperparameters</CardTitle>
          <CardDescription>Global settings for next scheduled fine-tuning</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <div className="flex justify-between">
              <Label>Learning Rate</Label>
              <span className="text-sm text-muted-foreground">2e-5</span>
            </div>
            <Slider defaultValue={[20]} max={100} step={1} />
          </div>
          <div className="space-y-2">
            <div className="flex justify-between">
              <Label>Batch Size</Label>
              <span className="text-sm text-muted-foreground">32</span>
            </div>
            <Slider defaultValue={[32]} max={128} step={8} />
          </div>
          <div className="space-y-2">
            <div className="flex justify-between">
              <Label>Epochs</Label>
              <span className="text-sm text-muted-foreground">3</span>
            </div>
            <Slider defaultValue={[3]} max={10} step={1} />
          </div>
          <div className="flex items-center justify-between space-x-2">
            <Label htmlFor="lora">Enable LoRA (Low-Rank Adaptation)</Label>
            <Switch id="lora" defaultChecked />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Optimization Settings</CardTitle>
          <CardDescription>Compute and storage optimization</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between space-x-2">
            <div className="space-y-0.5">
              <Label>Quantization (4-bit)</Label>
              <p className="text-sm text-muted-foreground">Reduce memory usage during training</p>
            </div>
            <Switch defaultChecked />
          </div>
          <div className="flex items-center justify-between space-x-2">
            <div className="space-y-0.5">
              <Label>Gradient Checkpointing</Label>
              <p className="text-sm text-muted-foreground">Save memory at cost of compute</p>
            </div>
            <Switch defaultChecked />
          </div>
          <div className="flex items-center justify-between space-x-2">
            <div className="space-y-0.5">
              <Label>Mixed Precision (FP16)</Label>
              <p className="text-sm text-muted-foreground">Accelerate training on modern GPUs</p>
            </div>
            <Switch defaultChecked />
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
);

const DataPipeline = () => {
  const [logs, setLogs] = useState([
    { id: "JOB-8821", type: "Ingestion", status: "Success", duration: "45s", records: 156, time: "10:00 AM" },
    { id: "JOB-8820", type: "Fine-tuning", status: "Success", duration: "2h 15m", records: 5400, time: "04:00 AM" },
    { id: "JOB-8819", type: "Ingestion", status: "Success", duration: "42s", records: 89, time: "Yesterday" },
    { id: "JOB-8818", type: "Evaluation", status: "Failed", duration: "12s", records: 0, time: "Yesterday" },
  ]);

  useWebSocketListener((data) => {
    if (data.event === "LLM_EVALUATION_START") {
      const newLog = {
        id: `JOB-${Math.floor(Math.random() * 10000)}`,
        type: "Evaluation",
        status: "Processing",
        duration: "0s",
        records: 1,
        time: "Just now"
      };
      setLogs(prev => [newLog, ...prev.slice(0, 4)]);
      toast.info(`New evaluation job started for ${data.payload.student}`);
    }
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold mb-2">Data Pipeline & Cron Jobs</h2>
        <p className="text-muted-foreground">Manage data ingestion and automated training schedules</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Ingestion Frequency</CardTitle>
            <CardDescription>How often to pull new evaluator data</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select defaultValue="hourly">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="realtime">Real-time (Stream)</SelectItem>
                <SelectItem value="hourly">Every Hour</SelectItem>
                <SelectItem value="daily">Daily (Midnight UTC)</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" className="w-full">
              <RefreshCw className="mr-2 h-4 w-4" /> Trigger Ingestion Now
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Training Strategy</CardTitle>
            <CardDescription>Method for model updates</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select defaultValue="incremental">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="incremental">Incremental (New Data Only)</SelectItem>
                <SelectItem value="retrain">Full Retrain (All Data)</SelectItem>
                <SelectItem value="frozen">Frozen (No Updates)</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex items-center space-x-2">
              <Switch id="auto-deploy" />
              <Label htmlFor="auto-deploy">Auto-deploy after training</Label>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pipeline Status</CardTitle>
            <CardDescription>Current system health</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Last Ingestion:</span>
                <span className="font-medium">14 mins ago</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Next Job:</span>
                <span className="font-medium">in 46 mins</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Data Queue:</span>
                <span className="font-medium">1,240 records</span>
              </div>
              <Badge className="w-full justify-center mt-2 bg-green-500 hover:bg-green-600">System Healthy</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Job Logs</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Job ID</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Records</TableHead>
                <TableHead>Timestamp</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((job) => (
                <TableRow key={job.id}>
                  <TableCell className="font-medium">{job.id}</TableCell>
                  <TableCell>{job.type}</TableCell>
                  <TableCell>
                    <Badge variant={job.status === "Success" ? "outline" : job.status === "Processing" ? "secondary" : "destructive"}
                      className={job.status === "Success" ? "text-green-600 border-green-600" : job.status === "Processing" ? "animate-pulse" : ""}>
                      {job.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{job.duration}</TableCell>
                  <TableCell>{job.records}</TableCell>
                  <TableCell>{job.time}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

const FeedbackIntegration = () => (
  <div className="space-y-6">
    <div>
      <h2 className="text-3xl font-bold mb-2">Human Feedback Integration (RLHF)</h2>
      <p className="text-muted-foreground">Incorporate evaluator feedback to improve model performance</p>
    </div>

    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatsCard
        title="Feedback Items"
        value="1,245"
        description="Awaiting processing"
        icon={GitBranch}
        trend={{ value: "+120 today", isPositive: true }}
      />
      <StatsCard
        title="Agreement Rate"
        value="88%"
        description="Model vs Human"
        icon={Activity}
        trend={{ value: "+2.4%", isPositive: true }}
      />
      <StatsCard
        title="RLHF Cycles"
        value="12"
        description="Completed this month"
        icon={RefreshCw}
      />
      <StatsCard
        title="Data Quality"
        value="94%"
        description="Feedback validity"
        icon={Database}
      />
    </div>

    <Card>
      <CardHeader>
        <CardTitle>Reinforcement Learning Pipeline</CardTitle>
        <CardDescription>Manage the RLHF loop</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-between p-4 border rounded-lg">
          <div className="space-y-1">
            <h4 className="font-semibold">Reward Model Training</h4>
            <p className="text-sm text-muted-foreground">Train reward model on new preference pairs</p>
          </div>
          <Button>
            <Play className="mr-2 h-4 w-4" /> Start Training
          </Button>
        </div>

        <div className="flex items-center justify-between p-4 border rounded-lg">
          <div className="space-y-1">
            <h4 className="font-semibold">PPO Optimization</h4>
            <p className="text-sm text-muted-foreground">Optimize policy using Proximal Policy Optimization</p>
          </div>
          <Button variant="outline" disabled>
            Waiting for Reward Model
          </Button>
        </div>

        <div className="space-y-2">
          <Label>Feedback Weighting</Label>
          <div className="flex items-center gap-4">
            <Slider defaultValue={[70]} max={100} step={1} className="flex-1" />
            <span className="w-12 text-right font-medium">0.7</span>
          </div>
          <p className="text-xs text-muted-foreground">Balance between new feedback (1.0) and pre-trained knowledge (0.0)</p>
        </div>
      </CardContent>
    </Card>
  </div>
);

const ModelPerformance = () => {
  const [predictions, setPredictions] = useState(3247);

  useWebSocketListener((data) => {
    if (data.event === "LLM_EVALUATION_START") {
      setPredictions(prev => prev + 1);
    }
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold mb-2">Model Performance Analytics</h2>
        <p className="text-muted-foreground">Real-time metrics on LLM accuracy and efficiency</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Model Accuracy"
          value="92.4%"
          description="Current performance"
          icon={BarChart3}
          trend={{ value: "+1.2%", isPositive: true }}
        />
        <StatsCard
          title="Predictions Today"
          value={predictions.toLocaleString()}
          description="Total inferences"
          icon={BarChart3}
          trend={{ value: "+567", isPositive: true }}
        />
        <StatsCard
          title="Avg Response Time"
          value="0.8s"
          description="Inference latency"
          icon={BarChart3}
          trend={{ value: "-0.2s", isPositive: true }}
        />
        <StatsCard
          title="Model Uptime"
          value="99.8%"
          description="Availability"
          icon={Layers}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {evaluationDomains.map((domain) => (
          <Card key={domain.id}>
            <CardHeader>
              <CardTitle className="text-lg">{domain.name}</CardTitle>
              <CardDescription>Model: {domain.currentModel}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>Accuracy</span>
                  <span className="font-bold">94.2%</span>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-green-500 w-[94.2%]" />
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>Hallucination Rate</span>
                  <span className="font-bold">1.8%</span>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-red-500 w-[1.8%]" />
                </div>
              </div>
              <div className="pt-2 flex justify-between text-sm text-muted-foreground">
                <span>Latency: 450ms</span>
                <span>Cost: $0.02/1k</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

const AdminPortal = () => {
  return (
    <WebSocketProvider>
      <SidebarProvider>
        <div className="flex min-h-screen w-full">
          <PortalSidebar title="Admin Portal" items={sidebarItems} />
          <main className="flex-1">
            <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-background px-4">
              <SidebarTrigger />
              <h1 className="text-xl font-semibold">LLM Monitoring and Dashboard</h1>
            </header>
            <div className="p-6">
              <Routes>
                <Route path="/" element={<Navigate to="/admin/models" replace />} />
                <Route path="/models" element={<ModelConfiguration />} />
                <Route path="/finetuning" element={<FineTuningParams />} />
                <Route path="/pipeline" element={<DataPipeline />} />
                <Route path="/feedback" element={<FeedbackIntegration />} />
                <Route path="/performance" element={<ModelPerformance />} />
              </Routes>
            </div>
          </main>
        </div>
      </SidebarProvider>
    </WebSocketProvider>
  );
};

export default AdminPortal;
