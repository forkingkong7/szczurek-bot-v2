import { MessageFlags, PermissionFlagsBits } from 'discord.js';
import { InteractionHelper } from '../../../utils/interactionHelper.js';
import { getWelcomeConfig } from '../../../utils/database.js';
import { getGuildConfig } from '../../../services/config/guildConfig.js';
import { getLevelingConfig } from '../../../services/leveling/leveling.js';
import { formatLevelUpMessage } from '../../../services/leveling/xpSystem.js';
import { buildBirthdayMessage } from '../../../services/birthdayService.js';
import { buildWelcomeMessage } from '../../../events/guildMemberAdd.js';
import { buildGoodbyeMessage } from '../../../events/guildMemberRemove.js';

// Buduje wiadomość tak jak przy prawdziwym zdarzeniu i wskazuje jej kanał.
async function prepare(type, client, guild, member) {
    if (type === 'welcome' || type === 'goodbye') {
        const config = (await getWelcomeConfig(client, guild.id)) || {};
        return type === 'welcome'
            ? { channelId: config.channelId, payload: buildWelcomeMessage(member, config, true) }
            : { channelId: config.goodbyeChannelId, payload: buildGoodbyeMessage(member, config, true) };
    }

    if (type === 'levelup') {
        const config = await getLevelingConfig(client, guild.id);
        const template = config.levelUpMessage || '{user} reached level {level}!';
        return {
            channelId: config.levelUpChannel || guild.systemChannelId,
            payload: { content: formatLevelUpMessage(member, { level: 5, xp: 0 }, { ...config, levelUpMessage: template }) },
        };
    }

    const config = await getGuildConfig(client, guild.id);
    return { channelId: config.birthdayChannelId, payload: buildBirthdayMessage(member.toString()) };
}

export async function runMessageTest(interaction, client) {
    await InteractionHelper.safeDefer(interaction, { flags: MessageFlags.Ephemeral });
    const { guild, member } = interaction;
    const type = interaction.options.getString('type');
    const isPublic = interaction.options.getBoolean('public') ?? false;
    const reply = (data) => InteractionHelper.safeEditReply(interaction, data);

    const { channelId, payload } = await prepare(type, client, guild, member);
    // test nigdy nikogo nie pinguje
    const message = { ...payload, allowedMentions: { parse: [] } };

    if (!isPublic) {
        return reply(message);
    }

    const channel = channelId ? guild.channels.cache.get(channelId) : null;
    if (!channel?.isTextBased()) {
        return reply({ content: '❌ No channel is set for this message.' });
    }

    const needed = [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.EmbedLinks];
    if (!channel.permissionsFor(guild.members.me)?.has(needed)) {
        return reply({ content: `❌ The bot cannot send messages or embeds in ${channel}.` });
    }

    await channel.send({ ...message, content: `**[TEST]** ${message.content ?? ''}`.trim() });
    return reply({ content: `✅ Sent to ${channel}.` });
}
