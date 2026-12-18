import { MinimalHeader } from "@/components/ui/MinimalHeader";
import { Act1_2_CanopyStage } from "@/components/scenes/Act1_2_CanopyStage";
import { Act3_BurnSwingPunch } from "@/components/scenes/Act3_BurnSwingPunch";
import { Act4_EruptionCards } from "@/components/scenes/Act4_EruptionCards";
import {Act5_PortfolioSubstack} from "@/components/scenes/Act5_PortfolioSubstack";
import { Act6_InteractiveFooter } from "@/components/scenes/Act6_InteractiveFooter";

export default function HomePage() {
  return (
    <main className="relative w-full overflow-x-clip">
      <MinimalHeader />
      <Act1_2_CanopyStage />
      <Act3_BurnSwingPunch />
      <Act4_EruptionCards />
      <Act5_PortfolioSubstack />
      <Act6_InteractiveFooter />
    </main>
  );
}
