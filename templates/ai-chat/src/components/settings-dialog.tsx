import {
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  SegmentedControl,
  type SegmentedControlOption,
} from "@pterosaurscannotfly/bdesign-react";
import type { Copy, Locale, Theme } from "../i18n/messages";
import { CloseIcon, ResetIcon } from "./icons";

export type SettingsDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  copy: Copy;
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  onReset: () => void;
};

/** Row-based settings dialog: appearance, language and demo reset. */
export function SettingsDialog({
  open,
  onOpenChange,
  copy,
  theme,
  onThemeChange,
  locale,
  onLocaleChange,
  onReset,
}: SettingsDialogProps) {
  const themes: SegmentedControlOption[] = [
    { value: "system", label: copy.settings.themeSystem },
    { value: "light", label: copy.settings.themeLight },
    { value: "dark", label: copy.settings.themeDark },
  ];
  const locales: SegmentedControlOption[] = [
    { value: "en", label: copy.settings.languageEnglish },
    { value: "zh-CN", label: copy.settings.languageChinese },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[min(28rem,calc(100vw-2rem))] p-6">
        <div className="flex items-start justify-between gap-3">
          <DialogTitle className="min-w-0 text-balance">{copy.settings.title}</DialogTitle>
          <IconButton
            label={copy.settings.close}
            variant="ghost"
            size="sm"
            className="-me-3 -mt-2"
            onClick={() => onOpenChange(false)}
          >
            <CloseIcon />
          </IconButton>
        </div>

        <div className="mt-4 flex flex-col divide-y divide-border-default">
          <div className="flex flex-col gap-3 pb-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <h3 className="text-label-md text-content-primary">{copy.settings.appearance}</h3>
            <SegmentedControl
              label={copy.settings.appearance}
              value={theme}
              options={themes}
              onValueChange={(next) => onThemeChange(next as Theme)}
            />
          </div>

          <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <h3 className="text-label-md text-content-primary">{copy.settings.language}</h3>
            <SegmentedControl
              label={copy.settings.language}
              value={locale}
              options={locales}
              onValueChange={(next) => onLocaleChange(next as Locale)}
            />
          </div>

          <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <h3 className="text-label-md text-content-primary">{copy.settings.demo}</h3>
            <Button
              variant="ghost"
              size="sm"
              className="h-10 justify-start gap-1.5 self-start px-2.5 text-label-md text-content-secondary hover:text-content-primary sm:self-auto"
              onClick={() => {
                onReset();
                onOpenChange(false);
              }}
            >
              <ResetIcon />
              {copy.resetDemo}
            </Button>
          </div>

          <p className="pt-4 text-pretty text-body-sm text-content-secondary">{copy.storageNote}</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
