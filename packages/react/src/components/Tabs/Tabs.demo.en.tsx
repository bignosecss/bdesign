"use client";

import { Tabs } from "./Tabs";

export const Filled = () => (
  <Tabs defaultValue="daily" variant="filled">
    <Tabs.List>
      <Tabs.Tab value="daily">Daily work</Tabs.Tab>
      <Tabs.Tab value="weekly">Weekly reports</Tabs.Tab>
    </Tabs.List>
    <Tabs.Panel value="daily">Three tasks today, two done.</Tabs.Panel>
    <Tabs.Panel value="weekly">12 items completed this week, 3 more than last week.</Tabs.Panel>
  </Tabs>
);

export const Underlined = () => (
  <Tabs defaultValue="overview" variant="underlined">
    <Tabs.List>
      <Tabs.Tab value="overview">Overview</Tabs.Tab>
      <Tabs.Tab value="members">Members</Tabs.Tab>
      <Tabs.Tab value="settings">Settings</Tabs.Tab>
    </Tabs.List>
    <Tabs.Panel value="overview">Project overview.</Tabs.Panel>
    <Tabs.Panel value="members">Member list.</Tabs.Panel>
    <Tabs.Panel value="settings">Project settings.</Tabs.Panel>
  </Tabs>
);
