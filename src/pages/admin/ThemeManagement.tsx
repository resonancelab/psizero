import { ThemeSettings } from "@/components/admin/ThemeSettings";
import { ThemePreview } from "@/components/admin/ThemePreview";
import { StandardPage } from "@/components/layout/StandardPage";

export default function ThemeManagement() {
  return (
    <StandardPage
      title="Theme Management"
      description="Configure the application's visual theme and appearance settings."
    >
      <div className="grid gap-6 md:grid-cols-2">
        <ThemeSettings />
        <ThemePreview />
      </div>
    </StandardPage>
  );
}