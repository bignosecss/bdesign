import type { PropRow } from "@/lib/registry";

export function PropTable({ props }: { props: PropRow[] }) {
  if (props.length === 0) {
    return (
      <p className="text-body-sm text-content-secondary">
        没有自定义 props；其余 DOM 属性会透传到底层元素。
      </p>
    );
  }

  return (
    <div className="bd-breakout overflow-x-auto rounded-lg border border-border-default">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="bg-surface-muted">
            {["Prop", "Type", "Default", "Notes"].map((heading) => (
              <th
                key={heading}
                scope="col"
                className="border-b border-border-default px-3 py-2 text-label-sm text-content-secondary"
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {props.map((prop) => (
            <tr key={prop.name} className="border-b border-border-default last:border-0">
              <td className="px-3 py-2 align-top font-mono text-body-sm text-content-primary">
                {prop.name}
                {prop.required ? <span className="text-error-base"> *</span> : null}
              </td>
              <td className="px-3 py-2 align-top font-mono text-body-sm text-accent-text">
                {prop.type}
              </td>
              <td className="px-3 py-2 align-top font-mono text-body-sm text-content-secondary">
                {prop.defaultValue ?? "—"}
              </td>
              <td className="px-3 py-2 align-top text-body-sm text-content-secondary">
                {prop.description || "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
