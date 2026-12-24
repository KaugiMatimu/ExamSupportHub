import sanitizeHtml from "sanitize-html";

const fontFamilies = /^(Arial|Georgia|Trebuchet MS|Times New Roman|Verdana|Courier New|serif|sans-serif|monospace)(,\s*(Arial|Georgia|Trebuchet MS|Times New Roman|Verdana|Courier New|serif|sans-serif|monospace))*$/i;
const fontSizes = /^(8|9|10|11|12|14|16|18|20|24|28|36)pt$/;
const colorValues = /^(#[\da-f]{3,8}|rgba?\([\d\s.,%]+\)|hsla?\([\d\s.,%deg]+\)|[a-z]{3,20})$/i;

export function sanitizeArticleHtml(value) {
  return sanitizeHtml(typeof value === "string" ? value : "", {
    allowedTags: ["p", "br", "h1", "h2", "h3", "h4", "h5", "h6", "strong", "b", "em", "i", "u", "s", "ul", "ol", "li", "blockquote", "a", "img", "span", "mark", "hr"],
    allowedAttributes: {
      a: ["href", "name", "target", "rel"],
      img: ["src", "alt", "title", "width", "height"],
      p: ["style"],
      h1: ["style"],
      h2: ["style"],
      h3: ["style"],
      h4: ["style"],
      h5: ["style"],
      h6: ["style"],
      span: ["style"],
      mark: ["data-color", "style"],
    },
    allowedStyles: {
      "*": {
        "font-family": [fontFamilies],
        "font-size": [fontSizes],
        color: [colorValues],
        "background-color": [colorValues],
        "text-align": [/^(left|center|right|justify)$/],
      },
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: { img: ["http", "https"] },
    allowProtocolRelative: false,
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", { target: "_blank", rel: "noopener noreferrer" }),
    },
  }).slice(0, 50000);
}
