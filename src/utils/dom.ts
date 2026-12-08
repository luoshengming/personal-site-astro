/** Look up a control rendered by the same component as its enhancement script. */
export function element<T extends Element = HTMLElement>(
  root: ParentNode,
  selector: string,
): T {
  const match = root.querySelector<T>(selector);
  if (!match) throw new Error(`Missing element: ${selector}`);
  return match;
}
