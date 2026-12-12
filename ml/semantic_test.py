
from sentence_transformers import SentenceTransformer, util

model = SentenceTransformer("all-MiniLM-L6-v2")

pairs = [
    ("Deep Learning", "Neural Networks"),
    ("Machine Learning", "Artificial Intelligence"),
    ("Machine Learning", "Deep Learning"),
    ("PyTorch", "Deep Learning"),
    ("Data Structures", "Algorithms"),
    ("Python", "Java")
]

for skill1, skill2 in pairs:

    emb1 = model.encode(skill1, convert_to_tensor=True)
    emb2 = model.encode(skill2, convert_to_tensor=True)

    score = util.cos_sim(emb1, emb2).item()

    print(f"{skill1} vs {skill2}: {score:.3f}")
