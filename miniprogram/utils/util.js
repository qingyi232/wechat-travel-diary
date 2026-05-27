function safeParseDate(str) {
  if (!str) return new Date();
  if (str instanceof Date) return str;
  if (typeof str === 'string') return new Date(str.replace(/-/g, '/'));
  return new Date(str);
}

function formatTime(date) {
  if (!date) return '';
  if (typeof date === 'string') date = safeParseDate(date);
  const y = date.getFullYear();
  const m = (date.getMonth() + 1).toString().padStart(2, '0');
  const d = date.getDate().toString().padStart(2, '0');
  const h = date.getHours().toString().padStart(2, '0');
  const min = date.getMinutes().toString().padStart(2, '0');
  return y + '-' + m + '-' + d + ' ' + h + ':' + min;
}

function formatDate(date) {
  if (!date) return '';
  if (typeof date === 'string') date = safeParseDate(date);
  const y = date.getFullYear();
  const m = (date.getMonth() + 1).toString().padStart(2, '0');
  const d = date.getDate().toString().padStart(2, '0');
  return y + '-' + m + '-' + d;
}

function timeAgo(dateStr) {
  if (!dateStr) return '';
  const now = new Date();
  const date = safeParseDate(dateStr);
  const diff = now - date;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return '刚刚';
  if (minutes < 60) return minutes + '分钟前';
  if (hours < 24) return hours + '小时前';
  if (days < 7) return days + '天前';
  if (days < 30) return Math.floor(days / 7) + '周前';
  return formatDate(date);
}

function formatDistance(km) {
  if (!km && km !== 0) return '';
  if (km < 1) return Math.round(km * 1000) + 'm';
  if (km < 100) return km.toFixed(1) + 'km';
  return Math.round(km) + 'km';
}

module.exports = { formatTime, formatDate, timeAgo, formatDistance };
