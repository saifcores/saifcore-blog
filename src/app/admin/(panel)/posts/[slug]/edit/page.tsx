import { notFound } from "next/navigation";
import { ArticleEditor } from "@/components/admin/article-editor";
import { getAdminPostPair } from "@/lib/posts-admin";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function EditArticlePage({ params }: Props) {
  const { slug } = await params;
  const pair = await getAdminPostPair(slug);

  if (!pair.locales.en && !pair.locales.fr) {
    notFound();
  }

  return <ArticleEditor mode="edit" initialSlug={slug} initialPair={pair} />;
}
