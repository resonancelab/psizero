import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Brain,
  Target,
  Zap,
  Calculator,
  CheckCircle,
  ArrowRight,
  Sparkles,
  TrendingUp
} from "lucide-react";
import { Link } from "react-router-dom";

interface ProblemType {
  name: string;
  description: string;
  complexity: string;
  icon: React.ComponentType<{ className?: string }>;
}

const problemTypes: ProblemType[] = [
  {
    name: '3-SAT',
    description: 'Boolean satisfiability with 3 literals per clause',
    complexity: 'O(n³)',
    icon: Target
  },
  {
    name: 'k-SAT',
    description: 'Generalized satisfiability problems',
    complexity: 'O(n³)',
    icon: Calculator
  },
  {
    name: 'Subset Sum',
    description: 'Find subset matching target value',
    complexity: 'O(n³)',
    icon: TrendingUp
  },
  {
    name: 'Hamiltonian Path',
    description: 'Find path visiting all vertices once',
    complexity: 'O(n³)',
    icon: Sparkles
  }
];

const ApiShowcaseSection = () => {
  return (
    <div id="how-it-works" className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="max-w-7xl mx-auto">
          {/* Section Header */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center rounded-full bg-gradient-to-r from-blue-500 to-purple-600 px-4 py-2 text-sm text-white mb-6">
              <Brain className="mr-2 h-4 w-4" />
              Revolutionary Technology
            </div>
            <h2 className="text-5xl font-bold text-foreground mb-6">
              How the SRS Works
              <br />
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Symbolic Resonance in Action
              </span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              The Symbolic Resonance Solver transforms NP-complete problems into symbolic entropy spaces,
              where solutions emerge naturally through quantum resonance dynamics.
            </p>
          </div>

          {/* Problem Types Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {problemTypes.map((problem) => {
              const IconComponent = problem.icon;
              return (
                <Card
                  key={problem.name}
                  className="group hover:shadow-xl transition-all duration-300 border-2 hover:border-blue-500"
                >
                  <CardHeader className="pb-3">
                    <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-3 rounded-lg w-fit">
                      <IconComponent className="h-6 w-6 text-white" />
                    </div>
                    <CardTitle className="text-lg group-hover:text-blue-600 transition-colors">
                      {problem.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-3">{problem.description}</p>
                    <Badge className="bg-green-100 text-green-800 hover:bg-green-200">
                      {problem.complexity}
                    </Badge>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* How It Works */}
          <Card className="mb-16 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-8 text-white">
              <div className="max-w-4xl mx-auto">
                <h3 className="text-3xl font-bold mb-4 text-center">The Three-Step Process</h3>
                <p className="text-white/90 text-lg text-center mb-8">
                  From problem input to polynomial-time solution
                </p>
              </div>
            </div>
            
            <CardContent className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                <div className="text-center">
                  <div className="bg-blue-100 dark:bg-blue-900/30 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl font-bold text-blue-600">1</span>
                  </div>
                  <h4 className="text-xl font-semibold mb-3">Transform</h4>
                  <p className="text-muted-foreground">
                    Convert your NP-complete problem into a symbolic entropy space representation
                  </p>
                </div>
                
                <div className="text-center">
                  <div className="bg-purple-100 dark:bg-purple-900/30 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl font-bold text-purple-600">2</span>
                  </div>
                  <h4 className="text-xl font-semibold mb-3">Resonate</h4>
                  <p className="text-muted-foreground">
                    Apply quantum resonance operators to guide the solution space exploration
                  </p>
                </div>
                
                <div className="text-center">
                  <div className="bg-green-100 dark:bg-green-900/30 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl font-bold text-green-600">3</span>
                  </div>
                  <h4 className="text-xl font-semibold mb-3">Converge</h4>
                  <p className="text-muted-foreground">
                    Solutions emerge as entropy plateaus, validated and certified automatically
                  </p>
                </div>
              </div>
              
              <div className="mt-12 text-center">
                <Button size="lg" asChild>
                  <Link to="/playground?api=srs">
                    Try Interactive Demo
                    <ArrowRight className="h-5 w-5 ml-2" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Performance Stats */}
          <div className="bg-muted/30 rounded-2xl p-8 mb-16">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold text-foreground mb-2">Performance Metrics</h3>
              <p className="text-muted-foreground">Real-world solving performance across problem classes</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="bg-blue-100 dark:bg-blue-900/30 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <Target className="h-8 w-8 text-blue-600" />
                </div>
                <div className="text-3xl font-bold text-blue-600 mb-1">8</div>
                <div className="text-sm text-muted-foreground">Problem Types</div>
              </div>
              
              <div className="text-center">
                <div className="bg-green-100 dark:bg-green-900/30 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <Zap className="h-8 w-8 text-green-600" />
                </div>
                <div className="text-3xl font-bold text-green-600 mb-1">O(n³)</div>
                <div className="text-sm text-muted-foreground">Time Complexity</div>
              </div>
              
              <div className="text-center">
                <div className="bg-purple-100 dark:bg-purple-900/30 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="h-8 w-8 text-purple-600" />
                </div>
                <div className="text-3xl font-bold text-purple-600 mb-1">95%+</div>
                <div className="text-sm text-muted-foreground">Success Rate</div>
              </div>
              
              <div className="text-center">
                <div className="bg-amber-100 dark:bg-amber-900/30 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="h-8 w-8 text-amber-600" />
                </div>
                <div className="text-3xl font-bold text-amber-600 mb-1">&lt;2s</div>
                <div className="text-sm text-muted-foreground">Avg Solve Time</div>
              </div>
            </div>
          </div>

          {/* Call to Action */}
          <div className="text-center">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white">
              <h3 className="text-3xl font-bold mb-4">Ready to Solve the Impossible?</h3>
              <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
                Start using the Symbolic Resonance Solver today. No setup required—try it in your browser now.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" variant="secondary" asChild>
                  <Link to="/playground?api=srs">
                    <Brain className="h-5 w-5 mr-2" />
                    Launch Playground
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="border-white/80 dark:border-white/60 text-white hover:bg-white/30 dark:hover:bg-white/20 bg-white/10 dark:bg-white/5 backdrop-blur-sm" asChild>
                  <Link to="/docs">
                    Read Documentation
                    <ArrowRight className="h-5 w-5 ml-2" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApiShowcaseSection;