import { getUi } from "@/lib/content/ui";
import type { PropRow } from "@/lib/registry";
import type { Locale } from "@/lib/i18n";

/**
 * Open props table: header and rows are separated by hairlines only. The
 * wrapper scrolls horizontally inside the reading column when the table is
 * wider than the viewport.
 */
export function PropTable({
  props,
  locale,
  defaultOverrides,
}: {
  props: PropRow[];
  locale: Locale;
  defaultOverrides?: Record<string, string>;
}) {
  const ui = getUi(locale);
  const headings = ui.propTable.headings;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[36rem] border-collapse text-left">
        <thead>
          <tr>
            {headings.map((heading) => (
              <th
                key={heading}
                scope="col"
                className="border-b border-border-default pr-3 pb-2 text-label-sm text-content-tertiary"
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {props.length === 0 ? (
            <tr>
              <td colSpan={4} className="py-3 text-body-sm text-content-secondary">
                {ui.propTable.empty}
              </td>
            </tr>
          ) : (
            props.map((prop) => (
              <tr key={prop.name}>
                <td className="border-b border-border-default py-2.5 pr-3 align-top font-mono text-code whitespace-nowrap text-content-primary">
                  {prop.name}
                  {prop.required ? <span className="text-error-base"> *</span> : null}
                </td>
                <td className="border-b border-border-default py-2.5 pr-3 align-top font-mono text-body-sm wrap-anywhere text-accent-text">
                  {prop.type}
                </td>
                <td className="border-b border-border-default py-2.5 pr-3 align-top font-mono text-body-sm text-content-secondary">
                  {defaultOverrides?.[prop.name] ?? prop.defaultValue ?? "-"}
                </td>
                <td className="border-b border-border-default py-2.5 pr-3 align-top text-body-sm leading-relaxed text-content-secondary">
                  {prop.description || "-"}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
