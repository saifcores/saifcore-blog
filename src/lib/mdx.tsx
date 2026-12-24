import type { ComponentProps } from "react";
import { compileMDX } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import { Adr } from "@/components/mdx/adr";
import { getMdxComponents } from "@/components/mdx";
import { rehypeFrenchTypography } from "./french-typography";

type AdrLabels = {
  statusLabel: string;
  contextLabel: string;
  decisionLabel: string;
  consequencesLabel: string;
};

export async function renderMdx(
  source: string,
  adrLabels?: AdrLabels,
  locale: "en" | "fr" = "en",
) {
  const components = {
    ...getMdxComponents(locale),
    Adr: (props: ComponentProps<typeof Adr>) => (
      <Adr {...props} {...adrLabels} />
    ),
  };

  const { content } = await compileMDX({
    source,
    components,
    options: {
      mdxOptions: {
        remarkPlugins: [remarkGfm],
        rehypePlugins:
          locale === "fr"
            ? [rehypeSlug, rehypeFrenchTypography]
            : [rehypeSlug],
      },
    },
  });

  return content;
}
