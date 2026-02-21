import { unified } from "unified";
import remarkParse from "remark-parse"; // Parse Markdown → Markdown AST
import remarkStringify from "remark-stringify"; // Convert Markdown AST → Markdown string
import remarkRehype from "remark-rehype"; // Convert Markdown AST → HTML AST
import rehypeParse from "rehype-parse"; // Parse HTML → HTML AST
import rehypeStringify from "rehype-stringify"; // Convert HTML AST → HTML string
import rehypeRemark from "rehype-remark"; // Convert HTML AST → Markdown AST
import remarkGfm from "remark-gfm"; // Enable GitHub Flavored Markdown (tables, strikethrough, task lists, etc.)
import rehypeSanitize from "rehype-sanitize"; // Sanitize HTML (remove dangerous tags/attributes)
import { defaultSchema } from "hast-util-sanitize";
// 🔧 Custom schema: allow specific tags that are stripped out by default
// - <em>, <strong>: keep italic and bold text
// - <table>, <thead>, <tbody>, <tr>, <th>, <td>: keep tables
const customSchema = {
  ...defaultSchema,
  tagNames: [
    ...(defaultSchema.tagNames || []),
    "em",
    "strong",
    "table",
    "thead",
    "tbody",
    "tr",
    "th",
    "td",
  ],
};

// HTML → Markdown
export async function htmlToMarkdown(html: string): Promise<string> {
  try {
    if (!html) return "";

    const file = await unified()
      .use(rehypeParse, { fragment: true }) // Parse raw HTML
      .use(rehypeSanitize, customSchema) // Sanitize but allow custom tags
      .use(rehypeRemark) // Convert HTML AST → Markdown AST
      .use(remarkGfm) // Support GitHub Flavored Markdown
      .use(remarkStringify) // Convert Markdown AST → Markdown string
      .process(html);

    return String(file);
  } catch (error) {
    console.error("Error converting HTML to Markdown:", error);
    return html; // Fallback: return original HTML if conversion fails
  }
}

// Markdown → HTML
export async function markdownToHtml(markdown: string): Promise<string> {
  try {
    if (!markdown) return "";

    const file = await unified()
      .use(remarkParse) // Parse Markdown string → Markdown AST
      .use(remarkGfm) // Enable GFM (tables, strikethrough, task lists, etc.)
      .use(remarkRehype, { allowDangerousHtml: true }) // Convert Markdown AST → HTML AST (keep raw HTML)
      .use(rehypeSanitize, customSchema) // Sanitize but allow custom tags
      .use(rehypeStringify) // Convert HTML AST → HTML string
      .process(markdown);

    return String(file);
  } catch (error) {
    console.error("Error converting Markdown to HTML:", error);
    return markdown; // Fallback: return original Markdown if conversion fails
  }
}

// Function to handle markdown paste
export const handleMarkdownPaste = async (
  event: ClipboardEvent,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  editor: any
) => {
  const clipboardData = event.clipboardData;
  if (!clipboardData) return;

  const text = clipboardData.getData("text/plain");
  if (!text) return;

  // Check if the pasted content looks like markdown
  const markdownPatterns = [
    /^#+\s+/m, // Headers
    /^\*\s+/m, // Unordered lists
    /^\d+\.\s+/m, // Ordered lists
    /\*\*.*?\*\*/m, // Bold
    /\*.*?\*/m, // Italic
    /`.*?`/m, // Code
    /\[.*?\]\(.*?\)/m, // Links
    /!\[.*?\]\(.*?\)/m, // Images
    /^\s*[-*+]\s+/m, // List items
    /^\s*\d+\.\s+/m, // Numbered lists
  ];

  const isMarkdown = markdownPatterns.some((pattern) => pattern.test(text));

  if (isMarkdown) {
    event.preventDefault();
    try {
      // Convert markdown to HTML using marked
      const html = await markdownToHtml(text);

      // Insert the HTML content at the current cursor position
      editor.commands.setContent(html);
    } catch (error) {
      console.error("Error converting markdown to HTML:", error);
    }
  }
};
