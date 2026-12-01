
const { matchedData } = require('express-validator');
const playerRepository = require('../repositories/player.repository');
const sessionService = require('../services/session.service');

// Rank players by score. Equal scores share a rank: 1, 1, 3 ...
function rankPlayers(players) {
  const sorted = [...players].sort((a, b) => b.shelf_position - a.shelf_position || a.nickname.localeCompare(b.nickname));
  let rank = 0;
  let previous = null;
  let seen = 0;
  return sorted.map((player) => {
    seen += 1;
    if (player.shelf_position !== previous) rank = seen;
    previous = player.shelf_position;
    return { ...player, rank };
  });
}

function toJson(player) {
  return {
    player_id: player.player_id,
    nickname: player.nickname,
    score: player.shelf_position,
    rank: player.rank,
  };
}

async function list(req, res) {
  const { code } = matchedData(req, { locations: ['params'] });
  const { limit } = matchedData(req, { locations: ['query'] });

  const session = await sessionService.findOrFail(code);
  const allPlayers = (await playerRepository.findAllBySession(session.session_id)).map(p => p.toJSON());

  const ranked = rankPlayers(allPlayers);
  const limited = limit ? ranked.slice(0, Number(limit)) : ranked;

  res.status(200).json(limited.map(toJson));
}

module.exports = { list };
