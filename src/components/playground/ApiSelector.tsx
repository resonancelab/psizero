import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Settings } from "lucide-react";
import { ApiConfig } from './types';

interface ApiSelectorProps {
  apiConfigs: ApiConfig[];
  selectedApi: string;
  onApiSelect: (apiId: string) => void;
}

const ApiSelector: React.FC<ApiSelectorProps> = ({ apiConfigs, selectedApi, onApiSelect }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5" />
          Problem Type Selection & Configuration
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <label className="text-sm font-medium mb-3 block text-gray-900 dark:text-white">Select Problem Type:</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {apiConfigs.map((config) => {
                const IconComponent = config.icon;
                return (
                  <Card 
                    key={config.id}
                    className={`cursor-pointer transition-all ${
                      selectedApi === config.id 
                        ? 'ring-2 ring-blue-500 bg-blue-50' 
                        : 'hover:shadow-md'
                    }`}
                    onClick={() => onApiSelect(config.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg bg-${config.color}-100`}>
                          <IconComponent className={`h-5 w-5 text-${config.color}-600`} />
                        </div>
                        <div>
                          <div className={`font-medium text-sm ${
                            selectedApi === config.id
                              ? 'text-blue-900'
                              : 'text-gray-900 dark:text-white'
                          }`}>{config.name}</div>
                          <div className={`text-xs ${
                            selectedApi === config.id
                              ? 'text-blue-700'
                              : 'text-gray-600 dark:text-gray-400'
                          }`}>{config.endpoint}</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ApiSelector;