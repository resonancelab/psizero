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
    name: 'Symbolic Resonance Solver (SRS) - P=NP Solution',
    description: 'Revolutionary algorithm proving P=NP through symbolic entropy manipulation, enabling polynomial-time solutions for NP-complete problems including 3-SAT, subset sum, Hamiltonian paths, vertex cover, and maximum clique',
    apis: ['SRS'],
    status: 'filed',
    category: 'core',
    breakthrough: 'Solves the P vs NP millennium problem - one of the seven Millennium Prize Problems',
    businessValue: '1000x faster optimization algorithms revolutionizing industries from logistics to drug discovery'
  },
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
      title="Patent-Protected Technology"
      description="The Symbolic Resonance Solver is protected by groundbreaking patents that represent a solution to the P=NP problem - one of the seven Millennium Prize Problems in mathematics."
      actions={
        <div className="inline-flex items-center rounded-full bg-white/20 backdrop-blur px-4 py-2 text-sm text-white">
          <Shield className="mr-2 h-4 w-4" />
          Patent-Pending Innovation
        </div>
      }
    >
      <Alert className="max-w-4xl mx-auto border-green-200 bg-green-50 mb-12">
        <Award className="h-4 w-4 text-green-600" />
        <AlertTitle className="text-green-900">Millennium Prize Problem Solution</AlertTitle>
        <AlertDescription className="text-green-700">
          The Symbolic Resonance Solver represents a solution to the P vs NP problem, one of the seven
          Millennium Prize Problems in mathematics. This breakthrough revolutionizes computer science and
          enables polynomial-time solutions to previously intractable NP-complete problems including 3-SAT,
          subset sum, Hamiltonian paths, vertex cover, and maximum clique.
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 gap-6 max-w-4xl mx-auto">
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

      <div className="mt-16 max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-12">Key Patent Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <StatCard title="P=NP Solution" value="" icon={Brain} description="Revolutionary proof enabling polynomial-time solutions to NP-complete problems" />
          <StatCard title="Symbolic Entropy" value="" icon={Atom} description="Novel approach using symbolic resonance and entropy manipulation" />
          <StatCard title="Multiple Problem Types" value="" icon={Target} description="Solves 3-SAT, subset sum, Hamiltonian paths, vertex cover, and more" />
        </div>
      </div>

      <div className="mt-16 max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-12">Commercial Applications</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FeatureCard
            title="Optimization & Logistics"
            description="Revolutionary improvements in supply chain optimization, routing, and scheduling problems"
            features={[
              "Traveling Salesman Problem (TSP)",
              "Vehicle routing optimization",
              "Resource allocation",
              "Network design"
            ]}
          />
          <FeatureCard
            title="Computational Science"
            description="Breakthrough solutions for complex computational challenges across domains"
            features={[
              "Protein folding simulation",
              "Drug discovery optimization",
              "Cryptographic analysis",
              "Machine learning optimization"
            ]}
          />
        </div>
      </div>

      <div className="mt-16 max-w-4xl mx-auto">
        <FeatureCard
          title="Licensing & Partnership Opportunities"
          description="The SRS technology is available for strategic licensing partnerships. Transform your industry with polynomial-time NP-complete problem solving."
          features={[
            "Logistics & Supply Chain Optimization",
            "Financial Services & Portfolio Optimization",
            "Healthcare & Drug Discovery",
            "Cloud Computing & Infrastructure",
          ]}
          action={{
            text: "Contact Us About Licensing",
            onClick: () => window.location.href = '/contact',
          }}
        />
      </div>
    </ListPage>
  );
};

export default Patents;