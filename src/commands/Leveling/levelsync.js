import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } from 'discord.js';
import { updateLevelNickname } from '../../services/leveling/levelNickname.js';

export default {
  data: new SlashCommandBuilder()
    .setName('levelsync')
    .setDescription('Aktualizuje poziomy w nickach wszystkich członków')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageNicknames),

  async execute(interaction) {
    if (!interaction.deferred && !interaction.replied) {
      await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    }
    const members = await interaction.guild.members.fetch();
    let changed = 0;
    for (const member of members.values()) {
      if (await updateLevelNickname(member)) changed++;
    }
    await interaction.editReply(`Zaktualizowano nicki: ${changed}.`);
  },
};
