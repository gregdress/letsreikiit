import data from "./learning-content.json";
import type { LearningData } from "./LearningSpace";
/** Imported documents are content. Preserve their words but never their scripts,
 * links, event handlers, style attributes or instructions as executable markup. */
function safeMarkup(html: string): string {
  return html.replace(/<[^>]*>/g, (tag) =>
    /^<\/?(?:p|h2|h3|h4|ul|ol|li|strong|b|em|i|blockquote|br)\s*\/?\s*>$/i.test(
      tag,
    )
      ? tag
      : "",
  );
}
export const learningData: LearningData = {
  schemaVersion: data.schemaVersion,
  prerequisite: data.prerequisite,
  challenge: data.challenge,
  guide: {
    status: data.guide.status,
    title: data.guide.title,
    url: data.guide.url,
    prerequisite: data.guide.prerequisite,
  },
  lessons: data.lessons.map((lesson) => ({
    ...lesson,
    bodyHtml: safeMarkup(lesson.bodyHtml),
  })),
} as LearningData;
