import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } from 'discord.js';
import {
  buildNickname,
  getLevel,
  updateLevelNickname,
} from '../../services/leveling/levelNickname.js';

export default {
  data: new SlashCommandBuilder()
    .setName('levelsync')
    .setDescription('Updates level tags in all member nicknames')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageNicknames),

  async execute(interaction) {
    if (!interaction.deferred && !interaction.replied) {
      await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    }
    const members = await interaction.guild.members.fetch();
    const s = { members: 0, changed: 0, level0: 0, notManageable: 0, unchanged: 0, errors: 0 };
    let firstError = '';

    for (const member of members.values()) {
      if (member.user.bot) continue;
      s.members++;
      try {
        const level = await getLevel(member);
        if (level < 1) s.level0++;
        else if (!member.manageable) s.notManageable++;
        else if (buildNickname(member.displayName, level) === member.displayName) s.unchanged++;
        else if (await updateLevelNickname(member, level)) s.changed++;
        else s.errors++;
      } catch (error) {
        s.errors++;
        firstError ||= error.message;
      }
    }

    const report = Object.entries(s).map(([k, v]) => `${k}: ${v}`).join('\n');
    await interaction.editReply(
      `${report}${firstError ? `\nFirst error: ${firstError.slice(0, 500)}` : ''}`,
    );
  },
};
