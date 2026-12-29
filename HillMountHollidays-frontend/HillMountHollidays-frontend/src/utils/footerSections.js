// Footer tabs whose headings/links are managed in Admin → Footer Links.
export const MANAGED_FOOTER_TABS = ["india", "world", "tourism"];

// Replace a tab's built-in columns with the admin's links (grouped by heading) once the admin
// has added any link to that tab. Tabs with no admin links keep their built-in columns.
export function mergeFooterSections(sections, links = []) {
  return sections.map((tab) => {
    if (!MANAGED_FOOTER_TABS.includes(tab.id)) return tab;
    const tabLinks = links.filter((link) => link.tab === tab.id && link.active !== false);
    if (!tabLinks.length) return tab;
    const columns = [];
    for (const link of tabLinks) {
      let column = columns.find((item) => item.heading === link.heading);
      if (!column) columns.push(column = { heading: link.heading, links: [] });
      column.links.push({ label: link.label, href: `/destinations/${link.slug}` });
    }
    return { ...tab, columns };
  });
}

// Built-in footer links, flattened into rows for Admin → Footer Links "Import" (keeps headings and order).
export function builtInFooterLinks(sections, query = (label) => label) {
  return sections.filter((tab) => MANAGED_FOOTER_TABS.includes(tab.id)).flatMap((tab) =>
    tab.columns.flatMap((column, headingOrder) => column.links
      .filter((link) => !link.pill)
      .map((link, order) => ({
        tab: tab.id,
        heading: column.heading,
        headingOrder,
        label: link.label,
        order,
        searchTerm: query(link.label),
        region: tab.id === "tourism" ? (/international/i.test(column.heading) ? "world" : "india") : tab.id,
      }))));
}
