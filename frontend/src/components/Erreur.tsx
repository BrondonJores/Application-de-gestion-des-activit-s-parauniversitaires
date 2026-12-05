export function Erreur({ message }: { message: string | null }) {
  if (!message) {
    return null;
  }
  return (
    <p role="alert" className="erreur">
      {message}
    </p>
  );
}
