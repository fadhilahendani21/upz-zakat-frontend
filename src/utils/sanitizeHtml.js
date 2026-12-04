const ALLOWED_TAGS = new Set([
  "p",
  "br",
  "b",
  "strong",
  "i",
  "em",
  "u",
  "s",
  "strike",
  "blockquote",
  "ul",
  "ol",
  "li",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "a",
  "img",
  "pre",
  "code",
  "hr",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "span",
  "div",
  "sub",
  "sup",
]);

const STRIP_ENTIRELY_TAGS = new Set([
  "script",
  "style",
  "iframe",
  "object",
  "embed",
  "form",
  "input",
  "button",
  "textarea",
  "select",
  "svg",
  "math",
  "meta",
  "link",
  "base",
]);

const TAG_ALLOWED_ATTRS = {
  a: new Set(["href", "target", "rel", "title"]),
  img: new Set(["src", "alt", "title", "width", "height"]),
  td: new Set(["colspan", "rowspan"]),
  th: new Set(["colspan", "rowspan"]),
};

function isSafeUrl(url, allowMailAndTel = false) {
  const trimmed = (url || "").trim();
  if (!trimmed) return false;

  if (trimmed.startsWith("/") || trimmed.startsWith("#")) {
    return !trimmed.startsWith("//");
  }

  try {
    const parsed = new URL(trimmed, "https://example.invalid");
    const allowedProtocols = allowMailAndTel
      ? ["http:", "https:", "mailto:", "tel:"]
      : ["http:", "https:"];
    return allowedProtocols.includes(parsed.protocol);
  } catch {
    return false;
  }
}

function sanitizeNode(node, doc) {
  if (node.nodeType === Node.TEXT_NODE) {
    return doc.createTextNode(node.nodeValue || "");
  }

  if (node.nodeType !== Node.ELEMENT_NODE) {
    return null;
  }

  const tag = node.tagName.toLowerCase();

  if (STRIP_ENTIRELY_TAGS.has(tag)) {
    return null;
  }

  // Unwrap unknown tags while sanitizing their children
  if (!ALLOWED_TAGS.has(tag)) {
    const fragment = doc.createDocumentFragment();
    for (const child of Array.from(node.childNodes)) {
      const cleanChild = sanitizeNode(child, doc);
      if (cleanChild) fragment.appendChild(cleanChild);
    }
    return fragment;
  }

  const cleanEl = doc.createElement(tag);
  const tagAttrs = TAG_ALLOWED_ATTRS[tag];

  for (const attr of Array.from(node.attributes)) {
    const attrName = attr.name.toLowerCase();
    if (attrName.startsWith("on")) continue;

    if (attrName === "class") {
      cleanEl.setAttribute("class", attr.value);
      continue;
    }

    if (!tagAttrs || !tagAttrs.has(attrName)) continue;

    if (attrName === "href") {
      if (isSafeUrl(attr.value, true)) {
        cleanEl.setAttribute("href", attr.value.trim());
      }
      continue;
    }

    if (attrName === "src") {
      if (isSafeUrl(attr.value, false)) {
        cleanEl.setAttribute("src", attr.value.trim());
      }
      continue;
    }

    if (attrName === "target") {
      if (attr.value === "_blank" || attr.value === "_self") {
        cleanEl.setAttribute("target", attr.value);
      }
      continue;
    }

    cleanEl.setAttribute(attrName, attr.value);
  }

  if (tag === "a" && cleanEl.getAttribute("target") === "_blank") {
    cleanEl.setAttribute("rel", "noopener noreferrer");
  }

  for (const child of Array.from(node.childNodes)) {
    const cleanChild = sanitizeNode(child, doc);
    if (cleanChild) cleanEl.appendChild(cleanChild);
  }

  return cleanEl;
}

/**
 * Membersihkan HTML dari konten TipTap agar aman dirender dengan dangerouslySetInnerHTML.
 */
export function sanitizeHtml(dirtyHtml) {
  if (!dirtyHtml || typeof dirtyHtml !== "string") return "";

  if (typeof DOMParser === "undefined") {
    return dirtyHtml.replace(/[<>]/g, (c) => (c === "<" ? "&lt;" : "&gt;"));
  }

  const parser = new DOMParser();
  const parsed = parser.parseFromString(dirtyHtml, "text/html");
  const outputDoc = parsed.implementation.createHTMLDocument("");
  const container = outputDoc.createElement("div");

  for (const child of Array.from(parsed.body.childNodes)) {
    const cleanChild = sanitizeNode(child, outputDoc);
    if (cleanChild) container.appendChild(cleanChild);
  }

  return container.innerHTML;
}

export default sanitizeHtml;
