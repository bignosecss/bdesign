"use client";

import { Button } from "../Button/Button";
import { Dialog } from "./Dialog";

export const Basic = () => (
  <Dialog>
    <Dialog.Trigger render={<Button variant="tonal" />}>Open dialog</Dialog.Trigger>
    <Dialog.Content>
      <Dialog.Title>About bdesign</Dialog.Title>
      <Dialog.Description>
        bdesign keeps tokens, component contracts, and documentation in one repository and verifies
        with a single command that they have not drifted.
      </Dialog.Description>
      <Dialog.Footer>
        <Dialog.Close render={<Button variant="text" />}>Close</Dialog.Close>
      </Dialog.Footer>
    </Dialog.Content>
  </Dialog>
);

export const Destructive = () => (
  <Dialog>
    <Dialog.Trigger render={<Button variant="text" />}>Delete project</Dialog.Trigger>
    <Dialog.Content>
      <Dialog.Title>Delete this project?</Dialog.Title>
      <Dialog.Description>
        This cannot be undone. Tasks in the project are deleted too.
      </Dialog.Description>
      <Dialog.Footer>
        <Dialog.Close render={<Button variant="text" />}>Cancel</Dialog.Close>
        <Button variant="filled">Delete</Button>
      </Dialog.Footer>
    </Dialog.Content>
  </Dialog>
);
