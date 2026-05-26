"use client";

interface ShellProps {
  sidebar: React.ReactNode;
  children: React.ReactNode;
}

export function Shell({ sidebar, children }: ShellProps) {
  return (
    <div className="flex h-screen overflow-hidden">
      <aside className="w-72 flex-shrink-0 border-r border-border bg-panel overflow-y-auto">
        {sidebar}
      </aside>
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
