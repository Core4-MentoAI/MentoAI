"""Small, explainable TF-IDF/cosine recommendation primitives.

This is lexical semantic similarity, not a pretrained language model. It has no
model download, native ML dependency, global mutable cache, or startup cost.
"""
from collections import Counter
import math
import re


_ALIASES = {
    # Reused and extended from ml/job_matching.py's normalization vocabulary.
    "py": "python", "js": "javascript", "cpp": "c++", "ml": "machine learning",
    "ai": "artificial intelligence", "dl": "deep learning", "nlp": "natural language processing",
    "ds": "data structures", "dsa": "data structures", "oop": "object oriented programming",
    "eda": "data analysis", "powerbi": "power bi", "sklearn": "scikit-learn",
    "tf": "tensorflow", "k8s": "kubernetes", "scikit learn": "scikit-learn",
    "ms excel": "excel", "object-oriented programming": "object oriented programming",
    "data structures and algorithms": "data structures", "front end": "frontend",
    "front-end": "frontend", "back end": "backend", "back-end": "backend",
    "postgres": "postgresql", "postgres sql": "postgresql", "react.js": "react",
}
_TOKEN = re.compile(r"[a-z0-9]+(?:\+\+|#)?")
_STOP_WORDS = {"and", "or", "the", "for", "with", "of", "in", "to", "a", "an"}
RELATED_SKILL_THRESHOLD = 0.55


def normalize_skill(value: object) -> str:
    text = " ".join(str(value or "").casefold().strip().split())
    return _ALIASES.get(text, text)


def _features(text: str) -> dict[str, float]:
    normalized = normalize_skill(text)
    words = [token for token in _TOKEN.findall(normalized) if token not in _STOP_WORDS]
    counts: Counter[str] = Counter()
    counts.update({f"w:{word}": 1.0 for word in words})
    counts.update({f"b:{left}_{right}": 0.65 for left, right in zip(words, words[1:])})
    compact = f"^{normalized.replace(' ', '_')} $"
    counts.update({f"c:{compact[i:i + 3]}": 0.3 for i in range(max(len(compact) - 2, 0))})
    return dict(counts)


def _vectors(texts: list[str]) -> list[dict[str, float]]:
    raw = [_features(text) for text in texts]
    document_frequency: Counter[str] = Counter()
    for row in raw:
        document_frequency.update(row.keys())
    count = max(len(raw), 1)
    vectors = []
    for row in raw:
        vector = {feature: weight * (math.log((count + 1) / (document_frequency[feature] + 1)) + 1)
                  for feature, weight in row.items()}
        norm = math.sqrt(sum(value * value for value in vector.values()))
        vectors.append({feature: value / norm for feature, value in vector.items()} if norm else {})
    return vectors


def cosine_similarity(left: object, right: object) -> float:
    """Return cosine similarity in [0, 1] for two skill/interests phrases."""
    left_text, right_text = normalize_skill(left), normalize_skill(right)
    if not left_text or not right_text:
        return 0.0
    if left_text == right_text:
        return 1.0
    a, b = _vectors([left_text, right_text])
    return max(0.0, min(1.0, _dot(a, b)))


def _dot(left: dict[str, float], right: dict[str, float]) -> float:
    return sum(value * right.get(key, 0.0) for key, value in left.items())


def compare_skills(student_skills: list[str], target_skills: list[str],
                   threshold: float = RELATED_SKILL_THRESHOLD) -> dict:
    """Match each target at most once; expose exact, transferable, and missing items."""
    students = list(dict.fromkeys(str(skill).strip() for skill in (student_skills or [])
                                   if skill is not None and str(skill).strip()))
    targets = list(dict.fromkeys(str(skill).strip() for skill in (target_skills or [])
                                 if skill is not None and str(skill).strip()))
    canonical_students = [normalize_skill(skill) for skill in students]
    canonical_targets = [normalize_skill(skill) for skill in targets]
    vectors = _vectors(canonical_targets + canonical_students)
    assigned_targets: set[int] = set()
    assigned_students: set[int] = set()
    exact = []
    related = []

    for target_index, target in enumerate(canonical_targets):
        match_index = next((i for i, student in enumerate(canonical_students)
                            if i not in assigned_students and student == target), None)
        if match_index is not None:
            assigned_targets.add(target_index)
            assigned_students.add(match_index)
            exact.append({"required_skill": targets[target_index], "student_skill": students[match_index],
                          "similarity": 1.0, "match_type": "exact"})

    pairs = []
    for target_index, target in enumerate(canonical_targets):
        if target_index in assigned_targets:
            continue
        for student_index, student in enumerate(canonical_students):
            if student_index in assigned_students:
                continue
            similarity = _dot(vectors[target_index], vectors[len(canonical_targets) + student_index])
            if similarity >= threshold:
                pairs.append((similarity, target_index, student_index))
    pairs.sort(reverse=True)
    for similarity, target_index, student_index in pairs:
        if target_index in assigned_targets or student_index in assigned_students:
            continue
        assigned_targets.add(target_index)
        assigned_students.add(student_index)
        related.append({"required_skill": targets[target_index], "student_skill": students[student_index],
                        "similarity": round(similarity, 3), "match_type": "tfidf_related"})

    matched = exact + related
    missing = [skill for i, skill in enumerate(targets) if i not in assigned_targets]
    coverage = (sum(item["similarity"] for item in matched) / len(targets)) if targets else 0.0
    return {"matches": matched, "exact_matches": exact, "related_matches": related,
            "matched_skills": [item["required_skill"] for item in matched],
            "missing_skills": missing, "coverage": round(coverage, 4),
            "method": "hybrid_exact_alias_tfidf_cosine"}

