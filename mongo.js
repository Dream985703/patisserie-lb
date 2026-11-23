require('dotenv').config();
const { MongoClient } = require('mongodb');

const client = new MongoClient(process.env.MONGO_URI || 'mongodb://localhost:27017');
let collection;

async function getJournal() {
    if (!collection) {
        await client.connect();
        collection = client
            .db(process.env.MONGO_DB || 'patisserie_journal')
            .collection('commandes');
    }
    return collection;
}

module.exports = { getJournal };