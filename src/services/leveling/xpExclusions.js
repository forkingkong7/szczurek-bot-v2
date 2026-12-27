// Kanały bez XP: ignorowane kanały i kategorie oraz wszystkie tickety.
export function isXpExcludedChannel(channel, levelingConfig, guildConfig) {
    // także kategoria nad kanałem i nad wątkiem
    const ids = [channel.id, channel.parentId, channel.parent?.parentId].filter(Boolean);
    const excluded = [
        ...(levelingConfig.ignoredChannels ?? []),
        guildConfig?.ticketCategoryId,
        guildConfig?.ticketClosedCategoryId,
    ];
    return ids.some((id) => excluded.includes(id));
}
