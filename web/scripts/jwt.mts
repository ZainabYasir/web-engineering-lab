import { createHmac, timingSafeEqual } from "node:crypto";

const secret = "lab-demo-secret-change-me";
const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
const header = encode({ alg: "HS256", typ: "JWT" });
const payload = encode({ sub: "student-1", role: "student", exp: Math.floor(Date.now() / 1000) + 60 });
const signingInput = `${header}.${payload}`;
const signature = createHmac("sha256", secret).update(signingInput).digest("base64url");
const token = `${signingInput}.${signature}`;

function verify(tokenToCheck: string) {
  const parts = tokenToCheck.split(".");
  if (parts.length !== 3) return false;
  const [tokenHeader, tokenPayload, tokenSignature] = parts;
  const expected = createHmac("sha256", secret).update(`${tokenHeader}.${tokenPayload}`).digest();
  const actual = Buffer.from(tokenSignature, "base64url");
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return false;
  try {
    const claims = JSON.parse(Buffer.from(tokenPayload, "base64url").toString()) as { exp?: number };
    return typeof claims.exp === "number" && claims.exp > Math.floor(Date.now() / 1000);
  } catch { return false; }
}

console.log("JWT:", token);
console.log("Valid token accepted:", verify(token));
console.log("Tampered token accepted:", verify(`${token.slice(0, -1)}${token.endsWith("a") ? "b" : "a"}`));
