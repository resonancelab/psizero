import { useState, useEffect } from 'react';
import { DashboardPage } from "@/components/layout/StandardPage";
import { StandardCard, StatCard } from "@/components/ui/StandardCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import {
  Cpu,
  Plus,
  Play,
  Pause,
  Square,
  Upload,
  Download,
  Settings,
  Eye,
  Edit,
  Trash2,
  BarChart3,
  TrendingUp,
  Clock,
  Zap,
  Database,
  FileText,
  Activity,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Target,
  Users,
  Sparkles,
  LineChart,
  PieChart,
  Monitor,
  Puzzle,
  Calculator,
  Timer,
  Award,
  Layers,
  Network,
  Binary,
  Gauge,
  Beaker,
  GitBranch,
  Hash,
  Package,
  LucideIcon
} from 'lucide-react';

import { ProblemInstance, SolverConfig, SolveJob, SolutionHistory } from '@/types/srs';
import { getStatusBadge, getStatusIcon, getDifficultyBadge, getProblemTypeIcon, getAlgorithmIcon } from './utils';
import React from 'react';

const SRSManagement = () => {
  const { toast } = useToast();
  const [problems, setProblems] = useState<ProblemInstance[]>([]);
  const [configs, setConfigs] = useState<SolverConfig[]>([]);
  const [solveJobs, setSolveJobs] = useState<SolveJob[]>([]);
  const [solutionHistory, setSolutionHistory] = useState<SolutionHistory[]>([]);
  const [selectedProblem, setSelectedProblem] = useState<ProblemInstance | null>(null);
  const [showCreateProblemDialog, setShowCreateProblemDialog] = useState(false);
  const [showCreateConfigDialog, setShowCreateConfigDialog] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const mockProblems: ProblemInstance[] = [
      {
        id: 'problem_1',
        name: 'European Cities TSP',
        type: 'TSP',
        description: 'Traveling salesman problem with 50 European cities',
        size: 50,
        difficulty: 'medium',
        createdAt: '2024-01-15T10:00:00Z',
        status: 'solved',
        bestSolution: {
          value: 12847.5,
          time: 1234,
          algorithm: 'quantum_annealing',
          solvedAt: '2024-01-20T14:30:00Z'
        },
        attempts: 15
      },
      {
        id: 'problem_2',
        name: 'Large SAT Instance',
        type: 'SAT',
        description: '3-SAT problem with 1000 variables and 4200 clauses',
        size: 1000,
        difficulty: 'hard',
        createdAt: '2024-01-12T08:15:00Z',
        status: 'solving',
        attempts: 8
      },
    ];
    const mockConfigs: SolverConfig[] = [
      {
        id: 'config_1',
        name: 'Fast Quantum Annealer',
        description: 'Optimized for quick solutions with good quality',
        algorithm: 'quantum_annealing',
        parameters: {
          maxIterations: 1000,
          temperature: 100.0,
          coolingRate: 0.95,
          primeBasisSize: 17,
          resonanceThreshold: 0.85
        },
        isActive: true,
        createdAt: '2024-01-10T09:00:00Z',
        performance: {
          avgSolveTime: 847,
          successRate: 0.78,
          problemsSolved: 23
        }
      },
    ];
    const mockJobs: SolveJob[] = [
      {
        id: 'job_1',
        problemId: 'problem_2',
        problemName: 'Large SAT Instance',
        configId: 'config_1',
        configName: 'Fast Quantum Annealer',
        status: 'running',
        progress: 67,
        startTime: '2024-01-20T15:30:00Z',
        estimatedCompletion: '25 minutes',
        currentValue: 3847,
        bestValue: 4200,
        iterations: 670,
        maxIterations: 1000
      }
    ];
    const mockHistory: SolutionHistory[] = [
      {
        id: 'solution_1',
        problemId: 'problem_1',
        problemName: 'European Cities TSP',
        algorithm: 'quantum_annealing',
        value: 12847.5,
        time: 1234,
        iterations: 890,
        solvedAt: '2024-01-20T14:30:00Z',
        parameters: { temperature: 100, coolingRate: 0.95 }
      },
    ];
    setProblems(mockProblems);
    setConfigs(mockConfigs);
    setSolveJobs(mockJobs);
    setSolutionHistory(mockHistory);
    setSelectedProblem(mockProblems[0]);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setSolveJobs(prevJobs =>
        prevJobs.map(job => {
          if (job.status === 'running') {
            const newProgress = Math.min(100, job.progress + Math.random() * 3);
            const newIterations = Math.floor((newProgress / 100) * job.maxIterations);
            return {
              ...job,
              progress: newProgress,
              iterations: newIterations,
              currentValue: job.currentValue ? job.currentValue + Math.random() * 10 - 5 : undefined
            };
          }
          return job;
        })
      );

      setProblems(prevProblems =>
        prevProblems.map(problem => {
          const activeJob = solveJobs.find(job => job.problemId === problem.id && job.status === 'running');
          if (activeJob) {
            return { ...problem, status: 'solving' as const };
          }
          return problem;
        })
      );
    }, 3000);

    return () => clearInterval(interval);
  }, [solveJobs]);

  const handleCreateProblem = () => {
    toast({
      title: "Feature Coming Soon",
      description: "Problem instance creation wizard will be available in the next update.",
    });
    setShowCreateProblemDialog(false);
  };

  const handleCreateConfig = () => {
    toast({
      title: "Feature Coming Soon",
      description: "Solver configuration wizard will be available in the next update.",
    });
    setShowCreateConfigDialog(false);
  };

  const handleStartSolving = (problemId: string, configId: string) => {
    const problem = problems.find(p => p.id === problemId);
    const config = configs.find(c => c.id === configId);
    
    if (problem && config) {
      const newJob: SolveJob = {
        id: `job_${Date.now()}`,
        problemId,
        problemName: problem.name,
        configId,
        configName: config.name,
        status: 'running',
        progress: 0,
        startTime: new Date().toISOString(),
        iterations: 0,
        maxIterations: config.parameters.maxIterations
      };
      
      setSolveJobs(prev => [...prev, newJob]);
      setProblems(prev => prev.map(p => 
        p.id === problemId ? { ...p, status: 'solving' as const } : p
      ));
      
      toast({
        title: "Solving Started",
        description: `Started solving ${problem.name} with ${config.name}`,
      });
    }
  };

  const handleStopSolving = (jobId: string) => {
    setSolveJobs(prev => prev.map(job =>
      job.id === jobId ? { ...job, status: 'cancelled' as const } : job
    ));
    toast({
      title: "Solving Stopped",
      description: "The solving process has been cancelled.",
    });
  };

  const handleDeleteProblem = (problemId: string) => {
    setProblems(prev => prev.filter(p => p.id !== problemId));
    toast({
      title: "Problem Deleted",
      description: "Problem instance has been permanently removed.",
      variant: "destructive"
    });
  };


  return (
    <DashboardPage
      title="SRS Management"
      description="Solve NP-complete problems using quantum-enhanced symbolic resonance algorithms."
      actions={
        <div className="flex items-center gap-4">
          <Dialog open={showCreateConfigDialog} onOpenChange={setShowCreateConfigDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Settings className="h-4 w-4 mr-2" />
                New Solver Config
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create Solver Configuration</DialogTitle>
                <DialogDescription>
                  Configure a new solving algorithm with optimization parameters
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="configName">Configuration Name</Label>
                    <Input id="configName" placeholder="Enter config name" />
                  </div>
                  <div>
                    <Label htmlFor="algorithm">Algorithm Type</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select algorithm" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="quantum_annealing">Quantum Annealing</SelectItem>
                        <SelectItem value="genetic_algorithm">Genetic Algorithm</SelectItem>
                        <SelectItem value="simulated_annealing">Simulated Annealing</SelectItem>
                        <SelectItem value="branch_bound">Branch & Bound</SelectItem>
                        <SelectItem value="hybrid">Hybrid Approach</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="configDesc">Description</Label>
                  <Textarea id="configDesc" placeholder="Describe the configuration" />
                </div>

                <div className="space-y-4">
                  <Label>Algorithm Parameters</Label>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="maxIterations">Max Iterations</Label>
                      <Input id="maxIterations" type="number" placeholder="1000" />
                    </div>
                    <div>
                      <Label htmlFor="temperature">Initial Temperature</Label>
                      <Input id="temperature" type="number" placeholder="100.0" />
                    </div>
                    <div>
                      <Label htmlFor="coolingRate">Cooling Rate</Label>
                      <div className="pt-2">
                        <Slider defaultValue={[0.95]} max={1} min={0.8} step={0.01} />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="primeBasis">Prime Basis Size</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Select size" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="17">17</SelectItem>
                          <SelectItem value="19">19</SelectItem>
                          <SelectItem value="23">23</SelectItem>
                          <SelectItem value="29">29</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowCreateConfigDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateConfig}>
                  Create Configuration
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={showCreateProblemDialog} onOpenChange={setShowCreateProblemDialog}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-violet-600 to-purple-600">
                <Plus className="h-4 w-4 mr-2" />
                New Problem
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create Problem Instance</DialogTitle>
                <DialogDescription>
                  Define a new NP-complete problem to solve
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="problemName">Problem Name</Label>
                    <Input id="problemName" placeholder="Enter problem name" />
                  </div>
                  <div>
                    <Label htmlFor="problemType">Problem Type</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="TSP">Traveling Salesman</SelectItem>
                        <SelectItem value="SAT">Boolean Satisfiability</SelectItem>
                        <SelectItem value="KNAPSACK">Knapsack Problem</SelectItem>
                        <SelectItem value="GRAPH_COLORING">Graph Coloring</SelectItem>
                        <SelectItem value="MAX_CLIQUE">Maximum Clique</SelectItem>
                        <SelectItem value="SUBSET_SUM">Subset Sum</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="problemDesc">Description</Label>
                  <Textarea id="problemDesc" placeholder="Describe the problem instance" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="problemSize">Problem Size</Label>
                    <Input id="problemSize" type="number" placeholder="100" />
                  </div>
                  <div>
                    <Label htmlFor="difficulty">Difficulty</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select difficulty" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="easy">Easy</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="hard">Hard</SelectItem>
                        <SelectItem value="extreme">Extreme</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="problemData">Problem Data</Label>
                  <Input id="problemData" type="file" accept=".json,.txt,.csv" />
                  <p className="text-xs text-muted-foreground mt-1">
                    Upload problem data in JSON, TXT, or CSV format
                  </p>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowCreateProblemDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateProblem}>
                  Create Problem
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      }
    >
      <Tabs defaultValue="problems" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="problems">Problems</TabsTrigger>
          <TabsTrigger value="solvers">Solvers</TabsTrigger>
          <TabsTrigger value="jobs">Active Jobs</TabsTrigger>
          <TabsTrigger value="history">Solution History</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="problems" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {problems.map((problem) => (
              <StandardCard
                key={problem.id}
                title={problem.name}
                description={problem.description || 'No description provided'}
                icon={getStatusIcon(problem.status)}
                badge={getStatusBadge(problem.status)}
                clickable
                onClick={() => setSelectedProblem(problem)}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {React.createElement(getProblemTypeIcon(problem.type), { className: "h-4 w-4" })}
                      <Badge variant="outline">{problem.type}</Badge>
                    </div>
                    <Badge variant={getDifficultyBadge(problem.difficulty).variant}>{getDifficultyBadge(problem.difficulty).text}</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Size</p>
                      <p className="font-semibold">{problem.size}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Attempts</p>
                      <p className="font-semibold">{problem.attempts}</p>
                    </div>
                  </div>
                  {problem.bestSolution && (
                    <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <p className="text-xs text-muted-foreground">Best Solution</p>
                      <p className="font-semibold text-green-700 dark:text-green-400">
                        {problem.bestSolution.value.toLocaleString()}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {problem.bestSolution.time}ms • {problem.bestSolution.algorithm}
                      </p>
                    </div>
                  )}
                </div>
              </StandardCard>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="solvers" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {configs.map((config) => (
              <StandardCard
                key={config.id}
                title={config.name}
                description={config.description || 'No description provided'}
                icon={getAlgorithmIcon(config.algorithm)}
                badge={{ text: config.isActive ? 'Active' : 'Inactive', variant: config.isActive ? 'default' : 'secondary' }}
              >
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Algorithm</p>
                      <p className="font-semibold capitalize">{config.algorithm.replace('_', ' ')}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Max Iterations</p>
                      <p className="font-semibold">{config.parameters.maxIterations.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Success Rate</p>
                      <p className="font-semibold">{(config.performance.successRate * 100).toFixed(1)}%</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Problems Solved</p>
                      <p className="font-semibold">{config.performance.problemsSolved}</p>
                    </div>
                  </div>
                  <div className="p-3 bg-muted rounded-lg">
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="flex justify-between">
                        <span>Temperature:</span>
                        <span className="font-medium">{config.parameters.temperature}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Cooling Rate:</span>
                        <span className="font-medium">{config.parameters.coolingRate}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Prime Basis:</span>
                        <span className="font-medium">{config.parameters.primeBasisSize}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Resonance:</span>
                        <span className="font-medium">{config.parameters.resonanceThreshold}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </StandardCard>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="jobs" className="space-y-6">
          <div className="space-y-4">
            {solveJobs.map((job) => (
              <StandardCard
                key={job.id}
                title={job.problemName}
                description={`Using ${job.configName} • Started ${new Date(job.startTime).toLocaleString()}`}
                badge={getStatusBadge(job.status)}
              >
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Solving Progress</span>
                      <span>{job.iterations}/{job.maxIterations} iterations</span>
                    </div>
                    <Progress value={job.progress} />
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <StatCard title="Progress" value={`${job.progress.toFixed(1)}%`} />
                    <StatCard title="Iterations" value={job.iterations} />
                    <StatCard title="Current Value" value={job.currentValue?.toFixed(1) || 'N/A'} />
                    <StatCard title="Best Value" value={job.bestValue?.toFixed(1) || 'N/A'} />
                  </div>
                </div>
              </StandardCard>
            ))}
            {solveJobs.length === 0 && (
              <StandardCard title="No Active Jobs">
                <div className="text-center py-8">
                  <Cpu className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    No active solving jobs. Start solving a problem to see progress here.
                  </p>
                </div>
              </StandardCard>
            )}
          </div>
        </TabsContent>

        <TabsContent value="history" className="space-y-6">
          <div className="space-y-4">
            {solutionHistory.map((solution) => (
              <StandardCard
                key={solution.id}
                title={solution.problemName}
                description={`Solved on ${new Date(solution.solvedAt).toLocaleString()} • ${solution.time}ms`}
                icon={Award}
                badge={{ text: solution.algorithm.replace('_', ' '), variant: 'outline' }}
              >
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <StatCard title="Solution Value" value={solution.value.toLocaleString()} />
                  <StatCard title="Solve Time" value={`${solution.time}ms`} />
                  <StatCard title="Iterations" value={solution.iterations} />
                  <StatCard title="Algorithm" value="" icon={getAlgorithmIcon(solution.algorithm)} />
                </div>
                <div className="mt-4 p-3 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground mb-2">Algorithm Parameters:</p>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(solution.parameters).map(([key, value]) => (
                      <Badge key={key} variant="secondary" className="text-xs">
                        {key}: {typeof value === 'number' ? value.toFixed(2) : String(value)}
                      </Badge>
                    ))}
                  </div>
                </div>
              </StandardCard>
            ))}
            {solutionHistory.length === 0 && (
              <StandardCard title="No Solution History">
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    No solution history yet. Solve some problems to see results here.
                  </p>
                </div>
              </StandardCard>
            )}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          {selectedProblem && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <StandardCard title="Problem Statistics" icon={BarChart3} description={`Performance metrics for ${selectedProblem.name}`}>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <StatCard title="Problem Size" value={selectedProblem.size} />
                    <StatCard title="Solve Attempts" value={selectedProblem.attempts} />
                  </div>
                  {selectedProblem.bestSolution && (
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Best Solution Value</span>
                        <span className="font-semibold">{selectedProblem.bestSolution.value.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Solve Time</span>
                        <span className="font-semibold">{selectedProblem.bestSolution.time}ms</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Algorithm Used</span>
                        <Badge variant="outline">{selectedProblem.bestSolution.algorithm}</Badge>
                      </div>
                    </div>
                  )}
                </div>
              </StandardCard>

              <StandardCard title="Solver Performance" icon={TrendingUp} description="Algorithm comparison and efficiency metrics">
                <div className="space-y-4">
                  {configs.filter(c => c.isActive).map((config) => (
                    <div key={config.id} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{config.name}</span>
                        <div className="flex items-center gap-1">
                          <Badge variant="outline" className="text-xs">
                            {(config.performance.successRate * 100).toFixed(0)}%
                          </Badge>
                        </div>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Avg: {config.performance.avgSolveTime}ms • Solved: {config.performance.problemsSolved}
                      </div>
                      <Progress
                        value={config.performance.successRate * 100}
                        className="mt-2 h-2"
                      />
                    </div>
                  ))}
                </div>
              </StandardCard>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </DashboardPage>
  );
};

export default SRSManagement;