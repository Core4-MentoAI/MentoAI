"""Dictionary based skill extraction adapted from ``ml/extract_live_skills.py``.

This is deterministic pattern matching, not a trained model. It intentionally
returns suggestions only and must never be treated as skill verification.
"""

import re


SKILLS = (
    "python", "java", "javascript", "typescript", "c++", "c#", "sql", "r", "go", "golang",
    "ruby", "php", "kotlin", "swift", "machine learning", "deep learning",
    "artificial intelligence", "natural language processing", "nlp", "computer vision",
    "generative ai", "large language models", "llm", "rag", "tensorflow", "pytorch",
    "scikit-learn", "keras", "hugging face", "opencv", "neural networks", "pandas", "numpy",
    "scipy", "data analysis", "data science", "data visualization", "statistics", "matplotlib",
    "seaborn", "power bi", "tableau", "excel", "spark", "pyspark", "hadoop", "html", "css",
    "react", "angular", "vue", "node.js", "express.js", "django", "flask", "fastapi",
    "spring boot", "rest api", "mysql", "postgresql", "mongodb", "redis", "oracle", "firebase",
    "elasticsearch", "aws", "azure", "google cloud", "docker", "kubernetes", "jenkins",
    "terraform", "git", "github", "linux", "ci/cd", "data structures", "algorithms",
    "object oriented programming", "oop", "software testing", "debugging", "system design",
    "cybersecurity",
)


def extract_document_text(content: bytes, extension: str) -> str | None:
    """Extract plain text from supported upload formats; images require OCR."""
    if extension == ".txt":
        return content.decode("utf-8", errors="replace")
    if extension == ".pdf":
        try:
            import fitz

            with fitz.open(stream=content, filetype="pdf") as document:
                return "\n".join(page.get_text() for page in document)
        except Exception:
            return None
    return None


def extract_skills(text: str | None) -> list[str]:
    """Return matched canonical skill labels from supplied text, without guessing."""
    if not isinstance(text, str) or not text.strip():
        return []

    found = []
    for skill in SKILLS:
        pattern = rf"(?<![a-z0-9]){re.escape(skill)}(?![a-z0-9])"
        if re.search(pattern, text, re.IGNORECASE):
            found.append(skill)
    return sorted(set(found))
