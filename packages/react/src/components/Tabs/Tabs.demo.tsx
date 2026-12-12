"use client";

import { Tabs } from "./Tabs";

export const Filled = () => (
  <Tabs defaultValue="daily" variant="filled">
    <Tabs.List>
      <Tabs.Tab value="daily">日常工作</Tabs.Tab>
      <Tabs.Tab value="weekly">周报月报</Tabs.Tab>
    </Tabs.List>
    <Tabs.Panel value="daily">今天有三个待办，两个已完成。</Tabs.Panel>
    <Tabs.Panel value="weekly">本周完成 12 项，较上周多 3 项。</Tabs.Panel>
  </Tabs>
);

export const Underlined = () => (
  <Tabs defaultValue="overview" variant="underlined">
    <Tabs.List>
      <Tabs.Tab value="overview">概览</Tabs.Tab>
      <Tabs.Tab value="members">成员</Tabs.Tab>
      <Tabs.Tab value="settings">设置</Tabs.Tab>
    </Tabs.List>
    <Tabs.Panel value="overview">项目概览。</Tabs.Panel>
    <Tabs.Panel value="members">成员列表。</Tabs.Panel>
    <Tabs.Panel value="settings">项目设置。</Tabs.Panel>
  </Tabs>
);
