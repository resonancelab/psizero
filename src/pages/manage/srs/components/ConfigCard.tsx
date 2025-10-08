import React from 'react';
import { StandardCard } from "@/components/ui/StandardCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Settings, Trash2 } from 'lucide-react';
import { SolverConfig } from '@/types/srs';
import { getAlgorithmIcon } from '../../utils';

interface ConfigCardProps {
  config: SolverConfig;
  onDelete: (configId: string) => void;
}

export const ConfigCard: React.FC<ConfigCardProps> = ({
  config,
  onDelete
}) => {
  const AlgorithmIcon = getAlgorithmIcon(config.algorithm);

  return (
    <StandardCard
      title={config.name}
      description={config.description}
      icon={AlgorithmIcon}
    >
      <div className="space-y-3">
        <div className="flex gap-2 flex-wrap">
          <Badge variant="outline">{config.algorithm}</Badge>
          {config.isActive && <Badge variant="default">Active</Badge>}
        </div>

        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>
            <span className="text-muted-foreground">Max Iterations:</span>{' '}
            <span className="font-medium">{config.parameters.maxIterations}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Success Rate:</span>{' '}
            <span className="font-medium">{(config.performance.successRate * 100).toFixed(1)}%</span>
          </div>
          <div>
            <span className="text-muted-foreground">Temperature:</span>{' '}
            <span className="font-medium">{config.parameters.temperature}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Cooling Rate:</span>{' '}
            <span className="font-medium">{config.parameters.coolingRate}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Avg Solve Time:</span>{' '}
            <span className="font-medium">{config.performance.avgSolveTime}ms</span>
          </div>
          <div>
            <span className="text-muted-foreground">Problems Solved:</span>{' '}
            <span className="font-medium">{config.performance.problemsSolved}</span>
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          <Button
            size="sm"
            variant="outline"
          >
            <Settings className="h-4 w-4 mr-1" />
            Edit
          </Button>
          <Button
            size="sm"
            variant="destructive"
            onClick={() => onDelete(config.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </StandardCard>
  );
};