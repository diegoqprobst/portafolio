import { NoteView, noteMetadata } from "./NoteView";

export const metadata = noteMetadata("en");

export default function Page() {
  return <NoteView lang="en" />;
}
