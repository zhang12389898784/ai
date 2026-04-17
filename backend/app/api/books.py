from fastapi import APIRouter, Depends, HTTPException, Query
from typing import List
from fastapi.responses import StreamingResponse
from app.models.schemas import BookCreate, BookResponse, ChapterCreate, ChapterResponse, ChapterUpdate
from app.services.book_service import book_service, chapter_service
from app.api.auth import get_current_active_user

router = APIRouter()


@router.post("/books", response_model=BookResponse)
async def create_book(
    book_data: BookCreate,
    current_user: dict = Depends(get_current_active_user)
):
    book = await book_service.create_book(current_user["id"], book_data)
    return book


@router.get("/books", response_model=List[BookResponse])
async def get_books(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    current_user: dict = Depends(get_current_active_user)
):
    books = await book_service.get_user_books(current_user["id"], skip=skip, limit=limit)
    return books


@router.get("/books/{book_id}", response_model=BookResponse)
async def get_book(
    book_id: str,
    current_user: dict = Depends(get_current_active_user)
):
    book = await book_service.get_book(book_id, current_user["id"])
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    return book


@router.get("/books/public/{book_id}", response_model=BookResponse)
async def get_public_book(book_id: str):
    book = await book_service.get_book_public(book_id)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    return book


@router.get("/books/public/{book_id}/chapters", response_model=List[ChapterResponse])
async def get_public_book_chapters(
    book_id: str,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100)
):
    chapters = await chapter_service.get_public_book_chapters(book_id, skip=skip, limit=limit)
    return chapters


@router.get("/books/public/{book_id}/chapters/{chapter_id}", response_model=ChapterResponse)
async def get_public_chapter(book_id: str, chapter_id: str):
    chapter = await chapter_service.get_public_chapter(book_id, chapter_id)
    if not chapter:
        raise HTTPException(status_code=404, detail="Chapter not found")
    return chapter


@router.put("/books/{book_id}", response_model=BookResponse)
async def update_book(
    book_id: str,
    book_data: BookCreate,
    current_user: dict = Depends(get_current_active_user)
):
    book = await book_service.update_book(book_id, current_user["id"], book_data)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    return book


@router.delete("/books/{book_id}")
async def delete_book(
    book_id: str,
    current_user: dict = Depends(get_current_active_user)
):
    success = await book_service.delete_book(book_id, current_user["id"])
    if not success:
        raise HTTPException(status_code=404, detail="Book not found")
    return {"message": "Book deleted successfully"}


@router.post("/books/{book_id}/chapters", response_model=ChapterResponse)
async def create_chapter(
    book_id: str,
    chapter_data: ChapterCreate,
    current_user: dict = Depends(get_current_active_user)
):
    chapter = await chapter_service.create_chapter(book_id, current_user["id"], chapter_data)
    return chapter


@router.get("/books/{book_id}/chapters", response_model=List[ChapterResponse])
async def get_chapters(
    book_id: str,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    current_user: dict = Depends(get_current_active_user)
):
    chapters = await chapter_service.get_book_chapters(book_id, current_user["id"], skip=skip, limit=limit)
    return chapters


@router.get("/books/{book_id}/chapters/{chapter_id}", response_model=ChapterResponse)
async def get_chapter(
    book_id: str,
    chapter_id: str,
    current_user: dict = Depends(get_current_active_user)
):
    chapter = await chapter_service.get_chapter(book_id, chapter_id, current_user["id"])
    if not chapter:
        raise HTTPException(status_code=404, detail="Chapter not found")
    return chapter


@router.put("/books/{book_id}/chapters/{chapter_id}", response_model=ChapterResponse)
async def update_chapter(
    book_id: str,
    chapter_id: str,
    chapter_data: ChapterUpdate,
    current_user: dict = Depends(get_current_active_user)
):
    chapter = await chapter_service.update_chapter(book_id, chapter_id, current_user["id"], chapter_data)
    if not chapter:
        raise HTTPException(status_code=404, detail="Chapter not found")
    return chapter


@router.delete("/chapters/{chapter_id}")
async def delete_chapter(
    chapter_id: str,
    current_user: dict = Depends(get_current_active_user)
):
    success = await chapter_service.delete_chapter(chapter_id, current_user["id"])
    if not success:
        raise HTTPException(status_code=404, detail="Chapter not found")
    return {"message": "Chapter deleted successfully"}


async def stream_generator(generator):
    async for chunk in generator:
        yield chunk

@router.post("/books/{book_id}/chapters/{chapter_id}/generate")
async def generate_chapter_content(
    book_id: str,
    chapter_id: str,
    prompt: str = None,
    current_user: dict = Depends(get_current_active_user)
):
    try:
        generator = chapter_service.generate_content_stream(book_id, chapter_id, current_user["id"], prompt)
        return StreamingResponse(stream_generator(generator), media_type="text/event-stream")
    except Exception as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.post("/books/{book_id}/chapters/{chapter_id}/polish")
async def polish_chapter_content(
    book_id: str,
    chapter_id: str,
    prompt: str = None,
    current_user: dict = Depends(get_current_active_user)
):
    try:
        generator = chapter_service.polish_content_stream(book_id, chapter_id, current_user["id"], prompt)
        return StreamingResponse(stream_generator(generator), media_type="text/event-stream")
    except Exception as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.post("/books/{book_id}/chapters/{chapter_id}/continue")
async def continue_chapter_content(
    book_id: str,
    chapter_id: str,
    prompt: str = None,
    current_user: dict = Depends(get_current_active_user)
):
    try:
        generator = chapter_service.continue_content_stream(book_id, chapter_id, current_user["id"], prompt)
        return StreamingResponse(stream_generator(generator), media_type="text/event-stream")
    except Exception as e:
        raise HTTPException(status_code=404, detail=str(e))
