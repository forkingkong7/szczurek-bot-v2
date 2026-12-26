import { SlashCommandBuilder } from 'discord.js';
import { replyUserError, ErrorTypes } from '../../utils/errorHandler.js';

import searchDefine from './modules/search_define.js';
import searchGoogle from './modules/search_google.js';
import searchUrban from './modules/search_urban.js';

export default {
    data: new SlashCommandBuilder()
        .setName('search')
        .setDescription('Szukaj w sieci i słownikach')
        .addSubcommand(subcommand =>
            subcommand
                .setName('define')
                .setDescription('Definicja słowa (po angielsku)')
                .addStringOption(option =>
                    option.setName('word')
                        .setDescription('Słowo')
                        .setRequired(true))
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('google')
                .setDescription('Szukaj w Google')
                .addStringOption(option =>
                    option.setName('query')
                        .setDescription('Czego szukasz?')
                        .setRequired(true))
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('urban')
                .setDescription('Szukaj w Urban Dictionary')
                .addStringOption(option =>
                    option.setName('term')
                        .setDescription('Hasło')
                        .setRequired(true))
        ),

    async execute(interaction, config, client) {
        const subcommand = interaction.options.getSubcommand();

        switch (subcommand) {
            case 'define':
                return await searchDefine.execute(interaction, config, client);
            case 'google':
                return await searchGoogle.execute(interaction, config, client);
            case 'urban':
                return await searchUrban.execute(interaction, config, client);
            default:
                return await replyUserError(interaction, { type: ErrorTypes.UNKNOWN, message: 'Nieznana podkomenda' });
        }
    }
};
