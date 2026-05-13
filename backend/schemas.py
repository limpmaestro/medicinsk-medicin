from __future__ import annotations
from decimal import Decimal
from typing import Optional
from uuid import UUID
from datetime import datetime
from pydantic import BaseModel, ConfigDict
from models import EvidenceLevel, WarningSeverity


class ActiveCompoundOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    compound_name: str
    concentration_mg: Optional[Decimal]
    mechanism_of_action: Optional[str]


class HealthBenefitOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    benefit_description: str
    evidence_level: EvidenceLevel
    target_symptom: Optional[str]


class InteractionWarningOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    warning_description: str
    severity: WarningSeverity
    contraindicated_with: Optional[str]


class ScientificSourceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    pubmed_id: Optional[str]
    title: str
    authors: Optional[str]
    journal: Optional[str]
    publication_year: Optional[int]
    doi: Optional[str]


class ProductSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    name: str
    slug: str
    tagline: Optional[str]
    price: Decimal
    stock_count: int
    potency_percentage: Optional[Decimal]
    category: Optional[str]
    image_url: Optional[str]


class ProductDetail(ProductSummary):
    description: str
    dosage_instructions: Optional[str]
    compounds: list[ActiveCompoundOut] = []
    benefits: list[HealthBenefitOut] = []
    warnings: list[InteractionWarningOut] = []
    sources: list[ScientificSourceOut] = []


# ─── Checkout ────────────────────────────────────────────────────────────────

class CartItem(BaseModel):
    product_id: UUID
    quantity: int


class CheckoutRequest(BaseModel):
    items: list[CartItem]
    success_url: str
    cancel_url: str


class CheckoutResponse(BaseModel):
    session_url: str
    session_id: str
