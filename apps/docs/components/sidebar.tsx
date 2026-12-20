"use client";

import { categories, registry } from "@/lib/registry";
import { foundations, patterns, resources } from "@/lib/nav";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

function Item({ href, children }: { href: string; children: string }) {
  const pathname = usePathname();
  const active = pathname === href || pathname === `${href}/`;
  return (
    <li>
      <Link
        href={href}
        className={cn(
          "block rounded-md px-3 py-1.5 text-body-sm no-underline",
          active
            ? "bg-accent-container text-accent-container-foreground"
            : "text-content-secondary hover:bg-surface-raised hover:text-content-primary",
        )}
      >
        {children}
      </Link>
    </li>
  );
}

export function DocsSidebar() {
  return (
    <aside className="hidden w-56 shrink-0 lg:block">
      <nav aria-label="文档" className="sticky top-20 flex flex-col gap-6">
        <section>
          <p className="px-3 pb-1 text-label-sm text-content-tertiary">基础</p>
          <ul className="flex flex-col gap-0.5">
            {foundations.map((page) => (
              <Item key={page.slug} href={`/docs/foundations/${page.slug}`}>
                {page.title}
              </Item>
            ))}
          </ul>
        </section>

        <section>
          <p className="px-3 pb-1 text-label-sm text-content-tertiary">组件</p>
          <ul className="flex flex-col gap-0.5">
            <Item href="/docs/components">全部组件</Item>
          </ul>
          <ul className="mt-1 flex flex-col gap-0.5">
            {categories.map((category) => (
              <li key={category.name}>
                <p className="px-3 pt-2 pb-1 text-label-sm text-content-tertiary">
                  {category.name}
                </p>
                <ul className="flex flex-col gap-0.5">
                  {category.components.map((slug) => {
                    const entry = registry.find((item) => item.slug === slug);
                    return entry ? (
                      <Item key={slug} href={`/docs/components/${slug}`}>
                        {entry.name}
                      </Item>
                    ) : null;
                  })}
                </ul>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <p className="px-3 pb-1 text-label-sm text-content-tertiary">模式</p>
          <ul className="flex flex-col gap-0.5">
            {patterns.map((pattern) => (
              <Item key={pattern.href} href={pattern.href}>
                {pattern.title}
              </Item>
            ))}
          </ul>
        </section>

        <section>
          <p className="px-3 pb-1 text-label-sm text-content-tertiary">资源</p>
          <ul className="flex flex-col gap-0.5">
            {resources.map((resource) => (
              <Item key={resource.href} href={resource.href}>
                {resource.title}
              </Item>
            ))}
          </ul>
        </section>
      </nav>
    </aside>
  );
}
