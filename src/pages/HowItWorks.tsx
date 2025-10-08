import { StandardPage } from '@/components/layout/StandardPage';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const HowItWorks = () => {
  return (
    <StandardPage
      title="How It Works: Symbolic Resonance Collapse"
      description="The Symbolic Resonance Collapse (SRC) framework is a novel computational paradigm that redefines how we solve NP-complete problems. Instead of relying on brute-force combinatorial search, SRC leverages principles of entropy-driven convergence in a prime-number-encoded Hilbert space."
      breadcrumbs={[
        { label: 'How It Works', current: true }
      ]}
      maxWidth="6xl"
    >
      {/* Core Concepts Section */}
      <div className="space-y-8">
        <div>
          <h2 className="text-3xl font-bold mb-6">Core Concepts</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="shadow-elegant">
              <CardHeader>
                <CardTitle>1. Prime-Encoded Hilbert Space</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  The foundation of SRC is a Hilbert space defined over prime-number eigenstates. Each Boolean variable in a problem is mapped to a unique prime number, allowing its state (True/False) to be represented by the phase of a symbolic wavefunction. This creates a rich, high-dimensional space for computation.
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-elegant">
              <CardHeader>
                <CardTitle>2. Symbolic Wavefunctions & Operators</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  A SAT instance is encoded into a symbolic state, or "wavefunction." Each clause in the problem is represented by a "resonance operator." These operators interact with the wavefunction, adjusting the phases of the variables to minimize clause conflicts and guide the system toward a satisfying assignment.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Evolution Process Section */}
        <div>
          <h2 className="text-3xl font-bold mb-4">The Evolution Process</h2>
          <p className="text-muted-foreground mb-6">
            The system evolves according to a symbolic Schrödinger-like equation. This evolution is driven by two key components: a Hamiltonian that encodes clause interactions and a Resonance Operator that drives the system toward stable, satisfying assignments. An entropy minimization rate, controlled by the Decay Constant (λ), ensures that non-satisfying components of the wavefunction decay over time.
          </p>

          <div className="flex justify-center">
            <Card className="inline-block">
              <CardContent className="p-6 text-center">
                <p className="font-mono text-lg mb-2">
                  |Ψ₀⟩ → [Intermediate States] → |Ψ*⟩
                </p>
                <CardDescription>
                  Initial State → Evolution Process → Stable State
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Entropy and Convergence Section */}
        <div>
          <h2 className="text-3xl font-bold mb-4">Entropy and Convergence</h2>
          <p className="text-muted-foreground mb-6">
            The symbolic entropy of the system is a measure of its disorder. During SRC evolution, this entropy is strictly decreasing for satisfiable instances. The system naturally follows a symbolic gradient descent towards a state of minimum entropy, which corresponds to a valid solution. This convergence is guaranteed to occur in polynomial symbolic time.
          </p>
          
          <div className="flex justify-center">
            <Card className="inline-block">
              <CardContent className="p-6 text-center">
                <p className="font-mono text-lg mb-2">
                  S(t₀) &gt; S(t₁) &gt; ... &gt; S(t*)
                </p>
                <CardDescription>
                  Entropy decreases over time to a stable minimum.
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* P=NP Conclusion Section */}
        <div>
          <h2 className="text-3xl font-bold mb-4">The P=NP Conclusion</h2>
          <Card className="shadow-elegant border-api-secondary/20">
            <CardContent className="p-6">
              <p className="text-muted-foreground">
                The SRC framework proves that P=NP by demonstrating that any NP-complete problem (reducible to SAT) can be solved in polynomial time. The key is that the discovery of a solution via SRC is as efficient as its verification. This eliminates the computational asymmetry that defines the classical P vs. NP problem.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </StandardPage>
  );
};

export default HowItWorks;