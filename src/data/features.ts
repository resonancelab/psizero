import { LucideIcon } from "lucide-react";
import {
  Brain, Calculator, Target, Zap, BarChart3, Code, Lock,
  Settings, Sparkles, TrendingUp, CheckCircle, Shield
} from "lucide-react";

export interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
  category?: string;
}

export const features: Feature[] = [
  // Core SRS Capabilities
  {
    icon: Brain,
    title: "Symbolic Entropy Spaces",
    description: "Transform NP-complete problems into symbolic entropy spaces where solutions emerge naturally through quantum resonance dynamics, bypassing traditional exponential complexity.",
    category: "core"
  },
  {
    icon: Target,
    title: "8 Problem Types Supported",
    description: "Built-in support for 3-SAT, k-SAT, subset sum, Hamiltonian paths, vertex cover, clique detection, exact 3-cover, and custom constraint problems.",
    category: "core"
  },
  {
    icon: Zap,
    title: "Polynomial-Time Complexity",
    description: "Achieve O(n³) time complexity for traditionally exponential problems. Solve instances with hundreds of variables in seconds instead of years.",
    category: "core"
  },
  {
    icon: Sparkles,
    title: "Quantum Resonance Operators",
    description: "Configurable projector and mixer operators guide the solution space exploration using resonance dynamics and entropy minimization.",
    category: "core"
  },
  {
    icon: TrendingUp,
    title: "Adaptive Learning Schedules",
    description: "Dynamic parameter adjustment with golden ratio and silver ratio schedules ensures optimal convergence for diverse problem structures.",
    category: "optimization"
  },
  {
    icon: CheckCircle,
    title: "95%+ Success Rate",
    description: "Proven reliability across problem classes with automatic plateau detection, convergence validation, and solution certification.",
    category: "optimization"
  },
  
  // Advanced Features
  {
    icon: BarChart3,
    title: "Real-Time Telemetry",
    description: "Monitor symbolic entropy, Lyapunov metrics, satisfaction rates, and resonance strength throughout the solving process with detailed convergence tracking.",
    category: "analytics"
  },
  {
    icon: Settings,
    title: "Fully Configurable",
    description: "Fine-tune iteration limits, plateau thresholds, learning rates, and operator parameters to optimize performance for specific problem domains.",
    category: "customization"
  },
  {
    icon: Code,
    title: "RESTful API",
    description: "Modern OpenAPI 3.1 specification with comprehensive documentation, JSON schema validation, and easy integration into existing workflows.",
    category: "integration"
  },
  {
    icon: Lock,
    title: "Enterprise Security",
    description: "API key authentication, rate limiting, secure headers, CORS configuration, and comprehensive error handling with RFC 7807 problem details.",
    category: "security"
  },
  {
    icon: Calculator,
    title: "Custom Problem Support",
    description: "Define your own constraint problems with custom projectors and mixers, extending SRS capabilities beyond built-in problem types.",
    category: "customization"
  },
  {
    icon: Shield,
    title: "Production Ready",
    description: "Battle-tested algorithms with extensive validation, comprehensive test suites, and proven performance across diverse computational challenges.",
    category: "reliability"
  },
];