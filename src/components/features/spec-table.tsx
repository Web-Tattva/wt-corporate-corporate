import type { SpecRow } from "@/lib/schema";
import { cn } from "@/lib/utils";

type SpecTableProps = {
  rows: SpecRow[];
  /** Accessible table caption (visually hidden unless showCaption). */
  caption: string;
  showCaption?: boolean;
  className?: string;
};

/**
 * Two-column specification table (label / value) with zebra rows. Real <table> with
 * <th scope="row"> so screen readers announce each value with its label. Server component.
 */
export function SpecTable({ rows, caption, showCaption = false, className }: SpecTableProps) {
  if (rows.length === 0) return null;
  return (
    <div className={cn("overflow-hidden rounded-lg border", className)}>
      <table className="w-full text-left text-sm">
        <caption className={showCaption ? "border-b bg-surface px-4 py-3 text-left font-heading font-semibold" : "sr-only"}>
          {caption}
        </caption>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-b last:border-0 even:bg-surface">
              <th scope="row" className="w-2/5 px-4 py-3 align-top font-medium text-muted-foreground">
                {row.label}
              </th>
              <td className="px-4 py-3 font-medium">{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
