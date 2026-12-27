import { logger } from '../../utils/logger.js';
import { getGuildConfig } from '../config/guildConfig.js';
import { getLevelingConfig } from './leveling.js';
import { addXp } from './xpSystem.js';
import { isXpExcludedChannel } from './xpExclusions.js';

const XP_PER_MINUTE = 1;

async function awardGuild(client, guild) {
    const config = await getLevelingConfig(client, guild.id);
    if (!config.enabled) return;
    const guildConfig = await getGuildConfig(client, guild.id);

    for (const channel of guild.channels.cache.values()) {
        if (!channel.isVoiceBased() || channel.id === guild.afkChannelId) continue;
        if (isXpExcludedChannel(channel, config, guildConfig)) continue;

        const humans = channel.members.filter((member) => !member.user.bot);
        // samotne siedzenie na kanale nie daje XP
        if (humans.size < 2) continue;

        for (const member of humans.values()) {
            if (member.voice.selfDeaf || member.voice.serverDeaf) continue;
            if (config.blacklistedUsers?.includes(member.id)) continue;
            if (member.roles.cache.some((role) => config.ignoredRoles?.includes(role.id))) continue;

            await addXp(client, guild, member, XP_PER_MINUTE, { fromVoice: true });
        }
    }
}

export function startVoiceXp(client) {
    let running = false;

    setInterval(async () => {
        if (running) return;
        running = true;
        for (const guild of client.guilds.cache.values()) {
            try {
                await awardGuild(client, guild);
            } catch (error) {
                logger.warn(`Voice XP failed in ${guild.id}: ${error.message}`);
            }
        }
        running = false;
    }, 60 * 1000);
}
