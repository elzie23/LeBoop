import { SignJWT, importPKCS8, importSPKI, jwtVerify } from 'jose';

const privateKeyPem = `-----BEGIN PRIVATE KEY-----
MC4CAQAwBQYDK2VwBCIEIE1ziyiT5TxHDTT1hITGewtTwP7P0hyFwOmQAHxB6UzZ
-----END PRIVATE KEY-----`
  .replace(/\\n/g, "\n");

const publicKeyPem = `-----BEGIN PUBLIC KEY-----
MCowBQYDK2VwAyEAQMMv9Qchgt4ikf/frWfROlzMlmuRCdZyiycI2ODA7ak=
-----END PUBLIC KEY-----`
  .replace(/\\n/g, "\n");

// Ključeve učitavamo jednom pri pokretanju aplikacije
const privateKeyPromise = importPKCS8(
  privateKeyPem,
  "EdDSA"
);

const publicKeyPromise = importSPKI(
  publicKeyPem,
  "EdDSA"
);

// Potpisivanje potvrde

export async function signCredential(result) {
    const privateKey = await privateKeyPromise;

    const payload = {
        credentialId: String(result.id),
        studentId: String(result.student_id),
        courseId: String(result.course_id),
        issuer: String(result.issuer),
        grade: Number(result.grade),
        examDate: result.passed_at
    };

    return await new SignJWT(payload)
        .setProtectedHeader({
            alg: 'EdDSA',
            typ: 'JWT',
            kid: 'sum-demo-2026'
        })
        .setIssuer('urn:sum:demo')
        .setIssuedAt()
        .setJti(String(result.id))
        .sign(privateKey);
}


// Provjera potvrde
export async function verifyCredential(token) {
  const publicKey = await publicKeyPromise;

  const { payload, protectedHeader } = await jwtVerify(
    token,
    publicKey,
    {
      algorithms: ["EdDSA"],
      issuer: "urn:sum:demo"
    }
  );

  if (protectedHeader.kid !== "sum-demo-2026") {
    throw new Error("Unknown signing key");
  }

  return payload;
}
