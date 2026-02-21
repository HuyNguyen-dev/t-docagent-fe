import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import 'highlight.js/styles/github-dark.css'
import { Check, Copy, SquareCode, WrapText } from "lucide-react";
import rehypeRaw from "rehype-raw";

type Section = {
  type: "text" | "code";
  content: string;
  lang?: string;
};
const getDisplayLang = (raw: string) => {
  const l = raw.toLowerCase().trim();
  const map: Record<string, { highlight: string; display: string }> = {
    js: { highlight: 'javascript', display: 'JavaScript' },
    javascript: { highlight: 'javascript', display: 'JavaScript' },
    jsx: { highlight: 'jsx', display: 'JSX' },
    jsp: { highlight: 'jsp', display: 'JSP' },
    latex: { highlight: 'latex', display: 'LaTeX' },
    tsx: { highlight: 'typescript', display: 'TypeScript' },
    lisp: { highlight: 'lisp', display: 'Lisp' },
    objectiveC: { highlight: 'objectivec', display: 'Objective-C' },
    octave: { highlight: 'octave', display: 'Octave' },
    scala: { highlight: 'scala', display: 'Scala' },
    sql: { highlight: 'sql', display: 'SQL' },
    perl: { highlight: 'perl', display: 'Perl' },
    ts: { highlight: 'typescript', display: 'TypeScript' },
    typescript: { highlight: 'typescript', display: 'TypeScript' },
    py: { highlight: 'python', display: 'Python' },
    python: { highlight: 'python', display: 'Python' },
    java: { highlight: 'java', display: 'Java' },
    kotlin: { highlight: 'kotlin', display: 'Kotlin' },
    swift: { highlight: 'swift', display: 'Swift' },
    c: { highlight: 'c', display: 'C' },
    cpp: { highlight: 'cpp', display: 'C++' },
    'c++': { highlight: 'cpp', display: 'C++' },
    cs: { highlight: 'cs', display: 'C#' },
    'c#': { highlight: 'cs', display: 'C#' },
    php: { highlight: 'php', display: 'PHP' },
    ruby: { highlight: 'ruby', display: 'Ruby' },
    rb: { highlight: 'ruby', display: 'Ruby' },
    go: { highlight: 'go', display: 'Go' },
    rust: { highlight: 'rust', display: 'Rust' },
    sh: { highlight: 'bash', display: 'Bash' },
    shell: { highlight: 'bash', display: 'Bash' },
    bash: { highlight: 'bash', display: 'Bash' },
    md: { highlight: 'markdown', display: 'Markdown' },
    markdown: { highlight: 'markdown', display: 'Markdown' },
    yaml: { highlight: 'yaml', display: 'YAML' },
    yml: { highlight: 'yaml', display: 'YAML' },
    json: { highlight: 'json', display: 'JSON' },
    html: { highlight: 'xml', display: 'HTML' },
    xml: { highlight: 'xml', display: 'XML' },
    css: { highlight: 'css', display: 'CSS' },
    scss: { highlight: 'scss', display: 'SCSS' },
    less: { highlight: 'less', display: 'Less' },
    vue: { highlight: 'vue', display: 'Vue' },
    graphql: { highlight: 'graphql', display: 'GraphQL' },
    gql: { highlight: 'graphql', display: 'GraphQL' },
    tex: { highlight: 'latex', display: 'LaTeX' },
    dockerfile: { highlight: 'dockerfile', display: 'DockerFile' },
    docker: { highlight: 'dockerfile', display: 'DockerFile' },
    dart: { highlight: 'dart', display: 'Dart' },
    dos: { highlight: 'dos', display: 'DOS' },
    bat: { highlight: 'dos', display: 'DOS' },
    cmd: { highlight: 'dos', display: 'DOS' },
    mermaid: { highlight: 'mermaid', display: 'Mermaid' },
    powershell: { highlight: 'powershell', display: 'PowerShell' },
    stylus: { highlight: 'stylus', display: 'Stylus' },
    vhdl: { highlight: 'vhdl', display: 'VHDL' },
    verilog: { highlight: 'verilog', display: 'Verilog' },
    vbsscript: { highlight: 'vbscript', display: 'VBScript' },
    solidity: { highlight: 'solidity', display: 'Solidity' },
  };

  if (!l) return { highlight: 'plaintext', display: 'Plain Text' };
  if (map[l]) return map[l];
  return { highlight: l, display: l.charAt(0).toUpperCase() + l.slice(1) };
};

