from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app.models.models import ExaminationBlock, Room, SeatAllotment, User
from app.schemas.schemas import (
    BlockCreate, BlockUpdate, BlockResponse,
    RoomCreate, RoomUpdate, RoomResponse
)
from app.routers.auth import require_admin

router = APIRouter(tags=["Block & Room Management"])

# --- EXAMINATION BLOCKS ---

@router.post("/blocks/", response_model=BlockResponse, status_code=status.HTTP_201_CREATED)
def create_block(data: BlockCreate, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    """Admin-only: Add a new Examination Block (e.g. 'SVB Block')."""
    cleaned_name = data.name.strip()
    existing = db.query(ExaminationBlock).filter(ExaminationBlock.name.ilike(cleaned_name)).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Block '{cleaned_name}' already exists."
        )

    block = ExaminationBlock(name=cleaned_name, description=data.description)
    db.add(block)
    db.commit()
    db.refresh(block)

    return BlockResponse(
        id=block.id,
        name=block.name,
        description=block.description,
        created_at=block.created_at,
        room_count=0,
        total_capacity=0
    )


@router.get("/blocks/", response_model=List[BlockResponse])
def list_blocks(db: Session = Depends(get_db), _: User = Depends(require_admin)):
    """Admin-only: List all blocks with aggregate rooms and capacity."""
    blocks = db.query(ExaminationBlock).order_by(ExaminationBlock.name.asc()).all()
    results = []
    for b in blocks:
        rooms = b.rooms or []
        tot_cap = sum(r.total_benches * r.students_per_bench for r in rooms if r.is_active)
        results.append(BlockResponse(
            id=b.id,
            name=b.name,
            description=b.description,
            created_at=b.created_at,
            room_count=len(rooms),
            total_capacity=tot_cap
        ))
    return results


@router.put("/blocks/{block_id}", response_model=BlockResponse)
def update_block(block_id: int, data: BlockUpdate, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    """Admin-only: Update examination block name or description."""
    block = db.query(ExaminationBlock).filter(ExaminationBlock.id == block_id).first()
    if not block:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Block not found.")

    if data.name:
        block.name = data.name.strip()
    if data.description is not None:
        block.description = data.description

    db.commit()
    db.refresh(block)

    tot_cap = sum(r.total_benches * r.students_per_bench for r in (block.rooms or []) if r.is_active)
    return BlockResponse(
        id=block.id,
        name=block.name,
        description=block.description,
        created_at=block.created_at,
        room_count=len(block.rooms or []),
        total_capacity=tot_cap
    )


@router.delete("/blocks/{block_id}", status_code=status.HTTP_200_OK)
def delete_block(block_id: int, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    """Admin-only: Delete a block if it has no active allotments."""
    block = db.query(ExaminationBlock).filter(ExaminationBlock.id == block_id).first()
    if not block:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Block not found.")

    # Check if any room has seat allotments
    room_ids = [r.id for r in block.rooms]
    if room_ids:
        allotment_count = db.query(SeatAllotment).filter(SeatAllotment.room_id.in_(room_ids)).count()
        if allotment_count > 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Cannot delete block: {allotment_count} seat allotment records depend on rooms in this block. Delete or clear allotments first."
            )

    db.delete(block)
    db.commit()
    return {"message": f"Block '{block.name}' and its rooms removed successfully."}


# --- ROOMS ---

@router.post("/rooms/", response_model=RoomResponse, status_code=status.HTTP_201_CREATED)
def create_room(data: RoomCreate, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    """Admin-only: Add a room into a block."""
    block = db.query(ExaminationBlock).filter(ExaminationBlock.id == data.block_id).first()
    if not block:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Target Examination Block does not exist.")

    cleaned_room_no = data.room_number.strip()
    existing = db.query(Room).filter(Room.block_id == data.block_id, Room.room_number == cleaned_room_no).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Room '{cleaned_room_no}' already exists in block '{block.name}'."
        )

    capacity = data.total_benches * data.students_per_bench
    room = Room(
        block_id=data.block_id,
        room_number=cleaned_room_no,
        total_benches=data.total_benches,
        students_per_bench=data.students_per_bench,
        capacity=capacity,
        is_active=True
    )
    db.add(room)
    db.commit()
    db.refresh(room)

    return RoomResponse(
        id=room.id,
        block_id=room.block_id,
        block_name=block.name,
        room_number=room.room_number,
        total_benches=room.total_benches,
        students_per_bench=room.students_per_bench,
        capacity=room.capacity,
        is_active=room.is_active,
        created_at=room.created_at
    )


@router.get("/rooms/", response_model=List[RoomResponse])
def list_rooms(
    block_id: Optional[int] = Query(None, description="Filter rooms by block ID"),
    db: Session = Depends(get_db),
    _: User = Depends(require_admin)
):
    """Admin-only: List all rooms with block name and seating stats."""
    query = db.query(Room).join(ExaminationBlock)
    if block_id:
        query = query.filter(Room.block_id == block_id)

    rooms = query.order_by(ExaminationBlock.name.asc(), Room.room_number.asc()).all()
    results = []
    for r in rooms:
        results.append(RoomResponse(
            id=r.id,
            block_id=r.block_id,
            block_name=r.block.name if r.block else "Unknown",
            room_number=r.room_number,
            total_benches=r.total_benches,
            students_per_bench=r.students_per_bench,
            capacity=r.total_benches * r.students_per_bench,
            is_active=r.is_active,
            created_at=r.created_at
        ))
    return results


@router.put("/rooms/{room_id}", response_model=RoomResponse)
def update_room(room_id: int, data: RoomUpdate, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    """Admin-only: Edit room number, bench count, capacity, or status."""
    room = db.query(Room).filter(Room.id == room_id).first()
    if not room:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Room not found.")

    if data.room_number is not None:
        room.room_number = data.room_number.strip()
    if data.total_benches is not None:
        room.total_benches = data.total_benches
    if data.students_per_bench is not None:
        room.students_per_bench = data.students_per_bench
    if data.is_active is not None:
        room.is_active = data.is_active

    room.capacity = room.total_benches * room.students_per_bench
    db.commit()
    db.refresh(room)

    return RoomResponse(
        id=room.id,
        block_id=room.block_id,
        block_name=room.block.name if room.block else "Unknown",
        room_number=room.room_number,
        total_benches=room.total_benches,
        students_per_bench=room.students_per_bench,
        capacity=room.capacity,
        is_active=room.is_active,
        created_at=room.created_at
    )


@router.delete("/rooms/{room_id}", status_code=status.HTTP_200_OK)
def delete_room(room_id: int, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    """Admin-only: Delete room if no active seat allotments."""
    room = db.query(Room).filter(Room.id == room_id).first()
    if not room:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Room not found.")

    allotment_count = db.query(SeatAllotment).filter(SeatAllotment.room_id == room_id).count()
    if allotment_count > 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot delete room: {allotment_count} student seat allotments currently exist in this room. Clear allotments first."
        )

    db.delete(room)
    db.commit()
    return {"message": f"Room '{room.room_number}' removed successfully."}
