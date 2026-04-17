from typing import List, Optional, AsyncGenerator
from datetime import datetime
from bson import ObjectId
from app.models.schemas import BookCreate, BookResponse, ChapterCreate, ChapterResponse, ChapterUpdate
from app.core.database import db
from app.services.langchain_service import langchain_service
from app.services.user_settings_service import user_settings_service
from app.services.language_style_service import language_style_service


class BookService:
    async def create_book(self, user_id: str, book_data: BookCreate) -> BookResponse:
        book = {
            "title": book_data.title,
            "description": book_data.description,
            "user_id": user_id,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        result = db.db.books.insert_one(book)
        book["id"] = str(result.inserted_id)
        return BookResponse(
            id=book["id"],
            title=book["title"],
            description=book["description"],
            user_id=book["user_id"],
            created_at=book["created_at"],
            updated_at=book["updated_at"]
        )

    async def get_user_books(self, user_id: str, skip: int = 0, limit: int = 50) -> List[BookResponse]:
        books = list(db.db.books.find({"user_id": user_id}).skip(skip).limit(limit).sort("created_at", -1))
        return [
            BookResponse(
                id=str(book["_id"]),
                title=book["title"],
                description=book.get("description"),
                user_id=book["user_id"],
                created_at=book["created_at"],
                updated_at=book["updated_at"]
            )
            for book in books
        ]

    async def get_book(self, book_id: str, user_id: str) -> Optional[BookResponse]:
        book = db.db.books.find_one({"_id": ObjectId(book_id), "user_id": user_id})
        if not book:
            return None
        return BookResponse(
            id=str(book["_id"]),
            title=book["title"],
            description=book.get("description"),
            user_id=book["user_id"],
            created_at=book["created_at"],
            updated_at=book["updated_at"]
        )

    async def get_book_public(self, book_id: str) -> Optional[BookResponse]:
        book = db.db.books.find_one({"_id": ObjectId(book_id)})
        if not book:
            return None
        return BookResponse(
            id=str(book["_id"]),
            title=book["title"],
            description=book.get("description"),
            user_id=book["user_id"],
            created_at=book["created_at"],
            updated_at=book["updated_at"]
        )

    async def update_book(self, book_id: str, user_id: str, book_data: BookCreate) -> Optional[BookResponse]:
        result = db.db.books.update_one(
            {"_id": ObjectId(book_id), "user_id": user_id},
            {"$set": {
                "title": book_data.title,
                "description": book_data.description,
                "updated_at": datetime.utcnow()
            }}
        )
        if result.matched_count == 0:
            return None
        return await self.get_book(book_id, user_id)

    async def delete_book(self, book_id: str, user_id: str) -> bool:
        result = db.db.books.delete_one({"_id": ObjectId(book_id), "user_id": user_id})
        return result.deleted_count > 0

    async def get_books_by_ids(self, book_ids: List[str]) -> List[BookResponse]:
        valid_book_ids = []
        for bid in book_ids:
            try:
                ObjectId(bid)
                valid_book_ids.append(bid)
            except:
                continue
        
        if not valid_book_ids:
            return []
        
        books = list(db.db.books.find({"_id": {"$in": [ObjectId(bid) for bid in valid_book_ids]}}))
        return [
            BookResponse(
                id=str(book["_id"]),
                title=book["title"],
                description=book.get("description"),
                user_id=book["user_id"],
                created_at=book["created_at"],
                updated_at=book.get("updated_at", book["created_at"])
            )
            for book in books
        ]


class ChapterService:
    async def create_chapter(self, book_id: str, user_id: str, chapter_data: ChapterCreate) -> ChapterResponse:
        max_order_doc = db.db.chapters.find_one(
            {"book_id": book_id},
            projection={"order": 1},
            sort=[("order", -1)]
        )
        next_order = (max_order_doc["order"] + 1) if max_order_doc else 1
        
        chapter = {
            "title": chapter_data.title,
            "content": chapter_data.content or "",
            "book_id": book_id,
            "user_id": user_id,
            "order": next_order,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        result = db.db.chapters.insert_one(chapter)
        chapter["id"] = str(result.inserted_id)
        return ChapterResponse(
            id=chapter["id"],
            title=chapter["title"],
            content=chapter["content"],
            book_id=chapter["book_id"],
            user_id=chapter["user_id"],
            order=chapter["order"],
            created_at=chapter["created_at"],
            updated_at=chapter["updated_at"]
        )

    async def get_book_chapters(self, book_id: str, user_id: str, skip: int = 0, limit: int = 50) -> List[ChapterResponse]:
        chapters = list(db.db.chapters.find({"book_id": book_id, "user_id": user_id})
                       .skip(skip).limit(limit).sort("order", 1))
        return [
            ChapterResponse(
                id=str(chapter["_id"]),
                title=chapter["title"],
                content=chapter.get("content"),
                book_id=chapter["book_id"],
                user_id=chapter["user_id"],
                order=chapter["order"],
                created_at=chapter["created_at"],
                updated_at=chapter["updated_at"]
            )
            for chapter in chapters
        ]

    async def get_public_book_chapters(self, book_id: str, skip: int = 0, limit: int = 50) -> List[ChapterResponse]:
        chapters = list(db.db.chapters.find({"book_id": book_id})
                       .skip(skip).limit(limit).sort("order", 1))
        return [
            ChapterResponse(
                id=str(chapter["_id"]),
                title=chapter["title"],
                content=chapter.get("content"),
                book_id=chapter["book_id"],
                user_id=chapter["user_id"],
                order=chapter["order"],
                created_at=chapter["created_at"],
                updated_at=chapter["updated_at"]
            )
            for chapter in chapters
        ]

    async def get_chapter(self, book_id: str, chapter_id: str, user_id: str) -> Optional[ChapterResponse]:
        chapter = db.db.chapters.find_one({"_id": ObjectId(chapter_id), "book_id": book_id, "user_id": user_id})
        if not chapter:
            return None
        return ChapterResponse(
            id=str(chapter["_id"]),
            title=chapter["title"],
            content=chapter.get("content"),
            book_id=chapter["book_id"],
            user_id=chapter["user_id"],
            order=chapter["order"],
            created_at=chapter["created_at"],
            updated_at=chapter["updated_at"]
        )

    async def get_public_chapter(self, book_id: str, chapter_id: str) -> Optional[ChapterResponse]:
        chapter = db.db.chapters.find_one({"_id": ObjectId(chapter_id), "book_id": book_id})
        if not chapter:
            return None
        return ChapterResponse(
            id=str(chapter["_id"]),
            title=chapter["title"],
            content=chapter.get("content"),
            book_id=chapter["book_id"],
            user_id=chapter["user_id"],
            order=chapter["order"],
            created_at=chapter["created_at"],
            updated_at=chapter["updated_at"]
        )

    async def update_chapter(self, book_id: str, chapter_id: str, user_id: str, chapter_data: ChapterUpdate) -> Optional[ChapterResponse]:
        update_data = {"updated_at": datetime.utcnow()}
        if chapter_data.title is not None:
            update_data["title"] = chapter_data.title
        if chapter_data.content is not None:
            update_data["content"] = chapter_data.content
        
        result = db.db.chapters.update_one(
            {"_id": ObjectId(chapter_id), "book_id": book_id, "user_id": user_id},
            {"$set": update_data}
        )
        if result.matched_count == 0:
            return None
        return await self.get_chapter(book_id, chapter_id, user_id)

    async def delete_chapter(self, chapter_id: str, user_id: str) -> bool:
        result = db.db.chapters.delete_one({"_id": ObjectId(chapter_id), "user_id": user_id})
        return result.deleted_count > 0

    async def generate_content_stream(self, book_id: str, chapter_id: str, user_id: str, prompt: Optional[str] = None) -> AsyncGenerator[str, None]:
        chapter = db.db.chapters.find_one({"_id": ObjectId(chapter_id), "book_id": book_id, "user_id": user_id})
        if not chapter:
            raise Exception("Chapter not found")
        
        writing_style = await user_settings_service.get_writing_style(user_id)
        style_prompt = await language_style_service.get_style_prompt(writing_style.language_style, user_id)
        prompt_text = prompt or f"请为章节 '{chapter['title']}' 生成内容"
        
        full_content = ""
        try:
            async for chunk in langchain_service.generate_text_stream(
                prompt=prompt_text,
                mode="generate",
                max_tokens=writing_style.max_length,
                style_prompt=style_prompt,
                output_format=writing_style.output_format,
                creativity=writing_style.creativity
            ):
                full_content += chunk
                yield chunk
        except Exception as e:
            yield f"\n\nAI 生成失败: {str(e)}"
            return
        
        db.db.chapters.update_one(
            {"_id": ObjectId(chapter_id)},
            {"$set": {
                "content": full_content,
                "updated_at": datetime.utcnow()
            }}
        )

    async def polish_content_stream(self, book_id: str, chapter_id: str, user_id: str, prompt: Optional[str] = None) -> AsyncGenerator[str, None]:
        chapter = db.db.chapters.find_one({"_id": ObjectId(chapter_id), "book_id": book_id, "user_id": user_id})
        if not chapter or not chapter.get("content"):
            raise Exception("Chapter not found or has no content")
        
        writing_style = await user_settings_service.get_writing_style(user_id)
        style_prompt = await language_style_service.get_style_prompt(writing_style.language_style, user_id)
        prompt_text = prompt or f"请润色以下内容：\n\n{chapter['content']}"
        
        full_content = ""
        try:
            async for chunk in langchain_service.generate_text_stream(
                prompt=prompt_text,
                mode="polish",
                max_tokens=writing_style.max_length,
                style_prompt=style_prompt,
                output_format=writing_style.output_format,
                creativity=writing_style.creativity
            ):
                full_content += chunk
                yield chunk
        except Exception as e:
            yield chapter["content"]
            return
        
        db.db.chapters.update_one(
            {"_id": ObjectId(chapter_id)},
            {"$set": {
                "content": full_content,
                "updated_at": datetime.utcnow()
            }}
        )

    async def continue_content_stream(self, book_id: str, chapter_id: str, user_id: str, prompt: Optional[str] = None) -> AsyncGenerator[str, None]:
        chapter = db.db.chapters.find_one({"_id": ObjectId(chapter_id), "book_id": book_id, "user_id": user_id})
        if not chapter or not chapter.get("content"):
            raise Exception("Chapter not found or has no content")
        
        writing_style = await user_settings_service.get_writing_style(user_id)
        style_prompt = await language_style_service.get_style_prompt(writing_style.language_style, user_id)
        prompt_text = prompt or f"请续写以下内容：\n\n{chapter['content']}"
        
        full_content = ""
        try:
            async for chunk in langchain_service.generate_text_stream(
                prompt=prompt_text,
                mode="continue",
                max_tokens=writing_style.auto_continue_length if writing_style.auto_continue else 500,
                style_prompt=style_prompt,
                output_format=writing_style.output_format,
                creativity=writing_style.creativity
            ):
                full_content += chunk
                yield chunk
        except Exception as e:
            yield ""
            return
        
        db.db.chapters.update_one(
            {"_id": ObjectId(chapter_id)},
            {"$set": {
                "content": chapter["content"] + full_content,
                "updated_at": datetime.utcnow()
            }}
        )


book_service = BookService()
chapter_service = ChapterService()
