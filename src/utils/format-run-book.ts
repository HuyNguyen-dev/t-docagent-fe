/* eslint-disable @typescript-eslint/no-explicit-any */
import { Editor } from "@tiptap/react";
import { LevelHeading, SidebarItemRunBook } from "../types/agent";
import {
  DATA_HEADING_ID,
  SCROLL_MARGIN_TOP_RUNBOOK,
  UPDATE_TIMEOUT_RUNBOOK,
} from "../constants";

// Utility Functions
export const generateUniqueId = (text: string, index: number): string => {
  const cleanText = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return `heading-${index}-${cleanText || "untitled"}`;
};

export const extractHeadings = (
  editorInstance: Editor | null
): SidebarItemRunBook[] => {
  if (!editorInstance) return [];

  const headings: SidebarItemRunBook[] = [];
  const doc = editorInstance.state.doc;
  let headingIndex = 0;

  doc.descendants((node: any, pos: number) => {
    if (node.type.name === "heading") {
      const level = node.attrs.level as LevelHeading;
      const text = node.textContent;

      if (text.trim()) {
        const id = generateUniqueId(text, headingIndex);

        headings.push({
          id,
          label: text,
          level,
          position: pos,
        });

        headingIndex++;
      }
    }
  });

  return headings;
};

export const generateFilename = (extension: string): string => {
  return `document-${new Date()
    .toISOString()
    .slice(0, 19)
    .replace(/:/g, "-")}.${extension}`;
};

export const isContentReallyEmpty = (content: string): boolean => {
  if (!content || content.trim() === "") return true;

  const textOnly = content
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return textOnly === "";
};

export const isNodeWrapped = (node: any): boolean => {
  return (
    node &&
    node.content &&
    node.content.childCount > 0 &&
    node.content.firstChild.isText === false
  );
};

export const updateHeadingIdsInDOM = (editorInstance: Editor | null): void => {
  if (!editorInstance?.view?.dom) return;

  setTimeout(() => {
    if (!editorInstance.view?.dom) return;

    const editorElement = editorInstance.view.dom;
    const headingElements = editorElement.querySelectorAll("h1, h2, h3");

    headingElements.forEach((element) => {
      element.removeAttribute(DATA_HEADING_ID);
    });
    // Add new IDs synchronized with extractHeadings
    const latestHeadings = extractHeadings(editorInstance);

    latestHeadings.forEach((heading) => {
      let foundElement: HTMLElement | null = null;

      // Try to get DOM node directly from Tiptap's view
      const domNodeFromPos = editorInstance.view.nodeDOM(heading.position);

      if (
        domNodeFromPos instanceof HTMLElement &&
        ["H1", "H2", "H3", "H4", "H5", "H6"].includes(domNodeFromPos.tagName) &&
        domNodeFromPos.textContent === heading.label
      ) {
        foundElement = domNodeFromPos;
      }

      // Fallback search
      if (!foundElement) {
        for (const element of Array.from(headingElements)) {
          if (
            element.tagName.toLowerCase() === `h${heading.level}` &&
            element.textContent?.trim() === heading.label.trim() &&
            !element.getAttribute(DATA_HEADING_ID)
          ) {
            foundElement = element as HTMLElement;
            break;
          }
        }
      }

      if (foundElement) {
        foundElement.setAttribute(DATA_HEADING_ID, heading.id);
        foundElement.setAttribute("id", heading.id);
        foundElement.style.scrollMarginTop = SCROLL_MARGIN_TOP_RUNBOOK;
      }
    });
  }, UPDATE_TIMEOUT_RUNBOOK);
};
