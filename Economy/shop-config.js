import { SlashCommandBuilder } from 'discord.js';
import shopConfigSetrole from './modules/shop_config_setrole.js';

export default {
    slashOnly: true,
    data: new SlashCommandBuilder()
        .setName('shop-config')
        .setDescription('Ustawienia sklepu (wymaga Zarządzania serwerem)')
        .addSubcommand(subcommand =>
            subcommand
                .setName('setrole')
                .setDescription('Rola nadawana za zakup roli premium.')
                .addRoleOption(option =>
                    option
                        .setName('role')
                        .setDescription('Rola premium.')
                        .setRequired(true),
                ),
        ),

    async execute(interaction, config, client) {
        const subcommand = interaction.options.getSubcommand();

        if (subcommand === 'setrole') {
            return shopConfigSetrole.execute(interaction, config, client);
        }
    },
};
