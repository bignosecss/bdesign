"use client";

import { Button } from "../Button/Button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
  DialogFooter,
} from "./Dialog";

export const Basic = () => (
  <Dialog>
    <DialogTrigger render={<Button variant="tonal" />}>Open dialog</DialogTrigger>
    <DialogContent>
      <DialogTitle>About bdesign</DialogTitle>
      <DialogDescription>
        bdesign keeps tokens, component contracts, and documentation in one repository and verifies
        with a single command that they have not drifted.
      </DialogDescription>
      <DialogFooter>
        <DialogClose render={<Button variant="text" />}>Close</DialogClose>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);

export const Destructive = () => (
  <Dialog>
    <DialogTrigger render={<Button variant="text" />}>Delete project</DialogTrigger>
    <DialogContent>
      <DialogTitle>Delete this project?</DialogTitle>
      <DialogDescription>
        This cannot be undone. Tasks in the project are deleted too.
      </DialogDescription>
      <DialogFooter>
        <DialogClose render={<Button variant="text" />}>Cancel</DialogClose>
        <Button variant="filled">Delete</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);
