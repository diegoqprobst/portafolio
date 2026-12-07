import { NoteView, noteMetadata } from "../../notes/odk-rsa/NoteView";

// Versión en español de /notes/odk-rsa; el contenido vive en notes/odk-rsa/content.tsx.
export const metadata = noteMetadata("es");

export default function Page() {
  return <NoteView lang="es" />;
}
