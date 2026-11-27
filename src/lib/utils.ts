export function cn(
  ...classes: Array<string | false | null | undefined>
): string {
  return classes.filter(Boolean).join(" ");
}

export function isExternalUrl(href: string): boolean {
  return /^https?:\/\//.test(href);
}
