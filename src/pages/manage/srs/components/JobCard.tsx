import React from 'react';
import { StandardCard } from "@/components/ui/StandardCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { StopCircle } from 'lucide-react';
import { SolveJob } from '@/types/srs';
import { getStatusBadge, getStatusIcon } from '../../utils';

interface JobCardProps {
  job: SolveJob;
  onStop: (jobId: string) => void;
}

export const JobCard: React.FC<JobCardProps> = ({
  job,
  onStop
}) => {
  const statusBadge = getStatusBadge(job.status);
  const StatusIcon = getStatusIcon(job.status);

  return (
    <StandardCard
      title={job.problemName}
      description={`Config: ${job.configName}`}
      icon={StatusIcon}
      badge={statusBadge}
    >
      <div className="space-y-3">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">{job.progress.toFixed(1)}%</span>
          </div>
          <Progress value={job.progress} />
        </div>

        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>
            <span className="text-muted-foreground">Iterations:</span>{' '}
            <span className="font-medium">{job.iterations} / {job.maxIterations}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Started:</span>{' '}
            <span className="font-medium">{new Date(job.startTime).toLocaleTimeString()}</span>
          </div>
          {job.currentValue !== undefined && (
            <div className="col-span-2">
              <span className="text-muted-foreground">Current Value:</span>{' '}
              <span className="font-medium">{job.currentValue.toFixed(2)}</span>
            </div>
          )}
          {job.bestValue !== undefined && (
            <div className="col-span-2">
              <span className="text-muted-foreground">Best Value:</span>{' '}
              <span className="font-medium text-green-600">{job.bestValue.toFixed(2)}</span>
            </div>
          )}
        </div>

        {job.status === 'running' && (
          <div className="flex gap-2 pt-2">
            <Button
              size="sm"
              variant="destructive"
              onClick={() => onStop(job.id)}
            >
              <StopCircle className="h-4 w-4 mr-1" />
              Stop
            </Button>
          </div>
        )}
      </div>
    </StandardCard>
  );
};