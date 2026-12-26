import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } from 'discord.js';
import {
  buildNickname,
  getLevel,
  updateLevelNickname,
} from '../../services/leveling/levelNickname.js';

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
    const s = { osoby: 0, zmienione: 0, poziom0: 0, rolaZaWysoko: 0, bezZmian: 0, bledy: 0 };
    let firstError = '';

    for (const member of members.values()) {
      if (member.user.bot) continue;
      s.osoby++;
      try {
        const level = await getLevel(member);
        if (level < 1) s.poziom0++;
        else if (!member.manageable) s.rolaZaWysoko++;
        else if (buildNickname(member.displayName, level) === member.displayName) s.bezZmian++;
        else if (await updateLevelNickname(member, level)) s.zmienione++;
        else s.bledy++;
      } catch (error) {
        s.bledy++;
        firstError ||= error.message;
      }
    }

    const report = Object.entries(s).map(([k, v]) => `${k}: ${v}`).join('\n');
    await interaction.editReply(
      `${report}${firstError ? `\nPierwszy błąd: ${firstError.slice(0, 500)}` : ''}`,
    );
  },
};
