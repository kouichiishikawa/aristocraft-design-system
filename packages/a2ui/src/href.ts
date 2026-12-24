/** What a message may link to (docs/adr/0005-a2ui-catalog.md §3): https, http, mailto, or a path within the site. */
const ALLOWED = /^(?:https?:\/\/|mailto:|\/(?![/\\])|[#?])/i;

/** Returns the href when it is allowed, otherwise undefined, so that the component renders without a link. */
export const allowedHref = (href: string | undefined) => (href && ALLOWED.test(href) ? href : undefined);
