"""Prepare static lesson files and private, section-specific Test A and Test B papers."""
import json
import re
from topic_textbooks import TOPIC_TEXTBOOKS
from topic_questions import TOPIC_QUESTION_BANKS
from computer_practice import computer_practice
from mi_lessons import textbook_lyrics, CURATED_ANIMATED_VIDEOS
from pathlib import Path

from download_books import source_url
from exam_paper import build_paper, valid_paper
from main import list_topics, TOPIC_MAP
from textbook_library import chapter_topics, lesson

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public" / "curriculum" / "science"


def write(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf8")


def study_notes(chapter, language):
    term, number, topic = chapter["term"], chapter["chapter"], chapter["key"]
    # Tamil PDF fonts often map a printed glyph to the wrong Unicode character.
    # For affected chapters use the project's clean notes and chapter-wide links.
    curated = language == "Tamil" and topic not in ("t1_ch1", "t1_ch7", "t2_ch7")
    if curated:
        start, end = TOPIC_MAP[topic]["pages"][language]
        for part in TOPIC_TEXTBOOKS[topic][language].split("## ")[1:]:
            heading, body = part.strip().split("\n", 1)
            key, title = heading.split(" ", 1)
            paragraphs = [line.strip("- *").replace("**", "") for line in body.splitlines() if line.strip()]
            if topic == "t2_ch1" and key == "1.2":
                paragraphs = [
                    "வெப்பநிலை ஒரு பொருள் எவ்வளவு சூடாக அல்லது குளிராக உள்ளது என்பதைக் காட்டுகிறது. அதை வெப்பநிலைமானியால் அளக்கிறோம்.",
                    "வெப்பம் என்பது வெப்பநிலை வேறுபாட்டால் ஒரு பொருளிலிருந்து மற்றொரு பொருளுக்குச் செல்லும் ஆற்றல். சூடான தேநீரில் வைத்த கரண்டிக்கு வெப்பம் கடத்தப்படுகிறது.",
                    "வெப்பத்தின் பன்னாட்டு அலகு ஜூல். வெப்பநிலையின் பன்னாட்டு அலகு கெல்வின்.",
                ]
            points = re.split(r"(?<=\.)\s+", " ".join(paragraphs))[:4]
            if topic == "t3_ch6" and key == "6.3":
                key = "6.4"
            yield dict(key=key, title=title, page_start=start, page_end=end,
                       brief_points=points, explanation_paragraphs=paragraphs)
        if topic != "t3_ch6":
            return
    for section in chapter_topics(language, term, number):
        key = section["key"]
        if curated and key != "6.3.2":
            continue
        item = lesson(language, term, number, key)
        if curated:
            item["title"] = "பயன்பாட்டு மென்பொருள்"
            item["brief_points"] = item["learning_sections"][0]["points"]
        if language == "Tamil" and topic == "t1_ch1":
            item["explanation_paragraphs"] = item["brief_points"]
        yield item


def export():
    PUBLIC.mkdir(parents=True, exist_ok=True)
    catalog = list_topics()
    papers = {}
    for chapter in catalog["topics"]:
        term, topic = chapter["term"], chapter["key"]
        for language in ("English", "Tamil"):
            source = source_url(language, term)
            lessons = {}
            for item in study_notes(chapter, language):
                key = item["key"]
                start, end = item["page_start"], item["page_end"]
                notes = {k: item[k] for k in ("key", "title", "page_start", "page_end", "brief_points", "explanation_paragraphs")}
                notes["source_note"] = f"Tamil Nadu Class 6 Science · Term {term} · Topic {key} · PDF pages {start}–{end} ({language})"
                notes["source_url"] = f"{source}#page={start}"
                tests = [build_paper({**notes, "chapter_key": topic}, language, form) for form in "AB"]
                notes["passage"] = (item.get("excerpt") if language == "English" else None) or "\n\n".join(notes["explanation_paragraphs"])
                notes["lyrics"] = textbook_lyrics({**notes, "chapter_key": topic}, language)["lyrics"]
                identity = f"{language}/{topic}/{key}"
                if not all(map(valid_paper, tests)) or identity in papers:
                    raise ValueError(identity)
                papers[identity] = {"title": item["title"], "A": tests[0], "B": tests[1]}
                lessons[key] = notes
            if not lessons:
                raise ValueError(f"Empty chapter {topic} in {language}")
            write(PUBLIC / f"{topic}-{language}.json", lessons)
    write(PUBLIC / "practice.json", {**TOPIC_QUESTION_BANKS, "t2_ch7": {lang: computer_practice(lang) for lang in ("English", "Tamil")}})
    write(PUBLIC / "videos.json", CURATED_ANIMATED_VIDEOS)
    write(PUBLIC / "index.json", catalog)
    write(ROOT / "cloudflare" / "science-papers.json", papers)
    print(f"Prepared {len(papers)} lessons with Test A and Test B papers.")


if __name__ == "__main__":
    export()
