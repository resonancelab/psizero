
import React, { useState, useEffect } from "react";
import PageLayout from "@/components/layout/PageLayout";
import Section from "@/components/layout/Section";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Network, Zap, ArrowRight, Code, BarChart3, Radio, Globe, Clock, AlertCircle } from "lucide-react";
import { Link } from "react-router-dom";
import MermaidDiagram from "@/components/ui/mermaid-diagram";
import RNETVisualization from "@/components/visualizations/RNETVisualization";
import ApiKeySetup from "@/components/ApiKeySetup";
import psiZeroApi from "@/lib/api";
import { Alert, AlertDescription } from "@/components/ui/alert";

const RNET = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check authentication status on mount
  useEffect(() => {
    const checkAuth = () => {
      setIsAuthenticated(psiZeroApi.auth.isAuthenticated());
    };

    checkAuth();

    // Check periodically in case user configures API key in another tab
    const interval = setInterval(checkAuth, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <PageLayout>
      <Section>
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-12">
            <div className="flex items-center gap-4 mb-6">
              <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-4 rounded-lg">
                <Network className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-foreground">Resonance Network (RNET)</h1>
                <p className="text-xl text-muted-foreground">Real-time collaborative prime-basis resonance spaces with ultra-low latency synchronization</p>
              </div>
              <div className="ml-auto">
                <Badge className="bg-purple-100 text-purple-800">Core Infrastructure</Badge>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="text-center p-6 bg-indigo-50/50 dark:bg-indigo-900/20 rounded-lg">
                <Users className="h-8 w-8 text-indigo-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-foreground">Multi-Client</div>
                <div className="text-sm text-muted-foreground">Collaborative Spaces</div>
              </div>
              <div className="text-center p-6 bg-purple-50/50 dark:bg-purple-900/20 rounded-lg">
                <Zap className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-foreground">&lt;60ms</div>
                <div className="text-sm text-muted-foreground">Delta Fanout</div>
              </div>
              <div className="text-center p-6 bg-pink-50/50 dark:bg-pink-900/20 rounded-lg">
                <Radio className="h-8 w-8 text-pink-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-foreground">5-20Hz</div>
                <div className="text-sm text-muted-foreground">Telemetry Rate</div>
              </div>
              <div className="text-center p-6 bg-blue-50/50 dark:bg-blue-900/20 rounded-lg">
                <Globe className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-foreground">CRDT</div>
                <div className="text-sm text-muted-foreground">Consistency Model</div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-8 text-white mb-8">
              <h2 className="text-2xl font-bold mb-4">Foundational Infrastructure Service</h2>
              <p className="text-lg text-indigo-100 mb-6">
                RNET provides the collaborative backbone that powers all other APIs. Create shared resonance spaces where 
                multiple clients can co-create, synchronize, and evolve prime-basis quantum states in real-time.
              </p>
              <div className="flex gap-4">
                <Button size="lg" variant="secondary" className="bg-white text-foreground hover:bg-gray-100" asChild>
                  <Link to="#interactive">
                    Try Live Demo
                    <ArrowRight className="h-5 w-5 ml-2" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10" asChild>
                  <Link to="/docs/rnet">
                    <Code className="h-5 w-5 mr-2" />
                    View SDK
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="workflow">Workflow</TabsTrigger>
              <TabsTrigger value="interactive">Interactive Demo</TabsTrigger>
              <TabsTrigger value="endpoints">Endpoints</TabsTrigger>
              <TabsTrigger value="examples">Examples</TabsTrigger>
              <TabsTrigger value="applications">Applications</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              {/* Core Concepts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card>
                  <CardHeader>
                    <CardTitle>Resonance Spaces</CardTitle>
                    <CardDescription>Shared quantum contexts for real-time collaboration</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      <li className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-indigo-500 rounded-full mt-2"></div>
                        <div>
                          <strong>Prime Basis:</strong> Agreed eigenstate foundation [p₁, p₂, ..., pₖ] with configurable ordering and truncation
                        </div>
                      </li>
                      <li className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                        <div>
                          <strong>Phase Profiles:</strong> Golden/silver ratio synchronization with custom phase arrays and seeding rules
                        </div>
                      </li>
                      <li className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-pink-500 rounded-full mt-2"></div>
                        <div>
                          <strong>Operator Sets:</strong> Resonance mixers, temperature controls, and semantic kernel configurations
                        </div>
                      </li>
                      <li className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                        <div>
                          <strong>Entropy Fields:</strong> Damping parameters, plateau detection, and collapse threshold management
                        </div>
                      </li>
                    </ul>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Real-time Synchronization</CardTitle>
                    <CardDescription>Ultra-low latency collaborative updates</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      <li className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                        <div>
                          <strong>CRDT Model:</strong> Conflict-free replicated data types with commutative operations and causal vectors
                        </div>
                      </li>
                      <li className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                        <div>
                          <strong>Delta Compression:</strong> Minimal updates with MessagePack/CBOR binary encoding for bandwidth efficiency
                        </div>
                      </li>
                      <li className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-orange-500 rounded-full mt-2"></div>
                        <div>
                          <strong>WebSocket/SSE:</strong> Bidirectional real-time communication with automatic reconnection and backoff
                        </div>
                      </li>
                      <li className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-red-500 rounded-full mt-2"></div>
                        <div>
                          <strong>Telemetry Stream:</strong> Live resonance strength, coherence, entropy, and dominance metrics
                        </div>
                      </li>
                    </ul>
                  </CardContent>
                </Card>
              </div>

              {/* Performance Specifications */}
              <div className="space-y-6">
                <h3 className="text-2xl font-bold text-foreground">Performance Specifications</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Clock className="h-5 w-5 text-green-600" />
                        Response Times
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Space Create/Join:</span>
                          <span className="font-mono text-sm">&lt;120ms</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Delta Fanout:</span>
                          <span className="font-mono text-sm">&lt;60ms</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">WebSocket RTT:</span>
                          <span className="font-mono text-sm">&lt;30ms</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <BarChart3 className="h-5 w-5 text-blue-600" />
                        Throughput
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Telemetry Rate:</span>
                          <span className="font-mono text-sm">5-20Hz</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Concurrent Clients:</span>
                          <span className="font-mono text-sm">128/space</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Delta Rate:</span>
                          <span className="font-mono text-sm">1K/sec</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Network className="h-5 w-5 text-purple-600" />
                        Consistency
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Model:</span>
                          <span className="font-mono text-sm">CRDT</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Ordering:</span>
                          <span className="font-mono text-sm">Causal</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Conflicts:</span>
                          <span className="font-mono text-sm">Commutative</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Globe className="h-5 w-5 text-indigo-600" />
                        Scaling
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Edge Regions:</span>
                          <span className="font-mono text-sm">Global</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">API Nodes:</span>
                          <span className="font-mono text-sm">Stateless</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Storage:</span>
                          <span className="font-mono text-sm">Distributed</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="workflow" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Multi-Client Collaboration Flow</CardTitle>
                  <CardDescription>How clients join spaces and synchronize state</CardDescription>
                </CardHeader>
                <CardContent className="flex justify-center">
                  <MermaidDiagram
                    chart={`
                      graph TB
                        START([Client Joins Space]) --> AUTH[Authenticate with API Key]
                        AUTH --> CREATE_SESSION[Create Session Token]
                        CREATE_SESSION --> WS_CONNECT[WebSocket Connection]
                        WS_CONNECT --> HELLO[Send Hello Frame]
                        HELLO --> WELCOME[Receive Welcome]
                        WELCOME --> SNAPSHOT[Get Current Snapshot]
                        SNAPSHOT --> SUBSCRIBE[Subscribe to Updates]
                        
                        SUBSCRIBE --> ACTIVE{Active Session}
                        ACTIVE --> |Receive| DELTA_IN[Incoming Deltas]
                        ACTIVE --> |Send| DELTA_OUT[Propose Deltas]
                        ACTIVE --> |Monitor| TELEMETRY[Live Telemetry]
                        
                        DELTA_IN --> APPLY[Apply to Local State]
                        DELTA_OUT --> VALIDATE[Server Validation]
                        VALIDATE --> |Success| FANOUT[Fanout to All Clients]
                        VALIDATE --> |Conflict| CONFLICT[Version Conflict]
                        CONFLICT --> REFETCH[Refetch Snapshot]
                        REFETCH --> ACTIVE
                        
                        FANOUT --> APPLY
                        TELEMETRY --> METRICS[Update Metrics Display]
                        METRICS --> ACTIVE
                        
                        APPLY --> RENDER[Render Visualization]
                        RENDER --> ACTIVE
                        
                        classDef startEnd fill:#22c55e,stroke:#16a34a,stroke-width:3px,color:#fff
                        classDef process fill:#3b82f6,stroke:#1e40af,stroke-width:2px,color:#fff
                        classDef decision fill:#f59e0b,stroke:#d97706,stroke-width:2px,color:#fff
                        classDef error fill:#ef4444,stroke:#dc2626,stroke-width:2px,color:#fff
                        
                        class START startEnd
                        class AUTH,CREATE_SESSION,WS_CONNECT,HELLO,WELCOME,SNAPSHOT,SUBSCRIBE,APPLY,VALIDATE,FANOUT,REFETCH,RENDER process
                        class ACTIVE decision
                        class CONFLICT error
                    `}
                    className="w-full"
                  />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="interactive" className="space-y-6">
              {/* API Key Setup */}
              {!isAuthenticated && (
                <div className="space-y-6">
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      You need to configure your API key to use the interactive demos.
                      The API key is stored locally and used to authenticate requests to the PsiZero quantum computing platform.
                    </AlertDescription>
                  </Alert>
                  <ApiKeySetup onConfigured={() => setIsAuthenticated(true)} />
                </div>
              )}

              {/* Interactive Demo */}
              {isAuthenticated && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Network className="h-5 w-5 mr-2" />
                      Live RNET Demonstration
                    </CardTitle>
                    <CardDescription>
                      Experience real-time multi-client resonance space synchronization. Watch as multiple virtual clients
                      collaborate to evolve shared prime-basis quantum states with live telemetry and phase updates.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <RNETVisualization />
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="endpoints" className="space-y-6">
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Code className="h-5 w-5 mr-2" />
                      POST /v1/rnet/spaces
                    </CardTitle>
                    <CardDescription>
                      Create a new resonance space for collaborative prime-basis quantum synchronization
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-semibold mb-2">Request Example</h4>
                        <div className="bg-muted p-4 rounded-lg">
                          <pre className="text-sm"><code>{`{
  "name": "optimization-room",
  "basis": {
    "primes": [2, 3, 5, 7, 11, 13, 17, 19],
    "order": "ascending"
  },
  "operators": {
    "resonanceTarget": 0.9,
    "semantic": {
      "enabled": true,
      "kernel": "standard"
    }
  },
  "entropy": {
    "lambda": 0.1,
    "collapseThreshold": 0.95
  }
}`}</code></pre>
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-semibold mb-2">Response Format</h4>
                        <div className="bg-muted p-4 rounded-lg">
                          <pre className="text-sm"><code>{`{
  "id": "rnet_space_k8m9n2p4",
  "name": "optimization-room",
  "version": 0,
  "epoch": 1,
  "joinToken": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "websocketUrl": "wss://api.psizero.com/v1/rnet/spaces/k8m9n2p4/ws"
}`}</code></pre>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Code className="h-5 w-5 mr-2" />
                      WebSocket /v1/rnet/spaces/&#123;id&#125;/ws
                    </CardTitle>
                    <CardDescription>
                      Real-time bidirectional communication for space synchronization and telemetry
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-semibold mb-2">Connection Example</h4>
                        <div className="bg-muted p-4 rounded-lg">
                          <pre className="text-sm"><code>{`const ws = new WebSocket(
  'wss://api.psizero.com/v1/rnet/spaces/k8m9n2p4/ws',
  ['rnet-v1'],
  { headers: { 'Authorization': 'Bearer ' + joinToken } }
);

ws.send(JSON.stringify({
  type: 'hello',
  version: 1,
  sessionId: 'client_session_abc123'
}));`}</code></pre>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="examples" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Collaborative SRS Solving</CardTitle>
                    <CardDescription>Multiple agents working on NP-complete problems</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="bg-blue-50/50 dark:bg-blue-900/20 p-4 rounded-lg">
                        <div className="font-mono text-sm">
                          <div className="text-blue-600 mb-2">// Create collaborative SRS space</div>
                          <pre>{`const space = await rnet.spaces.create({
  name: "optimization-room",
  basis: { primes: [2,3,5,7,11,13,17,19] },
  operators: { resonanceTarget: 0.9 },
  entropy: { collapseThreshold: 0.95 }
});

// Multiple SRS instances sync progress
await srs.solve({
  problem: complexOptimization,
  resonanceSpace: space.id,
  collaborative: true
});`}</pre>
                        </div>
                      </div>
                      <p className="text-muted-foreground text-sm">
                        Agents share entropy particle states and coordinate plateau escapes through the resonance space.
                      </p>
                      <Button size="sm" className="w-full" asChild>
                        <Link to="/playground?api=rnet&example=srs">
                          Try in Playground
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Synchronized QSEM Analysis</CardTitle>
                    <CardDescription>Shared semantic understanding across contexts</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="bg-green-50/50 dark:bg-green-900/20 p-4 rounded-lg">
                        <div className="font-mono text-sm">
                          <div className="text-green-600 mb-2">// Collaborative semantic space</div>
                          <pre>{`const semanticSpace = await rnet.spaces.create({
  name: "concept-alignment",
  basis: { primes: [2,3,5,7,11], order: "learned" },
  phases: { golden: true, silver: true }
});

// QSEM instances share concept mappings
await qsem.analyze({
  text: documents,
  sharedContext: semanticSpace.id,
  syncConceptVectors: true
});`}</pre>
                        </div>
                      </div>
                      <p className="text-muted-foreground text-sm">
                        Multiple QSEM instances build shared concept networks with synchronized prime basis vectors.
                      </p>
                      <Button size="sm" className="w-full" asChild>
                        <Link to="/playground?api=rnet&example=qsem">
                          Try in Playground
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Distributed QCR Networks</CardTitle>
                    <CardDescription>Multi-node consciousness simulation</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="bg-purple-50/50 dark:bg-purple-900/20 p-4 rounded-lg">
                        <div className="font-mono text-sm">
                          <div className="text-purple-600 mb-2">// Consciousness collective</div>
                          <pre>{`const mindSpace = await rnet.spaces.create({
  name: "collective-consciousness",
  basis: { primes: [2,3,5,7,11,13,17] },
  operators: { 
    resonanceTarget: 0.85,
    semantic: { enabled: true, kernel: "triadic" }
  }
});

// QCR nodes form distributed consciousness
await qcr.resonate({
  pattern: "group-awareness",
  collective: mindSpace.id,
  triadicSync: true
});`}</pre>
                        </div>
                      </div>
                      <p className="text-muted-foreground text-sm">
                        QCR instances synchronize triadic resonance patterns to simulate collective consciousness phenomena.
                      </p>
                      <Button size="sm" className="w-full" asChild>
                        <Link to="/playground?api=rnet&example=qcr">
                          Try in Playground
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Unified Physics Collaboration</CardTitle>
                    <CardDescription>Distributed observer-entropy computation</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="bg-cyan-50/50 dark:bg-cyan-900/20 p-4 rounded-lg">
                        <div className="font-mono text-sm">
                          <div className="text-cyan-600 mb-2">// Physics simulation cluster</div>
                          <pre>{`const physicsSpace = await rnet.spaces.create({
  name: "emergent-gravity",
  basis: { primes: [2,3,5,7,11,13,17,19,23] },
  entropy: { lambda: 0.01, collapseThreshold: 0.98 }
});

// Distributed gravity computation
await unified.compute({
  spacetimeRegion: "local_cluster",
  observerNetwork: physicsSpace.id,
  distributedCompute: true
});`}</pre>
                        </div>
                      </div>
                      <p className="text-muted-foreground text-sm">
                        Multiple Unified Physics instances collaborate to compute emergent gravity across distributed observers.
                      </p>
                      <Button size="sm" className="w-full" asChild>
                        <Link to="/playground?api=rnet&example=unified">
                          Try in Playground
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="applications" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Distributed Computing</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <ul className="space-y-2 text-sm">
                      <li>• Multi-agent optimization systems</li>
                      <li>• Collaborative machine learning</li>
                      <li>• Distributed consensus algorithms</li>
                      <li>• Quantum simulation networks</li>
                      <li>• Real-time physics modeling</li>
                    </ul>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Collaborative Applications</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <ul className="space-y-2 text-sm">
                      <li>• Multi-user creative tools</li>
                      <li>• Shared semantic workspaces</li>
                      <li>• Collective intelligence systems</li>
                      <li>• Distributed consciousness research</li>
                      <li>• Real-time knowledge graphs</li>
                    </ul>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Gaming & Entertainment</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <ul className="space-y-2 text-sm">
                      <li>• Massively multiplayer experiences</li>
                      <li>• Shared virtual worlds</li>
                      <li>• Collaborative storytelling</li>
                      <li>• Real-time strategy coordination</li>
                      <li>• Interactive quantum narratives</li>
                    </ul>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Research & Education</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <ul className="space-y-2 text-sm">
                      <li>• Collaborative research platforms</li>
                      <li>• Distributed learning environments</li>
                      <li>• Quantum education tools</li>
                      <li>• Multi-perspective analysis</li>
                      <li>• Real-time peer collaboration</li>
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>

          {/* Getting Started CTA */}
          <div className="mt-12">
            <Card className="bg-gradient-to-r from-indigo-50/50 to-purple-50/50 dark:from-indigo-900/20 dark:to-purple-900/20 border-indigo-200 dark:border-indigo-800">
              <CardHeader>
                <CardTitle className="text-2xl">Get Started with RNET</CardTitle>
                <CardDescription>
                  Ready to build collaborative applications with real-time quantum synchronization?
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="flex flex-col gap-4">
                    <div className="bg-white p-4 rounded-lg">
                      <h4 className="font-semibold mb-2">1. Install SDK</h4>
                      <div className="bg-gray-100 p-2 rounded font-mono text-sm">
                        npm i @psizero/resonance-spaces
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-4">
                    <div className="bg-white p-4 rounded-lg">
                      <h4 className="font-semibold mb-2">2. Create Space</h4>
                      <div className="bg-gray-100 p-2 rounded font-mono text-sm">
                        const space = await rnet.spaces.create(config)
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-4">
                    <div className="bg-white p-4 rounded-lg">
                      <h4 className="font-semibold mb-2">3. Real-time Sync</h4>
                      <div className="bg-gray-100 p-2 rounded font-mono text-sm">
                        await session.proposeDelta(delta)
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-4 mt-6">
                  <Button asChild>
                    <Link to="/docs/rnet">
                      <Code className="h-4 w-4 mr-2" />
                      Documentation
                    </Link>
                  </Button>
                  <Button variant="outline" asChild>
                    <Link to="/playground?api=rnet">
                      Try in Playground
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </Section>
    </PageLayout>
  );
};

export default RNET;