import { Button } from "@/components/ui/button";
import { Link, useLocation } from "react-router-dom";
import {
  Brain, User, Building, Settings, GitBranch
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { siteConfig } from "@/config/siteConfig";
import { OrganizationSwitcher } from "@/components/OrganizationSwitcher";

const Navigation = () => {
  const location = useLocation();
  const { user, signOut } = useAuth();
  
  return (
    <div>
      {/* Main Navigation */}
      <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2">
            <Brain className="h-8 w-8 text-api-secondary" />
            <span className="font-bold text-xl text-foreground">{siteConfig.name}</span>
          </Link>
          
          <div className="hidden lg:flex items-center space-x-6">
            {siteConfig.navigation.main.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className={`text-sm font-medium transition-colors hover:text-api-secondary ${
                  location.pathname === item.href ? "text-api-secondary" : "text-muted-foreground"
                }`}
              >
                {item.name}
              </Link>
            ))}
            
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
                <Link
                  to="/manage/srs"
                  className={`text-sm font-medium transition-colors hover:text-api-secondary flex items-center space-x-1 ${
                    location.pathname === "/manage/srs" ? "text-api-secondary" : "text-muted-foreground"
                  }`}
                >
                  <Brain className="h-4 w-4" />
                  <span>SRS Management</span>
                </Link>
                
                <div className="w-px h-4 bg-border"></div>
                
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