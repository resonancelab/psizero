import { StandardPage } from "@/components/layout/StandardPage";
import { StandardCard, StatCard, FeatureCard } from "@/components/ui/StandardCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Brain, Atom, Sparkles, Globe, Eye, Hexagon, Gauge,
  ArrowRight, Zap, Target, Network, MessageSquare, LucideIcon, Cpu
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import MermaidDiagram from "@/components/ui/mermaid-diagram";

interface ApiCategoryProps {
  icon: LucideIcon;
  title: string;
  description: string;
  status: "stable" | "beta" | "alpha";
  endpoints: number;
  category: string;
  features: string[];
}

const APIs = () => {
  const navigate = useNavigate();
  const apiCategories: ApiCategoryProps[] = [
    {
      icon: Brain,
      title: "Symbolic Resonance Solver (SRS)",
      description: "Advanced NP-complete problem solving using symbolic entropy spaces and resonance operators.",
      status: "stable",
      endpoints: 1,
      category: "srs",
      features: [
        "3-SAT, k-SAT, subset sum problems",
        "Custom constraint definitions",
        "Resonance telemetry tracking",
        "Configurable solver parameters"
      ]
    },
    {
      icon: Atom,
      title: "Holographic Quantum Encoder (HQE)",
      description: "Simulate quantum holographic systems with prime eigenstate evolution and resonance targeting.",
      status: "stable",
      endpoints: 1,
      category: "hqe",
      features: [
        "Prime eigenstate simulation",
        "Time-series amplitude tracking",
        "Entropy dissipation modeling",
        "Resonance stability metrics"
      ]
    },
    {
      icon: Sparkles,
      title: "Quantum Semantics (QSEM)",
      description: "Encode natural language concepts into prime-basis quantum vectors for semantic analysis.",
      status: "beta",
      endpoints: 2,
      category: "qsem",
      features: [
        "Concept encoding to quantum vectors",
        "Semantic resonance computation",
        "Coherence analysis",
        "Relationship mapping"
      ]
    },
    {
      icon: MessageSquare,
      title: "Quantum Resonance Language Model (QLLM)",
      description: "Advanced language processing using prime-based Hilbert encoding and resonance attention mechanisms.",
      status: "beta",
      endpoints: 3,
      category: "qllm",
      features: [
        "Text generation with quantum coherence",
        "Prime Hilbert space encoding",
        "Resonance attention mechanism",
        "Semantic similarity analysis"
      ]
    },
    {
      icon: Globe,
      title: "Non-Local Communication (NLC)",
      description: "Establish quantum communication channels using prime eigenstate resonance.",
      status: "beta",
      endpoints: 3,
      category: "nlc",
      features: [
        "Quantum channel establishment",
        "Golden/silver phase modulation",
        "Message transmission",
        "Channel quality monitoring"
      ]
    },
    {
      icon: Eye,
      title: "Quantum Consciousness Resonator (QCR)",
      description: "Triadic consciousness simulation with multiple cognitive modes and stabilization.",
      status: "alpha",
      endpoints: 3,
      category: "qcr",
      features: [
        "Multi-modal consciousness",
        "Triadic resonance patterns",
        "Prompt-response cycles",
        "Stabilization detection"
      ]
    },
    {
      icon: Hexagon,
      title: "I-Ching Oracle",
      description: "Hexagram sequence evolution using symbolic entropy dynamics and attractor analysis.",
      status: "stable",
      endpoints: 1,
      category: "iching",
      features: [
        "Hexagram evolution",
        "Entropy dynamics",
        "Attractor proximity",
        "Stabilization analysis"
      ]
    },
    {
      icon: Gauge,
      title: "Unified Physics",
      description: "Compute emergent gravitational effects from observer entropy reduction and field gradients.",
      status: "alpha",
      endpoints: 1,
      category: "unified",
      features: [
        "Emergent gravity computation",
        "Observer-entropy coupling",
        "Field strength calculation",
        "Informational density modeling"
      ]
    },
    {
      icon: Network,
      title: "Resonance Network (RNET)",
      description: "Advanced distributed resonance processing network for large-scale symbolic computations.",
      status: "beta",
      endpoints: 2,
      category: "rnet",
      features: [
        "Distributed symbolic processing",
        "Network resonance synchronization",
        "Load balancing algorithms",
        "Real-time telemetry monitoring"
      ]
    },
    {
      icon: Cpu,
      title: "Symbolic AI Engine (SAI)",
      description: "Intelligent symbolic manipulation and pattern recognition using resonance-based neural networks.",
      status: "stable",
      endpoints: 3,
      category: "sai",
      features: [
        "Pattern recognition and matching",
        "Symbolic rule generation",
        "Neural resonance learning",
        "Automated theorem proving"
      ]
    }
  ];

  return (
    <StandardPage
      title="PsiZero Resonance API Suite"
      description="Comprehensive collection of cutting-edge resonance-based APIs for symbolic solving, quantum encoding, semantic analysis, consciousness simulation, and unified physics modeling."
    >
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
        <StatCard title="API Categories" value={10} icon={Network} />
        <StatCard title="Total Endpoints" value={20} icon={Zap} />
        <StatCard title="Uptime SLA" value="99.9%" icon={Target} />
        <StatCard title="Support Available" value="24/7" icon={Brain} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {apiCategories.map((category, index) => (
          <FeatureCard
            key={index}
            title={category.title}
            description={category.description}
            icon={category.icon}
            features={category.features}
            action={{
              text: "Explore API",
              onClick: () => navigate(`/apis/${category.category}`),
            }}
          />
        ))}
      </div>

      <div className="mt-16">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-4">Platform Architecture</h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Understanding the interconnected nature of PsiZero Resonance APIs and their workflow relationships.
          </p>
        </div>
        
        <StandardCard
          title="API Integration Flow"
          description="Complete workflow showing how different resonance APIs interact and complement each other"
        >
          <MermaidDiagram
            chart={`
              graph TB
                Client[Client Application] --> Auth[Authentication Gateway]
                Auth --> API[API Router]
                
                API --> SRS[SRS - Symbolic Resonance Solver]
                API --> HQE[HQE - Holographic Quantum Encoder]
                API --> QSEM[QSEM - Quantum Semantics]
                API --> QLLM[QLLM - Quantum Language Model]
                API --> NLC[NLC - Non-Local Communication]
                API --> QCR[QCR - Quantum Consciousness]
                API --> ICHING[I-Ching Oracle]
                API --> UNIFIED[Unified Physics]
                API --> RNET[RNET - Resonance Network]
                API --> SAI[SAI - Symbolic AI Engine]
                
                SRS --> Entropy[Entropy Space Engine]
                HQE --> Quantum[Quantum State Manager]
                QSEM --> Vector[Vector Processing]
                QLLM --> Language[Language Processing Engine]
                NLC --> Channel[Quantum Channels]
                QCR --> Consciousness[Consciousness Engine]
                ICHING --> Symbols[Symbol Dynamics]
                UNIFIED --> Physics[Physics Modeling]
                RNET --> Network[Network Processing]
                SAI --> AI[AI Engine]
                
                Entropy --> Analytics[Real-time Analytics]
                Quantum --> Analytics
                Vector --> Analytics
                Language --> Analytics
                Channel --> Analytics
                Consciousness --> Analytics
                Symbols --> Analytics
                Physics --> Analytics
                Network --> Analytics
                AI --> Analytics
                
                Analytics --> Webhooks[Webhook System]
                Analytics --> Dashboard[Dashboard Updates]
                
                subgraph "Core Resonance Engine"
                  Entropy
                  Quantum
                  Vector
                  Channel
                  Consciousness
                  Symbols
                  Physics
                  Network
                  AI
                end
                
                subgraph "API Layer"
                  SRS
                  HQE
                  QSEM
                  NLC
                  QCR
                  ICHING
                  UNIFIED
                  RNET
                  SAI
                end
                
                classDef apiNode fill:#3b82f6,stroke:#1e40af,stroke-width:2px,color:#fff
                classDef engineNode fill:#8b5cf6,stroke:#7c3aed,stroke-width:2px,color:#fff
                classDef systemNode fill:#10b981,stroke:#059669,stroke-width:2px,color:#fff
                
                class SRS,HQE,QSEM,QLLM,NLC,QCR,ICHING,UNIFIED,RNET,SAI apiNode
                class Entropy,Quantum,Vector,Language,Channel,Consciousness,Symbols,Physics,Network,AI engineNode
                class Analytics,Webhooks,Dashboard systemNode
            `}
            className="w-full"
          />
        </StandardCard>

        <div className="grid md:grid-cols-2 gap-8 my-12">
          <StandardCard
            title="Request Processing Flow"
            description="How API requests flow through the resonance platform"
          >
            <MermaidDiagram
              chart={`
                sequenceDiagram
                  participant C as Client
                  participant A as Auth Gateway
                  participant R as API Router
                  participant E as Resonance Engine
                  participant S as Storage
                  participant W as Webhooks
                  
                  C->>A: API Request + Key
                  A->>A: Validate Credentials
                  A->>R: Authenticated Request
                  R->>E: Route to Specific API
                  E->>E: Process with Resonance
                  E->>S: Store Results
                  E->>R: Return Response
                  R->>A: Formatted Response
                  A->>C: Final Response
                  E->>W: Trigger Events (if configured)
                  W->>C: Webhook Notifications
              `}
              className="w-full"
            />
          </StandardCard>

          <StandardCard
            title="Multi-API Workflow"
            description="Example of chaining multiple resonance APIs together"
          >
            <MermaidDiagram
              chart={`
                flowchart LR
                  START([Start Workflow]) --> QSEM[QSEM Encode]
                  QSEM --> |Concepts to Vectors| QLLM[QLLM Generate]
                  QLLM --> |Text Analysis| HQE[HQE Simulate]
                  HQE --> |Quantum States| SRS[SRS Solve]
                  SRS --> |Solutions| QCR[QCR Analyze]
                  QCR --> |Consciousness| NLC[NLC Transmit]
                  NLC --> |Channel| ICHING[I-Ching Oracle]
                  ICHING --> |Guidance| END([Complete])
                  
                  QSEM -.-> Analytics[Analytics Engine]
                  QLLM -.-> Analytics
                  HQE -.-> Analytics
                  SRS -.-> Analytics
                  QCR -.-> Analytics
                  NLC -.-> Analytics
                  ICHING -.-> Analytics
                  
                  Analytics --> Dashboard[Real-time Dashboard]
                  Analytics --> Webhooks[Event Notifications]
                  
                  classDef startEnd fill:#22c55e,stroke:#16a34a,stroke-width:3px,color:#fff
                  classDef apiNode fill:#3b82f6,stroke:#1e40af,stroke-width:2px,color:#fff
                  classDef systemNode fill:#f59e0b,stroke:#d97706,stroke-width:2px,color:#fff
                  
                  class START,END startEnd
                  class QSEM,QLLM,HQE,SRS,QCR,NLC,ICHING,RNET,SAI apiNode
                  class Analytics,Dashboard,Webhooks systemNode
              `}
              className="w-full"
            />
          </StandardCard>
        </div>
      </div>

      <div className="mt-16 text-center">
        <h2 className="text-3xl font-bold text-foreground mb-4">Ready to Get Started?</h2>
        <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
          Choose your plan and start exploring the possibilities of resonance-based computing.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button size="lg" asChild>
            <Link to="/playground">
              Try API Playground
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link to="/docs">View Documentation</Link>
          </Button>
        </div>
      </div>
    </StandardPage>
  );
};

export default APIs;