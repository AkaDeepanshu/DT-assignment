import {MongoClient} from 'mongodb'
import dotenv from 'dotenv';

dotenv.config();

const client = new MongoClient(process.env.MONGODB_URI);

let db, eventCollection;

async function connectDB(){
    await client.connect();
    db=client.db('db');
    eventCollection = db.collection('events');
}

export {connectDB , eventCollection};