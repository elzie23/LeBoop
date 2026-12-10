import { ethers } from "ethers";
import fs from "node:fs";
import path from "node:path";
import 'dotenv/config'

const artifactPath = path.resolve(
    process.cwd(),
    "../blockchain/artifacts/contracts/DigitalIndex.sol/DigitalIndex.json"
);

const artifact = JSON.parse(
    fs.readFileSync(artifactPath, "utf8")
);

const provider = new ethers.JsonRpcProvider(
    process.env.BLOCKCHAIN_RPC_URL
);

const wallet = new ethers.Wallet(
    process.env.BLOCKCHAIN_PRIVATE_KEY,
    provider
);

const contract = new ethers.Contract(
    process.env.BLOCKCHAIN_CONTRACT_ADDRESS,
    artifact.abi,
    wallet
);

// Generiranje jedinstvenog blockchain ID-a
function getCredentialId(id) {
    return ethers.keccak256(
        ethers.toUtf8Bytes(String(id))
    );
}

// Hash potpisanog JWT dokumenta
function getCredentialHash(credential) {
    return ethers.keccak256(
        ethers.toUtf8Bytes(credential)
    );
}

// Registracija potvrde
export async function registerOnBlockchain(id, credential) {

    const credentialId = getCredentialId(id);
    const credentialHash = getCredentialHash(credential);

    const tx = await contract.registerCredential(
        credentialId,
        credentialHash
    );

    const receipt = await tx.wait();

    return {
        transactionHash: receipt.hash,
        credentialId,
        credentialHash
    };
}

// Verifikacija potvrde
export async function verifyOnBlockchain(id, credential) {

    const credentialId = getCredentialId(id);
    const credentialHash = getCredentialHash(credential);

    return await contract.verifyCredential(
        credentialId,
        credentialHash
    );
}

// Opoziv potvrde
export async function revokeOnBlockchain(id) {

    const credentialId = getCredentialId(id);

    const tx = await contract.revokeCredential(
        credentialId
    );

    const receipt = await tx.wait();

    return receipt.hash;
}
