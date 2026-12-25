"use client";

import {
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  Field,
  Input,
  Textarea,
} from "@pterosaurscannotfly/bdesign-react";

export const NewProjectForm = () => (
  <Card className="max-w-xl">
    <CardHeader>
      <CardTitle>New project</CardTitle>
    </CardHeader>
    <CardContent className="flex flex-col gap-4">
      <Field label="Project name" description="Shown on the board, 24 characters max." required>
        <Input placeholder="e.g. Mobile redesign" />
      </Field>
      <Field label="Owner" description="You can change this later.">
        <Input placeholder="Enter a name" />
      </Field>
      <Field label="Notes">
        <Textarea rows={3} placeholder="Add more detail…" />
      </Field>
    </CardContent>
    <CardFooter>
      <Button variant="filled">Create</Button>
      <Button variant="text">Cancel</Button>
    </CardFooter>
  </Card>
);

export const InvalidEmailForm = () => (
  <Card className="max-w-xl">
    <CardHeader>
      <CardTitle>Validation failed</CardTitle>
    </CardHeader>
    <CardContent className="flex flex-col gap-4">
      <Field label="Email" description="Work email." error="Enter a valid email address">
        <Input type="email" defaultValue="not-an-email" />
      </Field>
    </CardContent>
  </Card>
);
