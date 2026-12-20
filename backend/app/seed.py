from app.database import Base, SessionLocal, engine
from app.models import Case, History, Marker, User
from app.security import hash_password

# all patients below are made up - no real patient data
DEMO_PASSWORD = "password123"


def seed():
    # start fresh every time this runs
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()

    bander = User(email="bander@test.com", full_name="Dr. Bander", role="Orthopedic surgeon",
                  password_hash=hash_password(DEMO_PASSWORD))
    lee = User(email="lee@test.com", full_name="Dr. Sarah Lee", role="Radiologist",
               password_hash=hash_password(DEMO_PASSWORD))
    db.add_all([bander, lee])

    cases = [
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
        Case(patient_name="Rohit Sharma", patient_age=39, patient_sex="M", mrn="CR-000185",
             title="Shoulder replacement planning",
             description="Check glenoid size before surgery",
             status="in_review", model_key="shoulder_implant", owner=bander),
        Case(patient_name="Neymar Jr", patient_age=34, patient_sex="M", mrn="CR-000193",
             title="Shoulder implant follow up",
             description="Pain near the stem",
             status="completed", model_key="shoulder_implant", owner=lee),
    ]
    db.add_all(cases)
    db.flush()

    # one starting marker per case, on the area to review
    starting_markers = [
        (cases[0], "Check implant size", "medium", "implant-top", 0, 1.15, 0.65),
        (cases[1], "Review tray position", "low", "implant-bottom", 0, -0.12, 1.15),
        (cases[2], "Fracture, left side", "high", None, 1.43, 0.69, -0.36),
        (cases[3], "Frontal bone", "medium", None, 0.09, 1.09, 1.68),
        (cases[4], "Loose stem", "high", "implant-bottom", 0, -0.8, 0.18),
        (cases[5], "Check glenoid size", "medium", "glenoid", -0.5, 1.5, 0.45),
        (cases[6], "Stem loosening", "high", "humerus", 0.8, -0.3, 0.48),
    ]
    db.add_all([
        Marker(case_id=case.id, user_id=case.owner_id, label=label, severity=severity,
               part=part, x=x, y=y, z=z)
        for case, label, severity, part, x, y, z in starting_markers
    ])
    db.add_all([
        History(case_id=case.id, user_id=case.owner_id, action="created the case")
        for case in cases
    ])

    db.commit()
    db.close()
    print("Database has 2 users and 7 cases")


if __name__ == "__main__":
    seed()