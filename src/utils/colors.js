const chalk = require('chalk');

const styles = {
  title: chalk.bold.cyan,
  success: chalk.green,
  error: chalk.red,
  warning: chalk.yellow,
  info: chalk.blue,
  muted: chalk.gray,
  product: chalk.magenta,
  price: chalk.green.bold,
  stock: chalk.yellow,
  category: chalk.cyan,
  label: chalk.bold,
  url: chalk.underline.blue
};

const emojis = {
  shop: '🛒',
  search: '🔍',
  details: '📦',
  admin: '⚙️',
  login: '🔑',
  logout: '🚪',
  create: '✨',
  update: '📝',
  delete: '🗑️',
  list: '📋',
  check: '✅',
  cross: '❌',
  warning: '⚠️',
  info: '💡',
  money: '💵',
  storage: '📦',
  computer: '💻',
  phone: '📱',
  gear: '⚙️',
  other: '📁',
  image: '🖼️',
  clock: '⏱️',
  fire: '🔥',
  star: '⭐',
  arrow: '➡️'
};

const getCategoryEmoji = (category) => {
  const map = {
    pem: '🔌',
    storage: '💾',
    components: '🔧',
    infra: '🌐',
    mobile: '📱',
    other: '📦'
  };
  return map[category] || '📦';
};

module.exports = { chalk, styles, emojis, getCategoryEmoji };
