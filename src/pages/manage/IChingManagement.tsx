import { useState, useEffect } from 'react';
import { DashboardPage } from "@/components/layout/StandardPage";
import { StandardCard, StatCard } from "@/components/ui/StandardCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import {
  Circle,
  Plus,
  Eye,
  BarChart3,
  Clock,
  Target,
  Star,
  TrendingUp,
  BookOpen,
  Sparkles,
  Zap,
  Brain,
  Calendar,
  Tag,
  Users,
  Award,
  LucideIcon
} from 'lucide-react';
import { Consultation, ConsultationSession, ConsultationStats, Hexagram } from "@/types/iching";

const IChingManagement = () => {
  const { toast } = useToast();
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [sessions, setSessions] = useState<ConsultationSession[]>([]);
  const [stats, setStats] = useState<ConsultationStats | null>(null);
  const [selectedConsultation, setSelectedConsultation] = useState<Consultation | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const mockConsultations: Consultation[] = [
      {
        id: 'consultation_1',
        question: 'Should I pursue this new business opportunity?',
        timestamp: '2024-01-20T10:30:00Z',
        method: 'coins',
        hexagram: {
          primary: {
            id: 'hex_1',
            number: 1,
            name: 'The Creative',
            chineseName: '乾',
            symbol: '☰',
            trigrams: { upper: '☰', lower: '☰' },
            judgment: 'The Creative works sublime success, furthering through perseverance.',
            image: 'The movement of heaven is full of power.',
            tags: ['leadership', 'creativity', 'initiative']
          },
          changingLines: [1, 4]
        },
        interpretation: {
          summary: 'Strong creative energy favors new ventures',
          guidance: 'This is an auspicious time for leadership and initiative. The creative force is strong.',
          timeframe: '3-6 months',
          confidence: 0.87
        },
        tags: ['business', 'opportunity', 'leadership'],
        isPrivate: false,
        outcome: {
          followUp: 'Started the business, initial success exceeded expectations',
          accuracy: 0.92,
          addedAt: '2024-01-25T15:00:00Z'
        }
      },
      {
        id: 'consultation_2',
        question: 'How should I approach the relationship difficulties?',
        timestamp: '2024-01-18T14:15:00Z',
        method: 'yarrow',
        hexagram: {
          primary: {
            id: 'hex_8',
            number: 8,
            name: 'Holding Together',
            chineseName: '比',
            symbol: '☵',
            trigrams: { upper: '☵', lower: '☷' },
            judgment: 'Holding together brings good fortune.',
            image: 'On the earth is water: the image of holding together.',
            tags: ['unity', 'cooperation', 'relationships']
          },
          changingLines: [2, 5]
        },
        interpretation: {
          summary: 'Unity and cooperation will resolve difficulties',
          guidance: 'Seek common ground and work together toward shared goals.',
          timeframe: '1-2 months',
          confidence: 0.74
        },
        tags: ['relationships', 'cooperation', 'healing'],
        isPrivate: true
      },
      {
        id: 'consultation_3',
        question: 'What is the best timing for launching the project?',
        timestamp: '2024-01-15T09:45:00Z',
        method: 'random',
        hexagram: {
          primary: {
            id: 'hex_25',
            number: 25,
            name: 'Innocence',
            chineseName: '無妄',
            symbol: '☰',
            trigrams: { upper: '☰', lower: '☳' },
            judgment: 'Innocence. Supreme success. Perseverance furthers.',
            image: 'Under heaven thunder rolls.',
            tags: ['timing', 'natural-flow', 'authenticity']
          },
          changingLines: [3]
        },
        interpretation: {
          summary: 'Follow natural timing rather than forcing outcomes',
          guidance: 'Wait for the right moment when conditions naturally align.',
          timeframe: '2-4 weeks',
          confidence: 0.81
        },
        tags: ['timing', 'project', 'patience'],
        isPrivate: false
      }
    ];

    const mockSessions: ConsultationSession[] = [
      {
        id: 'session_1',
        title: 'Business Strategy Session',
        description: 'Exploring various business decisions and opportunities',
        consultations: ['consultation_1', 'consultation_3'],
        createdAt: '2024-01-15T08:00:00Z',
        updatedAt: '2024-01-20T11:00:00Z',
        theme: 'business',
        status: 'active'
      },
      {
        id: 'session_2',
        title: 'Personal Relationships',
        description: 'Understanding relationship dynamics and healing',
        consultations: ['consultation_2'],
        createdAt: '2024-01-18T13:00:00Z',
        updatedAt: '2024-01-18T15:00:00Z',
        theme: 'relationships',
        status: 'completed'
      }
    ];

    const mockStats: ConsultationStats = {
      totalConsultations: 47,
      thisWeek: 8,
      thisMonth: 23,
      averagePerDay: 1.2,
      mostFrequentHexagrams: [
        {
          hexagram: {
            id: 'hex_1',
            number: 1,
            name: 'The Creative',
            chineseName: '乾',
            symbol: '☰',
            trigrams: { upper: '☰', lower: '☰' },
            judgment: 'The Creative works sublime success',
            image: 'The movement of heaven is full of power',
            tags: ['leadership', 'creativity']
          },
          count: 7
        },
        {
          hexagram: {
            id: 'hex_8',
            number: 8,
            name: 'Holding Together',
            chineseName: '比',
            symbol: '☵',
            trigrams: { upper: '☵', lower: '☷' },
            judgment: 'Holding together brings good fortune',
            image: 'On the earth is water',
            tags: ['unity', 'cooperation']
          },
          count: 5
        }
      ],
      accuracyRate: 0.84,
      topTags: ['business', 'relationships', 'timing', 'leadership', 'cooperation']
    };

    setTimeout(() => {
      setConsultations(mockConsultations);
      setSessions(mockSessions);
      setStats(mockStats);
      setSelectedConsultation(mockConsultations[0]);
      setIsLoading(false);
    }, 1000);
  }, []);

  const handleNewConsultation = () => {
    toast({
      title: "Feature Coming Soon",
      description: "New consultation wizard will be available in the next update.",
    });
  };

  const getMethodBadge = (method: string) => {
    switch (method) {
      case 'coins':
        return { text: 'Coins', variant: 'default' as const };
      case 'yarrow':
        return { text: 'Yarrow', variant: 'default' as const };
      case 'random':
        return { text: 'Random', variant: 'default' as const };
      case 'manual':
        return { text: 'Manual', variant: 'outline' as const };
      default:
        return { text: method, variant: 'secondary' as const };
    }
  };

  const getSessionStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return { text: 'Active', variant: 'default' as const };
      case 'completed':
        return { text: 'Completed', variant: 'default' as const };
      case 'archived':
        return { text: 'Archived', variant: 'secondary' as const };
      default:
        return { text: status, variant: 'outline' as const };
    }
  };

  return (
    <DashboardPage
      title="I-Ching Management"
      description="Track oracle consultations, analyze hexagram patterns, and gain wisdom insights through ancient divination."
      actions={
        <div className="flex items-center gap-4">
          <Button variant="outline">
            <BookOpen className="h-4 w-4 mr-2" />
            Hexagram Library
          </Button>
          <Button className="bg-gradient-to-r from-purple-600 to-indigo-600" onClick={handleNewConsultation}>
            <Plus className="h-4 w-4 mr-2" />
            New Consultation
          </Button>
        </div>
      }
      stats={
        stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard title="Total Consultations" value={stats.totalConsultations} icon={BookOpen} />
            <StatCard title="This Week" value={stats.thisWeek} icon={Calendar} />
            <StatCard title="Accuracy Rate" value={`${(stats.accuracyRate * 100).toFixed(0)}%`} icon={Target} />
            <StatCard title="Daily Average" value={stats.averagePerDay} icon={TrendingUp} />
          </div>
        )
      }
    >
      <Tabs defaultValue="consultations" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="consultations">Consultations</TabsTrigger>
          <TabsTrigger value="sessions">Sessions</TabsTrigger>
          <TabsTrigger value="wisdom">Wisdom</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="consultations" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {consultations.map((consultation) => (
              <StandardCard
                key={consultation.id}
                title={consultation.hexagram.primary.name}
                description={`#${consultation.hexagram.primary.number}`}
                icon={() => <div className="text-2xl">{consultation.hexagram.primary.symbol}</div>}
                badge={getMethodBadge(consultation.method)}
                clickable
                onClick={() => setSelectedConsultation(consultation)}
              >
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {consultation.question}
                  </p>
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Guidance:</p>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {consultation.interpretation.guidance}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Confidence</p>
                      <div className="flex items-center gap-2">
                        <Progress value={consultation.interpretation.confidence * 100} className="flex-1 h-2" />
                        <span className="text-xs font-medium">
                          {(consultation.interpretation.confidence * 100).toFixed(0)}%
                        </span>
                      </div>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Timeframe</p>
                      <p className="font-semibold">{consultation.interpretation.timeframe}</p>
                    </div>
                  </div>
                  {consultation.outcome && (
                    <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <Award className="h-4 w-4 text-green-600" />
                        <span className="text-xs font-medium text-green-700 dark:text-green-400">
                          Outcome Tracked
                        </span>
                      </div>
                      <p className="text-xs text-green-600 dark:text-green-300">
                        Accuracy: {(consultation.outcome.accuracy * 100).toFixed(0)}%
                      </p>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-1">
                    {consultation.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                    {consultation.tags.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{consultation.tags.length - 3}
                      </Badge>
                    )}
                  </div>
                </div>
              </StandardCard>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="sessions" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {sessions.map((session) => (
              <StandardCard
                key={session.id}
                title={session.title}
                description={session.description}
                badge={getSessionStatusBadge(session.status)}
              >
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Consultations</p>
                    <p className="font-semibold">{session.consultations.length}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Theme</p>
                    <Badge variant="outline" className="capitalize">{session.theme}</Badge>
                  </div>
                </div>
                <div className="text-sm">
                  <p className="text-muted-foreground">Created</p>
                  <p className="font-medium">{new Date(session.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="flex-1">
                    <Eye className="h-3 w-3 mr-1" />
                    View Session
                  </Button>
                  <Button size="sm" variant="outline">
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
              </StandardCard>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="wisdom" className="space-y-6">
          <StandardCard title="Wisdom Insights">
            <div className="py-8 text-center">
              <Sparkles className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                Wisdom insights and interpretations will be available here.
              </p>
            </div>
          </StandardCard>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          {stats && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <StandardCard title="Most Frequent Hexagrams" icon={Star}>
                <div className="space-y-4">
                  {stats.mostFrequentHexagrams.map((item) => (
                    <div key={item.hexagram.id} className="flex items-center gap-3">
                      <div className="text-2xl">{item.hexagram.symbol}</div>
                      <div className="flex-1">
                        <p className="font-medium">{item.hexagram.name}</p>
                        <p className="text-sm text-muted-foreground">#{item.hexagram.number}</p>
                      </div>
                      <Badge variant="secondary">{item.count} times</Badge>
                    </div>
                  ))}
                </div>
              </StandardCard>

              <StandardCard title="Popular Topics" icon={Tag}>
                <div className="flex flex-wrap gap-2">
                  {stats.topTags.map((tag) => (
                    <Badge key={tag} variant="outline" className="capitalize">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </StandardCard>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </DashboardPage>
  );
};

export default IChingManagement;