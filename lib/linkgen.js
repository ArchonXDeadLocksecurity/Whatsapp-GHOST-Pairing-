// language: JavaScript, file: lib/linkgen.js
const { s } = require('./session');

function latestLink() {
  if (!s.payload) return null;
  return 'https://wa.me/settings/linked_devices#' + encodeURIComponent(s.payload);
}

function linkAgeMs() {
  return s.issuedAt ? Date.now() - s.issuedAt : null;
}

module.exports = { latestLink, linkAgeMs };
