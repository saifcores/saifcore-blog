import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { frenchSpacing } from "@/lib/french-typography";
import { routing } from "./routing";

type Messages = { [key: string]: string | Messages };

function mapMessages(messages: Messages, fn: (value: string) => string) {
  const out: Messages = {};
  for (const [key, value] of Object.entries(messages)) {
    out[key] = typeof value === "string" ? fn(value) : mapMessages(value, fn);
  }
  return out;
}

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;
  const messages: Messages = (await import(`../../messages/${locale}.json`))
    .default;

  return {
    locale,
    messages: locale === "fr" ? mapMessages(messages, frenchSpacing) : messages,
  };
});
