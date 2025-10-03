import { cn } from "@/lib/utils";

interface SectionProps {
  children: React.ReactNode;
  className?: string;
  containerClassName?: string;
  background?: "default" | "muted" | "gradient";
  padding?: "sm" | "md" | "lg" | "xl";
}

const paddingClasses = {
  sm: "py-8",
  md: "py-12",
  lg: "py-16",
  xl: "py-24",
};

const backgroundClasses = {
  default: "bg-background",
  muted: "bg-muted",
  gradient: "bg-gradient-to-b from-blue-600 to-blue-800",
};

const Section = ({
  children,
  className,
  containerClassName,
  background = "default",
  padding = "lg"
}: SectionProps) => {
  return (
    <section
      className={cn(
        paddingClasses[padding],
        backgroundClasses[background],
        className
      )}
    >
      <div className={cn("container mx-auto px-4", containerClassName)}>
        {children}
      </div>
    </section>
  );
};

export default Section;