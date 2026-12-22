"""Fetch missing Class 6 Science editions without replacing user-supplied PDFs."""
from urllib.request import urlopen

from main import BOOKS_DIR, PDF_FILES


def source_url(language, term):
    year = 2025 if term == 1 else 2024
    return f"https://www.tntextbooks.in/pdf/6th-science-{language.lower()}-medium-term-{term}-{year}.pdf"


if __name__ == "__main__":
    for (language, term), filename in PDF_FILES.items():
        path = BOOKS_DIR / filename
        if path.exists():
            continue
        with urlopen(source_url(language, term), timeout=90) as response:
            data = response.read()
        if not data.startswith(b"%PDF-") or b"%%EOF" not in data[-1024:]:
            raise ValueError(f"Incomplete PDF for {language} Term {term}")
        with path.open("xb") as output:
            output.write(data)
        print(f"Saved {filename}")
