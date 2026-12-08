/** Dočasná stránka z kroku R1; nahradí ji skutečné stránky (přihlášení, filmy). */
export function PlaceholderPage({ variant }: { variant: 'plain' | 'mui' }) {
  return (
    <main>
      <h1>fe-react: {variant}</h1>
      <p>Prázdná kostra aplikace (varianta „{variant}“).</p>
      <nav>
        <a href="/plain">/plain</a> | <a href="/mui">/mui</a>
      </nav>
    </main>
  )
}
