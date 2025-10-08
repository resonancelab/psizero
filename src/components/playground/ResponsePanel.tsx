import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { AlertCircle, CheckCircle, Copy, BarChart3 } from "lucide-react";
import { PlaygroundState } from './types';

interface ResponsePanelProps {
  showResponse: boolean;
  performance: PlaygroundState['performance'];
  results: PlaygroundState['results'];
  selectedApi: string;
  copyToClipboard: (text: string) => void;
}

const ResponsePanel: React.FC<ResponsePanelProps> = ({
  showResponse,
  performance,
  results,
  selectedApi,
  copyToClipboard,
}) => {
  if (!showResponse) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              {performance.success ? (
                <CheckCircle className="h-5 w-5 text-green-500" />
              ) : (
                <AlertCircle className="h-5 w-5 text-red-500" />
              )}
              API Response
            </CardTitle>
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => copyToClipboard(JSON.stringify(results[selectedApi], null, 2))}
            >
              <Copy className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="bg-gray-900 rounded-lg p-4 text-green-400 font-mono text-sm max-h-96 overflow-y-auto">
            <pre>{JSON.stringify(results[selectedApi], null, 2)}</pre>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Performance Metrics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {performance.responseTime}ms
                </div>
                <div className="text-sm text-gray-700 dark:text-gray-300">Response Time</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {performance.success ? '200' : '500'}
                </div>
                <div className="text-sm text-gray-700 dark:text-gray-300">Status Code</div>
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block text-gray-900 dark:text-white">Response Time Distribution:</label>
              <Progress value={Math.min(100, performance.responseTime / 10)} className="h-2" />
              <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 mt-1">
                <span>0ms</span>
                <span>1000ms</span>
              </div>
            </div>

            <div className="text-sm text-gray-700 dark:text-gray-300">
              <div>Timestamp: {performance.timestamp.toLocaleTimeString()}</div>
              <div>Status: {performance.success ? 'Success' : 'Error'}</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ResponsePanel;