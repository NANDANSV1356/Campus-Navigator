"""Database connection — fully config-driven via DATABASE_URL.

Default (no .env needed): SQLite file, so the project runs instantly on localhost.
To use the teammate's MySQL database, copy .env.example to .env and set:
    DATABASE_URL=mysql+pymysql://user:password@localhost:3306/campus_navigator
No code change is needed.
"""
import os

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./campus_navigator.db")

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
