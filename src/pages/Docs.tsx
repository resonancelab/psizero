import { StandardPage } from "@/components/layout/StandardPage";
import ApiReference from "@/components/ApiReference";
import ApiProxyDocumentation from "@/components/ApiProxyDocumentation";

const Docs = () => {
  return (
    <StandardPage
      title="API Documentation"
      description="Complete reference for our powerful API endpoints with interactive testing."
    >
      <ApiReference />
      <div className="border-t pt-16 mt-16">
        <ApiProxyDocumentation />
      </div>
    </StandardPage>
  );
};

export default Docs;