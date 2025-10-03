import { StandardCard } from "@/components/ui/StandardCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Eye, Settings, Trash2, Play, Square } from 'lucide-react';
import { DisplayableModel } from "@/types/shared";
import { getStatusBadge, getStatusIcon, getBaseModelIcon } from "./utils";

interface ModelCardProps {
  model: DisplayableModel;
  onSelect: (model: DisplayableModel) => void;
  onStartFineTuning: (modelId: string) => void;
  onStopFineTuning: (modelId: string) => void;
  onDelete: (modelId: string) => void;
}

export const ModelCard = ({
  model,
  onSelect,
  onStartFineTuning,
  onStopFineTuning,
  onDelete
}: ModelCardProps) => {
  return (
    <StandardCard
      key={model.id}
      title={model.name}
      description={model.description || 'No description provided'}
      icon={getStatusIcon(model.status)}
      badge={getStatusBadge(model.status)}
      clickable
      onClick={() => onSelect(model)}
      actions={
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); }}>
            <Eye className="h-3 w-3" />
          </Button>
          <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); }}>
            <Settings className="h-3 w-3" />
          </Button>
          <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); onDelete(model.id); }}>
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {model.baseModel && getBaseModelIcon(model.baseModel)}
            <div className="flex flex-wrap gap-1">
              {model.tags.map((tag) => (
                <Badge key={tag} variant="outline" className="capitalize text-xs">
                  {tag.replace('-', ' ')}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        {model.fineTuningProgress && (model.status === 'fine-tuning' || model.status === 'training') && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Fine-tuning Progress</span>
              <span>{model.fineTuningProgress.currentStep}/{model.fineTuningProgress.totalSteps}</span>
            </div>
            <Progress value={(model.fineTuningProgress.currentStep / model.fineTuningProgress.totalSteps) * 100} />
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-muted-foreground">Loss:</span>
                <span className="font-semibold ml-1">{model.fineTuningProgress.loss.toFixed(3)}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Accuracy:</span>
                <span className="font-semibold ml-1">{(model.fineTuningProgress.accuracy * 100).toFixed(1)}%</span>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 text-sm">
          {model.stats.map((stat) => (
            <div key={stat.label}>
              <p className="text-muted-foreground">{stat.label}</p>
              <p className="font-semibold">{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="p-3 bg-muted rounded-lg">
          <p className="text-xs text-muted-foreground mb-1">Capabilities:</p>
          <div className="flex flex-wrap gap-1">
            {model.capabilities.slice(0, 3).map((capability) => (
              <Badge key={capability} variant="outline" className="text-xs">
                {capability.replace('-', ' ')}
              </Badge>
            ))}
            {model.capabilities.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{model.capabilities.length - 3} more
              </Badge>
            )}
          </div>
        </div>

        <div className="flex gap-2">
          {model.status === 'ready' && (
            <Button size="sm" className="flex-1" onClick={(e) => {
              e.stopPropagation();
              onStartFineTuning(model.id);
            }}>
              <Play className="h-3 w-3 mr-1" />
              Fine-tune
            </Button>
          )}
          {(model.status === 'fine-tuning' || model.status === 'training') && (
            <Button size="sm" variant="outline" className="flex-1" onClick={(e) => {
              e.stopPropagation();
              onStopFineTuning(model.id);
            }}>
              <Square className="h-3 w-3 mr-1" />
              Stop
            </Button>
          )}
        </div>
      </div>
    </StandardCard>
  );
};