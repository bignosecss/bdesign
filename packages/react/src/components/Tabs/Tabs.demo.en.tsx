"use client";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "./Tabs";

export const Filled = () => (
  <Tabs defaultValue="daily" variant="filled">
    <TabsList>
      <TabsTrigger value="daily">Daily work</TabsTrigger>
      <TabsTrigger value="weekly">Weekly reports</TabsTrigger>
    </TabsList>
    <TabsContent value="daily">Three tasks today, two done.</TabsContent>
    <TabsContent value="weekly">12 items completed this week, 3 more than last week.</TabsContent>
  </Tabs>
);

export const Underlined = () => (
  <Tabs defaultValue="overview" variant="underlined">
    <TabsList>
      <TabsTrigger value="overview">Overview</TabsTrigger>
      <TabsTrigger value="members">Members</TabsTrigger>
      <TabsTrigger value="settings">Settings</TabsTrigger>
    </TabsList>
    <TabsContent value="overview">Project overview.</TabsContent>
    <TabsContent value="members">Member list.</TabsContent>
    <TabsContent value="settings">Project settings.</TabsContent>
  </Tabs>
);
