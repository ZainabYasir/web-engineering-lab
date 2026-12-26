import { createHmac, timingSafeEqual } from "node:crypto";

const SECRET = "lab-only-secret";
const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
const decode = (part: string) => JSON.parse(Buffer.from(part, "base64url").toString()) as Record<string, unknown>;
const sign = (data: string) => createHmac("sha256", SECRET).update(data).digest("base64url");

function createJwt(payload: object) {
  const body = `${encode({ alg: "HS256", typ: "JWT" })}.${encode(payload)}`;
  return `${body}.${sign(body)}`;
}

function verifyJwt(token: string) {
  const [header, payload, signature, extra] = token.split(".");
  if (!header || !payload || !signature || extra !== undefined) return "rejected: malformed token";
  const expected = Buffer.from(sign(`${header}.${payload}`), "base64url");
  const actual = Buffer.from(signature, "base64url");
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return "rejected: bad signature";
  try {
    const claims = decode(payload);
    if (typeof claims.exp !== "number" || claims.exp < Date.now() / 1000) return "rejected: expired";
    return "accepted";
  } catch {
    return "rejected: invalid payload";
  }
}

const now = Math.floor(Date.now() / 1000);
const token = createJwt({ sub: 1, role: "student", exp: now + 3600 });
const [header, payload, signature] = token.split(".");
const forged = `${header}.${encode({ sub: 1, role: "admin", exp: now + 3600 })}.${signature}`;
console.log("Token:", token);
console.log("Anyone can read the payload:", decode(payload));
console.log("Original token:", verifyJwt(token));
console.log("Role changed to admin:", verifyJwt(forged));
console.log("Old token:", verifyJwt(createJwt({ sub: 1, role: "student", exp: now - 60 })));
