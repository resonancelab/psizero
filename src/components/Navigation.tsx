import { Button } from "@/components/ui/button";
import { Link, useLocation } from "react-router-dom";
import {
  Atom, User, ChevronDown, Brain, Sparkles, Globe, Eye, Hexagon, Gauge, Building, MessageSquare,
  Settings, LayoutDashboard, Network, Cpu, Zap, Bot, GitBranch, Code2
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { siteConfig } from "@/config/siteConfig";
import { OrganizationSwitcher } from "@/components/OrganizationSwitcher";

const Navigation = () => {
  const location = useLocation();
  const { user, signOut } = useAuth();
  
  const apiCategories = [
    { name: "SRS", path: "/apis/srs", icon: Brain, description: "Symbolic Resonance Solver" },
    { name: "HQE", path: "/apis/hqe", icon: Atom, description: "Holographic Quantum Encoder" },
    { name: "QSEM", path: "/apis/qsem", icon: Sparkles, description: "Quantum Semantics" },
    { name: "QLLM", path: "/apis/qllm", icon: MessageSquare, description: "Quantum Resonance Language Model" },
    { name: "NLC", path: "/apis/nlc", icon: Globe, description: "Non-Local Communication" },
    { name: "QCR", path: "/apis/qcr", icon: Eye, description: "Quantum Consciousness Resonator" },
    { name: "I-Ching", path: "/apis/iching", icon: Hexagon, description: "Oracle Evolution" },
    { name: "Unified", path: "/apis/unified", icon: Gauge, description: "Physics Modeling" },
    { name: "RNET", path: "/apis/rnet", icon: Building, description: "Resonance Network" },
    { name: "SAI", path: "/apis/sai", icon: Brain, description: "Symbolic AI Engine" },
  ];

  const managementServices = [
    { name: "RNET", path: "/manage/rnet", icon: Network, description: "Resonance Network Management" },
    { name: "SAI", path: "/manage/sai", icon: Brain, description: "Symbolic AI Engine Management" },
    { name: "SRS", path: "/manage/srs", icon: Zap, description: "Symbolic Resonance Solver Management" },
    { name: "QLLM", path: "/manage/qllm", icon: MessageSquare, description: "Quantum Language Model Management" },
    { name: "I-Ching", path: "/manage/iching", icon: Hexagon, description: "Oracle Management" },
    { name: "QSEM", path: "/manage/qsem", icon: Sparkles, description: "Quantum Semantics Management" },
  ];
  
  return (
    <div>
      {/* Main Navigation */}
      <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2">
            <Atom className="h-8 w-8 text-api-secondary" />
            <span className="font-bold text-xl text-foreground">{siteConfig.name}</span>
          </Link>
          
          <div className="hidden lg:flex items-center space-x-4">
            <Link
              to="/"
              className={`text-sm font-medium transition-colors hover:text-api-secondary ${
                location.pathname === "/" ? "text-api-secondary" : "text-muted-foreground"
              }`}
            >
              Home
            </Link>
            
            {/* APIs Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className={`text-sm font-medium transition-colors hover:text-api-secondary flex items-center space-x-1 ${
                    location.pathname.startsWith("/apis") ? "text-api-secondary" : "text-muted-foreground"
                  }`}
                >
                  <span>APIs</span>
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-64">
                <DropdownMenuItem asChild>
                  <Link to="/apis" className="flex items-center space-x-3 py-2">
                    <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded">
                      <Atom className="h-4 w-4 text-white" />
                    </div>
                    <div>
                      <div className="font-medium">All APIs</div>
                      <div className="text-xs text-muted-foreground">Complete platform overview</div>
                    </div>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                {apiCategories.map((api) => (
                  <DropdownMenuItem key={api.name} asChild>
                    <Link to={api.path} className="flex items-center space-x-3 py-2">
                      <div className="flex items-center justify-center w-8 h-8 bg-gray-100 rounded">
                        <api.icon className="h-4 w-4 text-gray-600" />
                      </div>
                      <div>
                        <div className="font-medium">{api.name}</div>
                        <div className="text-xs text-muted-foreground">{api.description}</div>
                      </div>
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            
            <Link
              to="/docs"
              className={`text-sm font-medium transition-colors hover:text-api-secondary ${
                location.pathname === "/docs" ? "text-api-secondary" : "text-muted-foreground"
              }`}
            >
              Docs
            </Link>
            <Link
              to="/tutorials"
              className={`text-sm font-medium transition-colors hover:text-api-secondary ${
                location.pathname === "/tutorials" || location.pathname.startsWith("/tutorials/") ? "text-api-secondary" : "text-muted-foreground"
              }`}
            >
              Tutorials
            </Link>
            <Link
              to="/demos"
              className={`text-sm font-medium transition-colors hover:text-api-secondary ${
                location.pathname === "/demos" ? "text-api-secondary" : "text-muted-foreground"
              }`}
            >
              Demos
            </Link>
            <Link
              to="/blog"
              className={`text-sm font-medium transition-colors hover:text-api-secondary ${
                location.pathname === "/blog" || location.pathname.startsWith("/blog/") ? "text-api-secondary" : "text-muted-foreground"
              }`}
            >
              Blog
            </Link>
            <Link
              to="/playground"
              className={`text-sm font-medium transition-colors hover:text-api-secondary ${
                location.pathname === "/playground" ? "text-api-secondary" : "text-muted-foreground"
              }`}
            >
              Playground
            </Link>
            
            {user && (
              <Link
                to="/dashboard"
                className={`text-sm font-medium transition-colors hover:text-api-secondary ${
                  location.pathname === "/dashboard" ? "text-api-secondary" : "text-muted-foreground"
                }`}
              >
                Dashboard
              </Link>
            )}
          </div>
          
          <div className="flex items-center space-x-3">
            {user && <OrganizationSwitcher />}
            {user ? (
              <Button
                variant="outline"
                size="sm"
                onClick={signOut}
                className="text-xs"
              >
                <span className="hidden sm:inline">Sign Out</span>
                <span className="sm:hidden">Out</span>
              </Button>
            ) : (
              <>
                <Button variant="outline" size="sm" asChild>
                  <Link to="/signin">Sign In</Link>
                </Button>
                <Button variant="gradient" size="sm" asChild>
                  <Link to="/signup">Get Started</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* User Submenu - Shows only when logged in */}
      {user && (
        <div className="bg-muted/50 border-b">
          <div className="container mx-auto px-4">
            <div className="flex items-center space-x-6 py-3 overflow-x-auto">
              <div className="flex items-center space-x-1 text-xs text-muted-foreground shrink-0">
                <User className="h-3 w-3" />
                <span className="hidden sm:inline">User Menu:</span>
              </div>
              
              <div className="flex items-center space-x-4 min-w-max">
                {/* Service Management */}
                <Link
                  to="/playground-examples"
                  className={`text-sm font-medium transition-colors hover:text-api-secondary flex items-center space-x-1 ${
                    location.pathname === "/playground-examples" ? "text-api-secondary" : "text-muted-foreground"
                  }`}
                >
                  <Code2 className="h-4 w-4" />
                  <span>Examples</span>
                </Link>
                
                <Link
                  to="/manage/sai"
                  className={`text-sm font-medium transition-colors hover:text-api-secondary flex items-center space-x-1 ${
                    location.pathname === "/manage/sai" ? "text-api-secondary" : "text-muted-foreground"
                  }`}
                >
                  <Brain className="h-4 w-4" />
                  <span>SAI</span>
                </Link>
                
                <Link
                  to="/manage/rnet"
                  className={`text-sm font-medium transition-colors hover:text-api-secondary flex items-center space-x-1 ${
                    location.pathname === "/manage/rnet" ? "text-api-secondary" : "text-muted-foreground"
                  }`}
                >
                  <Network className="h-4 w-4" />
                  <span>RNET</span>
                </Link>
                
                {/* Divider */}
                <div className="w-px h-4 bg-border"></div>
                
                {/* Account Management */}
                <Link
                  to="/organizations"
                  className={`text-sm font-medium transition-colors hover:text-api-secondary flex items-center space-x-1 ${
                    location.pathname === "/organizations" ? "text-api-secondary" : "text-muted-foreground"
                  }`}
                >
                  <Building className="h-4 w-4" />
                  <span className="hidden sm:inline">Organizations</span>
                  <span className="sm:hidden">Orgs</span>
                </Link>
                
                <Link
                  to="/user-settings"
                  className={`text-sm font-medium transition-colors hover:text-api-secondary flex items-center space-x-1 ${
                    location.pathname === "/user-settings" ? "text-api-secondary" : "text-muted-foreground"
                  }`}
                >
                  <Settings className="h-4 w-4" />
                  <span>Settings</span>
                </Link>
                
                <Link
                  to="/security"
                  className={`text-sm font-medium transition-colors hover:text-api-secondary flex items-center space-x-1 ${
                    location.pathname === "/security" ? "text-api-secondary" : "text-muted-foreground"
                  }`}
                >
                  <GitBranch className="h-4 w-4" />
                  <span>Security</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Navigation;