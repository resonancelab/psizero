import {
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Activity,
  Pause,
  Globe,
  Share,
  Lock,
  Crown,
  Shield,
  Pen,
  BookOpen,
  Users,
  LucideIcon
} from 'lucide-react';

export const getStatusBadge = (status: string) => {
  switch (status) {
    case 'active':
      return { text: 'Active', variant: 'default' as const };
    case 'locked':
      return { text: 'Locked', variant: 'destructive' as const };
    case 'archived':
      return { text: 'Archived', variant: 'secondary' as const };
    case 'training':
      return { text: 'Training', variant: 'default' as const };
    case 'inference':
      return { text: 'Active', variant: 'default' as const };
    case 'idle':
      return { text: 'Idle', variant: 'secondary' as const };
    case 'error':
      return { text: 'Error', variant: 'destructive' as const };
    // SRS-specific statuses
    case 'unsolved':
      return { text: 'Unsolved', variant: 'secondary' as const };
    case 'solving':
      return { text: 'Solving', variant: 'default' as const };
    case 'solved':
      return { text: 'Solved', variant: 'default' as const };
    case 'failed':
      return { text: 'Failed', variant: 'destructive' as const };
    case 'running':
      return { text: 'Running', variant: 'default' as const };
    case 'completed':
      return { text: 'Completed', variant: 'default' as const };
    case 'cancelled':
      return { text: 'Cancelled', variant: 'secondary' as const };
    default:
      return { text: status, variant: 'outline' as const };
  }
};

export const getStatusIcon = (status: string): LucideIcon => {
  switch (status) {
    case 'ready':
    case 'solved':
    case 'completed':
      return CheckCircle2;
    case 'building':
    case 'analyzing':
    case 'running':
    case 'solving':
    case 'indexing':
      return RefreshCw;
    case 'error':
    case 'failed':
      return AlertCircle;
    case 'active':
      return Activity;
    case 'idle':
    case 'unsolved':
    case 'cancelled':
      return Pause;
    default:
      return Activity;
  }
};

export const getVisibilityIcon = (visibility: string) => {
  switch (visibility) {
    case 'public':
      return Globe;
    case 'shared':
      return Share;
    case 'private':
      return Lock;
    default:
      return Lock;
  }
};

export const getRoleIcon = (role: string) => {
    switch (role) {
      case 'owner':
        return Crown;
      case 'admin':
        return Shield;
      case 'writer':
        return Pen;
      case 'reader':
        return BookOpen;
      default:
        return Users;
    }
  };
import {
  Network,
  Binary,
  Package,
  Layers,
  GitBranch,
  Hash,
  Puzzle,
  Zap,
  Gauge,
  Beaker,
  Calculator,
} from 'lucide-react';

export const getDifficultyBadge = (difficulty: string) => {
  switch (difficulty) {
    case 'easy':
      return { text: 'Easy', variant: 'default' as const };
    case 'medium':
      return { text: 'Medium', variant: 'default' as const };
    case 'hard':
      return { text: 'Hard', variant: 'destructive' as const };
    case 'extreme':
      return { text: 'Extreme', variant: 'destructive' as const };
    default:
      return { text: difficulty, variant: 'outline' as const };
  }
};

export const getProblemTypeIcon = (type: string) => {
  switch (type) {
    case 'TSP':
      return Network;
    case 'SAT':
      return Binary;
    case 'KNAPSACK':
      return Package;
    case 'GRAPH_COLORING':
      return Layers;
    case 'MAX_CLIQUE':
      return GitBranch;
    case 'SUBSET_SUM':
      return Hash;
    default:
      return Puzzle;
  }
};

export const getAlgorithmIcon = (algorithm: string) => {
  switch (algorithm) {
    case 'quantum_annealing':
      return Zap;
    case 'genetic_algorithm':
      return GitBranch;
    case 'simulated_annealing':
      return Gauge;
    case 'branch_bound':
      return Binary;
    case 'hybrid':
      return Beaker;
    default:
      return Calculator;
  }
};