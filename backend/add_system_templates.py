import asyncio
import sys
import os
from datetime import datetime

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.core.database import connect_to_mongo, close_mongo_connection, db

SYSTEM_TEMPLATES = [
    {
        "user_id": "system",
        "title": "创意小说大纲",
        "description": "构思一个有冲突和反转的故事大纲，适合小说创作。",
        "template_type": "story",
        "content": "请帮我构思一个有冲突和反转的故事大纲。要求：\n1. 明确故事背景和主要人物。\n2. 设计三个关键的情节转折点。\n3. 结局要出人意料但合乎情理。",
        "tags": ["创意", "小说", "故事"],
        "is_shared": False,
        "shared_with": [],
        "is_public": True,
        "is_system": True,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    },
    {
        "user_id": "system",
        "title": "正式文章初稿",
        "description": "生成一篇结构完整、语言自然的正式文章初稿。",
        "template_type": "article",
        "content": "请帮我生成一篇结构完整、语言自然的文章初稿。要求：\n1. 明确文章的主题是：[输入你的主题]\n2. 包含引言、正文（分为3个子论点）和结论。\n3. 语言风格要求正式、专业。",
        "tags": ["文章", "正式", "初稿"],
        "is_shared": False,
        "shared_with": [],
        "is_public": True,
        "is_system": True,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    },
    {
        "user_id": "system",
        "title": "产品营销文案",
        "description": "撰写一段吸引人的产品推广文案，突出核心卖点。",
        "template_type": "marketing",
        "content": "请帮我撰写一段产品推广文案。要求：\n1. 产品名称：[输入产品名称]\n2. 核心卖点：[输入1-3个核心卖点]\n3. 目标受众：[输入目标受众]\n4. 语气要求热情、有感染力，并包含明确的行动号召（Call to Action）。",
        "tags": ["营销", "文案", "商业"],
        "is_shared": False,
        "shared_with": [],
        "is_public": True,
        "is_system": True,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    },
    {
        "user_id": "system",
        "title": "商务邮件模板",
        "description": "撰写一封结构清晰、礼貌得体的商务邮件。",
        "template_type": "email",
        "content": "请帮我起草一封商务邮件。要求：\n1. 收件人：[输入收件人姓名/职位]\n2. 邮件目的：[说明发送此邮件的主要目的]\n3. 需要对方配合的事项：[列出需要对方处理的事项]\n4. 语气要礼貌、专业，格式规范。",
        "tags": ["邮件", "商务", "正式"],
        "is_shared": False,
        "shared_with": [],
        "is_public": True,
        "is_system": True,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    },
    {
        "user_id": "system",
        "title": "研究报告摘要",
        "description": "提炼研究报告的核心内容，生成简明扼要的摘要。",
        "template_type": "report",
        "content": "请根据以下提供的信息，帮我撰写一份研究报告的摘要。要求：\n1. 概括研究背景和目的。\n2. 简述主要研究方法和发现。\n3. 总结核心结论和建议。\n[在这里粘贴你的报告核心信息]",
        "tags": ["报告", "学术", "摘要"],
        "is_shared": False,
        "shared_with": [],
        "is_public": True,
        "is_system": True,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
]

def main():
    print("Connecting to database...")
    connect_to_mongo()
    
    collection = db.db.writing_templates
    
    # Optional: Clear existing system templates to avoid duplicates during testing
    # collection.delete_many({"is_system": True})
    
    print(f"Inserting {len(SYSTEM_TEMPLATES)} system templates...")
    for template in SYSTEM_TEMPLATES:
        # check if it exists by title to avoid duplicate
        existing = collection.find_one({"title": template["title"], "is_system": True})
        if not existing:
            collection.insert_one(template)
            print(f"Inserted: {template['title']}")
        else:
            print(f"Skipped (already exists): {template['title']}")
            
    print("Done.")
    close_mongo_connection()

if __name__ == "__main__":
    main()
