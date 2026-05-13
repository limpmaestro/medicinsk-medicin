import uuid
import enum
from datetime import datetime
from sqlalchemy import (
    Column, String, Text, Numeric, Integer, Boolean,
    ForeignKey, Enum, SmallInteger, DateTime, func,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from database import Base


class EvidenceLevel(str, enum.Enum):
    Clinical = "Clinical"
    Traditional = "Traditional"
    Emerging = "Emerging"


class WarningSeverity(str, enum.Enum):
    Low = "Low"
    Moderate = "Moderate"
    High = "High"


class Product(Base):
    __tablename__ = "products"

    id                  = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name                = Column(String(255), nullable=False)
    slug                = Column(String(255), nullable=False, unique=True)
    tagline             = Column(String(512))
    description         = Column(Text, nullable=False)
    price               = Column(Numeric(10, 2), nullable=False)
    stock_count         = Column(Integer, nullable=False, default=0)
    potency_percentage  = Column(Numeric(5, 2))
    dosage_instructions = Column(Text)
    image_url           = Column(String(1024))
    category            = Column(String(128))
    stripe_price_id     = Column(String(255))
    is_active           = Column(Boolean, nullable=False, default=True)
    created_at          = Column(DateTime(timezone=True), server_default=func.now())
    updated_at          = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    compounds           = relationship("ActiveCompound", back_populates="product", cascade="all, delete-orphan")
    benefits            = relationship("HealthBenefit", back_populates="product", cascade="all, delete-orphan")
    warnings            = relationship("InteractionWarning", back_populates="product", cascade="all, delete-orphan")
    sources             = relationship("ScientificSource", back_populates="product", cascade="all, delete-orphan")


class ActiveCompound(Base):
    __tablename__ = "active_compounds"

    id                  = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    product_id          = Column(UUID(as_uuid=True), ForeignKey("products.id", ondelete="CASCADE"), nullable=False)
    compound_name       = Column(String(255), nullable=False)
    concentration_mg    = Column(Numeric(10, 3))
    mechanism_of_action = Column(Text)
    created_at          = Column(DateTime(timezone=True), server_default=func.now())

    product             = relationship("Product", back_populates="compounds")


class HealthBenefit(Base):
    __tablename__ = "health_benefits"

    id                  = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    product_id          = Column(UUID(as_uuid=True), ForeignKey("products.id", ondelete="CASCADE"), nullable=False)
    benefit_description = Column(Text, nullable=False)
    evidence_level      = Column(Enum(EvidenceLevel), nullable=False, default=EvidenceLevel.Emerging)
    target_symptom      = Column(String(255))
    created_at          = Column(DateTime(timezone=True), server_default=func.now())

    product             = relationship("Product", back_populates="benefits")


class InteractionWarning(Base):
    __tablename__ = "interaction_warnings"

    id                      = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    product_id              = Column(UUID(as_uuid=True), ForeignKey("products.id", ondelete="CASCADE"), nullable=False)
    warning_description     = Column(Text, nullable=False)
    severity                = Column(Enum(WarningSeverity), nullable=False, default=WarningSeverity.Low)
    contraindicated_with    = Column(String(255))
    created_at              = Column(DateTime(timezone=True), server_default=func.now())

    product                 = relationship("Product", back_populates="warnings")


class ScientificSource(Base):
    __tablename__ = "scientific_sources"

    id                  = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    product_id          = Column(UUID(as_uuid=True), ForeignKey("products.id", ondelete="CASCADE"), nullable=False)
    pubmed_id           = Column(String(32))
    title               = Column(Text, nullable=False)
    authors             = Column(Text)
    journal             = Column(String(255))
    publication_year    = Column(SmallInteger)
    doi                 = Column(String(255))
    created_at          = Column(DateTime(timezone=True), server_default=func.now())

    product             = relationship("Product", back_populates="sources")
