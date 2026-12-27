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
        .setDescription('Manage welcome & goodbye settings')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addSubcommand(subcommand =>
            subcommand
                .setName('dashboard')
                .setDescription('Open the welcome & goodbye configuration dashboard'),
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('test')
                .setDescription('Tests public messages')
                .addStringOption(option =>
                    option
                        .setName('type')
                        .setDescription('Which message to check')
                        .setRequired(true)
                        .addChoices(
                            { name: 'welcome', value: 'welcome' },
                            { name: 'goodbye', value: 'goodbye' },
                            { name: 'level up', value: 'levelup' },
                            { name: 'birthday', value: 'birthday' },
                        ),
                )
                .addBooleanOption(option =>
                    option
                        .setName('public')
                        .setDescription('Send to the configured channel (default: preview only)'),
                ),
        ),

    async execute(interaction, config, client) {
        try {
            if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild)) {
                return await replyUserError(interaction, { type: ErrorTypes.PERMISSION, message: 'You need the **Manage Server** permission to use `/greet`.' });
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
                return await replyUserError(interaction, { type: ErrorTypes.CONFIGURATION, message: error.userMessage || 'Something went wrong.' });
            }
            await handleInteractionError(interaction, error, { command: 'greet' });
        }
    },
};