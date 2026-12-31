import type { Metadata } from "next";
import { RiffGym } from "@/components/riff-gym/RiffGym";

export const metadata: Metadata = {
  title: "riff gym | shapetaker",
  description:
    "A free practice gym for guitar and bass: a step by step path from first note to first solo, drills, scales, chords and a backing band.",
};

export default function RiffGymPage() {
  return (
    <main>
      <RiffGym />
      <noscript>Riff Gym needs JavaScript to run.</noscript>
    </main>
  );
}
