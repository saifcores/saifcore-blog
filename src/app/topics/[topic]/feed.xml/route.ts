import { topicFeedResponse } from "@/lib/topic-feed";

type Props = {
  params: Promise<{ topic: string }>;
};

export async function GET(_request: Request, { params }: Props) {
  const { topic } = await params;
  return topicFeedResponse("en", topic);
}
