"use client";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "./Tabs";

export const Filled = () => (
  <Tabs defaultValue="daily" variant="filled">
    <TabsList>
      <TabsTrigger value="daily">日常工作</TabsTrigger>
      <TabsTrigger value="weekly">周报月报</TabsTrigger>
    </TabsList>
    <TabsContent value="daily">今天有三个待办，两个已完成。</TabsContent>
    <TabsContent value="weekly">本周完成 12 项，较上周多 3 项。</TabsContent>
  </Tabs>
);

export const Underlined = () => (
  <Tabs defaultValue="overview" variant="underlined">
    <TabsList>
      <TabsTrigger value="overview">概览</TabsTrigger>
      <TabsTrigger value="members">成员</TabsTrigger>
      <TabsTrigger value="settings">设置</TabsTrigger>
    </TabsList>
    <TabsContent value="overview">项目概览。</TabsContent>
    <TabsContent value="members">成员列表。</TabsContent>
    <TabsContent value="settings">项目设置。</TabsContent>
  </Tabs>
);
