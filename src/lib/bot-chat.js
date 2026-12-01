// كلام المنافسين الافتراضيين في الشات: يشاركون معلوماتهم مع فريقهم ثم يعلنون جوابهم،
// ولا يكشفون إجاباتهم في شات الغرفة حتى لا يستفيد الفريق المنافس.
const BOT_CLUE_TAG = "🔍 معلومتي:";
const BOT_ANSWER_TAG = "💡 جوابي:";
const BOT_ROOM_LINES = [
  "تمام، الجولة دي خلصت 😎",
  "مستعد للجولة الجاية 🔥",
  "ركّزوا بقى 💪",
  "الجولة دي كانت سريعة!",
];

const asList = (value) => (Array.isArray(value) ? value : value?.items ?? []);

export async function postBotChat(database, room, players, { solution, round, elapsed, submissions }) {
  const bots = players.filter((player) => player.is_bot && (player.team === "A" || player.team === "B"));
  if (!bots.length) return false;
  const rows = asList(await database.entities.RoomMessage.filter({ room_id: room.id, round_index: round }));
  let changed = false;

  const say = async (bot, scope, text) => {
    await database.entities.RoomMessage.create({
      room_id: room.id,
      scope,
      team: scope === "team" ? bot.team : "none",
      player_id: bot.id,
      player_name: bot.name,
      avatar_url: bot.bot_avatar || "",
      text: String(text).slice(0, 300),
      round_index: round,
    });
    changed = true;
  };

  for (const bot of bots) {
    const mine = rows.filter((row) => row.player_id === bot.id);
    const piece = String(solution?.pieces?.[Number(bot.slot || 1) - 1] ?? "").trim();
    const shared = mine.some((row) => row.scope === "team" && row.text.startsWith(BOT_CLUE_TAG));
    if (!shared && piece && !/^https?:\/\//.test(piece) && elapsed >= 2) {
      await say(bot, "team", `${BOT_CLUE_TAG} ${piece}`);
    }

    const answer = submissions.find(
      (entry) => entry.user_id === bot.user_id && Number(entry.round_index) === round,
    );
    if (!answer) continue;
    if (!mine.some((row) => row.scope === "team" && row.text.startsWith(BOT_ANSWER_TAG))) {
      await say(bot, "team", `${BOT_ANSWER_TAG} ${answer.answer}`);
    }
    if (!mine.some((row) => row.scope === "room")) {
      await say(bot, "room", BOT_ROOM_LINES[(round + bot.name.length) % BOT_ROOM_LINES.length]);
    }
  }
  return changed;
}