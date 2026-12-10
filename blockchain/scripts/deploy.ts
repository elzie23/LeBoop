
import { network } from "hardhat";

async function main() {

    const { ethers } = await network.connect();

    const contract = await ethers.deployContract(
        "DigitalIndex"
    );

    await contract.waitForDeployment();

    const address = await contract.getAddress();

    console.log("DigitalIndex deployed!");
    console.log("Contract address:", address);

    console.log(
        "Owner:",
        await contract.owner()
    );
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
