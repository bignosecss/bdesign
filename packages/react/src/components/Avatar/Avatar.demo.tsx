import { Avatar } from "./Avatar";

export const Fallback = () => <Avatar alt="安冉" fallback="安" />;

export const Sizes = () => (
  <div className="flex items-end gap-3">
    <Avatar alt="安冉" fallback="安" size="sm" />
    <Avatar alt="安冉" fallback="安" size="md" />
    <Avatar alt="安冉" fallback="安" size="lg" />
  </div>
);

export const WithImage = () => (
  <Avatar
    alt="安冉"
    fallback="安"
    src="data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'%3E%3Crect width='48' height='48' fill='%23ffcbf1'/%3E%3Ccircle cx='24' cy='18' r='8' fill='%238c4382'/%3E%3Cpath d='M8 46c2-10 8-14 16-14s14 4 16 14z' fill='%238c4382'/%3E%3C/svg%3E"
  />
);
