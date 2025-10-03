import { useState } from 'react';
import { ListPage } from '@/components/layout/StandardPage';
import { FeatureCard } from '@/components/ui/StandardCard';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PlaygroundExample } from '@/types/playground';
import { usePlaygroundExamples, useFeaturedExamples } from '@/hooks/usePlaygroundExamples';
import {
  Play,
  Code,
  Rocket,
  Sparkles,
  Network,
  Brain,
  Cpu,
  MessageSquare,
  Circle,
  Database,
  BookOpen,
  Zap,
  GitBranch,
  Target,
  Users,
  Clock,
  Award,
  Eye,
  Copy,
  ExternalLink,
  LucideIcon
} from 'lucide-react';

const PlaygroundExamples = () => {
  const [selectedExample, setSelectedExample] = useState<PlaygroundExample | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>('all');
  
  const { examples, loading, incrementViewCount } = usePlaygroundExamples();
  const { examples: featuredExamples, loading: featuredLoading } = useFeaturedExamples();

  const getServiceIcon = (service: string): LucideIcon => {
    switch (service) {
      case 'RNET': return Network;
      case 'SAI': return Brain;
      case 'SRS': return Cpu;
      case 'QLLM': return MessageSquare;
      case 'I-Ching': return Circle;
      case 'QSEM': return Database;
      default: return Code;
    }
  };

  const getDifficultyBadge = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return <Badge className="bg-green-100/70 dark:bg-green-900/30 text-green-800 dark:text-green-200">Beginner</Badge>;
      case 'intermediate':
        return <Badge className="bg-yellow-100/70 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200">Intermediate</Badge>;
      case 'advanced':
        return <Badge className="bg-red-100/70 dark:bg-red-900/30 text-red-800 dark:text-red-200">Advanced</Badge>;
      default:
        return <Badge variant="outline">{difficulty}</Badge>;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'tutorial': return <BookOpen className="h-4 w-4" />;
      case 'advanced': return <Rocket className="h-4 w-4" />;
      case 'showcase': return <Sparkles className="h-4 w-4" />;
      case 'integration': return <GitBranch className="h-4 w-4" />;
      default: return <Code className="h-4 w-4" />;
    }
  };

  const filteredExamples = activeFilter === 'all' 
    ? examples 
    : examples.filter(example => 
        example.service === activeFilter || 
        example.category === activeFilter ||
        example.difficulty === activeFilter
      );

  const handleExampleClick = (example: PlaygroundExample) => {
    setSelectedExample(example);
    incrementViewCount(example.id);
  };

  return (
    <ListPage
      title="Playground Examples"
      description="Interactive tutorials and demonstrations showcasing quantum-enhanced AI services."
      actions={
        <div className="flex items-center gap-4">
          <Button variant="outline">
            <BookOpen className="h-4 w-4 mr-2" />
            Documentation
          </Button>
          <Button className="bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white">
            <Rocket className="h-4 w-4 mr-2" />
            Start Building
          </Button>
        </div>
      }
    >
      {!featuredLoading && featuredExamples.length > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4">Featured Examples</h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {featuredExamples.map((example) => (
              <FeatureCard
                key={example.id}
                title={example.title}
                description={example.description}
                icon={getServiceIcon(example.service)}
                features={example.tags}
                action={{
                  text: "Try Example",
                  onClick: () => handleExampleClick(example),
                }}
              />
            ))}
          </div>
        </div>
      )}

      <Tabs defaultValue="all" className="space-y-6">
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="RNET">RNET</TabsTrigger>
          <TabsTrigger value="SAI">SAI</TabsTrigger>
          <TabsTrigger value="SRS">SRS</TabsTrigger>
          <TabsTrigger value="QLLM">QLLM</TabsTrigger>
          <TabsTrigger value="I-Ching">I-Ching</TabsTrigger>
          <TabsTrigger value="QSEM">QSEM</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {examples.map((example) => (
              <FeatureCard
                key={example.id}
                title={example.title}
                description={example.description}
                icon={getServiceIcon(example.service)}
                features={example.tags}
                action={{
                  text: "Try Example",
                  onClick: () => handleExampleClick(example),
                }}
              />
            ))}
          </div>
        </TabsContent>

        {['RNET', 'SAI', 'SRS', 'QLLM', 'I-Ching', 'QSEM'].map((service) => (
          <TabsContent key={service} value={service} className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {examples.filter(ex => ex.service === service).map((example) => (
                <FeatureCard
                  key={example.id}
                  title={example.title}
                  description={example.description}
                  icon={getServiceIcon(example.service)}
                  features={example.tags}
                  action={{
                    text: "Try Example",
                    onClick: () => handleExampleClick(example),
                  }}
                />
              ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </ListPage>
  );
};

export default PlaygroundExamples;