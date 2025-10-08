import { useState, useCallback, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { ProblemInstance, SolverConfig, SolveJob, SolutionHistory } from '@/types/srs';
import srsApi from '@/lib/api/services/srs';

export const useSRSData = () => {
  const { toast } = useToast();
  const [problems, setProblems] = useState<ProblemInstance[]>([]);
  const [configs, setConfigs] = useState<SolverConfig[]>([]);
  const [solveJobs, setSolveJobs] = useState<SolveJob[]>([]);
  const [solutionHistory, setSolutionHistory] = useState<SolutionHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProblems = useCallback(async () => {
    try {
      setError(null);
      const response = await srsApi.getProblems();
      if (response.data && Array.isArray(response.data)) {
        // Map API response to ProblemInstance format
        const mappedProblems: ProblemInstance[] = response.data.map((p) => ({
          id: p.id,
          name: p.name,
          type: p.type,
          description: p.description,
          size: p.size,
          difficulty: p.difficulty,
          status: p.status,
          attempts: p.attempts,
          createdAt: p.createdAt,
          bestSolution: p.bestSolution
        }));
        setProblems(mappedProblems);
      } else {
        // If no data or not an array, set empty array
        setProblems([]);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch problems';
      setError(message);
      toast({
        title: "Error Loading Problems",
        description: message,
        variant: "destructive"
      });
    }
  }, [toast]);

  const fetchConfigs = useCallback(async () => {
    try {
      setError(null);
      const response = await srsApi.getConfigs();
      if (response.data && Array.isArray(response.data) && response.data.length > 0) {
        // Map API response to SolverConfig format
        const mappedConfigs: SolverConfig[] = response.data.map((c) => ({
          id: c.id,
          name: c.name,
          description: c.description,
          algorithm: c.algorithm,
          parameters: {
            maxIterations: c.parameters.maxIterations,
            temperature: c.parameters.temperature ?? 1.0,
            coolingRate: c.parameters.coolingRate ?? 0.95,
            populationSize: c.parameters.populationSize,
            mutationRate: c.parameters.mutationRate,
            primeBasisSize: c.parameters.primeBasisSize ?? 17,
            resonanceThreshold: c.parameters.resonanceThreshold ?? 0.85
          },
          isActive: c.isActive,
          createdAt: c.createdAt,
          performance: c.performance || {
            avgSolveTime: 0,
            successRate: 0,
            problemsSolved: 0
          }
        }));
        setConfigs(mappedConfigs);
      } else {
        // Create default config if none exist
        const defaultConfig: SolverConfig = {
          id: '', // Let backend generate ID
          name: 'Default Quantum Annealer',
          description: 'Standard quantum annealing configuration',
          algorithm: 'quantum_annealing',
          parameters: {
            maxIterations: 1000,
            temperature: 100.0,
            coolingRate: 0.95,
            primeBasisSize: 17,
            resonanceThreshold: 0.85
          },
          isActive: true,
          createdAt: new Date().toISOString(),
          performance: {
            avgSolveTime: 0,
            successRate: 0,
            problemsSolved: 0
          }
        };
        
        // Try to create it via API
        try {
          const response = await srsApi.createConfig(defaultConfig);
          if (response.data) {
            const mappedConfig: SolverConfig = {
              id: response.data.id,
              name: response.data.name,
              description: response.data.description,
              algorithm: response.data.algorithm,
              parameters: {
                maxIterations: response.data.parameters.maxIterations,
                temperature: response.data.parameters.temperature ?? 1.0,
                coolingRate: response.data.parameters.coolingRate ?? 0.95,
                populationSize: response.data.parameters.populationSize,
                mutationRate: response.data.parameters.mutationRate,
                primeBasisSize: response.data.parameters.primeBasisSize ?? 17,
                resonanceThreshold: response.data.parameters.resonanceThreshold ?? 0.85
              },
              isActive: response.data.isActive,
              createdAt: response.data.createdAt,
              performance: response.data.performance || {
                avgSolveTime: 0,
                successRate: 0,
                problemsSolved: 0
              }
            };
            setConfigs([mappedConfig]);
          } else {
            // Fallback to empty array if creation fails
            setConfigs([]);
          }
        } catch (createErr) {
          console.error('Failed to create default config:', createErr);
          // Just set empty array if creation fails
          setConfigs([]);
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch configurations';
      setError(message);
      toast({
        title: "Error Loading Configurations",
        description: message,
        variant: "destructive"
      });
    }
  }, [toast]);

  const fetchJobs = useCallback(async () => {
    try {
      const storedJobs = localStorage.getItem('srs_jobs');
      if (storedJobs) {
        setSolveJobs(JSON.parse(storedJobs));
      }
    } catch (err) {
      console.error('Failed to fetch jobs:', err);
    }
  }, []);

  const fetchHistory = useCallback(async () => {
    try {
      const storedHistory = localStorage.getItem('srs_history');
      if (storedHistory) {
        setSolutionHistory(JSON.parse(storedHistory));
      }
    } catch (err) {
      console.error('Failed to fetch history:', err);
    }
  }, []);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      await Promise.all([
        fetchProblems(),
        fetchConfigs(),
        fetchJobs(),
        fetchHistory()
      ]);
    } catch (err) {
      console.error('Error loading data:', err);
    } finally {
      setIsLoading(false);
    }
  }, [fetchProblems, fetchConfigs, fetchJobs, fetchHistory]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const createProblem = useCallback(async (problem: ProblemInstance) => {
    try {
      const response = await srsApi.createProblem(problem);
      if (response.data) {
        // Use the original problem if response doesn't have all the data
        const mappedProblem: ProblemInstance = {
          id: response.data.id || problem.id,
          name: response.data.name || problem.name,
          type: response.data.type || problem.type,
          description: response.data.description || problem.description,
          size: response.data.size ?? problem.size,
          difficulty: response.data.difficulty || problem.difficulty,
          status: response.data.status || problem.status,
          attempts: response.data.attempts ?? problem.attempts,
          createdAt: response.data.createdAt || problem.createdAt,
          bestSolution: response.data.bestSolution || problem.bestSolution
        };
        setProblems([...problems, mappedProblem]);
        toast({
          title: "Problem Created",
          description: `${mappedProblem.name} has been created successfully.`,
        });
      }
    } catch (err) {
      toast({
        title: "Error Creating Problem",
        description: err instanceof Error ? err.message : 'Failed to create problem',
        variant: "destructive"
      });
    }
  }, [problems, toast]);

  const createConfig = useCallback(async (config: SolverConfig) => {
    try {
      const response = await srsApi.createConfig(config);
      if (response.data) {
        // Use the original config if response doesn't have all the data
        const mappedConfig: SolverConfig = {
          id: response.data.id || config.id,
          name: response.data.name || config.name,
          description: response.data.description || config.description,
          algorithm: response.data.algorithm || config.algorithm,
          parameters: response.data.parameters ? {
            maxIterations: response.data.parameters.maxIterations ?? config.parameters.maxIterations,
            temperature: response.data.parameters.temperature ?? config.parameters.temperature ?? 1.0,
            coolingRate: response.data.parameters.coolingRate ?? config.parameters.coolingRate ?? 0.95,
            populationSize: response.data.parameters.populationSize ?? config.parameters.populationSize,
            mutationRate: response.data.parameters.mutationRate ?? config.parameters.mutationRate,
            primeBasisSize: response.data.parameters.primeBasisSize ?? config.parameters.primeBasisSize ?? 17,
            resonanceThreshold: response.data.parameters.resonanceThreshold ?? config.parameters.resonanceThreshold ?? 0.85
          } : config.parameters,
          isActive: response.data.isActive ?? config.isActive,
          createdAt: response.data.createdAt || config.createdAt,
          performance: response.data.performance || config.performance || {
            avgSolveTime: 0,
            successRate: 0,
            problemsSolved: 0
          }
        };
        setConfigs([...configs, mappedConfig]);
        toast({
          title: "Solver Configuration Created",
          description: `${mappedConfig.name} has been created successfully. View it in the Solvers tab.`,
        });
      }
    } catch (err) {
      toast({
        title: "Error Creating Config",
        description: err instanceof Error ? err.message : 'Failed to create configuration',
        variant: "destructive"
      });
    }
  }, [configs, toast]);

  const createJob = useCallback((job: SolveJob) => {
    const updatedJobs = [...solveJobs, job];
    setSolveJobs(updatedJobs);
    localStorage.setItem('srs_jobs', JSON.stringify(updatedJobs));
  }, [solveJobs]);

  const updateJob = useCallback((jobId: string, updates: Partial<SolveJob>) => {
    const updatedJobs = solveJobs.map(job =>
      job.id === jobId ? { ...job, ...updates } : job
    );
    setSolveJobs(updatedJobs);
    localStorage.setItem('srs_jobs', JSON.stringify(updatedJobs));
  }, [solveJobs]);

  const updateProblem = useCallback((problemId: string, updates: Partial<ProblemInstance>) => {
    const updatedProblems = problems.map(p =>
      p.id === problemId ? { ...p, ...updates } : p
    );
    setProblems(updatedProblems);
    localStorage.setItem('srs_problems', JSON.stringify(updatedProblems));
  }, [problems]);

  const deleteProblem = useCallback(async (problemId: string) => {
    try {
      await srsApi.deleteProblem(problemId);
      setProblems(problems.filter(p => p.id !== problemId));
      setSolveJobs(solveJobs.filter(j => j.problemId !== problemId));
      setSolutionHistory(solutionHistory.filter(h => h.problemId !== problemId));
    } catch (err) {
      toast({
        title: "Error Deleting Problem",
        description: err instanceof Error ? err.message : 'Failed to delete problem',
        variant: "destructive"
      });
    }
  }, [problems, solveJobs, solutionHistory, toast]);

  const deleteConfig = useCallback(async (configId: string) => {
    try {
      await srsApi.deleteConfig(configId);
      setConfigs(configs.filter(c => c.id !== configId));
    } catch (err) {
      toast({
        title: "Error Deleting Config",
        description: err instanceof Error ? err.message : 'Failed to delete configuration',
        variant: "destructive"
      });
    }
  }, [configs, toast]);

  const addSolution = useCallback((solution: SolutionHistory) => {
    const updated = [solution, ...solutionHistory];
    setSolutionHistory(updated);
    localStorage.setItem('srs_history', JSON.stringify(updated));
  }, [solutionHistory]);

  return {
    problems,
    configs,
    solveJobs,
    solutionHistory,
    isLoading,
    error,
    createProblem,
    createConfig,
    createJob,
    updateJob,
    updateProblem,
    deleteProblem,
    deleteConfig,
    addSolution,
    reload: loadData
  };
};