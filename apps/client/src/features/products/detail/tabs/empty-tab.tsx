import type { LucideIcon } from 'lucide-react';

interface EmptyTabProps {
  icon: LucideIcon;
  title: string;
  children: string;
}

/** Estado vacío de una pestaña de la ficha. */
export function EmptyTab({ icon: Icon, title, children }: EmptyTabProps) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-2 px-4 py-12 text-center">
      <Icon className="h-8 w-8" aria-hidden />
      <h2 className="text-lg font-medium">{title}</h2>
      <p className="text-sm text-muted-foreground">{children}</p>
    </div>
  );
}
