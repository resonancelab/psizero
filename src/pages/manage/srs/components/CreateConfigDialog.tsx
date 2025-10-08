import React from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Loader2 } from 'lucide-react';
import { ConfigFormData, FormErrors } from '../types';

interface CreateConfigDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  formData: ConfigFormData;
  formErrors: FormErrors;
  isSubmitting: boolean;
  onFormChange: <K extends keyof ConfigFormData>(field: K, value: ConfigFormData[K]) => void;
  onSubmit: () => void;
}

export const CreateConfigDialog: React.FC<CreateConfigDialogProps> = ({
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
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Solver Configuration</DialogTitle>
          <DialogDescription>
            Configure solver parameters and optimization settings
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="configName">
              Configuration Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="configName"
              value={formData.configName}
              onChange={(e) => onFormChange('configName', e.target.value)}
              placeholder="Enter configuration name"
              className={formErrors.configName ? 'border-destructive' : ''}
            />
            {formErrors.configName && (
              <p className="text-sm text-destructive">{formErrors.configName}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="algorithm">
              Algorithm <span className="text-destructive">*</span>
            </Label>
            <Select 
              value={formData.algorithm} 
              onValueChange={(value) => onFormChange('algorithm', value as ConfigFormData['algorithm'])}
            >
              <SelectTrigger className={formErrors.algorithm ? 'border-destructive' : ''}>
                <SelectValue placeholder="Select algorithm" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="quantum_annealing">Quantum Annealing</SelectItem>
                <SelectItem value="simulated_annealing">Simulated Annealing</SelectItem>
                <SelectItem value="genetic_algorithm">Genetic Algorithm</SelectItem>
                <SelectItem value="branch_bound">Branch & Bound</SelectItem>
                <SelectItem value="hybrid">Hybrid Approach</SelectItem>
              </SelectContent>
            </Select>
            {formErrors.algorithm && (
              <p className="text-sm text-destructive">{formErrors.algorithm}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="configDesc">Description</Label>
            <Textarea
              id="configDesc"
              value={formData.configDesc}
              onChange={(e) => onFormChange('configDesc', e.target.value)}
              placeholder="Describe this configuration"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="maxIterations">
              Max Iterations <span className="text-destructive">*</span>
            </Label>
            <Input
              id="maxIterations"
              type="number"
              value={formData.maxIterations}
              onChange={(e) => onFormChange('maxIterations', e.target.value)}
              placeholder="Enter maximum iterations"
              min="1"
              className={formErrors.maxIterations ? 'border-destructive' : ''}
            />
            {formErrors.maxIterations && (
              <p className="text-sm text-destructive">{formErrors.maxIterations}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="timeout">
              Timeout (seconds) <span className="text-destructive">*</span>
            </Label>
            <Input
              id="timeout"
              type="number"
              value={formData.timeout}
              onChange={(e) => onFormChange('timeout', e.target.value)}
              placeholder="Enter timeout in seconds"
              min="1"
              className={formErrors.timeout ? 'border-destructive' : ''}
            />
            {formErrors.timeout && (
              <p className="text-sm text-destructive">{formErrors.timeout}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>
              Temperature: {formData.temperature}
            </Label>
            <Slider
              value={[formData.temperature]}
              onValueChange={(value) => onFormChange('temperature', value[0])}
              min={0.1}
              max={10}
              step={0.1}
            />
            <p className="text-xs text-muted-foreground">
              Initial temperature for simulated annealing
            </p>
          </div>

          <div className="space-y-2">
            <Label>
              Cooling Rate: {formData.coolingRate}
            </Label>
            <Slider
              value={[formData.coolingRate]}
              onValueChange={(value) => onFormChange('coolingRate', value[0])}
              min={0.01}
              max={0.99}
              step={0.01}
            />
            <p className="text-xs text-muted-foreground">
              Rate at which temperature decreases (0.01 - 0.99)
            </p>
          </div>

          <div className="space-y-2">
            <Label>
              Population Size: {formData.populationSize}
            </Label>
            <Slider
              value={[formData.populationSize]}
              onValueChange={(value) => onFormChange('populationSize', value[0])}
              min={10}
              max={1000}
              step={10}
            />
            <p className="text-xs text-muted-foreground">
              Number of individuals in genetic algorithm population
            </p>
          </div>

          <div className="space-y-2">
            <Label>
              Mutation Rate: {formData.mutationRate}
            </Label>
            <Slider
              value={[formData.mutationRate]}
              onValueChange={(value) => onFormChange('mutationRate', value[0])}
              min={0.01}
              max={1}
              step={0.01}
            />
            <p className="text-xs text-muted-foreground">
              Probability of mutation in genetic algorithm (0.01 - 1.0)
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button 
              onClick={onSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Configuration
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};