from __future__ import annotations

from pydantic import Field

from app.schemas.common import APIModel


class CategoryOut(APIModel):
    id: str
    uuid: str | None = None
    label: str
    name: str = ""
    plural: str = ""
    icon: str = "home"
    description: str = ""
    count: int = 0


class CategoryCreateIn(APIModel):
    label: str = Field(default="", max_length=80)
    name: str = Field(default="", max_length=80)
    plural: str = Field(default="", max_length=80)
    icon: str = Field(default="home", max_length=40)
    description: str = Field(default="", max_length=255)


class CategoryUpdateIn(APIModel):
    label: str | None = Field(default=None, max_length=80)
    name: str | None = Field(default=None, max_length=80)
    plural: str | None = Field(default=None, max_length=80)
    icon: str | None = Field(default=None, max_length=40)
    description: str | None = Field(default=None, max_length=255)
    is_active: bool | None = None


class CityOut(APIModel):
    id: str
    uuid: str | None = None
    name: str
    region: str = "Maroc"
    image: str = ""
    listings: int = 0
    districts: list[str] = Field(default_factory=list)
    count: int = 0


class CityCreateIn(APIModel):
    name: str = Field(min_length=2, max_length=80)
    region: str = Field(default="Maroc", max_length=120)
    image: str = Field(default="", max_length=500)
    districts: list[str] | str = Field(default_factory=list)


class CityUpdateIn(APIModel):
    name: str | None = Field(default=None, min_length=2, max_length=80)
    region: str | None = Field(default=None, max_length=120)
    image: str | None = Field(default=None, max_length=500)
    districts: list[str] | str | None = None
    is_active: bool | None = None
