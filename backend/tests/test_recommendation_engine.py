from app.recommendation_engine import compare_skills, cosine_similarity, normalize_skill


def test_skill_aliases_exact_related_missing_and_one_to_one_matching():
    assert normalize_skill("ML") == "machine learning"
    result = compare_skills(["Py", "machine learning engineer"], ["Python", "machine learning", "SQL"])
    assert result["exact_matches"][0]["required_skill"] == "Python"
    assert result["related_matches"][0]["required_skill"] == "machine learning"
    assert result["related_matches"][0]["student_skill"] == "machine learning engineer"
    assert result["missing_skills"] == ["SQL"]
    assert result["coverage"] > 0.5
    assert result["method"] == "hybrid_exact_alias_tfidf_cosine"


def test_cosine_similarity_bounds_empty_and_unrelated_skills():
    assert cosine_similarity("", "Python") == 0
    assert cosine_similarity(None, "Python") == 0
    assert cosine_similarity("React", "Java") < 0.2
    assert 0.55 <= cosine_similarity("machine learning engineer", "machine learning") <= 1
    assert compare_skills(None, ["Python"])["missing_skills"] == ["Python"]
    assert compare_skills([None, "  "], [None, ""])["matches"] == []
