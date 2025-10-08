import React from 'react';
import { Link } from 'react-router-dom';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Info, FileText, Hash, Upload, Sparkles, ExternalLink } from 'lucide-react';
import { FormData, FormErrors } from '../types';

// Problem type information for better UX
const PROBLEM_TYPES = {
  TSP: {
    name: 'Traveling Salesman Problem',
    description: 'Find the shortest route visiting all cities exactly once',
    icon: '🗺️',
    example: 'Optimize delivery routes, circuit design'
  },
  SAT: {
    name: 'Boolean Satisfiability',
    description: 'Determine if a boolean formula can be satisfied',
    icon: '⚡',
    example: 'Logic verification, constraint solving'
  },
  KNAPSACK: {
    name: 'Knapsack Problem',
    description: 'Maximize value while staying within weight limit',
    icon: '🎒',
    example: 'Resource allocation, portfolio optimization'
  },
  GRAPH_COLORING: {
    name: 'Graph Coloring',
    description: 'Color graph vertices with minimum colors',
    icon: '🎨',
    example: 'Scheduling, register allocation'
  },
  MAX_CLIQUE: {
    name: 'Maximum Clique',
    description: 'Find largest complete subgraph',
    icon: '🔗',
    example: 'Social network analysis, bioinformatics'
  },
  SUBSET_SUM: {
    name: 'Subset Sum',
    description: 'Find subset that sums to target value',
    icon: '➕',
    example: 'Partition problems, cryptography'
  }
};

interface CreateProblemDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  formData: FormData;
  formErrors: FormErrors;
  isSubmitting: boolean;
  onFormChange: <K extends keyof FormData>(field: K, value: FormData[K]) => void;
  onSubmit: () => void;
}

export const CreateProblemDialog: React.FC<CreateProblemDialogProps> = ({
  open,
  onOpenChange,
  formData,
  formErrors,
  isSubmitting,
  onFormChange,
  onSubmit
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Sparkles className="h-6 w-6 text-violet-500" />
            Create New Problem
          </DialogTitle>
          <DialogDescription className="text-base">
            Define a new NP-complete optimization problem and let quantum algorithms find the solution
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Basic Information Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Info className="h-5 w-5" />
                Basic Information
              </CardTitle>
              <CardDescription>
                Give your problem a clear name and description
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="problemName" className="text-base font-semibold">
                  Problem Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="problemName"
                  value={formData.problemName}
                  onChange={(e) => onFormChange('problemName', e.target.value)}
                  placeholder="e.g., 'City Tour Optimization' or 'Resource Allocation Challenge'"
                  className={formErrors.problemName ? 'border-destructive' : ''}
                />
                {formErrors.problemName && (
                  <p className="text-sm text-destructive">{formErrors.problemName}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="problemDesc" className="text-base font-semibold">
                  Description <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="problemDesc"
                  value={formData.problemDesc}
                  onChange={(e) => onFormChange('problemDesc', e.target.value)}
                  placeholder="Describe what you're trying to optimize and any constraints..."
                  rows={4}
                  className={formErrors.problemDesc ? 'border-destructive' : ''}
                />
                {formErrors.problemDesc && (
                  <p className="text-sm text-destructive">{formErrors.problemDesc}</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Problem Type Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Problem Type
              </CardTitle>
              <CardDescription>
                Select the type of optimization problem
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">

              <div className="space-y-2">
                <Label htmlFor="problemType" className="text-base font-semibold">
                  Type <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={formData.problemType}
                  onValueChange={(value) => onFormChange('problemType', value as FormData['problemType'])}
                >
                  <SelectTrigger className={formErrors.problemType ? 'border-destructive' : ''}>
                    <SelectValue placeholder="Select problem type" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(PROBLEM_TYPES).map(([key, info]) => (
                      <SelectItem key={key} value={key}>
                        <div className="flex items-center gap-2">
                          <span>{info.icon}</span>
                          <span>{info.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {formErrors.problemType && (
                  <p className="text-sm text-destructive">{formErrors.problemType}</p>
                )}
              </div>

              {/* Show problem type details when selected */}
              {formData.problemType && PROBLEM_TYPES[formData.problemType] && (
                <div className="p-4 bg-violet-50 dark:bg-violet-950/20 rounded-lg border border-violet-200 dark:border-violet-800">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">{PROBLEM_TYPES[formData.problemType].icon}</span>
                    <div className="flex-1">
                      <h4 className="font-semibold text-violet-900 dark:text-violet-100">
                        {PROBLEM_TYPES[formData.problemType].name}
                      </h4>
                      <p className="text-sm text-violet-700 dark:text-violet-300 mt-1">
                        {PROBLEM_TYPES[formData.problemType].description}
                      </p>
                      <p className="text-xs text-violet-600 dark:text-violet-400 mt-2">
                        <strong>Use cases:</strong> {PROBLEM_TYPES[formData.problemType].example}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Problem Configuration Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Hash className="h-5 w-5" />
                Problem Configuration
              </CardTitle>
              <CardDescription>
                Specify the size and complexity of your problem
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">

              <div className="space-y-2">
                <Label htmlFor="problemSize" className="text-base font-semibold">
                  Problem Size <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="problemSize"
                  type="number"
                  value={formData.problemSize}
                  onChange={(e) => onFormChange('problemSize', e.target.value)}
                  placeholder="e.g., 50 (number of cities, variables, or items)"
                  min="1"
                  max="10000"
                  className={formErrors.problemSize ? 'border-destructive' : ''}
                />
                <p className="text-xs text-muted-foreground">
                  Larger problems take longer to solve. Start with smaller sizes (10-100) for testing.
                </p>
                {formErrors.problemSize && (
                  <p className="text-sm text-destructive">{formErrors.problemSize}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="problemData" className="text-base font-semibold flex items-center gap-2">
                  <Upload className="h-4 w-4" />
                  Problem Data File (Optional)
                </Label>
                <Input
                  id="problemData"
                  type="file"
                  onChange={(e) => onFormChange('problemData', e.target.files?.[0] || null)}
                  accept=".json,.csv,.txt"
                  className="cursor-pointer"
                />
                <div className="flex items-start gap-2 text-xs text-muted-foreground">
                  <Info className="h-4 w-4 shrink-0 mt-0.5" />
                  <div>
                    Upload problem-specific data like distance matrices, weights, or constraints.
                    <Link
                      to="/docs#problem-data-formats"
                      target="_blank"
                      className="inline-flex items-center gap-1 ml-1 text-violet-600 hover:text-violet-700 underline"
                    >
                      View format examples
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
              size="lg"
            >
              Cancel
            </Button>
            <Button
              onClick={onSubmit}
              disabled={isSubmitting}
              size="lg"
              className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700"
            >
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {!isSubmitting && <Sparkles className="mr-2 h-4 w-4" />}
              Create Problem
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};