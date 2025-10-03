import { Button } from "@/components/ui/button";
import { Copy } from "lucide-react";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { StandardCard } from "./StandardCard";

interface CodeBlockProps {
  code: string;
  language: string;
  title?: string;
  showCopy?: boolean;
  className?: string;
}

const CodeBlock = ({ 
  code, 
  language, 
  title, 
  showCopy = true, 
  className 
}: CodeBlockProps) => {
  const { copyToClipboard } = useCopyToClipboard();

  return (
    <StandardCard
      title={title || language}
      className={className}
      actions={
        showCopy && (
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => copyToClipboard(code, "Code copied to clipboard")}
          >
            <Copy className="h-4 w-4" />
          </Button>
        )
      }
    >
      <pre className="text-sm text-api-code-text overflow-x-auto">
        <code>{code}</code>
      </pre>
    </StandardCard>
  );
};

export default CodeBlock;