import { IconButton } from "./IconButton";

const CloseIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
    <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const PlusIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
    <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const Ghost = () => (
  <IconButton label="Close">
    <CloseIcon />
  </IconButton>
);

export const Variants = () => (
  <div className="flex items-center gap-3">
    <IconButton label="New" variant="filled">
      <PlusIcon />
    </IconButton>
    <IconButton label="New" variant="tonal">
      <PlusIcon />
    </IconButton>
    <IconButton label="Close" variant="outlined">
      <CloseIcon />
    </IconButton>
    <IconButton label="Close" variant="text">
      <CloseIcon />
    </IconButton>
  </div>
);

export const Sizes = () => (
  <div className="flex items-center gap-3">
    <IconButton label="Close" size="sm">
      <CloseIcon />
    </IconButton>
    <IconButton label="Close" size="md">
      <CloseIcon />
    </IconButton>
    <IconButton label="Close" size="lg">
      <CloseIcon />
    </IconButton>
  </div>
);
