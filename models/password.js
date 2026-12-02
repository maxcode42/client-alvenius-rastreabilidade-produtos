import bcryptjs from "bcryptjs";

function getNumberOfRounds() {
  const MIN_ROUNDS = 1;
  const ENVIRONMENT = process.env.NODE_ENV;

  if (ENVIRONMENT === "production") {
    const MAX_ROUNDS = Number(process.env.HASH_ROUNDS);

    if (
      !process.env.HASH_ROUNDS ||
      !Number.isInteger(MAX_ROUNDS) ||
      MAX_ROUNDS < 1
    ) {
      throw new Error(
        "HASH_ROUNDS inválido ou não configurado em ambiente de produção.",
      );
    }

    return MAX_ROUNDS;
  }

  return MIN_ROUNDS;
}

function addPepperPassword(password) {
  const pepper = process.env.HASH_PEPPER;

  if (
    process.env.NODE_ENV === "production" &&
    (!pepper || pepper.trim() === "")
  ) {
    throw new Error("HASH_PEPPER não configurado em ambiente de produção.");
  }

  if (!pepper) {
    return password;
  }

  return password.concat(pepper);
}

async function hash(password) {
  const rounds = getNumberOfRounds();
  const passwordWithPepper = addPepperPassword(password);

  const result = await bcryptjs.hash(passwordWithPepper, rounds);

  return result;
}

async function compare(providedPassword, storedPassword) {
  const passwordWithPepper = addPepperPassword(providedPassword);

  const result = await bcryptjs.compare(passwordWithPepper, storedPassword);

  return result;
}

const password = {
  compare,
  hash,
};

export default password;
