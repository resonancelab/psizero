import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ApiConfig } from './types';

interface ApiDescriptionProps {
  selectedApiConfig: ApiConfig;
}

const ApiDescription: React.FC<ApiDescriptionProps> = ({ selectedApiConfig }) => {
  const IconComponent = selectedApiConfig.icon;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <IconComponent className="h-5 w-5" />
          {selectedApiConfig.name}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-gray-700 dark:text-gray-300 mb-4">{selectedApiConfig.description}</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">Endpoint:</h4>
            <code className="bg-gray-100 px-2 py-1 rounded text-sm">
              POST https://nphardsolver.com/v1{selectedApiConfig.endpoint}
            </code>
          </div>
          <div>
            <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">Authentication:</h4>
            <code className="bg-gray-100 px-2 py-1 rounded text-sm">
              Bearer YOUR_API_KEY
            </code>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ApiDescription;