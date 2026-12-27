import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } from 'discord.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';
import { logger } from '../../utils/logger.js';
import { handleInteractionError, TitanBotError, ErrorTypes, replyUserError } from '../../utils/errorHandler.js';
import { runMessageTest } from './modules/greet_test.js';
import greetDashboard from './modules/greet_dashboard.js';

export default {
    slashOnly: true,
    data: new SlashCommandBuilder()
        .setName('greet')
        .setDescription('Zarządza powitaniami i pożegnaniami')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addSubcommand(subcommand =>
            subcommand
                .setName('dashboard')
                .setDescription('Otwiera panel powitań i pożegnań'),
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('test')
                .setDescription('Testuje wiadomości publiczne')
                .addStringOption(option =>
                    option
                        .setName('typ')
                        .setDescription('Którą wiadomość sprawdzić')
                        .setRequired(true)
                        .addChoices(
                            { name: 'powitanie', value: 'welcome' },
                            { name: 'pożegnanie', value: 'goodbye' },
                            { name: 'awans na poziom', value: 'levelup' },
                            { name: 'urodziny', value: 'birthday' },
                        ),
                )
                .addBooleanOption(option =>
                    option
                        .setName('publicznie')
                        .setDescription('Wyślij na ustawiony kanał (domyślnie tylko podgląd)'),
                ),
        ),

    async execute(interaction, config, client) {
        try {
            if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild)) {
                return await replyUserError(interaction, { type: ErrorTypes.PERMISSION, message: 'Potrzebujesz uprawnienia **Zarządzanie serwerem**.' });
            }

            const subcommand = interaction.options.getSubcommand();

            switch (subcommand) {
                case 'dashboard':
                    return await greetDashboard.execute(interaction, config, client);
                case 'test':
                    return await runMessageTest(interaction, client);
                default:
                    logger.warn(`Unknown /greet subcommand: ${subcommand}`);
            }
        } catch (error) {
            if (error instanceof TitanBotError) {
                return await replyUserError(interaction, { type: ErrorTypes.CONFIGURATION, message: error.userMessage || 'Coś poszło nie tak.' });
            }
            await handleInteractionError(interaction, error, { command: 'greet' });
        }
    },
};