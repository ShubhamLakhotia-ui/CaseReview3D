from app.database import Base, SessionLocal, engine
from app.models import Case, User
from app.security import hash_password

# all patients below are made up - no real patient data
DEMO_PASSWORD = "password123"


def seed():
    # start fresh every time this runs
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()

    bander = User(email="bander@test.com", full_name="Dr. Bander",
                  password_hash=hash_password(DEMO_PASSWORD))
    lee = User(email="lee@test.com", full_name="Dr. Sarah Lee",
               password_hash=hash_password(DEMO_PASSWORD))
    db.add_all([bander, lee])

    db.add_all([
        Case(patient_name="Virat Kohli", patient_age=36, patient_sex="M", mrn="CR-000124",
             title="Knee replacement planning",
             description="Check implant size before surgery",
             status="new", model_key="knee_implant", owner=bander),
        Case(patient_name="Lionel Messi", patient_age=37, patient_sex="M", mrn="CR-000131",
             title="Knee implant follow up",
             description="Follow up after 6 months",
             status="in_review", model_key="knee_implant", owner=bander),
        Case(patient_name="MS Dhoni", patient_age=43, patient_sex="M", mrn="CR-000157",
             title="Skull fracture",
             description="Fracture on left side",
             status="completed", model_key="skull", owner=bander),
        Case(patient_name="Cristiano Ronaldo", patient_age=39, patient_sex="M", mrn="CR-000162",
             title="Skull reconstruction",
             description="Plan reconstruction",
             status="new", model_key="skull", owner=lee),
        Case(patient_name="Sachin Tendulkar", patient_age=51, patient_sex="M", mrn="CR-000178",
             title="Knee revision",
             description="Old implant loose",
             status="in_review", model_key="knee_implant", owner=lee),
    ])

    db.commit()
    db.close()
    print("Database has 2 users and 5 cases")


if __name__ == "__main__":
    seed()