import "server-only";
import sanitizeHtml from "sanitize-html";

export function sanitizeShopifyDescription(html: string) {
  return sanitizeHtml(html, {
    allowedTags: [
      "address", "article", "aside", "blockquote", "br", "caption", "div", "dl", "dt", "dd", "em", "figcaption",
      "a", "figure", "h2", "h3", "h4", "h5", "h6", "hr", "img", "li", "ol", "p", "picture", "section", "span",
      "strong", "sub", "sup", "table", "tbody", "td", "th", "thead", "tr", "u", "ul",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt", "width", "height", "loading"],
      td: ["colspan", "rowspan"],
      th: ["colspan", "rowspan", "scope"],
    },
    allowedSchemes: ["https", "http", "mailto", "tel"],
    allowedSchemesByTag: { img: ["https"] },
    transformTags: {
      a: (_tagName, attributes) => ({
        tagName: "a",
        attribs: { ...attributes, rel: "nofollow noopener noreferrer" },
      }),
      img: (_tagName, attributes) => ({
        tagName: "img",
        attribs: { ...attributes, loading: "lazy" },
      }),
    },
  });
}
