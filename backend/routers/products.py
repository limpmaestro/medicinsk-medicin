from uuid import UUID
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, selectinload
from database import get_db
from models import Product, HealthBenefit
from schemas import ProductSummary, ProductDetail

router = APIRouter(prefix="/products", tags=["products"])


def _load_full(q):
    return q.options(
        selectinload(Product.compounds),
        selectinload(Product.benefits),
        selectinload(Product.warnings),
        selectinload(Product.sources),
    )


@router.get("", response_model=list[ProductSummary])
def list_products(
    category: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    q = db.query(Product).filter(Product.is_active == True)
    if category:
        q = q.filter(Product.category.ilike(f"%{category}%"))
    return q.order_by(Product.created_at.desc()).all()


@router.get("/search", response_model=list[ProductSummary])
def search_by_symptom(
    symptom: str = Query(..., min_length=2),
    db: Session = Depends(get_db),
):
    term = f"%{symptom.lower()}%"
    product_ids = (
        db.query(HealthBenefit.product_id)
        .filter(HealthBenefit.target_symptom.ilike(term))
        .distinct()
        .subquery()
    )
    return (
        db.query(Product)
        .filter(Product.id.in_(product_ids), Product.is_active == True)
        .all()
    )


@router.get("/{slug}", response_model=ProductDetail)
def get_product(slug: str, db: Session = Depends(get_db)):
    product = (
        _load_full(db.query(Product))
        .filter(Product.slug == slug, Product.is_active == True)
        .first()
    )
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product
