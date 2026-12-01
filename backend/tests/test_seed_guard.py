"""Tests for the guard that stands in front of scripts/seed_demo.py.

The guard exists because of a real failure, not a hypothetical one. A clean
checkout followed the setup instructions exactly, imported all 160,235
interactions, and produced a patient with six findings instead of ten - every
aspirin interaction missing, including two rated severe, with no error
anywhere. The dataset was present. It had simply never been resolved to
RxNorm identifiers, so the engine fell back to matching drug names, and
DDInter does not call aspirin aspirin.

So there are two states to refuse, and the second is the dangerous one:

  absent     - the screen says "no safety concerns found", which is at least
               obviously empty
  unresolved - the screen fills with findings and the missing ones are simply
               not there, which looks like an answer

These tests pin both, because a guard nobody tests is a guard that quietly
stops guarding.
"""
from sqlalchemy.orm import Session

from app.models.interaction import DrugInteraction
from scripts.seed_demo import require_interaction_data


def _interaction(db: Session, a: str, b: str, *, rxcui_a=None, rxcui_b=None):
    row = DrugInteraction(
        drug_a_key=a.lower(), drug_b_key=b.lower(),
        drug_a_name=a, drug_b_name=b,
        level="Major", source_name="DDInter", source_version="2.0",
        drug_a_rxcui=rxcui_a, drug_b_rxcui=rxcui_b,
    )
    db.add(row)
    db.flush()
    return row


def test_an_empty_dataset_stops_the_seed(db: Session):
    assert require_interaction_data(db) == 0


def test_an_unresolved_dataset_stops_the_seed(db: Session):
    """The rows are there. They are unusable, and that is worse than missing."""
    _interaction(db, "Acetylsalicylic acid", "Warfarin")
    _interaction(db, "Ibuprofen", "Warfarin")

    assert require_interaction_data(db) == 0


def test_a_resolved_dataset_lets_the_seed_run(db: Session):
    _interaction(db, "Acetylsalicylic acid", "Warfarin",
                 rxcui_a="1191", rxcui_b="11289")

    assert require_interaction_data(db) == 1


def test_a_partly_resolved_dataset_is_allowed(db: Session):
    """Resolution reaches about 99.5%, never 100%.

    Ten or so DDInter names have no RxNorm equivalent and stay matchable by
    name only. Refusing on anything short of complete resolution would refuse
    every real dataset, so the guard asks whether resolution has happened at
    all, not whether it was total.
    """
    _interaction(db, "Acetylsalicylic acid", "Warfarin",
                 rxcui_a="1191", rxcui_b="11289")
    _interaction(db, "Some Obscure Agent", "Warfarin")

    assert require_interaction_data(db) == 2
