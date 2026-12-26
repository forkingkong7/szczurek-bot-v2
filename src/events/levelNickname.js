// Przywraca gwiazdkę, gdy ktoś sam zmieni nick
import { Events } from 'discord.js';
import { updateLevelNickname } from '../services/leveling/levelNickname.js';

export default {
  name: Events.GuildMemberUpdate,
  async execute(oldMember, newMember) {
    if (!oldMember.partial && oldMember.displayName === newMember.displayName) return;
    await updateLevelNickname(newMember);
  },
};
