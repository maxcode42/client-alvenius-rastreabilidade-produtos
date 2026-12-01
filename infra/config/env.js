function isTestEnvironment() {
  //return !process.env.JEST_WORKER_ID || process.env.NODE_ENV === "test";
  return process.env.JEST_WORKER_ID || process.env.NODE_ENV === "test";
}

function parseBaseURLs(rawValue) {
  if (!rawValue) {
    return [];
  }

  return String(rawValue)
    .split(",")
    .map((url) => url.trim().replace(/\/+$/, ""))
    .filter(Boolean);
}

function getProtheusBaseURLs() {
  const isTest = isTestEnvironment();
  const rawURLs = isTest
    ? process.env.API_TEST_PROTHEUS_BASE_URL ||
      process.env.API_PROTHEUS_BASE_URL
    : process.env.API_PROTHEUS_BASE_URL;

  return parseBaseURLs(rawURLs);
}

function getProtheusBaseURL() {
  return getProtheusBaseURLs()[0];
}

module.exports = {
  getProtheusBaseURL,
  getProtheusBaseURLs,
  isTestEnvironment,
};
