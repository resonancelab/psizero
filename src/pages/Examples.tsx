import { StandardPage } from "@/components/layout/StandardPage";
import { StandardCard } from "@/components/ui/StandardCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Copy, ExternalLink, Brain, LucideIcon } from "lucide-react";
import CodeBlock from "@/components/ui/code-block";

const Examples = () => {
  const languages = [
    { id: "javascript", name: "JavaScript", icon: "🟨" },
    { id: "python", name: "Python", icon: "🐍" },
    { id: "go", name: "Go", icon: "🔷" },
    { id: "curl", name: "cURL", icon: "🌐" }
  ];

  const apiExamples: Record<string, {
    name: string;
    icon: LucideIcon;
    color: string;
    javascript: Record<string, string>;
    python: Record<string, string>;
  }> = {
    srs: {
      name: "Symbolic Resonance Solver",
      icon: Brain,
      color: "blue",
      javascript: {
        auth: `// SRS API Authentication
const apiKey = 'your-api-key';
const headers = {
  'Authorization': \`Bearer \${apiKey}\`,
  'Content-Type': 'application/json'
};`,
        solve: `// Solve 3-SAT Problem with SRS
const solve3SAT = async (variables, clauses) => {
  const response = await fetch('https://nphardsolver.com/v1/srs/solve', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      problem: '3sat',
      spec: {
        variables,
        clauses: clauses.map(clause => 
          clause.map(literal => ({
            var: Math.abs(literal),
            neg: literal < 0
          }))
        )
      },
      config: {
        stop: { iterMax: 5000, plateauEps: 1e-6 }
      }
    })
  });
  return response.json();
};

// Example usage
const result = await solve3SAT(3, [
  [1, -2, 3],
  [-1, 2, -3],
  [2, 3, 1]
]);
console.log('Solution:', result.certificate.assignment);`
      },
      python: {
        auth: `# SRS API Authentication
import requests

api_key = "your-api-key"
headers = {
    "Authorization": f"Bearer {api_key}",
    "Content-Type": "application/json"
}`,
        solve: `# Solve Subset Sum Problem with SRS
def solve_subset_sum(weights, target):
    response = requests.post(
        "https://nphardsolver.com/v1/srs/solve",
        headers=headers,
        json={
            "problem": "subsetsum",
            "spec": {
                "weights": weights,
                "target": target
            },
            "config": {
                "stop": {"iterMax": 10000}
            }
        }
    )
    return response.json()

# Example usage
result = solve_subset_sum([3, 7, 1, 14, 2], 9)
if result["feasible"]:
    indices = result["certificate"]["indices"]
    solution = [weights[i] for i in indices]
    print(f"Solution: {solution} = {sum(solution)}")`
      }
    }
  };

  const curlExamples: Record<string, string> = {
    srs: `# SRS: Solve 3-SAT Problem
curl -X POST "https://nphardsolver.com/v1/srs/solve" \\
  -H "Authorization: Bearer your-api-key" \\
  -H "Content-Type: application/json" \\
  -d '{
    "problem": "3sat",
    "spec": {
      "variables": 3,
      "clauses": [
        [{"var": 1, "neg": false}, {"var": 2, "neg": true}, {"var": 3, "neg": false}],
        [{"var": 1, "neg": true}, {"var": 2, "neg": false}, {"var": 3, "neg": true}]
      ]
    },
    "config": {"stop": {"iterMax": 5000}}
  }'`,
  };

  const goExamples: Record<string, string> = {
    srs: `package main

import (
    "bytes"
    "encoding/json"
    "fmt"
    "net/http"
)

type SRSRequest struct {
    Problem string \`json:"problem"\`
    Spec    struct {
        Variables int \`json:"variables"\`
        Clauses   [][]struct {
            Var int  \`json:"var"\`
            Neg bool \`json:"neg"\`
        } \`json:"clauses"\`
    } \`json:"spec"\`
}

func solveSRS(apiKey string, req SRSRequest) error {
    jsonData, _ := json.Marshal(req)
    
    client := &http.Client{}
    request, _ := http.NewRequest("POST", "https://nphardsolver.com/v1/srs/solve", bytes.NewBuffer(jsonData))
    request.Header.Set("Authorization", "Bearer "+apiKey)
    request.Header.Set("Content-Type", "application/json")
    
    resp, err := client.Do(request)
    if err != nil {
        return err
    }
    defer resp.Body.Close()
    
    var result map[string]interface{}
    json.NewDecoder(resp.Body).Decode(&result)
    fmt.Printf("SRS Result: %+v\\n", result)
    return nil
}`,
    
  };

  return (
    <StandardPage
      title="API Code Examples"
      description="Comprehensive implementation guides and working examples for the Symbolic Resonance Solver API"
    >
      <Tabs defaultValue="javascript" className="space-y-8">
        <TabsList className="grid grid-cols-4 w-full">
          {languages.map((lang) => (
            <TabsTrigger key={lang.id} value={lang.id} className="flex items-center gap-2">
              <span>{lang.icon}</span>
              <span className="hidden sm:inline">{lang.name}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="javascript" className="space-y-8">
          {Object.entries(apiExamples).map(([apiKey, api]) => (
            <StandardCard
              key={apiKey}
              title={api.name}
              icon={api.icon}
              badge={{ text: "JavaScript", variant: "secondary" }}
              actions={
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm">
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              }
            >
              {Object.entries(api.javascript).map(([exampleKey, code]) => (
                <div key={exampleKey}>
                  <h4 className="font-semibold mb-3 capitalize">{exampleKey.replace(/([A-Z])/g, ' $1')}</h4>
                  <CodeBlock
                    language="javascript"
                    code={code}
                  />
                </div>
              ))}
            </StandardCard>
          ))}
        </TabsContent>

        <TabsContent value="python" className="space-y-8">
          {Object.entries(apiExamples).map(([apiKey, api]) => (
            <StandardCard
              key={apiKey}
              title={api.name}
              icon={api.icon}
              badge={{ text: "Python", variant: "secondary" }}
              actions={
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm">
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              }
            >
              {Object.entries(api.python || {}).map(([exampleKey, code]) => (
                <div key={exampleKey}>
                  <h4 className="font-semibold mb-3 capitalize">{exampleKey.replace(/([A-Z])/g, ' $1')}</h4>
                  <CodeBlock
                    language="python"
                    code={code}
                  />
                </div>
              ))}
            </StandardCard>
          ))}
        </TabsContent>

        <TabsContent value="go" className="space-y-8">
          {Object.entries(goExamples).map(([apiKey, code]) => {
            const api = apiExamples[apiKey];
            return (
              <StandardCard
                key={apiKey}
                title={api.name}
                icon={api.icon}
                badge={{ text: "Go", variant: "secondary" }}
                actions={
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm">
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </div>
                }
              >
                <CodeBlock
                  language="go"
                  code={code}
                />
              </StandardCard>
            );
          })}
        </TabsContent>

        <TabsContent value="curl" className="space-y-8">
          {Object.entries(curlExamples).map(([apiKey, code]) => {
            const api = apiExamples[apiKey];
            return (
              <StandardCard
                key={apiKey}
                title={api.name}
                icon={api.icon}
                badge={{ text: "cURL", variant: "secondary" }}
                actions={
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm">
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </div>
                }
              >
                <CodeBlock
                  language="bash"
                  code={code}
                />
              </StandardCard>
            );
          })}
        </TabsContent>
      </Tabs>

      <StandardCard title="Ready to Start Building?">
        <p className="text-muted-foreground mb-4">
          Explore the Symbolic Resonance Solver API with comprehensive examples, interactive playground, and detailed documentation.
        </p>
        <div className="flex gap-3">
          <Button variant="outline">
            View API Documentation
          </Button>
          <Button variant="outline">
            Try Interactive Playground
          </Button>
          <Button>
            Get API Keys
          </Button>
        </div>
      </StandardCard>
    </StandardPage>
  );
};

export default Examples;