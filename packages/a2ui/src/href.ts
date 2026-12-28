/** What a message may link to (docs/adr/0005-a2ui-catalog.md §3): https, http, mailto, or a path within the site. */
const ALLOWED = /^(?:https?:\/\/|mailto:|\/(?![/\\])|[#?])/i;

/** Returns the href when it is allowed, otherwise undefined, so that the component renders without a link. */
export const allowedHref = (href: string | undefined) => (href && ALLOWED.test(href) ? href : undefined);

/** An image comes from https, http or a path within the site. Nothing else is requested. */
const ALLOWED_SRC = /^(?:https?:\/\/|\/(?![/\\]))/i;

/** Returns the address of an image when it is allowed, otherwise undefined, so that the initials show instead. */
export const allowedSrc = (src: string | undefined) => (src && ALLOWED_SRC.test(src) ? src : undefined);
