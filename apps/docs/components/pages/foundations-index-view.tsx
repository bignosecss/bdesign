import { Heading } from "@bdesign-react/Heading";
import { Text } from "@bdesign-react/Text";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { getRoutes } from "@/lib/content/routes";
import { localePath, type Locale } from "@/lib/i18n";
import { routeMetaFor } from "@/lib/seo";

export function FoundationsIndexView({ locale }: { locale: Locale }) {
  const meta = routeMetaFor(locale, "/docs/foundations");
  const foundationRoutes = Object.entries(getRoutes(locale).routes)
    .filter(([, route]) => route.kind === "foundation")
    .map(([path, route]) => ({ path, route }));
  return (
    <div className="flex flex-col gap-12">
      <PageHeader
        locale={locale}
        path="/docs/foundations"
        title={meta.heading}
        description={meta.description}
      />
      <ul className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
        {foundationRoutes.map(({ path, route }) => (
          <li key={path} className="min-w-0 border-t border-border-default pt-3">
            <Link
              href={localePath(locale, path)}
              className="group flex min-w-0 flex-col gap-1 rounded-sm no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
              <Heading
                level={2}
                size="lg"
                className="group-hover:underline group-hover:underline-offset-4"
              >
                {route.heading ?? route.title}
              </Heading>
              <Text as="p" size="body-sm" tone="secondary">
                {route.hint}
              </Text>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
