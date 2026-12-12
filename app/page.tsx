import { Act1_2_CanopyStage } from "@/components/scenes/Act1_2_CanopyStage";
import { Act3_BurnSwingPunch } from "@/components/scenes/Act3_BurnSwingPunch";
import { Act4_EruptionCards } from "@/components/scenes/Act4_EruptionCards";

export default function HomePage() {
  return (
    <main className="relative w-full overflow-x-clip">
      <Act1_2_CanopyStage />
      <Act3_BurnSwingPunch />
      <Act4_EruptionCards />
    </main>
  );
}
