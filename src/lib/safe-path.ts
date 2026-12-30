/** Accepts same-site paths only, so a crafted link cannot redirect users to another site. */
export const safePath = (path: string | null | undefined, fallback = "/dashboard") =>
  path && /^\/(?![/\\])[^\s\\]*$/.test(path) ? path : fallback;
