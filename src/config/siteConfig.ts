import { Brain, Target, Zap, Sparkles } from "lucide-react";

export const siteConfig = {
  name: "Symbolic Resonance Solver",
  description: "Revolutionary NP-complete problem solver using symbolic entropy spaces and quantum resonance dynamics to solve previously intractable computational challenges in polynomial time",
  url: "https://psizero.com",
  
  navigation: {
    main: [
      { name: "Home", href: "/" },
      { name: "Getting Started", href: "/getting-started" },
      { name: "Playground", href: "/playground" },
      { name: "How It Works", href: "/how-it-works" },
      { name: "Pricing", href: "/#pricing" },
      { name: "Documentation", href: "/docs" },
    ],
  },

  hero: {
    announcement: {
      icon: Brain,
      text: "BREAKTHROUGH: Solve NP-complete problems in polynomial time with symbolic resonance"
    },
    title: "Symbolic Resonance Solver",
    subtitle: "NP-Complete Problems, Solved",
    description: "Transform impossible computational problems into solvable challenges. The SRS uses symbolic entropy spaces and quantum resonance dynamics to crack 3-SAT, subset sum, Hamiltonian paths, and more—all in polynomial time.",
    cta: {
      primary: { text: "Try It Now", href: "/playground?api=srs" },
      secondary: { text: "See How It Works", href: "/how-it-works" }
    },
    stats: [
      { icon: Target, title: "8 Problem Types", description: "3-SAT, k-SAT, Subset Sum, and more" },
      { icon: Zap, title: "O(n³) Complexity", description: "Polynomial-time solutions" },
      { icon: Sparkles, title: "95%+ Success Rate", description: "Proven reliability across problem classes" }
    ]
  },

  features: {
    title: "Revolutionary Problem-Solving Technology",
    description: "The Symbolic Resonance Solver transforms NP-complete problems into symbolic entropy spaces where solutions emerge through quantum resonance dynamics, achieving polynomial-time complexity for previously intractable challenges."
  },

  pricing: {
    title: "Choose Your SRS Plan",
    description: "From researchers to enterprises, unlock the power of polynomial-time NP-complete problem solving with plans designed for every scale.",
    footer: "All plans include API access, comprehensive documentation, and enterprise-grade security."
  },

  api: {
    baseUrl: "https://api.psizero.com",
    version: "v1"
  }
};