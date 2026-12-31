import type { ReactNode } from "react";

type PageHeaderProps = { title: string; description?: string; children?: ReactNode };

export function PageHeader({ title, description, children }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-col gap-2 lg:mb-[39px]">
      <h1 className="text-2xl leading-8 font-semibold text-ink sm:text-[32px] sm:leading-10">{title}</h1>
      {description && (
        <p className="max-w-[576px] text-sm leading-5 tracking-[0.25px] text-ink-2 sm:text-base sm:leading-6 sm:tracking-[0.5px]">
          {description}
        </p>
      )}
      {children}
    </div>
  );
}
