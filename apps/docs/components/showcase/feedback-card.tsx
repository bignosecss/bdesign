"use client";

import { Progress } from "@bdesign-react/Progress";
import { Skeleton } from "@bdesign-react/Skeleton";
import { Tabs } from "@bdesign-react/Tabs";
import { Text } from "@bdesign-react/Text";
import { getShowcase } from "@/lib/content/showcase";
import { localePath } from "@/lib/i18n";
import { useLocale } from "@/lib/use-locale";
import { ShowcaseCard } from "./card-shell";

export function FeedbackCard({ className }: { className?: string }) {
  const locale = useLocale();
  const copy = getShowcase(locale).feedback;
  return (
    <ShowcaseCard
      slot="feedback"
      label={copy.label}
      hint={copy.hint}
      href={localePath(locale, "/docs/components/tabs")}
      linkLabel={copy.linkLabel}
      className={className}
    >
      <Tabs defaultValue="progress" variant="filled">
        <Tabs.List aria-label={copy.tabsAria}>
          <Tabs.Tab value="progress">{copy.tabs.progress}</Tabs.Tab>
          <Tabs.Tab value="loading">{copy.tabs.loading}</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="progress" className="flex min-h-80 flex-col gap-5">
          <Progress value={64} label={copy.progressLabel} />
          <div className="flex items-center gap-4">
            <Progress value={60} label={copy.ringLabel} variant="ring" className="w-24 shrink-0" />
            <Text as="p" size="body-sm" tone="secondary">
              {copy.ringNote}
            </Text>
          </div>
        </Tabs.Panel>
        <Tabs.Panel value="loading" className="flex min-h-80 flex-col gap-4">
          <Text as="p" size="body-sm" tone="secondary">
            {copy.loadingText}
          </Text>
          <div className="flex flex-col gap-2">
            <Skeleton variant="text" className="w-full" />
            <Skeleton variant="text" className="w-10/12" />
            <Skeleton variant="text" className="w-7/12" />
          </div>
          <Skeleton variant="block" className="h-20 w-full" />
        </Tabs.Panel>
      </Tabs>
    </ShowcaseCard>
  );
}
