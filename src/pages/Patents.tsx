import React, { useState } from 'react';
import { ListPage } from "@/components/layout/StandardPage";
import { FeatureCard, StatCard } from "@/components/ui/StandardCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  Shield, 
  Award, 
  Lock,
  Zap,
  Brain,
  Atom,
  Network,
  Target,
  Globe,
  Hexagon,
  TrendingUp,
  FileText,
  CheckCircle,
  Star,
  ArrowRight,
  AlertCircle,
  Building,
  Rocket,
  BookOpen,
  Users,
  DollarSign,
  Briefcase,
  LucideIcon
} from "lucide-react";
import { Link } from "react-router-dom";

interface Patent {
  id: string;
  name: string;
  description: string;
  apis: string[];
  status: 'filed' | 'pending' | 'granted';
  category: 'core' | 'ai' | 'framework' | 'specialized';
  breakthrough?: string;
  businessValue?: string;
}

const patents: Patent[] = [
  {
    id: 'p-equals-np',
    name: 'Symbolic Resonance P Equals NP',
    description: 'Revolutionary algorithm proving P=NP through symbolic entropy manipulation, enabling polynomial-time solutions for NP-complete problems',
    apis: ['SRS'],
    status: 'filed',
    category: 'core',
    breakthrough: 'Solves the P vs NP millennium problem',
    businessValue: '1000x faster optimization algorithms'
  },
  {
    id: 'prime-quantum',
    name: 'Prime Based Quantum Processing',
    description: 'Quantum computation using prime number eigenstates on classical hardware',
    apis: ['HQE', 'PWI', 'QSEM'],
    status: 'filed',
    category: 'core',
    breakthrough: 'Quantum computing without quantum hardware',
    businessValue: 'Democratizes quantum computing access'
  },
  {
    id: 'quantum-prime-computing',
    name: 'Quantum Prime Computing',
    description: 'Complete quantum gate operations using prime number basis',
    apis: ['HQE', 'PWI'],
    status: 'filed',
    category: 'core',
    breakthrough: 'Full quantum circuit emulation',
    businessValue: 'Eliminates need for expensive quantum hardware'
  },
  {
    id: 'ai-quantum-learning',
    name: 'AI Quantum Learning System',
    description: 'Quantum-enhanced machine learning with resonance-based training',
    apis: ['QLLM', 'SAI'],
    status: 'filed',
    category: 'ai',
    breakthrough: '10x more efficient neural networks',
    businessValue: 'Reduces AI training costs by 90%'
  },
  {
    id: 'symbolic-transformer',
    name: 'Symbolic Resonance Transformer',
    description: 'Transformer architecture using quantum attention mechanisms',
    apis: ['QLLM', 'SAI'],
    status: 'filed',
    category: 'ai',
    breakthrough: 'Superior language understanding',
    businessValue: 'Outperforms GPT-class models'
  },
  {
    id: 'phase-neural',
    name: 'Phase Preserving Neural Processing',
    description: 'Neural networks that maintain quantum phase coherence',
    apis: ['QCR', 'QLLM'],
    status: 'filed',
    category: 'ai',
    breakthrough: 'Enables consciousness simulation',
    businessValue: 'Revolutionary AI consciousness'
  },
  {
    id: 'entropic-framework',
    name: 'Entropic Resonance Framework',
    description: 'Mathematical foundation for entropy-based quantum computation',
    apis: ['QSEM', 'Unified Physics'],
    status: 'filed',
    category: 'framework',
    breakthrough: 'Unified theory of information and physics',
    businessValue: 'Foundation for all quantum APIs'
  },
  {
    id: 'entropic-technology',
    name: 'Entropic Resonance Technology',
    description: 'Hardware and software implementation of entropic resonance',
    apis: ['All APIs'],
    status: 'filed',
    category: 'framework',
    breakthrough: 'Practical quantum-classical bridge',
    businessValue: 'Enables entire platform ecosystem'
  },
  {
    id: 'recursive-resonance',
    name: 'Dimensionless Recursive Resonance',
    description: 'Scale-invariant fractal resonance structures',
    apis: ['All APIs'],
    status: 'filed',
    category: 'framework',
    breakthrough: 'Universal computational framework',
    businessValue: 'Infinitely scalable architecture'
  },
  {
    id: 'phase-riemann',
    name: 'Phase Resonator Riemann',
    description: 'Consciousness mapping using Riemann manifolds',
    apis: ['QCR', 'Unified Physics'],
    status: 'filed',
    category: 'specialized',
    breakthrough: 'Mathematical consciousness model',
    businessValue: 'Enables brain-computer interfaces'
  },
  {
    id: 'resonance-information',
    name: 'Resonance Based Information Processing',
    description: 'Non-local information transfer via resonance fields',
    apis: ['RNET', 'NLC'],
    status: 'filed',
    category: 'specialized',
    breakthrough: 'Instant global communication',
    businessValue: 'Zero-latency networking'
  },
  {
    id: 'symbolic-entropy',
    name: 'Symbolic Entropy Manipulation',
    description: 'Direct control of computational entropy',
    apis: ['SRS', 'SAI'],
    status: 'filed',
    category: 'specialized',
    breakthrough: 'Entropy as programmable resource',
    businessValue: 'Solves impossible problems'
  },
  {
    id: 'quantum-hash',
    name: 'Quantum Inspired Hash Function',
    description: 'Quantum-resistant cryptographic primitives',
    apis: ['PWI'],
    status: 'filed',
    category: 'specialized',
    breakthrough: 'Unbreakable encryption',
    businessValue: 'Future-proof security'
  },
  {
    id: 'quprimes-factoring',
    name: 'QuPrimes Factoring Algorithm',
    description: 'Polynomial-time integer factorization',
    apis: ['PWI'],
    status: 'filed',
    category: 'specialized',
    breakthrough: 'Breaks RSA encryption',
    businessValue: 'Revolutionary cryptanalysis'
  }
];

