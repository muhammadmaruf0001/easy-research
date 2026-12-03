// Renders English and Bangla side by side; CSS shows only the one matching html[lang].
// Bangla comes from the `bn` prop when given (database content), otherwise from the static dictionary.
import { bn as dictionary } from '../../lib/bn';

export function Bi({ en, bn }: { en: string; bn?: string | null }) {
  const text = bn || dictionary[en];
  if (!text) return <>{en}</>;
  return (
    <>
      <span className="l-en">{en}</span>
      <span className="l-bn">{text}</span>
    </>
  );
}
