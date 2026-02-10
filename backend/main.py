import yaml
from fastapi import APIRouter, FastAPI
from fastapi.openapi.utils import get_openapi
from pydantic import BaseModel, Field

app = FastAPI()
router = APIRouter(prefix="/api")


class ExampleInputModel(BaseModel):
    name: str = Field(default=None, title="The description of the item", max_length=300)
    age: int = Field(default=None, title="The description of the item", ge=0)


class ExampleOutputModel(BaseModel):
    """
    This is a custom output model.
    """

    name: str = Field(default=None, title="The description of the item", max_length=300)
    age: int = Field(default=None, title="The description of the item", ge=0)


@router.get("/{some-named-parameter}", operation_id="get-item")
async def root(some_named_parameter: int) -> ExampleOutputModel:
    return ExampleOutputModel(name="John", age=30)


@router.post("/create", operation_id="create-item")
async def post(input_model: ExampleInputModel) -> ExampleOutputModel:
    return ExampleOutputModel(name=input_model.name, age=input_model.age)


app.include_router(router)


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
