"use client";

import { Field } from "@bdesign-react/Field";
import { Input } from "@bdesign-react/Input";
import { Select } from "@bdesign-react/Select";
import { Textarea } from "@bdesign-react/Textarea";
import { useState } from "react";
import { getShowcase } from "@/lib/content/showcase";
import { localePath } from "@/lib/i18n";
import { useLocale } from "@/lib/use-locale";
import { ShowcaseCard } from "./card-shell";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function FormCard({ className }: { className?: string }) {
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
    <ShowcaseCard
      slot="form"
      label={copy.label}
      hint={copy.hint}
      href={localePath(locale, "/docs/components/field")}
      linkLabel={copy.linkLabel}
      className={className}
    >
      <Field
        label={copy.email.label}
        description={copy.email.description}
        error={error}
        id="showcase-email"
      >
        <Input
          type="email"
          value={email}
          placeholder={copy.email.placeholder}
          autoComplete="email"
          onChange={(event) => setEmail(event.target.value)}
          onBlur={() => setTouched(true)}
        />
      </Field>

      <Field
        label={copy.priority.label}
        description={copy.priority.description}
        id="showcase-priority"
      >
        <Select value={priority} onValueChange={(next) => setPriority(next as string | null)}>
          <Select.Trigger
            id="showcase-priority"
            aria-label={copy.priority.ariaLabel}
            aria-describedby="showcase-priority-description"
            placeholder={copy.priority.placeholder}
          />
          <Select.Content>
            {copy.priority.options.map((item) => (
              <Select.Item key={item} value={item}>
                <Select.ItemText>{item}</Select.ItemText>
                <Select.ItemIndicator />
              </Select.Item>
            ))}
          </Select.Content>
        </Select>
      </Field>

      <Field label={copy.notes.label}>
        <Textarea size="sm" rows={2} placeholder={copy.notes.placeholder} />
      </Field>
    </ShowcaseCard>
  );
}