const categoryInfo: Record<string, {
  title: string;
  description: string;
  icon: LucideIcon;
  color: string;
  bgColor: string;
}> = {
  core: {
    title: 'Core Algorithms',
    description: 'Fundamental breakthroughs in computation theory',
    icon: Atom,
    color: 'text-blue-600',
    bgColor: 'bg-blue-100'
  },
  ai: {
    title: 'AI & Learning',
    description: 'Quantum-enhanced artificial intelligence',
    icon: Brain,
    color: 'text-purple-600',
    bgColor: 'bg-purple-100'
  },
  framework: {
    title: 'Frameworks',
    description: 'Mathematical and architectural foundations',
    icon: Network,
    color: 'text-green-600',
    bgColor: 'bg-green-100'
  },
  specialized: {
    title: 'Specialized Tech',
    description: 'Domain-specific breakthrough technologies',
    icon: Zap,
    color: 'text-amber-600',
    bgColor: 'bg-amber-100'
  }
};

const Patents = () => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'core' | 'ai' | 'framework' | 'specialized'>('all');
  
  const filteredPatents = selectedCategory === 'all' 
    ? patents 
    : patents.filter(p => p.category === selectedCategory);

  const totalPatents = patents.length;
  const protectedAPIs = new Set(patents.flatMap(p => p.apis)).size;

  return (
    <ListPage
      title="Patented Breakthroughs"
      description="Our revolutionary quantum computing platform is protected by an extensive portfolio of patents covering breakthrough innovations in quantum-classical computation, including the solution to P=NP."
      actions={
        <div className="inline-flex items-center rounded-full bg-white/20 backdrop-blur px-4 py-2 text-sm text-white">
          <Shield className="mr-2 h-4 w-4" />
          Protected by 14+ Patents
        </div>
      }
      filters={
        <div className="flex flex-wrap gap-4 justify-center mb-12">
          <Button
            size="lg"
            variant={selectedCategory === 'all' ? 'default' : 'outline'}
            onClick={() => setSelectedCategory('all')}
            className="gap-2"
          >
            <FileText className="h-4 w-4" />
            All Patents
            <Badge variant="secondary">{patents.length}</Badge>
          </Button>
          {Object.entries(categoryInfo).map(([key, info]) => {
            const Icon = info.icon;
            const count = patents.filter(p => p.category === key).length;
            return (
              <Button
                key={key}
                size="lg"
                variant={selectedCategory === key ? 'default' : 'outline'}
                onClick={() => setSelectedCategory(key as 'core' | 'ai' | 'framework' | 'specialized')}
                className="gap-2"
              >
                <Icon className="h-4 w-4" />
                {info.title}
                <Badge variant="secondary">{count}</Badge>
              </Button>
            );
          })}
        </div>
      }
    >
      <Alert className="max-w-4xl mx-auto border-green-200 bg-green-50 mb-12">
        <Award className="h-4 w-4 text-green-600" />
        <AlertTitle className="text-green-900">World-First Achievement</AlertTitle>
        <AlertDescription className="text-green-700">
          Our patent portfolio includes the solution to the P vs NP problem, one of the seven 
          Millennium Prize Problems. This breakthrough alone revolutionizes computer science and 
          enables polynomial-time solutions to previously intractable problems.
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredPatents.map((patent) => {
          const category = categoryInfo[patent.category];
          const Icon = category.icon;
          
          return (
            <FeatureCard
              key={patent.id}
              title={patent.name}
              description={patent.description}
              icon={Icon}
              features={patent.apis}
            />
          );
        })}
      </div>

      <div className="mt-16">
        <h2 className="text-3xl font-bold text-center mb-12">Intellectual Property Strategy</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <StatCard title="Defensive Position" value="" icon={Lock} description="Strong protection against competitors attempting similar quantum-classical approaches." />
          <StatCard title="Revenue Opportunities" value="" icon={DollarSign} description="Multiple revenue streams through API usage, patent licensing, and strategic partnerships." />
          <StatCard title="Innovation Leadership" value="" icon={Rocket} description="First-mover advantage in quantum-classical hybrid computing." />
        </div>
      </div>

      <div className="mt-16">
        <FeatureCard
          title="Licensing & Partnership Opportunities"
          description="Our patent portfolio is available for strategic licensing partnerships. Join us in revolutionizing computing across industries."
          features={[
            "Financial Services & Trading Algorithms",
            "Healthcare & Diagnostic Systems",
            "Defense & Cryptography",
            "Cloud Computing Providers",
          ]}
          action={{
            text: "Inquire About Licensing",
            onClick: () => {},
          }}
        />
      </div>
    </ListPage>
  );
};

export default Patents;