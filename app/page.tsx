import { Act1_HeroCanopy } from "@/components/scenes/Act1_HeroCanopy";
import { Act2_StatsThesis } from "@/components/scenes/Act2_StatsThesis";

export default function HomePage() {
  return (
    <main className="relative w-full overflow-x-clip">
      <Act1_HeroCanopy />
      <Act2_StatsThesis />
    </main>
  );
}
