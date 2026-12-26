"use client";

import { Message } from "../Message/Message";
import { Bubble } from "./Bubble";

export const Surfaces = () => (
  <div className="flex w-full max-w-md flex-col gap-3">
    <Message from="user">
      <Bubble>Why is the checkout deploy so slow?</Bubble>
    </Message>
    <Message from="assistant">
      <p className="text-body-md text-content-primary">
        The slowdown started with the 14:05 deploy, which rebuilt the checkout cache.
      </p>
    </Message>
    <Message from="system">Conversation started · 10:42</Message>
  </div>
);

export const Variants = () => (
  <div className="flex w-full max-w-md flex-col gap-3">
    <Message from="user" label="User message">
      <Bubble>Publish the three drafts we approved yesterday.</Bubble>
    </Message>
    <Message from="user" label="User message with outlined surface">
      <Bubble variant="outlined">Keep this draft private for now.</Bubble>
    </Message>
  </div>
);
