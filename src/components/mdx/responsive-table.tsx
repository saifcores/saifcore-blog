import { Children, isValidElement, type ReactNode } from "react";
import { extractMdxText } from "./extract-mdx-text";

type Props = {
  children?: ReactNode;
};

function rowsFrom(children: ReactNode): { headers: string[]; rows: ReactNode[][] } {
  const headers: string[] = [];
  const rows: ReactNode[][] = [];

  for (const section of Children.toArray(children)) {
    if (!isValidElement<{ children?: ReactNode }>(section)) continue;
    const sectionType = section.type;
    const isHead = sectionType === "thead";

    for (const row of Children.toArray(section.props.children)) {
      if (!isValidElement<{ children?: ReactNode }>(row)) continue;
      const cells = Children.toArray(row.props.children);
      if (isHead) {
        for (const cell of cells) headers.push(extractMdxText(cell).trim());
        continue;
      }
      rows.push(cells);
    }
  }

  return { headers, rows };
}

export function ResponsiveTable({ children }: Props) {
  const { headers, rows } = rowsFrom(children);

  return (
    <>
      <div className="table-scroll overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">{children}</table>
      </div>
      <div className="table-cards">
        {rows.map((row, index) => (
          <div
            key={index}
            className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4"
          >
            {row.map((cell, cellIndex) => (
              <p key={cellIndex} className="mt-2 text-sm first:mt-0">
                {headers[cellIndex] && (
                  <span className="mb-0.5 block font-mono text-[10px] tracking-wide text-[var(--ink3)] uppercase">
                    {headers[cellIndex]}
                  </span>
                )}
                <span className="text-[var(--ink)]">{extractMdxText(cell)}</span>
              </p>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}
