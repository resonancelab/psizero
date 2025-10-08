import { useCallback } from 'react';
import { ProblemInstance, SolverConfig, SolveJob, SolutionHistory } from '@/types/srs';
import { useToast } from '@/hooks/use-toast';

interface UseSRSSolverProps {
  problems: ProblemInstance[];
  configs: SolverConfig[];
  jobs: SolveJob[];
  createJob: (job: SolveJob) => void;
  updateJob: (jobId: string, updates: Partial<SolveJob>) => void;
  updateProblem: (problemId: string, updates: Partial<ProblemInstance>) => void;
  addSolution: (solution: SolutionHistory) => void;
}

export const useSRSSolver = ({
  problems,
  configs,
  jobs,
  createJob,
  updateJob,
  updateProblem,
  addSolution
}: UseSRSSolverProps) => {
  const { toast } = useToast();

  const startSolving = useCallback(async (problemId: string, configId: string) => {
    const problem = problems.find(p => p.id === problemId);
    const config = configs.find(c => c.id === configId);
    
    if (!problem || !config) {
      toast({
        title: "Error",
        description: "Problem or configuration not found",
        variant: "destructive"
      });
      return;
    }

    try {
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
      
      createJob(newJob);
      updateProblem(problemId, { status: 'solving' as const, attempts: problem.attempts + 1 });
      
      toast({
        title: "Solving Started",
        description: `Started solving ${problem.name} with ${config.name}`,
      });

      // Simulate solving process
      simulateSolving(newJob, problem, config, jobs, updateJob, updateProblem, addSolution);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to start solving';
      toast({
        title: "Error Starting Solver",
        description: message,
        variant: "destructive"
      });
    }
  }, [problems, configs, createJob, updateJob, updateProblem, addSolution, toast, jobs]);

  const stopSolving = useCallback((jobId: string) => {
    try {
      updateJob(jobId, { status: 'cancelled' as const });
      toast({
        title: "Solving Stopped",
        description: "The solving process has been cancelled.",
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to stop solving';
      toast({
        title: "Error",
        description: message,
        variant: "destructive"
      });
    }
  }, [updateJob, toast]);

  return {
    startSolving,
    stopSolving
  };
};

const simulateSolving = (
  initialJob: SolveJob,
  problem: ProblemInstance,
  config: SolverConfig,
  jobs: SolveJob[],
  updateJob: (jobId: string, updates: Partial<SolveJob>) => void,
  updateProblem: (problemId: string, updates: Partial<ProblemInstance>) => void,
  addSolution: (solution: SolutionHistory) => void
) => {
  let currentProgress = 0;
  let currentValue = Math.random() * 1000;
  
  const interval = setInterval(() => {
    // Find current job state
    const job = jobs.find(j => j.id === initialJob.id);
    
    if (!job || job.status !== 'running') {
      clearInterval(interval);
      return;
    }

    currentProgress = Math.min(100, currentProgress + Math.random() * 5);
    const newIterations = Math.floor((currentProgress / 100) * initialJob.maxIterations);
    currentValue = currentValue + Math.random() * 10 - 5;

    if (currentProgress >= 100) {
      clearInterval(interval);
      
      const solution: SolutionHistory = {
        id: `solution_${Date.now()}`,
        problemId: problem.id,
        problemName: problem.name,
        algorithm: config.algorithm,
        value: Math.random() * 10000,
        time: Math.floor(Math.random() * 5000),
        iterations: config.parameters.maxIterations,
        solvedAt: new Date().toISOString(),
        parameters: {
          temperature: config.parameters.temperature,
          coolingRate: config.parameters.coolingRate
        }
      };

      addSolution(solution);
      updateProblem(problem.id, {
        status: 'solved' as const,
        bestSolution: {
          value: solution.value,
          time: solution.time,
          algorithm: config.algorithm,
          solvedAt: solution.solvedAt
        }
      });

      updateJob(initialJob.id, {
        status: 'completed' as const,
        progress: 100,
        iterations: config.parameters.maxIterations
      });
    } else {
      updateJob(initialJob.id, {
        progress: currentProgress,
        iterations: newIterations,
        currentValue
      });
    }
  }, 2000);
};