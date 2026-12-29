"use client";

import { Field } from "@bdesign-react/Field";
import { Input } from "@bdesign-react/Input";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectItemText,
  SelectItemIndicator,
} from "@bdesign-react/Select";
import { useState } from "react";
import { getShowcase } from "@/lib/content/showcase";
import { localePath } from "@/lib/i18n";
import { useLocale } from "@/lib/use-locale";
import { ShowcaseTile } from "./tile";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function FormCard() {
  const locale = useLocale();
  const copy = getShowcase(locale).form;
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const [priority, setPriority] = useState<string | null>(copy.priority.options[2] ?? null);

  let error: string | undefined;
  if (touched && !EMAIL_PATTERN.test(email.trim())) {
    error = email.trim().length === 0 ? copy.email.required : copy.email.invalid;
  }

  return (
    <ShowcaseTile
      slot="form"
      label={copy.label}
      href={localePath(locale, "/docs/components/field")}
      linkLabel={copy.linkLabel}
    >
      <div className="flex min-h-0 flex-1 flex-col justify-center">
        <div className="flex flex-col gap-4">
          <Field label={copy.email.label} error={error} id="showcase-email">
            <Input
              type="email"
              value={email}
              placeholder={copy.email.placeholder}
              autoComplete="email"
              onChange={(event) => setEmail(event.target.value)}
              onBlur={() => setTouched(true)}
            />
          </Field>

          <Field label={copy.priority.label} id="showcase-priority">
            <Select value={priority} onValueChange={(next) => setPriority(next as string | null)}>
              <SelectTrigger
                id="showcase-priority"
                aria-label={copy.priority.ariaLabel}
                placeholder={copy.priority.placeholder}
              />
              <SelectContent>
                {copy.priority.options.map((item) => (
                  <SelectItem key={item} value={item}>
                    <SelectItemText>{item}</SelectItemText>
                    <SelectItemIndicator />
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>
      </div>
    </ShowcaseTile>
  );
}
