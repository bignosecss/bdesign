"use client";

import { InlineCitation } from "../InlineCitation/InlineCitation";
import { Sources } from "./Sources";

export const CitedSources = () => (
  <div className="flex w-full max-w-md flex-col gap-4">
    <p className="text-body-sm leading-6 text-content-primary">
      寒冷天气续航{" "}
      <InlineCitation
        label="来源 1：wrenfield.com"
        domain="wrenfield.com"
        title="电动自行车电池寿命与健康"
      >
        1
      </InlineCitation>{" "}
      是最有说服力的角度；
      <InlineCitation
        label="来源 2：ebike-review.com"
        domain="ebike-review.com"
        title="寒冷天气续航实测"
      >
        2
      </InlineCitation>{" "}
      覆盖冬季续航。
    </p>
    <Sources
      heading="来源"
      label="引用来源"
      items={[
        {
          id: "wrenfield",
          title: "电动自行车电池寿命与健康：2026 买家指南",
          domain: "wrenfield.com",
          href: "https://wrenfield.com/battery-guide",
        },
        {
          id: "review",
          title: "寒冷天气续航实测",
          domain: "ebike-review.com",
          href: "https://ebike-review.com/cold-weather-range",
        },
      ]}
    />
  </div>
);
