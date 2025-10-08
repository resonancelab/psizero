import React from 'react';
import { Button } from "@/components/ui/button";
import { AlertCircle, Key } from "lucide-react";

interface PlaygroundHeaderProps {
  apiStatus: {
    connected: boolean;
    authenticated: boolean;
    error?: string;
  } | null;
  checkApiStatus: () => void;
}

const PlaygroundHeader: React.FC<PlaygroundHeaderProps> = ({ apiStatus, checkApiStatus }) => {
  return (
    <div className="text-center mb-8">
      <div className="flex items-center justify-between mb-4">
        <div className="flex-1">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            SRS Problem Solver Playground
          </h1>
          <p className="text-xl text-gray-700 dark:text-gray-300 max-w-3xl mx-auto">
            Interactive testing environment for 8 NP-complete problem types with real-time symbolic resonance visualization.
          </p>
        </div>
        
        {/* API Status Indicator */}
        <div className="flex items-center space-x-2">
          <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
            apiStatus?.connected && apiStatus?.authenticated ? 'bg-green-100 text-green-800' :
            apiStatus?.connected && !apiStatus?.authenticated ? 'bg-yellow-100 text-yellow-800' :
            apiStatus?.error ? 'bg-red-100 text-red-800' :
            'bg-gray-100 text-gray-800'
          }`}>
            <div className={`w-2 h-2 rounded-full mr-2 ${
              apiStatus?.connected && apiStatus?.authenticated ? 'bg-green-400' :
              apiStatus?.connected && !apiStatus?.authenticated ? 'bg-yellow-400' :
              apiStatus?.error ? 'bg-red-400' :
              'bg-gray-400'
            }`} />
            {apiStatus?.connected && apiStatus?.authenticated ? 'API Connected' :
             apiStatus?.connected && !apiStatus?.authenticated ? 'Authentication Required' :
             apiStatus?.error ? 'API Error' :
             'Connecting...'}
          </div>
          {(apiStatus?.error || (!apiStatus?.connected && !apiStatus?.authenticated)) && (
            <Button
              size="sm"
              variant="outline"
              onClick={checkApiStatus}
              className="text-xs"
            >
              <Key className="h-3 w-3 mr-1" />
              Retry
            </Button>
          )}
        </div>
      </div>
      
      {apiStatus?.error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600 max-w-2xl mx-auto">
          <div className="flex items-center">
            <AlertCircle className="h-4 w-4 mr-2" />
            API Connection Error: {apiStatus.error}
          </div>
        </div>
      )}
    </div>
  );
};

export default PlaygroundHeader;