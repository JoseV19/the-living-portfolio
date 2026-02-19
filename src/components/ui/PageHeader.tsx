"use client";

import { useTranslation } from "@/lib/language/useTranslation";

interface PageHeaderProps {
  titleKey: string;
  descriptionKey: string;
}

export default function PageHeader({ titleKey, descriptionKey }: PageHeaderProps) {
  const { t } = useTranslation();
  return (
    <div>
      <h1 className="font-mono text-lg font-bold text-foreground">{t(titleKey)}</h1>
      <p className="mt-1 font-mono text-sm text-muted">{t(descriptionKey)}</p>
    </div>
  );
}
