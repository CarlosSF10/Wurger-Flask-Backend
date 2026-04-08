from flask_sqlalchemy import SQLAlchemy
from sqlalchemy.orm import DeclarativeBase

class Base(DeclarativeBase):
    pass

# Esta es la variable que el error dice que no encuentra
db = SQLAlchemy(model_class=Base)