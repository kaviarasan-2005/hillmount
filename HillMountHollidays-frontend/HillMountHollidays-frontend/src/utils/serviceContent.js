// Tidies admin rich-text for the Services page:
// - drops empty paragraphs and leading &nbsp; indents
// - a paragraph that is only bold text becomes a sub-heading (<h3>)
// - the first block, when it is such a heading, becomes the page's main heading (<h1>)
export function formatServiceHtml(html = "") {
  let out = String(html)
    .replace(/<p[^>]*>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>/gi, "")
    .replace(/(<(?:p|li)[^>]*>)(?:\s|&nbsp;)+/gi, "$1");

  out = out.replace(
    /<p[^>]*>\s*<(strong|b)>((?:(?!<\/?(?:strong|b|p)\b)[\s\S])*?)<\/\1>\s*(?:&nbsp;|\s)*<\/p>/gi,
    (_, _tag, text) => `<h3>${text.trim()}</h3>`,
  );

  out = out.replace(/^\s*<(p|div)[^>]*>([\s\S]*?)<\/\1>/i, (block, _tag, body) => {
    const unwrapped = body.replace(/<\/?span\b[^>]*>/gi, '').trim();
    return /^<(strong|b)\b[^>]*>[\s\S]*<\/\1>$/i.test(unwrapped) ? `<h1>${unwrapped.replace(/<[^>]*>/g, '')}</h1>` : block;
  });
  return out.replace(/^\s*<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/i, (_, text) => `<h1>${text.replace(/<[^>]*>/g, '')}</h1>`);
}
