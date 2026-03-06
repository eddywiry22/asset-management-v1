const { Parser } = require('json2csv');

function buildCsv(data, fields) {
  const parser = new Parser({ fields });
  return parser.parse(data);
}

module.exports = { buildCsv };
