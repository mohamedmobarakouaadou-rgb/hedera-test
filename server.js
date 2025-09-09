const express = require("express");
const bodyParser = require("body-parser");
const {
    Client,
    TopicCreateTransaction,
    TopicMessageSubmitTransaction,
    TopicMessageQuery
} = require("@hashgraph/sdk");
require("dotenv").config();

const app = express();
app.use(bodyParser.json());
// Hedera account credentials 
const operatorId = process.env.HEDERA_ACCOUNT_ID;
const operatorKey = process.env.HEDERA_PRIVATE_KEY;


// Connect to Hedera Testnet
const client = Client.forTestnet().setOperator(operatorId, operatorKey);

let topicId;

// Step 1: Create Topic only once
async function createTopic() {
    try {
        const tx = await new TopicCreateTransaction().execute(client);
        const receipt = await tx.getReceipt(client);
        topicId = receipt.topicId.toString();
        console.log("Topic created with ID:", topicId);

        // Start listening after topic creation
        listenToMessages(topicId);
    } catch (err) {
        console.error("Error creating topic:", err);
    }
}

// Step 2: Send message endpoint
app.post("/send", async (req, res) => {
    try {
        if (!topicId) return res.status(500).send("Topic not ready yet");

        const message = req.body.message;
        console.log("Received message:", message);

        const tx = await new TopicMessageSubmitTransaction()
            .setTopicId(topicId)
            .setMessage(message)
            .execute(client);

        await tx.getReceipt(client);
        console.log("Message sent to Hedera:", message);

        res.send("Message sent to Hedera successfully!");
    } catch (err) {
        console.error("Error sending message:", err);
        res.status(500).send("Error sending message");
    }
});

// Step 3: Listen for messages
function listenToMessages(topicId) {
    new TopicMessageQuery()
        .setTopicId(topicId)
        .subscribe(client, null, (msg) => {
            console.log("Message from Hedera:", Buffer.from(msg.contents, "utf8").toString());
        });
}

// Step 4: Start server
app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
    createTopic(); // Create topic at startup
});
