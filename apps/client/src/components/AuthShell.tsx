import { Card } from "./ui/card";

export const AuthShell = ({
  title,
  subtitle,
  children
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) => (
  <div className="flex min-h-screen items-center justify-center px-6 py-12">
    <Card className="w-full max-w-md animate-floatIn">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold text-ink-900">{title}</h1>
        <p className="text-sm text-ink-500">{subtitle}</p>
      </div>
      <div className="mt-6 space-y-4">{children}</div>
    </Card>
  </div>
);
