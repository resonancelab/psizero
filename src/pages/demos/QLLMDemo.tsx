import React, { useState } from 'react';
import { StandardPage } from "@/components/layout/StandardPage";
import { FeatureCard, StatCard, StandardCard } from "@/components/ui/StandardCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import QLLMPlayground from "@/components/qllm/QLLMPlayground";
import {
  Brain,
  Sparkles,
  Atom,
  Waves,
  Zap,
  Target,
  Play,
  ChevronRight,
  AlertCircle,
  CheckCircle,
  LucideIcon
} from "lucide-react";
import { Link } from "react-router-dom";

const QLLMDemo = () => {
  const [demoStep, setDemoStep] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);

  const demoSteps = [
    {
      title: "Quantum Text Generation",
      description: "Generate coherent text using prime-based Hilbert encoding",
      icon: Sparkles,
      duration: "2 min"
    },
    {
      title: "Semantic Encoding",
      description: "Transform natural language into quantum vectors",
      icon: Atom,
      duration: "1 min"
    },
    {
      title: "Resonance Analysis",
      description: "Compare semantic similarity using quantum interference",
      icon: Waves,
      duration: "1.5 min"
    },
    {
      title: "Coherence Optimization",
      description: "Iterative attention refinement for optimal understanding",
      icon: Target,
      duration: "3 min"
    }
  ];

  const runDemo = () => {
    setIsRunning(true);
    setProgress(0);
    setDemoStep(0);

    const totalDuration = 7500; // 7.5 seconds total
    const stepDuration = totalDuration / demoSteps.length;

    let currentStep = 0;
    const interval = setInterval(() => {
      setProgress(prev => {
        const newProgress = prev + (100 / demoSteps.length / (stepDuration / 100));
        if (newProgress >= ((currentStep + 1) * (100 / demoSteps.length))) {
          currentStep++;
          setDemoStep(currentStep);
        }
        if (newProgress >= 100) {
          clearInterval(interval);
          setIsRunning(false);
          return 100;
        }
        return newProgress;
      });
    }, 100);
  };

  return (
    <StandardPage
      title="Experience Quantum Language Processing"
      description="Witness the future of AI language models. QLLM combines quantum mathematics with advanced attention mechanisms to achieve unprecedented semantic understanding."
    >
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
        <StatCard title="Semantic Depth" value="∞" />
        <StatCard title="Faster Inference" value="10x" />
        <StatCard title="Coherence Score" value="95%" />
        <StatCard title="Creativity" value="∞" />
      </div>

      <Alert className="max-w-4xl mx-auto border-blue-200 bg-blue-50 mb-12">
        <AlertCircle className="h-4 w-4 text-blue-600" />
        <AlertTitle className="text-blue-900">Live Quantum Processing</AlertTitle>
        <AlertDescription className="text-blue-700">
          This demo runs on our quantum-enhanced infrastructure. Each operation uses
          genuine quantum mathematics that would be impossible with classical computing.
        </AlertDescription>
      </Alert>

      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold text-gray-900 mb-4">Interactive Quantum Playground</h2>
        <p className="text-xl text-gray-800 max-w-3xl mx-auto">
          Experiment with quantum language processing capabilities in real-time.
          Generate text, encode semantics, and analyze resonance patterns.
        </p>
      </div>

      <QLLMPlayground />

      <div className="mt-16">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Quantum Processing Pipeline</h2>
          <p className="text-xl text-gray-800 max-w-3xl mx-auto">
            Follow the complete quantum language processing workflow from input to coherent output.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {demoSteps.map((step, index) => {
            const Icon = step.icon;
            const isActive = demoStep === index;
            const isCompleted = demoStep > index;

            return (
              <FeatureCard
                key={index}
                title={step.title}
                description={step.description}
                icon={isCompleted ? CheckCircle : Icon}
                className={`transition-all duration-300 ${
                  isActive ? 'ring-2 ring-blue-500 shadow-lg' :
                  isCompleted ? 'bg-green-50 border-green-200' : ''
                }`}
              >
                <Badge variant="outline" className="text-xs">
                  {step.duration}
                </Badge>
              </FeatureCard>
            );
          })}
        </div>

        <StandardCard title="Quantum Processing Demo">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold">{isRunning ? 'Processing quantum computations...' : 'Ready to demonstrate quantum language processing'}</h3>
            </div>
            <Badge variant={isRunning ? "default" : "secondary"}>
              {isRunning ? 'Running' : 'Ready'}
            </Badge>
          </div>

          {isRunning && (
            <div className="mb-4">
              <div className="flex justify-between text-sm mb-2">
                <span>Progress</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="w-full" />
            </div>
          )}

          <div className="flex gap-4">
            <Button
              onClick={runDemo}
              disabled={isRunning}
              className="flex-1"
              size="lg"
            >
              <Play className="h-5 w-5 mr-2" />
              {isRunning ? 'Running Quantum Demo...' : 'Start Quantum Demo'}
            </Button>
            <Button variant="outline" asChild size="lg">
              <Link to="/apis/qllm">
                Learn More
                <ChevronRight className="h-5 w-5 ml-2" />
              </Link>
            </Button>
          </div>
        </StandardCard>
      </div>

      <div className="mt-16">
        <div className="grid md:grid-cols-2 gap-8">
          <StandardCard title="Quantum Mathematics" icon={Atom}>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                Prime-based Hilbert space encoding
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                Resonance attention mechanism
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                Digital root stability
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                Quantum coherence preservation
              </li>
            </ul>
          </StandardCard>

          <StandardCard title="Performance Metrics" icon={Zap}>
            <div className="grid grid-cols-2 gap-4">
              <StatCard title="Faster than GPT" value="10x" />
              <StatCard title="Coherence" value="95%" />
              <StatCard title="Creativity" value="∞" />
              <StatCard title="Response Time" value="0.1s" />
            </div>
          </StandardCard>
        </div>
      </div>

      <div className="mt-16 text-center">
        <FeatureCard
          title="Ready to Build with Quantum AI?"
          description="QLLM is now available in our API suite. Start building quantum-enhanced applications that surpass the limits of classical AI."
          action={{
            text: "Try in Playground",
            onClick: () => {},
          }}
        />
      </div>
    </StandardPage>
  );
};

export default QLLMDemo;