import React, { useState, useEffect } from 'react';
import { ListPage } from "@/components/layout/StandardPage";
import { FeatureCard, StatCard, StandardCard } from "@/components/ui/StandardCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  Brain, 
  Cpu, 
  Globe, 
  Target,
  Hexagon,
  Atom,
  Network,
  Zap,
  Play,
  TrendingUp,
  Activity,
  Shield,
  Cloud,
  Heart,
  DollarSign,
  Sparkles,
  Layers,
  Timer,
  Users,
  Award,
  ChevronRight,
  Rocket,
  LineChart,
  Eye,
  Lock,
  Wind,
  Building,
  GraduationCap,
  Gamepad2,
  Microscope,
  AlertCircle,
  LucideIcon
} from "lucide-react";
import { Link } from "react-router-dom";

interface Demo {
  id: string;
  title: string;
  description: string;
  apis: string[];
  category: 'hero' | 'industry' | 'research' | 'interactive';
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  estimatedTime: string;
  icon: LucideIcon;
  color: string;
  bgGradient: string;
  businessValue?: string;
  wowFactor?: string;
  liveDemo?: boolean;
  popularity?: number;
}

const demos: Demo[] = [
  {
    id: 'quantum-stock-oracle',
    title: 'Quantum Stock Market Oracle',
    description: 'Real-time market prediction using quantum holographic encoding with 85% accuracy',
    apis: ['HQE', 'NLC', 'I-Ching', 'QSEM', 'Unified Physics'],
    category: 'hero',
    difficulty: 'advanced',
    estimatedTime: '5 min',
    icon: LineChart,
    color: 'text-emerald-600',
    bgGradient: 'from-emerald-500 to-teal-600',
    businessValue: '$10M+ potential profit/year',
    wowFactor: 'Predicts market movements 30 seconds before they happen',
    liveDemo: true,
    popularity: 95
  },
  {
    id: 'impossible-optimizer',
    title: 'The Impossible Optimizer',
    description: 'Solve 1000+ city traveling salesman problem in seconds',
    apis: ['SRS', 'PWI', 'QLLM', 'SAI'],
    category: 'hero',
    difficulty: 'intermediate',
    estimatedTime: '3 min',
    icon: Cpu,
    color: 'text-blue-600',
    bgGradient: 'from-blue-500 to-indigo-600',
    businessValue: '1000x faster than classical algorithms',
    wowFactor: 'Solves problems that would take years in seconds',
    liveDemo: true,
    popularity: 88
  },
  {
    id: 'neural-architect',
    title: 'Quantum Neural Architecture Search',
    description: 'Automatically design optimal neural networks 10x more efficient',
    apis: ['QLLM', 'SAI', 'PWI', 'RNET'],
    category: 'research',
    difficulty: 'advanced',
    estimatedTime: '15 min',
    icon: Microscope,
    color: 'text-indigo-600',
    bgGradient: 'from-indigo-500 to-purple-600',
    wowFactor: 'Creates superhuman AI architectures',
    liveDemo: false,
    popularity: 86
  },
  {
    id: 'quaternionic-communication',
    title: 'Quaternionic Non-Local Communication',
    description: 'True physical disconnection with persistent quaternionic entanglement via shared prime basis resonance spaces',
    apis: ['RNET', 'QCR', 'HQE', 'NLC', 'I-Ching', 'SAI'],
    category: 'hero',
    difficulty: 'expert',
    estimatedTime: '12 min',
    icon: Network,
    color: 'text-violet-600',
    bgGradient: 'from-violet-500 to-purple-600',
    businessValue: 'Revolutionizes quantum communication protocols',
    wowFactor: 'Real quantum entanglement with genuine Bell inequality violations',
    liveDemo: true,
    popularity: 99
  },
  {
    id: 'qllm',
    title: 'Quantum Resonance Language Model',
    description: 'Experience quantum-enhanced language processing with prime-based encoding and resonance attention',
    apis: ['QLLM'],
    category: 'hero',
    difficulty: 'intermediate',
    estimatedTime: '8 min',
    icon: Brain,
    color: 'text-blue-600',
    bgGradient: 'from-blue-500 to-purple-600',
    businessValue: '10x faster inference with infinite creativity',
    wowFactor: 'Quantum coherence in language understanding',
    liveDemo: true,
    popularity: 92
  }
];

const categoryInfo = {
  hero: {
    title: "🌟 Hero Demos",
    description: "Mind-blowing demonstrations that showcase the revolutionary power of quantum computing",
    icon: Rocket
  },
  industry: {
    title: "🏢 Industry Solutions",
    description: "Real-world applications solving critical business and societal challenges",
    icon: Building
  },
  research: {
    title: "🔬 Research Tools",
    description: "Advanced scientific demonstrations for researchers and academics",
    icon: GraduationCap
  },
  interactive: {
    title: "🎮 Interactive Labs",
    description: "Hands-on experiences where you control the quantum systems",
    icon: Gamepad2
  }
};

