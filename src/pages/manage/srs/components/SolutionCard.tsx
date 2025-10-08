import React from 'react';
import { StandardCard } from "@/components/ui/StandardCard";
import { Badge } from "@/components/ui/badge";
import { Award } from 'lucide-react';
import { SolutionHistory } from '@/types/srs';
import { getAlgorithmIcon } from '../../utils';

interface SolutionCardProps {
  solution: SolutionHistory;
}

export const SolutionCard: React.FC<SolutionCardProps> = ({
  solution
}) => {
  const AlgorithmIcon = getAlgorithmIcon(solution.algorithm);

  return (
    <StandardCard
      title={solution.problemName}
      description={`Solved on ${new Date(solution.solvedAt).toLocaleString()}`}
      icon={Award}
      badge={{ text: 'Solved', variant: 'default' }}
    >
      <div className="space-y-3">
        <div className="flex gap-2 flex-wrap">
          <Badge variant="outline" className="flex items-center gap-1">
            <AlgorithmIcon className="h-3 w-3" />
            {solution.algorithm}
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>
            <span className="text-muted-foreground">Solution Value:</span>{' '}
            <span className="font-medium text-green-600">{solution.value.toFixed(2)}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Solve Time:</span>{' '}
            <span className="font-medium">{solution.time}ms</span>
          </div>
          <div>
            <span className="text-muted-foreground">Iterations:</span>{' '}
            <span className="font-medium">{solution.iterations.toLocaleString()}</span>
          </div>
        </div>

        {Object.keys(solution.parameters).length > 0 && (
          <div className="p-2 bg-muted rounded-md">
            <div className="text-xs font-medium text-muted-foreground mb-1">Parameters</div>
            <div className="grid grid-cols-2 gap-1 text-xs">
              {Object.entries(solution.parameters).map(([key, value]) => (
                <div key={key}>
                  <span className="text-muted-foreground">{key}:</span>{' '}
                  <span className="font-medium">{String(value)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </StandardCard>
  );
};