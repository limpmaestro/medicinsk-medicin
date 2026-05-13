import os
import stripe
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Product
from schemas import CheckoutRequest, CheckoutResponse

stripe.api_key = os.environ["STRIPE_SECRET_KEY"]

router = APIRouter(tags=["checkout"])


@router.post("/create-checkout-session", response_model=CheckoutResponse)
def create_checkout_session(body: CheckoutRequest, db: Session = Depends(get_db)):
    if not body.items:
        raise HTTPException(status_code=400, detail="Cart is empty")

    line_items = []
    for item in body.items:
        product = db.query(Product).filter(
            Product.id == item.product_id,
            Product.is_active == True,
        ).first()
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {item.product_id} not found")
        if product.stock_count < item.quantity:
            raise HTTPException(status_code=409, detail=f"Insufficient stock for {product.name}")

        if product.stripe_price_id:
            line_items.append({
                "price": product.stripe_price_id,
                "quantity": item.quantity,
            })
        else:
            line_items.append({
                "price_data": {
                    "currency": "sek",
                    "unit_amount": int(product.price * 100),
                    "product_data": {
                        "name": product.name,
                        "description": product.tagline or "",
                        "images": [product.image_url] if product.image_url else [],
                    },
                },
                "quantity": item.quantity,
            })

    session = stripe.checkout.Session.create(
        payment_method_types=["card"],
        line_items=line_items,
        mode="payment",
        success_url=body.success_url,
        cancel_url=body.cancel_url,
        shipping_address_collection={"allowed_countries": ["SE", "NO", "DK", "FI"]},
        metadata={"source": "medicinsk-medicin"},
    )

    return CheckoutResponse(session_url=session.url, session_id=session.id)
