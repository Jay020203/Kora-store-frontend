/** Builds a NavLink className function that marks the active route. */
export function getNavLinkClass(baseClass: string) {
  return ({ isActive }: { isActive: boolean }): string =>
    isActive ? `${baseClass} is-active` : baseClass;
}