function splitMarkdownSections(input: string): Section[] {
  const lines = input.split("\n");
  const sections: Section[] = [];

  let buffer: string[] = [];
  let inCodeBlock = false;
  let codeLang: string | undefined;

  const pushBuffer = (type: "text" | "code", lang?: string) => {
    if (buffer.length > 0) {
      sections.push({ type, content: buffer.join("\n"), lang });
      buffer = [];
    }
  };

  lines.forEach((line) => {
    const codeBlockStart = line.match(/^```(\w+)?/);

    if (codeBlockStart) {
      if (!inCodeBlock) {
        pushBuffer("text");
        inCodeBlock = true;
        codeLang = codeBlockStart[1];
      } else {
        pushBuffer("code", codeLang);
        inCodeBlock = false;
        codeLang = undefined;
      }
    } else {
      buffer.push(line);
    }
  });

  if (buffer.length > 0) {
    const looksLikeCode =
      buffer.length > 1 &&
      buffer.every((l) => l.trim() === "" || l.startsWith(" ") || /[;{}=()]/.test(l));

    pushBuffer(looksLikeCode ? "code" : "text");
  }

  return sections;
}
function CodeBlock({ code, lang }: { code: string; lang: string }) {
  const [copied, setCopied] = useState(false);
  const [wrapped, setWrapped] = useState(false);

  const handleCopy = async () => {
    try {
      if (
        typeof navigator !== "undefined" &&
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === "function"
      ) {
        await navigator.clipboard.writeText(code);
      } else if (typeof window !== "undefined" && typeof document !== "undefined") {
        const textarea = document.createElement("textarea");
        textarea.value = code;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        textarea.style.pointerEvents = "none";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        textarea.setSelectionRange(0, textarea.value.length);
        document.execCommand("copy");
        document.body.removeChild(textarea);
      } else {
        throw new Error("Clipboard API is not available in this environment");
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy to clipboard:", error);
    }
  };
  const { highlight, display } = getDisplayLang(lang);
  return (
    <div className="relative rounded-md overflow-hidden my-2">
      {/* Header */}
      <div className="flex justify-between items-center px-3 py-3 bg-[#2d2d2d] text-xs text-gray-300">
        <div className="flex items-center"><SquareCode size={25} className="pr-2" /><span className="text-sm">{display}</span></div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setWrapped(!wrapped)}
            className="hover:text-white transition-colors cursor-pointer text-sm"
          >
            <span className="flex items-center gap-1"><WrapText size={16} /> {wrapped ? "Unwrap" : "Wrap"}</span>
          </button>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={handleCopy}
                className="hover:text-white transition-colors cursor-pointer text-sm"
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </TooltipTrigger>
            <TooltipContent side="top">
              Copy
            </TooltipContent>
          </Tooltip>
        </div>
      </div>

      {/* Code */}
      <div className={`markdown-code w-[-webkit-fill-available] ${wrapped
        ? "wrap whitespace-pre-wrap break-words"
        : "overflow-x-auto"
        }`}
        style={{
          scrollbarColor: "#d0d5dd #666",
          scrollbarWidth: "thin",
        }}>
        <ReactMarkdown
          rehypePlugins={[rehypeRaw, rehypeHighlight]}
        >
          {`\`\`\`${highlight}\n${code}\n\`\`\``}
        </ReactMarkdown>
      </div>
    </div>
  );
}
export default function MarkdownRenderer({ text }: { text: string }) {
  const sections = splitMarkdownSections(text);
  return (
    <>
      {sections.map((section, index) =>
        section.type === "code" ? (
          <CodeBlock key={index} code={section.content} lang={section.lang || ''} />
        ) : (
          <div className="markdown-body prose max-w-full dark:prose-invert" key={index}>
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeRaw]}
              components={{
                img: ({ src = '', alt = '' }) => (
                  <span>![{alt}]({String(src)})</span>
                ),
              }}
            >
              {section.content}
            </ReactMarkdown>
          </div>
        )
      )}
    </>
  );
}
