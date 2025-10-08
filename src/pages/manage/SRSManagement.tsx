import React, { useState } from 'react';
import { DashboardPage } from "@/components/layout/StandardPage";
import { StandardCard, StatCard } from "@/components/ui/StandardCard";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Cpu,
  Plus,
  Settings,
  FileText,
  Award,
  AlertCircle,
  Loader2,
  BarChart3,
  TrendingUp
} from 'lucide-react';

import { ProblemInstance } from '@/types/srs';
import { useSRSData } from './srs/hooks/useSRSData';
import { useProblemFormValidation, useConfigFormValidation } from './srs/hooks/useFormValidation';
import { useSRSSolver } from './srs/hooks/useSRSSolver';
import { CreateProblemDialog } from './srs/components/CreateProblemDialog';
import { CreateConfigDialog } from './srs/components/CreateConfigDialog';
import { ProblemCard } from './srs/components/ProblemCard';
import { ConfigCard } from './srs/components/ConfigCard';
import { JobCard } from './srs/components/JobCard';
import { SolutionCard } from './srs/components/SolutionCard';
import { FormData as ProblemFormData, ConfigFormData } from './srs/types';
import { getAlgorithmIcon } from './utils';

const SRSManagement = () => {
  const [selectedProblem, setSelectedProblem] = useState<ProblemInstance | null>(null);
  const [showCreateProblemDialog, setShowCreateProblemDialog] = useState(false);
  const [showCreateConfigDialog, setShowCreateConfigDialog] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('problems');

  // Data management hook
  const {
    problems,
    configs,
    solveJobs,
    solutionHistory,
    isLoading,
    error,
    createProblem,
    createConfig,
    updateProblem,
    deleteProblem,
    deleteConfig,
    createJob,
    updateJob,
    addSolution
  } = useSRSData();

  // Problem form validation hook
  const problemFormInitialData: ProblemFormData = {
    problemName: '',
    problemType: '',
    problemDesc: '',
    problemSize: '',
    problemData: null
  };

  const problemFormValidation = useProblemFormValidation(problemFormInitialData);

  // Config form validation hook
  const configFormInitialData: ConfigFormData = {
    configName: '',
    algorithm: '',
    configDesc: '',
    maxIterations: '1000',
    timeout: '300',
    temperature: 1.0,
    coolingRate: 0.95,
    populationSize: 100,
    mutationRate: 0.1
  };

  const configFormValidation = useConfigFormValidation(configFormInitialData);

  // Solver hook
  const { startSolving, stopSolving } = useSRSSolver({
    problems,
    configs,
    jobs: solveJobs,
    createJob,
    updateJob,
    updateProblem,
    addSolution
  });

  // Event handlers
  const handleCreateProblem = async () => {
    if (!problemFormValidation.validate()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await createProblem({
        name: problemFormValidation.formData.problemName,
        type: problemFormValidation.formData.problemType as ProblemInstance['type'],
        description: problemFormValidation.formData.problemDesc || undefined,
        size: parseInt(problemFormValidation.formData.problemSize),
        difficulty: 'medium', // Default to medium since it's removed from the form
        status: 'unsolved',
        attempts: 0,
        createdAt: new Date().toISOString(),
        id: `problem_${Date.now()}`
      });
      problemFormValidation.reset();
      setShowCreateProblemDialog(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateConfig = async () => {
    if (!configFormValidation.validate()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await createConfig({
        id: `config_${Date.now()}`,
        name: configFormValidation.formData.configName,
        description: configFormValidation.formData.configDesc || undefined,
        algorithm: configFormValidation.formData.algorithm as 'quantum_annealing' | 'simulated_annealing' | 'genetic_algorithm' | 'branch_bound' | 'hybrid',
        parameters: {
          maxIterations: parseInt(configFormValidation.formData.maxIterations),
          temperature: configFormValidation.formData.temperature,
          coolingRate: configFormValidation.formData.coolingRate,
          populationSize: configFormValidation.formData.populationSize,
          mutationRate: configFormValidation.formData.mutationRate,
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
      });
      configFormValidation.reset();
      setShowCreateConfigDialog(false);
      // Switch to Solvers tab to show the newly created config
      setActiveTab('solvers');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSolveProblem = async (problemId: string) => {
    const defaultConfig = configs.find(c => c.isActive);
    if (!defaultConfig) {
      return;
    }
    await startSolving(problemId, defaultConfig.id);
  };

  // Loading and error states
  if (isLoading) {
    return (
      <DashboardPage
        title="SRS Management"
        description="Solve NP-complete problems using quantum-enhanced symbolic resonance algorithms."
      >
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </DashboardPage>
    );
  }

  if (error) {
    return (
      <DashboardPage
        title="SRS Management"
        description="Solve NP-complete problems using quantum-enhanced symbolic resonance algorithms."
      >
        <StandardCard
          title="Error Loading Data"
          icon={AlertCircle}
          badge={{ text: 'Error', variant: 'destructive' }}
        >
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>Reload Page</Button>
        </StandardCard>
      </DashboardPage>
    );
  }

  return (
    <DashboardPage
      title="SRS Management"
      description="Solve NP-complete problems using quantum-enhanced symbolic resonance algorithms."
      actions={
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => setShowCreateConfigDialog(true)}>
            <Settings className="h-4 w-4 mr-2" />
            New Solver Config
          </Button>
          <Button 
            className="bg-gradient-to-r from-violet-600 to-purple-600"
            onClick={() => setShowCreateProblemDialog(true)}
          >
            <Plus className="h-4 w-4 mr-2" />
            New Problem
          </Button>
        </div>
      }
    >
      <CreateProblemDialog
        open={showCreateProblemDialog}
        onOpenChange={setShowCreateProblemDialog}
        formData={problemFormValidation.formData}
        formErrors={problemFormValidation.errors}
        isSubmitting={isSubmitting}
        onFormChange={(field, value) => {
          problemFormValidation.setFormData(prev => ({ ...prev, [field]: value }));
        }}
        onSubmit={handleCreateProblem}
      />

      <CreateConfigDialog
        open={showCreateConfigDialog}
        onOpenChange={setShowCreateConfigDialog}
        formData={configFormValidation.formData}
        formErrors={configFormValidation.errors}
        isSubmitting={isSubmitting}
        onFormChange={(field, value) => {
          configFormValidation.setFormData(prev => ({ ...prev, [field]: value }));
        }}
        onSubmit={handleCreateConfig}
      />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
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
              <ProblemCard
                key={problem.id}
                problem={problem}
                onSolve={handleSolveProblem}
                onDelete={deleteProblem}
                onViewDetails={setSelectedProblem}
              />
            ))}
          </div>
          {problems.length === 0 && (
            <StandardCard title="No Problems">
              <div className="text-center py-8">
                <Cpu className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  No problems defined yet. Create a new problem to get started.
                </p>
              </div>
            </StandardCard>
          )}
        </TabsContent>

        <TabsContent value="solvers" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {configs.map((config) => (
              <ConfigCard
                key={config.id}
                config={config}
                onDelete={deleteConfig}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="jobs" className="space-y-6">
          <div className="space-y-4">
            {solveJobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                onStop={stopSolving}
              />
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
              <SolutionCard
                key={solution.id}
                solution={solution}
              />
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
              <StandardCard 
                title="Problem Statistics" 
                icon={BarChart3} 
                description={`Performance metrics for ${selectedProblem.name}`}
              >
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

              <StandardCard 
                title="Solver Performance" 
                icon={TrendingUp} 
                description="Algorithm comparison and efficiency metrics"
              >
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
          {!selectedProblem && (
            <StandardCard title="Analytics">
              <div className="text-center py-8">
                <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  Select a problem to view detailed analytics.
                </p>
              </div>
            </StandardCard>
          )}
        </TabsContent>
      </Tabs>
    </DashboardPage>
  );
};

export default SRSManagement;