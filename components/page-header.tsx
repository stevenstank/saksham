interface PageHeaderProps {
  title: string;
  description?: string;
}

export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <header>
      <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-foreground">
        {title}
      </h1>
      {description && (
        <p className="mt-4 text-base sm:text-lg text-foreground-secondary max-w-2xl leading-relaxed">
          {description}
        </p>
      )}
    </header>
  );
}
