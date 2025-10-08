import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { ApiConfig } from '../types';

interface ProblemSelectorProps {
  configs: ApiConfig[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export const ProblemSelector: React.FC<ProblemSelectorProps> = ({
  configs,
  selectedId,
  onSelect
}) => {
  return (
    <div>
      <label className="text-sm font-medium mb-3 block text-gray-900 dark:text-white">
        Select Problem Type:
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {configs.map((config) => {
          const IconComponent = config.icon;
          return (
            <Card
              key={config.id}
              className={`cursor-pointer transition-all ${
                selectedId === config.id
                  ? 'ring-2 ring-blue-500 bg-blue-50'
                  : 'hover:shadow-md'
              }`}
              onClick={() => onSelect(config.id)}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg bg-${config.color}-100`}>
                    <IconComponent className={`h-5 w-5 text-${config.color}-600`} />
                  </div>
                  <div>
                    <div
                      className={`font-medium text-sm ${
                        selectedId === config.id
                          ? 'text-blue-900'
                          : 'text-gray-900 dark:text-white'
                      }`}
                    >
                      {config.name}
                    </div>
                    <div
                      className={`text-xs ${
                        selectedId === config.id
                          ? 'text-blue-700'
                          : 'text-gray-600 dark:text-gray-400'
                      }`}
                    >
                      {config.endpoint}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};