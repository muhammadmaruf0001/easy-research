// Renders English and Bangla side by side; CSS shows only the one matching html[lang].
import { bn } from '../../lib/bn';

export function Bi({ en }: { en: string }) {
  const text = bn[en];
  if (!text) return <>{en}</>;
  return (
    <>
      <span className="l-en">{en}</span>
      <span className="l-bn">{text}</span>
    </>
  );
}
