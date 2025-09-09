Srequire("dotenv").config();
const { Client, TopicCreateTransaction, PrivateKey } = require("@hashgraph/sdk");

async function main() {
  try {
    console.log("🔹 Starting topic creation script...");

    const accountId = process.env.HEDERA_ACCOUNT_ID;
    const privateKey = process.env.HEDERA_PRIVATE_KEY;

    if (!accountId || !privateKey) {
      throw new Error("Missing HEDERA_ACCOUNT_ID or HEDERA_PRIVATE_KEY in .env file");
    }

    // Connect to Hedera testnet
    const client = Client.forTestnet();
    client.setOperator(accountId, PrivateKey.fromString(privateKey));

    // Create a new topic
    const txResponse = await new TopicCreateTransaction()
      .setMaxTransactionFee(100000000) // 1 HBAR
      .execute(client);

    // Get the receipt
    const receipt = await txResponse.getReceipt(client);
    const topicId = receipt.topicId;

    console.log(`✅ Topic created successfully! Topic ID: ${topicId}`);
  } catch (err) {
    console.error("❌ Error creating topic:", err.toString());
  }
}

main();
