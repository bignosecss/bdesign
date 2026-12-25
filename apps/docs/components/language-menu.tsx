"use client";

import { Button } from "@bdesign-react/Button";
import { Menu } from "@bdesign-react/Menu";
import { getUi } from "@/lib/content/ui";
import {
  formatMessage,
  htmlLangByLocale,
  hreflangByLocale,
  localeDirByLocale,
  localeLabelByLocale,
  type Locale,
} from "@/lib/i18n";

export type LanguageMenuItem = {
  locale: Locale;
  href: string;
  current: boolean;
};

function GlobeIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 shrink-0">
      <circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <ellipse cx="10" cy="10" rx="3" ry="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M3 10h14" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="hidden size-3.5 shrink-0 sm:block">
      <path
        d="M4 6l4 4 4-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0">
      <path
        d="M3.5 8.5 6.5 11.5 12.5 4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Header language menu. The trigger shows the current native language name
 * beside a globe (globe only below `sm`), and the menu lists every locale in
 * fixed order. The current locale is marked and the other locales link to the
 * same logical page in their locale.
 */
export function LanguageMenu({ locale, items }: { locale: Locale; items: LanguageMenuItem[] }) {
  const ui = getUi(locale);
  const currentLabel = localeLabelByLocale[locale];
  const triggerLabel = formatMessage(ui.languageSwitcher.triggerAria, { language: currentLabel });

  return (
    <Menu>
      <Menu.Trigger
        render={
          <Button
            variant="ghost"
            size="sm"
            aria-label={triggerLabel}
            className="h-9 w-9 shrink-0 gap-1.5 px-0 text-label-sm text-content-secondary hover:text-content-primary sm:w-auto sm:px-2.5"
          />
        }
      >
        <GlobeIcon />
        <span className="hidden sm:inline">{currentLabel}</span>
        <ChevronIcon />
      </Menu.Trigger>
      <Menu.Content
        side="bottom"
        align="end"
        sideOffset={8}
        collisionPadding={8}
        aria-label={ui.languageSwitcher.menuAria}
        className="min-w-56"
      >
        {items.map((item) => {
          const label = localeLabelByLocale[item.locale];
          const lang = htmlLangByLocale[item.locale];
          const dir = localeDirByLocale[item.locale];
          if (item.current) {
            return (
              <Menu.Item
                key={item.locale}
                aria-current="page"
                lang={lang}
                dir={dir}
                className="text-accent-text"
              >
                <span className="min-w-0 flex-1">{label}</span>
                <CheckIcon />
              </Menu.Item>
            );
          }
          return (
            <Menu.Item
              key={item.locale}
              render={
                <a
                  href={item.href}
                  hrefLang={hreflangByLocale[item.locale]}
                  lang={lang}
                  dir={dir}
                  rel="alternate"
                />
              }
              className="no-underline"
            >
              <span className="min-w-0 flex-1">{label}</span>
            </Menu.Item>
          );
        })}
      </Menu.Content>
    </Menu>
  );
}
