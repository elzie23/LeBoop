
import {
  generateKeyPair,
  exportPKCS8,
  exportSPKI
} from "jose";

const { publicKey, privateKey } =
  await generateKeyPair("EdDSA", {
    crv: "Ed25519",
    extractable: true
  });

const privatePem = await exportPKCS8(privateKey);
const publicPem = await exportSPKI(publicKey);

console.log("PRIVATE KEY:\n", privatePem);
console.log("PUBLIC KEY:\n", publicPem);
