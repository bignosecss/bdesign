"use client";

import { Progress } from "@bdesign-react/Progress";
import { Skeleton } from "@bdesign-react/Skeleton";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@bdesign-react/Tabs";
import { Text } from "@bdesign-react/Text";
import { getShowcase } from "@/lib/content/showcase";
import { localePath } from "@/lib/i18n";
import { useLocale } from "@/lib/use-locale";
import { ShowcaseTile } from "./tile";

export function FeedbackCard() {
  const locale = useLocale();
  const copy = getShowcase(locale).feedback;
  return (
    <ShowcaseTile
      slot="feedback"
      label={copy.label}
      href={localePath(locale, "/docs/components/tabs")}
      linkLabel={copy.linkLabel}
    >
      <div className="flex min-h-0 flex-1 flex-col justify-center">
        <Tabs defaultValue="progress" variant="filled">
          <TabsList aria-label={copy.tabsAria}>
            <TabsTrigger value="progress">{copy.tabs.progress}</TabsTrigger>
            <TabsTrigger value="loading">{copy.tabs.loading}</TabsTrigger>
          </TabsList>
          <TabsContent value="progress" className="flex min-h-44 flex-col justify-center">
            <div className="flex flex-col gap-6">
              <Progress value={64} label={copy.progressLabel} />
              <Progress value={60} label={copy.ringLabel} variant="ring" className="w-32" />
            </div>
          </TabsContent>
          <TabsContent value="loading" className="flex min-h-44 flex-col justify-center gap-4">
            <Text as="p" size="body-sm" tone="secondary">
              {copy.loadingText}
            </Text>
            <div className="flex flex-col gap-2">
              <Skeleton variant="text" className="w-full" />
              <Skeleton variant="text" className="w-10/12" />
              <Skeleton variant="text" className="w-7/12" />
            </div>
            <Skeleton variant="block" className="h-16 w-full" />
          </TabsContent>
        </Tabs>
      </div>
    </ShowcaseTile>
  );
}
