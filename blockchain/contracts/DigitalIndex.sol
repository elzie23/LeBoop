
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract DigitalIndex {

    address public owner;

    struct Credential {
        bytes32 credentialHash;
        uint256 issuedAt;
        bool revoked;
        bool exists;
    }

    mapping(bytes32 => Credential) public credentials;

    event CredentialRegistered(
        bytes32 indexed credentialId,
        bytes32 credentialHash,
        uint256 issuedAt
    );

    event CredentialRevoked(
        bytes32 indexed credentialId,
        uint256 revokedAt
    );

    modifier onlyOwner() {
        require(msg.sender == owner, "Not authorized");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function registerCredential(
        bytes32 credentialId,
        bytes32 credentialHash
    ) external onlyOwner {

        require(!credentials[credentialId].exists,
            "Credential already exists");

        require(credentialHash != bytes32(0),
            "Invalid hash");

        credentials[credentialId] = Credential({
            credentialHash: credentialHash,
            issuedAt: block.timestamp,
            revoked: false,
            exists: true
        });

        emit CredentialRegistered(
            credentialId,
            credentialHash,
            block.timestamp
        );
    }

    function revokeCredential(
        bytes32 credentialId
    ) external onlyOwner {

        require(credentials[credentialId].exists,
            "Credential does not exist");

        require(!credentials[credentialId].revoked,
            "Already revoked");

        credentials[credentialId].revoked = true;

        emit CredentialRevoked(
            credentialId,
            block.timestamp
        );
    }

    function verifyCredential(
        bytes32 credentialId,
        bytes32 credentialHash
    ) external view returns (bool) {

        Credential memory credential = credentials[credentialId];

        return (
            credential.exists &&
            !credential.revoked &&
            credential.credentialHash == credentialHash
        );
    }
}
