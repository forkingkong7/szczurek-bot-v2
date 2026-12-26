import { SlashCommandBuilder, MessageFlags } from 'discord.js';
import { createEmbed, errorEmbed, warningEmbed } from '../../utils/embeds.js';
import { getConfirmationButtons } from '../../utils/components.js';
import { logger } from '../../utils/logger.js';

import { InteractionHelper } from '../../utils/interactionHelper.js';
export default {
    slashOnly: true,
    data: new SlashCommandBuilder()
        .setName('wipedata')
        .setDescription('Usuwa wszystkie Twoje dane z bota (nieodwracalne)'),

    async execute(interaction, guildConfig, client) {
        const warningMessage = 
            `⚠️ **TEGO NIE MOŻNA COFNĄĆ!** ⚠️\n\n` +
            `Trwale usuniesz **WSZYSTKIE** swoje dane z tego serwera:\n` +
            `• 💰 Pieniądze (portfel i bank)\n` +
            `• 📊 Poziomy i XP\n` +
            `• 🎒 Ekwipunek\n` +
            `• 🛍️ Zakupy\n` +
            `• 🎂 Urodziny\n` +
            `• 🔢 Liczniki\n` +
            `• 📋 Inne dane osobiste\n\n` +
            `**Na pewno?**`;

        const embed = warningEmbed('Usuń wszystkie dane', warningMessage);

        const confirmButtons = getConfirmationButtons('wipedata');

        await InteractionHelper.safeReply(interaction, {
            embeds: [embed],
            components: [confirmButtons],
            flags: MessageFlags.Ephemeral
        });

        logger.info(`Wipedata command executed - confirmation prompt shown`, {
            userId: interaction.user.id,
            guildId: interaction.guildId
        });
    }
};