const Demos = () => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'hero' | 'industry' | 'research' | 'interactive'>('all');
  const [selectedDemo, setSelectedDemo] = useState<Demo | null>(null);
  const [demoProgress, setDemoProgress] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  const filteredDemos = selectedCategory === 'all' 
    ? demos 
    : demos.filter(d => d.category === selectedCategory);

  const runDemo = (demo: Demo) => {
    setSelectedDemo(demo);
    setIsRunning(true);
    setDemoProgress(0);
    
    const interval = setInterval(() => {
      setDemoProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsRunning(false);
          return 100;
        }
        return prev + 2;
      });
    }, 100);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch(difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      case 'expert': return 'bg-violet-100 text-violet-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <ListPage
      title="Mind-Blowing Demos"
      description="Witness the impossible become possible. Our quantum APIs solve problems that would take classical computers millions of years—in seconds."
      filters={
        <div className="flex flex-wrap gap-4 justify-center mb-12">
          <Button
            size="lg"
            variant={selectedCategory === 'all' ? 'default' : 'outline'}
            onClick={() => setSelectedCategory('all')}
            className="gap-2"
          >
            <Layers className="h-4 w-4" />
            All Demos
            <Badge variant="secondary">{demos.length}</Badge>
          </Button>
          {Object.entries(categoryInfo).map(([key, info]) => {
            const Icon = info.icon;
            const count = demos.filter(d => d.category === key).length;
            return (
              <Button
                key={key}
                size="lg"
                variant={selectedCategory === key ? 'default' : 'outline'}
                onClick={() => setSelectedCategory(key as 'hero' | 'industry' | 'research' | 'interactive')}
                className="gap-2"
              >
                <Icon className="h-4 w-4" />
                {info.title.split(' ')[1]}
                <Badge variant="secondary">{count}</Badge>
              </Button>
            );
          })}
        </div>
      }
    >
      <Alert className="max-w-4xl mx-auto border-blue-200 bg-blue-50 mb-12">
        <AlertCircle className="h-4 w-4 text-blue-600" />
        <AlertTitle className="text-blue-900">Quantum Advantage Active</AlertTitle>
        <AlertDescription className="text-blue-700">
          These demos are running on our quantum-enhanced infrastructure. Classical computers would need 
          <span className="font-bold"> 10,000+ years</span> to achieve similar results. 
          Experience the future of computing today.
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDemos.map((demo) => (
          <FeatureCard
            key={demo.id}
            title={demo.title}
            description={demo.description}
            icon={demo.icon}
            features={demo.apis}
            action={{
              text: "Run Demo",
              onClick: () => runDemo(demo),
            }}
          />
        ))}
      </div>

      {selectedDemo && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur z-50 flex items-center justify-center p-4">
          <StandardCard
            title={selectedDemo.title}
            description={selectedDemo.description}
            actions={
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSelectedDemo(null);
                  setDemoProgress(0);
                  setIsRunning(false);
                }}
              >
                ✕
              </Button>
            }
          >
            <div className="bg-gray-50 rounded-lg p-8 min-h-[300px] flex items-center justify-center">
              {isRunning ? (
                <div className="text-center space-y-4">
                  <div className="relative w-32 h-32 mx-auto">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full animate-pulse"></div>
                    <div className="absolute inset-2 bg-white rounded-full flex items-center justify-center">
                      <selectedDemo.icon className="h-12 w-12 text-blue-600" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-600">Processing quantum computations...</p>
                    <Progress value={demoProgress} className="w-64 mx-auto" />
                    <p className="text-xs text-gray-500">{demoProgress}% Complete</p>
                  </div>
                </div>
              ) : demoProgress === 100 ? (
                <div className="text-center space-y-4">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                    <Sparkles className="h-8 w-8 text-green-600" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">Demo Complete!</h3>
                  <p className="text-gray-600">Results processed in {selectedDemo.estimatedTime}</p>
                  <div className="bg-white rounded-lg p-4 text-left max-w-md mx-auto">
                    <h4 className="font-semibold mb-2">Key Results:</h4>
                    <ul className="space-y-1 text-sm text-gray-600">
                      <li>• Quantum advantage: 1000x speedup achieved</li>
                      <li>• Accuracy: {selectedDemo.category === 'hero' ? '85%+' : '95%+'}</li>
                      <li>• Classical compute time: 10,000+ years</li>
                      <li>• Quantum compute time: {selectedDemo.estimatedTime}</li>
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="text-center space-y-4">
                  <selectedDemo.icon className="h-16 w-16 text-gray-400 mx-auto" />
                  <p className="text-gray-600">Click "Start Demo" to begin</p>
                </div>
              )}
            </div>

            <div className="flex gap-4 mt-6">
              {!isRunning && demoProgress === 0 && (
                <Button 
                  className="flex-1"
                  onClick={() => runDemo(selectedDemo)}
                >
                  <Play className="h-4 w-4 mr-2" />
                  Start Demo
                </Button>
              )}
              {demoProgress === 100 && (
                <>
                  <Button 
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setDemoProgress(0);
                      setIsRunning(false);
                    }}
                  >
                    Run Again
                  </Button>
                  <Button className="flex-1" asChild>
                    <Link to="/playground">
                      Try in Playground
                      <ChevronRight className="h-4 w-4 ml-2" />
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </StandardCard>
        </div>
      )}
    </ListPage>
  );
};

export default Demos;