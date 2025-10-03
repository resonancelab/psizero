import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { StandardPage } from "@/components/layout/StandardPage";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <StandardPage
      title="404"
      description="Oops! Page not found"
    >
      <div className="text-center">
        <Link to="/">
          <Button>Return to Home</Button>
        </Link>
      </div>
    </StandardPage>
  );
};

export default NotFound;
