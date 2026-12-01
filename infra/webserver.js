function getOrigin() {
  if (["test", "development"].includes(process.env.NODE_ENV)) {
    return process.env.API_BASE_URL;
  }

  if (process.env.VERCEL_ENV === "preview") {
    return `https://${process.env.VERCEL_URL}`;
  }

  const API_BASE_URL_PRODUCTION =
    "https://client-alvenius-rastreabilidade-pro.vercel.app";

  return API_BASE_URL_PRODUCTION;
}

const webserver = {
  origin: getOrigin(),
};

export default webserver;
