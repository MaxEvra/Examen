import { Suspense } from "react";
import CharacterCreator from "./components/CharacterCreator";

export default function CharacterPage() {
  return (
    <Suspense fallback={<div>Chargement…</div>}>
      <CharacterCreator />
    </Suspense>
  );
}
