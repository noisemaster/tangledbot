import { ApplicationCommandTypes, Bot, Interaction } from "discordeno";

import { createCommand } from "./mod.ts";
import { updateInteraction } from "./lib/updateInteraction.ts";

export const sendMFLEmbed = async (_bot: Bot, interaction: Interaction) => {
  console.log("mfl");

  await interaction.defer();
  const leaderboard =
    "https://www.vulture.com/static/leaderboard/production/cmuec30my000h3b7egrtm2p6h.json";
  const request = await fetch(leaderboard);
  const leaderboardData: any = await request.json();

  const fwPlayers = leaderboardData.filter(
    (x: any) => x.leagueName === "fireworks pictures ltd",
  );

  // A Collapsible supports at most 10 items, so split larger leagues across
  // multiple Collapsibles as evenly as possible.
  const chunkCount = Math.ceil(fwPlayers.length / 10);
  const baseSize = Math.floor(fwPlayers.length / chunkCount);
  const remainder = fwPlayers.length % chunkCount;
  const collapsibles: any[] = [];
  let offset = 0;
  for (let i = 0; i < chunkCount; i++) {
    const size = baseSize + (i < remainder ? 1 : 0);
    const chunk = fwPlayers.slice(offset, offset + size);
    offset += size;
    collapsibles.push({
      type: 24 as any,
      items: chunk.map((x: any) => ({
        label: `${x.ranking}. ${x.displayName} (${x.score})`,
        components: [
          {
            type: 10 as any,
            content: x.movies,
          },
        ],
      })),
    });
  }

  const components: any = [
    {
      type: 17 as any,
      components: collapsibles,
    },
  ];

  console.log(components);

  await updateInteraction(interaction, {
    flags: 1 << 15,
    components,
  });
};

createCommand({
  name: "mfl",
  description: "Grabs the latest Vulture Movie Fantasy League scoreboard",
  execute: sendMFLEmbed,
  type: ApplicationCommandTypes.ChatInput,
});
