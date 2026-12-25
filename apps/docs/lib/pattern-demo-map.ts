// GENERATED FILE - run `pnpm --filter @pterosaurscannotfly/docs registry` after adding an English pattern demo.
"use client";

import type { ComponentType } from "react";
import * as feedbackZh from "../components/pattern-demos/feedback.demo";
import * as formsZh from "../components/pattern-demos/forms.demo";
import * as feedbackEn from "../components/pattern-demos/feedback.demo.en";
import * as formsEn from "../components/pattern-demos/forms.demo.en";

export const patternDemoMap: Record<string, Record<string, ComponentType>> = {
  "feedback": feedbackZh as unknown as Record<string, ComponentType>,
  "forms": formsZh as unknown as Record<string, ComponentType>,
};

/** English pattern modules when present; zh modules stay as the fallback. */
export const patternDemoMapEn: Record<string, Record<string, ComponentType>> = {
  "feedback": feedbackEn as unknown as Record<string, ComponentType>,
  "forms": formsEn as unknown as Record<string, ComponentType>,
};
