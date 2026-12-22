"""Paired Test A and Test B papers: five MCQs and four written questions each."""
import random

from topic_facts import chapter_facts


def valid_paper(questions):
    if not isinstance(questions, list) or len(questions) != 9 or not all(isinstance(q, dict) for q in questions):
        return False
    if sum(q.get("type") == "mcq" for q in questions) != 5 or sum(q.get("type") == "descriptive" for q in questions) != 4:
        return False
    if len({q.get("text", "").strip() for q in questions}) != 9:
        return False
    for q in questions:
        if not q.get("text") or q.get("correctAnswer") is None or not str(q["correctAnswer"]).strip():
            return False
        if q["type"] == "mcq":
            options = q.get("options")
            if not isinstance(options, list) or len(options) != 4 or not all(isinstance(o, str) and o.strip() for o in options):
                return False
            if len({o.strip().casefold() for o in options}) != 4 or str(q["correctAnswer"]) not in ("0", "1", "2", "3"):
                return False
    return True


def _lesson_facts(chapter, key, language):
    """This lesson's facts first, then the nearest ones in the same chapter."""
    facts = chapter_facts(chapter, language)
    own = [i for i, fact in enumerate(facts) if key in fact[0]]
    if not own:
        # A sub-topic without its own rows uses its parent topic.
        own = [i for i, fact in enumerate(facts) if key.rsplit(".", 1)[0] in fact[0]] or [0]
    rest = sorted((i for i in range(len(facts)) if i not in own), key=lambda i: min(abs(i - j) for j in own))
    return [facts[i][1:] for i in own + rest], len(own)


def build_paper(selected, language, form="A"):
    """Write one of two equivalent papers.

    Both forms test the same nine facts. Form A gives a description and asks for the
    term; form B gives the term and asks for the description. Written questions share
    their reference answer and change their wording.
    """
    chapter, key = selected["chapter_key"], selected["key"]
    tamil, second = language == "Tamil", form == "B"
    facts, own = _lesson_facts(chapter, key, language)
    # Written answers need recall, so they get this lesson's own facts first.
    chosen = facts[:9]
    written = chosen[:4] if own < 9 else chosen[:8:2]
    choices = [fact for fact in chosen if fact not in written][:5]
    paper = []
    for term, text in choices:
        # Form B prints descriptions as options, so the written questions' facts must stay out of them.
        nearby = [fact for fact in facts if fact[0] != term and fact not in written][:9]
        wrong = random.Random(f"{chapter}{key}{term}").sample(nearby, 3)
        options = [fact[second] for fact in [(term, text), *wrong]]
        if second and not tamil:
            options = [option[0].upper() + option[1:] for option in options]
        right = options[0]
        random.Random(f"{form}{chapter}{key}{term}").shuffle(options)
        stem = ((f"“{term}” என்பதன் சரியான விளக்கம் எது?" if second else f"இதைக் குறிக்கும் சொல் எது? {text}") if tamil
                else (f"What does “{term}” refer to?" if second else f"Which term fits this description? {text[0].upper() + text[1:]}."))
        paper.append({"type": "mcq", "text": stem, "options": options, "correctAnswer": str(options.index(right)), "marks": 1})
    prompts = {
        ("English", "A"): ["Explain “{}” in your own words.", "What do you know about “{}”? Write two or three sentences.",
                           "Describe “{}” to a classmate who missed this lesson.", "Write what “{}” means and give one detail about it."],
        ("English", "B"): ["Write a short note on “{}”.", "A friend asks you about “{}”. What would you answer?",
                           "Use the words “{}” in a short paragraph that shows what they mean.", "What is important to remember about “{}”? Explain it."],
        ("Tamil", "A"): ["“{}” என்பதை உன் சொந்தச் சொற்களில் விளக்குக.", "“{}” பற்றி உனக்குத் தெரிந்ததை இரண்டு அல்லது மூன்று வாக்கியங்களில் எழுதுக.",
                         "பாடத்தைத் தவறவிட்ட நண்பருக்கு “{}” பற்றி விளக்குக.", "“{}” என்பதன் பொருளை எழுதி, அதைப் பற்றிய ஒரு செய்தியைக் கூறுக."],
        ("Tamil", "B"): ["“{}” பற்றிச் சிறு குறிப்பு வரைக.", "“{}” பற்றி ஒரு நண்பர் கேட்டால் என்ன பதில் கூறுவாய்?",
                         "“{}” என்பதன் பொருள் விளங்கும்படி ஒரு சிறு பத்தி எழுதுக.", "“{}” பற்றி நினைவில் கொள்ள வேண்டிய முக்கியமான செய்தியை விளக்குக."],
    }[language, form]
    return paper + [{"type": "descriptive", "text": prompt.format(term), "options": None, "marks": 5, "correctAnswer": f"{term}: {text}"}
                    for prompt, (term, text) in zip(prompts, written)]
