import sys
sys.path.insert(0, 'backend')

from app.core.database import db, connect_to_mongo
from bson import ObjectId

print("=== 设置管理员用户 ===")

connect_to_mongo()

username = "admin"
user = db.db.users.find_one({"username": username})

if user:
    print(f"找到用户: {username}")
    print(f"当前角色: {user.get('role', 'user')}")
    
    result = db.db.users.update_one(
        {"_id": user["_id"]},
        {"$set": {"role": "admin"}}
    )
    
    if result.modified_count > 0:
        print("✅ 用户角色已更新为管理员")
        
        updated_user = db.db.users.find_one({"_id": user["_id"]})
        print(f"新角色: {updated_user.get('role', 'user')}")
    else:
        print("❌ 更新失败")
else:
    print(f"❌ 未找到用户: {username}")

print("\n=== 完成 ===")