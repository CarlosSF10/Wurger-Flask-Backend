from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from src.models.entities import RolUsuario, EstadoGeneral

# Lo que recibimos del Frontend (Request Body)
class UsuarioCreateSchema(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6)
    rol: RolUsuario
    estado: EstadoGeneral = EstadoGeneral.Activo

# Lo que enviamos al Frontend (Response Body) - SIN PASSWORD
class UsuarioResponseSchema(BaseModel):
    id: int
    email: str
    rol: RolUsuario
    estado: EstadoGeneral

    class Config:
        from_attributes = True # Esto permite mapear desde el modelo de la DB