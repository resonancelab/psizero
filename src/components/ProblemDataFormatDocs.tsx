import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Info, FileJson, FileText, Table } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const ProblemDataFormatDocs = () => {
  return (
    <div className="space-y-8" id="problem-data-formats">
      <div>
        <h2 className="text-3xl font-bold mb-4 flex items-center gap-2">
          <FileJson className="h-8 w-8 text-violet-600" />
          Problem Data File Formats
        </h2>
        <p className="text-lg text-muted-foreground">
          Learn how to format your problem data files for optimal processing by our quantum algorithms.
        </p>
      </div>

      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          Problem data files are optional but recommended for complex problems. You can upload JSON, CSV, or TXT files containing problem-specific data like distance matrices, weights, or constraints.
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="tsp" className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="tsp">TSP</TabsTrigger>
          <TabsTrigger value="sat">SAT</TabsTrigger>
          <TabsTrigger value="knapsack">Knapsack</TabsTrigger>
          <TabsTrigger value="coloring">Graph Coloring</TabsTrigger>
          <TabsTrigger value="clique">Max Clique</TabsTrigger>
          <TabsTrigger value="subset">Subset Sum</TabsTrigger>
        </TabsList>

        {/* TSP */}
        <TabsContent value="tsp" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                🗺️ Traveling Salesman Problem (TSP)
              </CardTitle>
              <CardDescription>
                Distance matrix defining travel costs between cities
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">JSON Format</h4>
                <pre className="bg-slate-950 text-slate-50 p-4 rounded-lg overflow-x-auto">
{`{
  "cities": ["New York", "Los Angeles", "Chicago", "Houston"],
  "distances": [
    [0, 2800, 790, 1630],
    [2800, 0, 2015, 1550],
    [790, 2015, 0, 1090],
    [1630, 1550, 1090, 0]
  ]
}`}
                </pre>
              </div>
              
              <div>
                <h4 className="font-semibold mb-2">CSV Format</h4>
                <pre className="bg-slate-950 text-slate-50 p-4 rounded-lg overflow-x-auto">
{`,New York,Los Angeles,Chicago,Houston
New York,0,2800,790,1630
Los Angeles,2800,0,2015,1550
Chicago,790,2015,0,1090
Houston,1630,1550,1090,0`}
                </pre>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SAT */}
        <TabsContent value="sat" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                ⚡ Boolean Satisfiability (SAT)
              </CardTitle>
              <CardDescription>
                Boolean formula in CNF (Conjunctive Normal Form)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">JSON Format</h4>
                <pre className="bg-slate-950 text-slate-50 p-4 rounded-lg overflow-x-auto">
{`{
  "variables": 4,
  "clauses": [
    [1, -2, 3],
    [-1, 2, -3],
    [2, 3, -4],
    [-1, -3, 4]
  ]
}`}
                </pre>
                <p className="text-sm text-muted-foreground mt-2">
                  Positive numbers represent variables, negative numbers represent negated variables.
                </p>
              </div>

              <div>
                <h4 className="font-semibold mb-2">DIMACS CNF Format (TXT)</h4>
                <pre className="bg-slate-950 text-slate-50 p-4 rounded-lg overflow-x-auto">
{`p cnf 4 4
1 -2 3 0
-1 2 -3 0
2 3 -4 0
-1 -3 4 0`}
                </pre>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Knapsack */}
        <TabsContent value="knapsack" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                🎒 Knapsack Problem
              </CardTitle>
              <CardDescription>
                Items with weights and values, plus capacity constraint
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">JSON Format</h4>
                <pre className="bg-slate-950 text-slate-50 p-4 rounded-lg overflow-x-auto">
{`{
  "capacity": 50,
  "items": [
    {"name": "Item1", "weight": 10, "value": 60},
    {"name": "Item2", "weight": 20, "value": 100},
    {"name": "Item3", "weight": 30, "value": 120}
  ]
}`}
                </pre>
              </div>

              <div>
                <h4 className="font-semibold mb-2">CSV Format</h4>
                <pre className="bg-slate-950 text-slate-50 p-4 rounded-lg overflow-x-auto">
{`capacity,50
name,weight,value
Item1,10,60
Item2,20,100
Item3,30,120`}
                </pre>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Graph Coloring */}
        <TabsContent value="coloring" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                🎨 Graph Coloring
              </CardTitle>
              <CardDescription>
                Graph edges defining vertex relationships
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">JSON Format</h4>
                <pre className="bg-slate-950 text-slate-50 p-4 rounded-lg overflow-x-auto">
{`{
  "vertices": 5,
  "edges": [
    [0, 1], [0, 2], [1, 2],
    [1, 3], [2, 3], [3, 4]
  ]
}`}
                </pre>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Edge List Format (TXT)</h4>
                <pre className="bg-slate-950 text-slate-50 p-4 rounded-lg overflow-x-auto">
{`0 1
0 2
1 2
1 3
2 3
3 4`}
                </pre>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Max Clique */}
        <TabsContent value="clique" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                🔗 Maximum Clique
              </CardTitle>
              <CardDescription>
                Graph adjacency information
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">JSON Format (Adjacency List)</h4>
                <pre className="bg-slate-950 text-slate-50 p-4 rounded-lg overflow-x-auto">
{`{
  "vertices": 6,
  "adjacency": {
    "0": [1, 2, 3],
    "1": [0, 2, 4],
    "2": [0, 1, 3, 4],
    "3": [0, 2, 5],
    "4": [1, 2, 5],
    "5": [3, 4]
  }
}`}
                </pre>
              </div>

              <div>
                <h4 className="font-semibold mb-2">CSV Format (Adjacency Matrix)</h4>
                <pre className="bg-slate-950 text-slate-50 p-4 rounded-lg overflow-x-auto">
{`,0,1,2,3,4,5
0,0,1,1,1,0,0
1,1,0,1,0,1,0
2,1,1,0,1,1,0
3,1,0,1,0,0,1
4,0,1,1,0,0,1
5,0,0,0,1,1,0`}
                </pre>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Subset Sum */}
        <TabsContent value="subset" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                ➕ Subset Sum
              </CardTitle>
              <CardDescription>
                Set of numbers and target sum
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">JSON Format</h4>
                <pre className="bg-slate-950 text-slate-50 p-4 rounded-lg overflow-x-auto">
{`{
  "numbers": [3, 34, 4, 12, 5, 2],
  "target": 9
}`}
                </pre>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Simple Text Format</h4>
                <pre className="bg-slate-950 text-slate-50 p-4 rounded-lg overflow-x-auto">
{`target: 9
numbers: 3, 34, 4, 12, 5, 2`}
                </pre>
              </div>

              <div>
                <h4 className="font-semibold mb-2">CSV Format</h4>
                <pre className="bg-slate-950 text-slate-50 p-4 rounded-lg overflow-x-auto">
{`target,9
number
3
34
4
12
5
2`}
                </pre>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            General Guidelines
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <h4 className="font-semibold">✅ Best Practices</h4>
              <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                <li>Use JSON for complex, structured data</li>
                <li>Use CSV for matrix/tabular data</li>
                <li>Use TXT for simple lists or standard formats (e.g., DIMACS)</li>
                <li>Include descriptive field names</li>
                <li>Validate your JSON before uploading</li>
                <li>Keep file sizes reasonable (&lt; 10MB)</li>
              </ul>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-semibold">⚠️ Common Mistakes</h4>
              <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                <li>Inconsistent matrix dimensions</li>
                <li>Missing required fields</li>
                <li>Invalid JSON syntax</li>
                <li>Non-numeric values where numbers expected</li>
                <li>Extremely large problem sizes without testing</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProblemDataFormatDocs;