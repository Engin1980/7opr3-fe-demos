/** Přečte cookie podle názvu (backend ji záměrně nastavuje jako ne-HttpOnly). */
export function readCookie(name: string): string | null {
  for (const part of document.cookie.split('; ')) {
    const index = part.indexOf('=');
    if (index > 0 && part.slice(0, index) === name) {
      return decodeURIComponent(part.slice(index + 1));
    }
  }
  return null;
}
