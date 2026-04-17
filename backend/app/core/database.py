from pymongo import MongoClient
from app.core.config import settings


class Database:
    client: MongoClient = None
    db = None


db = Database()


def connect_to_mongo():
    db.client = MongoClient(settings.MONGODB_URL)
    db.db = db.client[settings.DATABASE_NAME]
    print(f"Connected to MongoDB: {settings.DATABASE_NAME}")


def close_mongo_connection():
    if db.client:
        db.client.close()
        print("Closed MongoDB connection")