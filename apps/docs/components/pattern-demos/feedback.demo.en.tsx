"use client";

import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Dot,
  Text,
} from "@pterosaurscannotfly/bdesign-react";

export const ProjectStatusList = () => {
  const rows = [
    { project: "Mobile redesign", status: "In progress", tone: "info" as const },
    { project: "Design system", status: "Done", tone: "success" as const },
    { project: "Data import", status: "Needs review", tone: "warning" as const },
    { project: "Legacy cleanup", status: "Blocked", tone: "error" as const },
  ];

  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle>Project status</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col">
          {rows.map((row) => (
            <li
              key={row.project}
              className="flex items-center justify-between gap-4 border-b border-border-default py-2 last:border-0"
            >
              <span className="flex items-center gap-2">
                <Dot tone={row.tone} />
                <Text>{row.project}</Text>
              </span>
              <Badge tone={row.tone}>{row.status}</Badge>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
};
