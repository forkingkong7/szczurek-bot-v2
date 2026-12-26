// Poziom w nicku, np. "Agata ⌈1☆⌋"
import * as leveling from './leveling.js';

const MAX_NICK = 32; // limit Discorda
const TAG = /\s*⌈\s*\d+\s*☆\s*⌋/g;

export function buildNickname(name, level) {
  const base = name.replace(TAG, '').trim();
  if (level < 1) return base;
  const withLevel = `${base} ⌈${level}☆⌋`.trim();
  // Za długi? Zostaje sam nick, bez poziomu (nie obcinamy go).
  return withLevel.length <= MAX_NICK ? withLevel : base;
}

// Jedyne miejsce zależne od istniejącego systemu XP
export async function getLevel(member) {
  const data = await leveling.getUserLevelData(member.client, member.guild.id, member.id);
  return data?.level ?? 0;
}

// Zwraca true, jeśli nick został zmieniony
export async function updateLevelNickname(member, level) {
  // manageable = false dla właściciela i osób z rolą wyższą niż bot
  if (!member || member.user.bot || !member.manageable) return false;

  try {
    const lvl = level ?? (await getLevel(member));
    const current = member.displayName;
    const target = buildNickname(current, lvl) || member.user.displayName;
    if (target === current) return false;

    // null = usuń nick serwerowy, gdy jest taki sam jak nazwa konta
    await member.setNickname(
      target === member.user.displayName ? null : target,
      'Poziom w nicku',
    );
    return true;
  } catch (error) {
    console.warn(`[levelNickname] ${member.user.tag}: ${error.message}`);
    return false;
  }
}
