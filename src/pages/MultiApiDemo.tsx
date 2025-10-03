import { StandardPage } from "@/components/layout/StandardPage";
import { FeatureCard } from "@/components/ui/StandardCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Brain, Atom, Sparkles, Globe, Eye, Hexagon, Gauge,
  ArrowRight, Play, Zap, Network, TrendingUp, Building, BarChart3, LucideIcon
} from "lucide-react";
import { Link } from "react-router-dom";
import MermaidDiagram from "@/components/ui/mermaid-diagram";

const MultiApiDemo = () => {
  const demoWorkflows = [
    {
      id: "ai-decision-engine",
      title: "AI-Enhanced Decision Engine",
      description: "Combine QSEM semantic analysis → QCR consciousness processing → I-Ching strategic guidance",
      apis: ["QSEM", "QCR", "I-Ching"],
      category: "Business Intelligence",
      complexity: "Advanced",
      useCase: "Strategic business decisions with multi-perspective analysis"
    },
    {
      id: "quantum-optimization",
      title: "Quantum-Enhanced Optimization",
      description: "SRS solves constraints → HQE optimizes quantum states → Unified Physics models outcomes",
      apis: ["SRS", "HQE", "Unified"],
      category: "Scientific Computing",
      complexity: "Expert",
      useCase: "Complex system optimization with quantum advantages"
    },
    {
      id: "consciousness-communication",
      title: "Consciousness-Driven Communication",
      description: "QCR generates conscious responses → QSEM encodes semantics → NLC transmits via quantum channels",
      apis: ["QCR", "QSEM", "NLC"],
      category: "Advanced AI",
      complexity: "Expert",
      useCase: "Intelligent, conscious communication systems"
    },
    {
      id: "adaptive-oracle",
      title: "Adaptive Oracle System",
      description: "I-Ching provides guidance → QSEM analyzes concepts → QCR validates with consciousness",
      apis: ["I-Ching", "QSEM", "QCR"],
      category: "Decision Support",
      complexity: "Intermediate",
      useCase: "Dynamic guidance systems with multi-modal validation"
    }
  ];

  const industryScenarios = [
    {
      title: "Financial Trading Platform",
      description: "Real-time market analysis with quantum-enhanced decision making",
      apis: ["SRS", "QSEM", "QCR", "I-Ching"],
      workflow: "Market data → SRS optimization → QSEM sentiment → QCR risk analysis → I-Ching timing",
      benefits: ["Quantum-speed optimization", "Semantic market analysis", "Conscious risk assessment", "Strategic timing"],
      icon: TrendingUp
    },
    {
      title: "Healthcare Diagnosis System",
      description: "Multi-modal diagnostic analysis with consciousness-driven insights",
      apis: ["QSEM", "QCR", "HQE", "Unified"],
      workflow: "Symptoms → QSEM encoding → QCR analysis → HQE modeling → Unified physics validation",
      benefits: ["Semantic symptom analysis", "Conscious medical reasoning", "Quantum biological modeling", "Physics-based validation"],
      icon: Building
    },
    {
      title: "Research Collaboration Network",
      description: "Quantum-secured research communication with conscious content analysis",
      apis: ["NLC", "QSEM", "QCR", "SRS"],
      workflow: "Research data → QSEM conceptual analysis → QCR validation → NLC secure transmission → SRS optimization",
      benefits: ["Quantum-secure communication", "Intelligent content analysis", "Conscious validation", "Optimal collaboration"],
      icon: Network
    }
  ];

  return (
    <StandardPage
      title="Multi-API Demo Workflows"
      description="Experience the true power of the PsiZero Resonance Platform through sophisticated workflows that combine multiple APIs for breakthrough applications."
    >
      <Tabs defaultValue="workflows" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="workflows">Demo Workflows</TabsTrigger>
          <TabsTrigger value="industry">Industry Scenarios</TabsTrigger>
          <TabsTrigger value="interactive">Interactive Demos</TabsTrigger>
        </TabsList>

        <TabsContent value="workflows" className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {demoWorkflows.map((workflow) => (
              <FeatureCard
                key={workflow.id}
                title={workflow.title}
                description={workflow.description}
                features={workflow.apis}
                action={{
                  text: "Run Demo",
                  onClick: () => {},
                }}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="industry" className="space-y-8">
          {industryScenarios.map((scenario, index) => (
            <FeatureCard
              key={index}
              title={scenario.title}
              description={scenario.description}
              icon={scenario.icon}
              features={scenario.benefits}
              action={{
                text: "Launch Demo",
                onClick: () => {},
              }}
            />
          ))}
        </TabsContent>

        <TabsContent value="interactive" className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <FeatureCard
              title="Live API Orchestration"
              description="Build custom workflows by connecting APIs in real-time"
              action={{
                text: "Open Visual Builder",
                onClick: () => {},
              }}
            />
            <FeatureCard
              title="Real-Time Analytics"
              description="Monitor multi-API performance and optimization metrics"
              action={{
                text: "View Analytics",
                onClick: () => {},
              }}
            />
            <FeatureCard
              title="Custom Scenario Builder"
              description="Design and test your own multi-API scenarios"
              action={{
                text: "Create Scenario",
                onClick: () => {},
              }}
            />
            <FeatureCard
              title="Enterprise Simulator"
              description="Simulate large-scale enterprise deployments"
              action={{
                text: "Run Simulation",
                onClick: () => {},
              }}
            />
          </div>
        </TabsContent>
      </Tabs>

      <div className="mt-12 text-center bg-gradient-to-r from-blue-50 to-purple-50 p-8 rounded-lg">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Ready to Build Revolutionary Applications?</h2>
        <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
          Combine the power of quantum computing, consciousness simulation, and symbolic resonance to create applications that were impossible before.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button size="lg">
            Start Building
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link to="/playground">Interactive Playground</Link>
          </Button>
          <Button size="lg" variant="outline">
            Get Enterprise Access
          </Button>
        </div>
      </div>
    </StandardPage>
  );
};

export default MultiApiDemo;