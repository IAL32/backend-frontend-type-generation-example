import asyncio
import yaml
from fastapi import APIRouter, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.openapi.utils import get_openapi
from pydantic import BaseModel, Field


class ExampleInputModel(BaseModel):
    name: str = Field(default=None, title="The description of the item", max_length=300)
    age: int = Field(default=None, title="The description of the item", ge=0)


class ExampleOutputModel(BaseModel):
    """
    This is a custom output model.
    """

    id: int
    name: str = Field(default=None, title="The description of the item", max_length=300)
    age: int = Field(default=None, title="The description of the item", ge=0)


class ExampleListPersons(BaseModel):
    items: list[ExampleOutputModel]


def _generate_persons(count: int) -> list[ExampleOutputModel]:
    persons = []
    for i in range(count):
        persons.append(
            ExampleOutputModel(
                id=i + 1,
                name=f"Person {i + 1}",
                age=i + 1,
            )
        )
    return persons


app = FastAPI()
router = APIRouter(prefix="/api")
totally_safe_in_memory_db = {"persons": _generate_persons(3)}


@router.get("", operation_id="list-persons")
async def list_persons() -> ExampleListPersons:
    # simulate network delay
    await asyncio.sleep(2)
    return ExampleListPersons(items=totally_safe_in_memory_db["persons"])


@router.get("/{person_id}", operation_id="get-person")
async def get_person(person_id: int) -> ExampleOutputModel:
    # simulate network delay
    await asyncio.sleep(2)
    # find in db
    for person in totally_safe_in_memory_db["persons"]:
        if person.id == person_id:
            return person
    raise HTTPException(status_code=404, detail="Person not found")


@router.post("/create", operation_id="create-person")
async def create_person(input_model: ExampleInputModel) -> ExampleOutputModel:
    # simulate network delay
    await asyncio.sleep(2)
    new_person = ExampleOutputModel(
        id=len(totally_safe_in_memory_db["persons"]) + 1,
        name=input_model.name,
        age=input_model.age,
    )
    totally_safe_in_memory_db["persons"] += [new_person]
    return new_person


app.include_router(router)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


if __name__ == "__main__":
    # Generate openapi.yaml
    openapi_schema = get_openapi(
        title="My API",
        version="1.0.0",
        summary="This is a very custom OpenAPI schema",
        description="Here's a longer description of the custom **OpenAPI** schema",
        routes=app.routes,
    )
    app.openapi_schema = openapi_schema
    with open("openapi.yaml", "w") as f:
        yaml.dump(app.openapi_schema, f)
    print("Generated openapi.yaml")
