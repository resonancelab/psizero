import { SimpleDialog } from "@/components/ui/BaseDialog";
import { AlertTriangle } from "lucide-react";

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "default" | "destructive";
  onConfirm: () => void;
  loading?: boolean;
}

const ConfirmDialog = ({
  open,
  onOpenChange,
  title,
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "default",
  onConfirm,
  loading = false
}: ConfirmDialogProps) => {
  return (
    <SimpleDialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      onConfirm={onConfirm}
      confirmText={loading ? "Processing..." : confirmText}
      cancelText={cancelText}
      variant={variant}
    >
      {variant === "destructive" && (
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-destructive" />
          <p>This action cannot be undone.</p>
        </div>
      )}
    </SimpleDialog>
  );
};

export default ConfirmDialog;