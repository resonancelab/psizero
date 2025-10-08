import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Code, Copy, Send, Activity, RotateCcw } from "lucide-react";

interface RequestPayloadEditorProps {
  requestPayload: string;
  isEngaged: boolean;
  onPayloadChange: (payload: string) => void;
  onExecute: () => void;
  onReset: () => void;
  copyToClipboard: (text: string) => void;
}

const RequestPayloadEditor: React.FC<RequestPayloadEditorProps> = ({
  requestPayload,
  isEngaged,
  onPayloadChange,
  onExecute,
  onReset,
  copyToClipboard,
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Code className="h-5 w-5" />
          Request Payload
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-900 dark:text-white">JSON Payload:</label>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => copyToClipboard(requestPayload)}
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            <Textarea
              value={requestPayload}
              onChange={(e) => onPayloadChange(e.target.value)}
              className="min-h-[200px] font-mono text-sm"
              placeholder="Enter JSON payload..."
            />
          </div>
          
          <div className="flex gap-3">
            <Button 
              onClick={onExecute}
              disabled={isEngaged}
              className="flex-1"
            >
              {isEngaged ? (
                <>
                  <Activity className="h-4 w-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Execute API Call
                </>
              )}
            </Button>
            
            <Button 
              variant="outline"
              onClick={onReset}
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default RequestPayloadEditor;