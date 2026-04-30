const canonicalStatuses = {
  Concluido: "Concluido",
  "Conclu\u00eddo": "Concluido",
  "Em Desenvolvimento": "Em Desenvolvimento"
};

const allowedStatuses = Object.keys(canonicalStatuses);

function normalizeStatus(status) {
  if (typeof status !== "string") {
    return status;
  }

  return canonicalStatuses[status.trim()] || status;
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isValidEmail(value) {
  if (!isNonEmptyString(value)) {
    return false;
  }

  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function isValidUrl(value) {
  try {
    const parsedUrl = new URL(value);
    return parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:";
  } catch (error) {
    return false;
  }
}

module.exports = {
  allowedStatuses,
  canonicalStatuses,
  isNonEmptyString,
  isValidEmail,
  normalizeStatus,
  isValidUrl
};
