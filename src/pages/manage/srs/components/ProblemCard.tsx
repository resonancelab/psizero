import React from 'react';
import { StandardCard } from "@/components/ui/StandardCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Play, Trash2, FileText } from 'lucide-react';
import { ProblemInstance } from '@/types/srs';
import { getStatusBadge, getDifficultyBadge, getProblemTypeIcon } from '../../utils';

interface ProblemCardProps {
  problem: ProblemInstance;
  onSolve: (problemId: string) => void;
  onDelete: (problemId: string) => void;
  onViewDetails: (problem: ProblemInstance) => void;
}

export const ProblemCard: React.FC<ProblemCardProps> = ({
  problem,
  onSolve,
  onDelete,
  onViewDetails
}) => {
  const TypeIcon = getProblemTypeIcon(problem.type);

  const statusBadge = getStatusBadge(problem.status);
  const difficultyBadge = getDifficultyBadge(problem.difficulty);

  return (
    <StandardCard
      title={problem.name}
      description={problem.description}
      icon={TypeIcon}
      badge={statusBadge}
    >
      <div className="space-y-3">
        <div className="flex gap-2 flex-wrap">
          <Badge variant={difficultyBadge.variant}>{difficultyBadge.text}</Badge>
          <Badge variant="outline">{problem.type}</Badge>
        </div>

        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>
            <span className="text-muted-foreground">Size:</span>{' '}
            <span className="font-medium">{problem.size}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Attempts:</span>{' '}
            <span className="font-medium">{problem.attempts}</span>
          </div>
        </div>

        {problem.bestSolution && (
          <div className="p-2 bg-muted rounded-md text-sm">
            <div className="font-medium text-green-600">Best Solution</div>
            <div className="grid grid-cols-2 gap-1 mt-1">
              <div>
                <span className="text-muted-foreground">Value:</span>{' '}
                {problem.bestSolution.value.toFixed(2)}
              </div>
              <div>
                <span className="text-muted-foreground">Time:</span>{' '}
                {problem.bestSolution.time}ms
              </div>
            </div>
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <Button
            size="sm"
            onClick={() => onSolve(problem.id)}
            disabled={problem.status === 'solving'}
          >
            <Play className="h-4 w-4 mr-1" />
            Solve
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onViewDetails(problem)}
          >
            <FileText className="h-4 w-4 mr-1" />
            Details
          </Button>
          <Button
            size="sm"
            variant="destructive"
            onClick={() => onDelete(problem.id)}
            disabled={problem.status === 'solving'}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </StandardCard>
  );
};