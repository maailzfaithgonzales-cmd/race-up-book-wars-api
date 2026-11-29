const { Op } = require('sequelize');
const { QuestionSet } = require('../models');
const { toOffset } = require('../utils/paginate');

function findAllByHost(hostId) {
  return QuestionSet.findAll({
    where: { host_id: hostId },
    order: [['set_id', 'ASC']]
  });
}

function findAll() {
  return QuestionSet.findAll({
    order: [['set_id', 'ASC']]
  });
}

// One page of question sets plus the total count, for the { data, meta } envelope.
// hostId = null means "all hosts" (an ADMIN).
function findAndCountAll({ hostId, q, sort = 'set_id', order = 'asc', page, limit }) {
  const where = {};
  if (hostId) where.host_id = hostId;
  if (q) {
    // % and _ are wildcards in LIKE, so a search for "100%" must not match everything.
    const pattern = `%${q.replace(/[\\%_]/g, '\\$&')}%`;
    where[Op.or] = [
      { title: { [Op.iLike]: pattern } },
      { subject: { [Op.iLike]: pattern } },
    ];
  }
  return QuestionSet.findAndCountAll({
    where,
    // sort was checked against a fixed list by the validator; set_id breaks ties.
    order: [[sort, order.toUpperCase()], ['set_id', 'ASC']],
    ...toOffset({ page, limit }),
  });
}

function findById(id, options = {}) {
  return QuestionSet.findByPk(id, options);
}

function create(data) {
  return QuestionSet.create(data);
}

function update(questionSet, changes) {
  return questionSet.update(changes);
}

function remove(questionSet) {
  return questionSet.destroy();
}

module.exports = {
  findAllByHost,
  findAll,
  findAndCountAll,
  findById,
  create,
  update,
  remove
};