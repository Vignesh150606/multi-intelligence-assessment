"""Adapted from sushmidha8/MI 556de3a, music_learning.py and main.py."""
import json
import re

class MusicError(Exception):
    def __init__(self, message, status=502):
        super().__init__(message)
        self.status = status


def music_style(title, language):
    text = title.lower()
    if any(word in text for word in ("computer", "software", "electric", "கணினி", "மென்பொரு", "மின்ன")):
        arrangement = "light synth-pop, steady 100 BPM beat, soft keyboard and handclaps"
    elif any(word in text for word in ("plant", "animal", "air", "தாவர", "விலங்", "காற்று")):
        arrangement = "warm acoustic folk-pop, gentle 90 BPM rhythm, guitar and soft percussion"
    else:
        arrangement = "bright acoustic pop, steady 95 BPM rhythm, piano and light percussion"
    return f"{arrangement}, clear {language} lead vocals, memorable repeated chorus, short pauses between facts, child-friendly educational song, vocals louder than accompaniment"


def source_facts(selected):
    facts = []
    # Musical lessons use the selected topic's brief study facts, not every
    # exercise and activity on the source pages. Detailed reading stays separate.
    groups = ([selected["brief_points"]] if selected.get("brief_points")
              else [section["points"] for section in selected["learning_sections"]])
    for points in groups:
        for point in points:
            # Keep lists and their introductory sentence together. Splitting at
            # every period turns numbered lists into meaningless one-word facts.
            point = re.sub(r"\s+", " ", point).strip()
            if point and point not in facts:
                facts.append(point)
    if not facts:
        raise MusicError("The selected textbook section could not be read. Choose another topic.", 422)
    return facts


def software_song(selected, language):
    key = selected.get("key")
    title = selected["title"].lower()
    is_software = selected.get("chapter_key") == "t3_ch6" or any(word in title for word in ("software", "மென்பொரு"))
    if key not in ("6.3", "6.3.1", "6.3.2") or not is_software:
        return None
    if language == "Tamil":
        opening = "மென்பொருள் வகைகள் இரண்டு என அறிவோம்,\nஇயக்கமும் பயன்பாடும் சேர்த்துப் பாடுவோம்."
        system = "இயக்க மென்பொருள் வன்பொருளை இயக்கிட உதவும்,\nஉள்ளீட்டைச் செயலாக்கி வெளியீட்டைக் காட்டிட உதவும்.\nஇயக்க முறைமை இன்றிக் கணினி இயங்காது அறிவோம்,\nலினக்ஸ், விண்டோஸ், மேக், ஆண்ட்ராய்டு என நினைப்போம்."
        application = "பயனருக்காக ஒரு நிரல் அல்லது தொகுப்பு அறிவோம்,\nபயன்பாட்டு மென்பொருள் என்று அதைப் பாடுவோம்.\nவன்தட்டில் நிறுவிப் பயன்படுத்திடுவோம்,\nஒன்று அல்லது பல பணிகளை முடித்திடுவோம்.\nகாணொளி, ஒலி இயக்கிகளை நினைப்போம்,\nசொல் செயலாக்கத்தில் உரையை எழுதுவோம்.\nவரைதல் கருவியில் படத்தை வரைந்திடுவோம்,\nதிருத்தும் மென்பொருளில் உள்ளடக்கம் திருத்திடுவோம்."
        chorus = "பாடத்தின் கருத்தை அறிந்திடுவோம்,\nஇசையுடன் சேர்ந்து நினைத்திடுவோம்."
    else:
        opening = "Software comes in two kinds we know,\nSystem and application help our work flow."
        system = "System software makes the hardware go,\nProcesses input, lets the monitor show.\nWithout an operating system, a computer cannot run,\nLinux, Windows, Mac and Android help get work done."
        application = "A program or group meets the end user's need,\nApplication software helps the work proceed.\nInstall it on the hard disk, ready to stay,\nOne task or several, it helps through the day.\nVideo players put pictures in a show,\nAudio players let the music flow.\nWord processors help us write,\nDrawing tools make pictures bright.\nEditing software helps us create,\nChange our content, make it great."
        chorus = "Learn what each program helps us do,\nSing the facts and keep them true."
    verses = []
    if key == "6.3":
        verses.append(opening)
    if key in ("6.3", "6.3.1"):
        verses.append(system)
    if key in ("6.3", "6.3.2"):
        verses.append(application)
    return "\n\n".join(f"[Verse {i + 1}]\n{verse}\n\n[Chorus]\n{chorus}" for i, verse in enumerate(verses))


def textbook_lyrics(selected, language, model=None):
    """Keep every extracted study fact; rhyming refrains never introduce science claims."""
    facts = source_facts(selected)
    fallback = []
    if language == "Tamil":
        chorus = "[Chorus]\nபாடத்தின் கருத்தை அறிந்திடுவோம்,\nஇசையுடன் சேர்ந்து நினைத்திடுவோம்."
        endings = [("என்று அறிவோம்", "இசையோடு பாடுவோம்"), ("என்று கற்போம்", "ஒன்றாக நினைப்போம்")]
    else:
        chorus = "[Chorus]\nLearn the facts and let them flow,\nSing them back and let them grow."
        endings = [("a fact to know", "Sing it back and let it flow"),
                   ("keep this in sight", "Sing it clearly, get it right"),
                   ("learn it today", "Sing it back along the way")]
    for i, fact in enumerate(facts):
        ending, response = endings[i % len(endings)]
        if i % 3 == 0:
            fallback.append(f"[Verse {i // 3 + 1}]")
        fallback.extend([f"{fact.rstrip('.!?')} — {ending},", f"{response}."])
        if i % 3 == 2 or i == len(facts) - 1:
            fallback.extend(["", chorus, ""])
    lyrics = software_song(selected, language) or "\n".join(fallback).strip()
    origin = "Textbook facts with rhyming refrains"
    if model is not None:
        prompt = (f"Create a rhyming study song in {language} for a Class 6 student about {selected['title']}. "
                  "Use ONLY the textbook facts below. Include EVERY fact, examples, units and definitions; "
                  "do not change scientific meaning to force rhyme. Use natural paired end rhymes, short singable "
                  "lines, numbered [Verse] sections and a repeated [Chorus]. No emojis, preamble, markdown fences, "
                  "artist names or unsupported claims. Return JSON with a lyrics string and covered_fact_indices "
                  "listing each included fact index. Maximum 4800 characters. Textbook facts:\n" +
                  json.dumps(list(enumerate(facts)), ensure_ascii=False))
        try:
            response = model.generate_content(prompt)
            raw = re.sub(r"^```(?:json)?\s*|\s*```$", "", response.text.strip())
            data = json.loads(raw)
            candidate = data.get("lyrics", "").strip()
            if (80 <= len(candidate) <= 4800 and "[Chorus]" in candidate
                    and set(data.get("covered_fact_indices", [])) == set(range(len(facts)))):
                lyrics = candidate
                origin = "AI lyrics based on the selected textbook facts"
        except Exception:
            pass  # Accurate local refrains remain available when AI is unavailable.
    return {"title": selected["title"], "language": language, "lyrics": lyrics,
            "style": music_style(selected["title"], language), "facts": facts, "lyrics_origin": origin,
            "page_start": selected["page_start"], "page_end": selected["page_end"],
            "can_generate": True}


CURATED_ANIMATED_VIDEOS = {
    "t1_ch1": {
        "English": [
            {
                "video_id": "Z1_5fhKX1Ik",
                "title": "Motion and Measurement of Distances Class 6 Science in One Shot (Chapter 10) | BYJU'S - Class 6",
                "channel_title": "BYJU'S - Class 6, 7 & 8",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "D4vjzcrSOl0",
                "title": "Motion and Measurement of Distances Full Chapter Class 6 Science | NCERT Science Class 6 Chapter 10",
                "channel_title": "Magnet Brains",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "2iVvqELKRZ0",
                "title": "Grade 6 | Science | Motion and Measurement of Distances | Free Tutorial | CBSE | ICSE | State Board",
                "channel_title": "instyn education",
                "duration": "10 min",
                "views": "150K views"
            }
        ],
        "Tamil": [
            {
                "video_id": "uPepmMzvgrk",
                "title": "அளவீடுகள் - 6th Term 1 - 2020 Edition - Science Topics",
                "channel_title": "Ladies Stuff TNPSC",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "VoiDNaO-__E",
                "title": "6th book term-1 |இயற்பியல்| அளவீடுகள்(Measurement )|| ⁨@policetraining786erthangamuthu⁩",
                "channel_title": "POLICE COACH Er.THANGAMUTHU",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "h3zigoB9kMQ",
                "title": "அளவீடுகள்   6th அறிவியல் 6th Science  6th 1st term Science @ARASUADHIGAARAMACADEMY",
                "channel_title": "ARASU ADHIGAARAM ACADEMY OF ADMINISTRATION",
                "duration": "9 min",
                "views": "100K views"
            }
        ]
    },
    "t1_ch2": {
        "English": [
            {
                "video_id": "MNtDgKBKDxg",
                "title": "Motion and Types of Motion | Class 6 Science Motion and Measurement of Distances - LearnFatafat",
                "channel_title": "LearnFatafat",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "7uKETRb25Q8",
                "title": "Chapter 6: How Forces Affect Motion | Science Class 9 Exploration |  NCERT Explainer",
                "channel_title": "EduRev Class 6 - 10",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "B6mi1-YoRT4",
                "title": "What is Force? - Part 1| Forces and Motion | Physics | Infinity Learn NEET",
                "channel_title": "Sri Chaitanya Academy NEET",
                "duration": "10 min",
                "views": "150K views"
            }
        ],
        "Tamil": [
            {
                "video_id": "7Ooyi2V_NGE",
                "title": "ஆறாம் வகுப்பு அறிவியல் முதல் பருவம் அலகு 2 விசையும் இயக்கமும்",
                "channel_title": "  kalvisolai நமது கல்விச்சோலை ",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "tMZo8X6TdWQ",
                "title": "6th Science new book - 1st Term - Unit - 2  - விசையும் இயக்கமும்",
                "channel_title": "Rapid Fire",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "lneTIF4bpA8",
                "title": "Class 6 | வகுப்பு 6 | அறிவியல் | விசையும் இயக்கமும் | பாடம் 2 | KalviTv",
                "channel_title": "KalviTVOfficial",
                "duration": "9 min",
                "views": "100K views"
            }
        ]
    },
    "t1_ch3": {
        "English": [
            {
                "video_id": "MrTxRn9MNWM",
                "title": "States of Matter : Solid Liquid Gas",
                "channel_title": "Manocha Academy",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "Rdrwa9lIXTU",
                "title": "States of Matter | Solid Liquid Gas",
                "channel_title": "MAD GARDEN Science",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "wclY8F-UoTE",
                "title": "3 States of Matter for Kids (Solid, Liquid, Gas): Science for Children - FreeSchool",
                "channel_title": "Free School",
                "duration": "10 min",
                "views": "150K views"
            }
        ],
        "Tamil": [
            {
                "video_id": "TtYqCQreujQ",
                "title": "6th science Term1. unit 3 - நம்மைச் சுற்றியுள்ள பருப்பொருள்கள். #pc#si#tnpsc#tet#trb#ssc.",
                "channel_title": "CHOZHAN IAS ACADEMY chinnasalem",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "OYsMiIUQTXQ",
                "title": "Class 6 | வகுப்பு 6 | அறிவியல் | நம்மைச் சுற்றியுள்ள பருப்பொருட்கள் | அலகு 3 | KalviTV",
                "channel_title": "KalviTVOfficial",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "NYdyEvkuhSQ",
                "title": "நம்மை சுற்றியுள்ள பருப்பொருள்கள் - 6th Term 1 - Science Topics",
                "channel_title": "Ladies Stuff TNPSC",
                "duration": "9 min",
                "views": "100K views"
            }
        ]
    },
    "t1_ch4": {
        "English": [
            {
                "video_id": "6rLPq4iAIQo",
                "title": "GETTING TO KNOW PLANTS || PART 1 || SCIENCE || CLASS 6 || ANIMATED VIDEO",
                "channel_title": "JACK N JILL Academy",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "pw8OpgTiNG0",
                "title": "Class 6 Science Chapter 7 Getting to Know Plants - Parts of Plants - Flower - LearnFatafat",
                "channel_title": "LearnFatafat",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "JlnfaOSgk1U",
                "title": "Getting To Know Plants | Class 6 : SCIENCE | CBSE / NCERT Science | Full Chapter Explained",
                "channel_title": "Orchids eLearning",
                "duration": "10 min",
                "views": "150K views"
            }
        ],
        "Tamil": [
            {
                "video_id": "gK5FUtnrzCo",
                "title": "6th book term-1 ||உயிரியல் || தாவரங்கள் வாழும் உலகம் ||@policetraining786erthangamuthu ​",
                "channel_title": "POLICE COACH Er.THANGAMUTHU",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "S0Qd6z-73uA",
                "title": "தாவர உலகம் / 6th science 1st term / lesson 4 / TNPSC exams",
                "channel_title": "Dhakshan teaching",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "r7pCmqJvKCI",
                "title": "6th Science - Term 1 | Unit 4 | தாவர உலகம் | The World of Plants | Tamililuyiriyal | Part 1",
                "channel_title": "Tamilil Uyiriyal",
                "duration": "9 min",
                "views": "100K views"
            }
        ]
    },
    "t1_ch5": {
        "English": [
            {
                "video_id": "hjWvmyjiJtw",
                "title": "Diversity in Living Organisms | Chapter 4 | Std 6 Science | Maharashtra Board Dicotyledonous seed",
                "channel_title": "NEP Wala",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "wrXRH_6VCsI",
                "title": "Diversity in Living Organisms | Class 6 Science Chapter 4 | Maharashtra Board | Explained #nepwala",
                "channel_title": "NEP Wala",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "fpnKlas6SVM",
                "title": "Living Organisms and Life (Elementary Science Class 6: The Living Organisms)",
                "channel_title": "Ethos Academy - Ethospedia",
                "duration": "10 min",
                "views": "150K views"
            }
        ],
        "Tamil": [
            {
                "video_id": "4vZY4ELTBRI",
                "title": "6th Science - New Book -  1st Term - Unit 5 - விலங்குகள் வாழும் உலகம்",
                "channel_title": "Rapid Fire",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "fbkBr8fPe3c",
                "title": "விலங்குலகம் 6th அறிவியல் 6th Science  6th 1st term Science@ARASUADHIGAARAMACADEMY",
                "channel_title": "ARASU ADHIGAARAM ACADEMY OF ADMINISTRATION",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "OUZW3SkAF64",
                "title": "6th std 1st term Science 5th lesson / விலங்குகள் வாழும் உலகம் /Exams corner Tamil",
                "channel_title": "Akalya Future Academy ",
                "duration": "9 min",
                "views": "100K views"
            }
        ]
    },
    "t1_ch6": {
        "English": [
            {
                "video_id": "mAWvVE1kaco",
                "title": "Health and Hygiene | 6th Science | Term 1 | Unit 6 | Animated Explanation | Samacheer Kalvi",
                "channel_title": "Free Hands - Way to Success Learning Hub",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "1eExgApROD0",
                "title": "Diseases and Hygiene Class 6 ICSE Biology | Selina Chapter 7 Bacteria, Viral, Protozoan Diseases #2",
                "channel_title": "LearnoHub - Class 6,7,8",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "MhuYHHe7xoY",
                "title": "Diseases and Hygiene  Class 6 ICSE Biology | Selina Chapter 7 | Diseases Categories, Deficiencies #1",
                "channel_title": "LearnoHub - Class 6,7,8",
                "duration": "10 min",
                "views": "150K views"
            }
        ],
        "Tamil": [
            {
                "video_id": "qZfDXft7wlA",
                "title": "6ம் வகுப்பு அறிவியல் உடல் நலமும் சுகாதாரமும் @Book Backs Only",
                "channel_title": "Book Backs Only",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "3bFUwn5V-VI",
                "title": "TNPSC Science Bookback 6th Term 1- பாடம் 6  உடல் நலமும் சுகாதாரமும் - Part 3",
                "channel_title": "Ramax Academy",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "OXJE8N5J-R4",
                "title": "TNPSC Science Bookback 6th Term 1- பாடம் 6  உடல் நலமும் சுகாதாரமும் - Part 1",
                "channel_title": "Ramax Academy",
                "duration": "9 min",
                "views": "100K views"
            }
        ]
    },
    "t1_ch7": {
        "English": [
            {
                "video_id": "S8z_2ffhQb4",
                "title": "Chapter 9 | Introduction To Small Basic | Class 6 | Tech Today Computer",
                "channel_title": "Zoom Publishers",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "kxGQuM9CSvs",
                "title": "Class 6 PSEB  Computer Science  Chapter - 1  Introduction to Computer  #educational #pseb",
                "channel_title": "Aarsh Classes",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "-oSKdY4zyTw",
                "title": "Class 6 PSEB  Computer Science  Chapter - 2 Computer Components   #educational #pseb",
                "channel_title": "Aarsh Classes",
                "duration": "10 min",
                "views": "150K views"
            }
        ],
        "Tamil": [
            {
                "video_id": "vMCf84O-sh4",
                "title": "6th Science - New Book -  1st Term - Unit 7 - கணினி ஓர் அறிமுகம்",
                "channel_title": "Rapid Fire",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "Dkz2CY4AqqY",
                "title": "6ஆம் வகுப்பு - term 1 - \"கணினி ஓர் அறிமுகம்\"#6th science ",
                "channel_title": "ANIMATED STUDY LAB",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "fd08knzFZco",
                "title": "கணினி ஓர் அறிமுகம் / Introduction to Computer 6th Science Term 1",
                "channel_title": "Learn with GMK",
                "duration": "9 min",
                "views": "100K views"
            }
        ]
    },
    "t2_ch1": {
        "English": [
            {
                "video_id": "FaQ9WtdNqxQ",
                "title": "Heat Transfer Meme",
                "channel_title": "GaugeHow Shorts",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "LKwkx9QV6-w",
                "title": "Convection of heat #shorts #viral #experiment #science",
                "channel_title": "Science tech",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "a6gzncSKgO4",
                "title": "class 8 chapter 4 science Electricity magnetic and heating effects #class8 #ncert",
                "channel_title": "Science for real",
                "duration": "10 min",
                "views": "150K views"
            }
        ],
        "Tamil": [
            {
                "video_id": "omJmBiGXqys",
                "title": "Class  6| வகுப்பு 6 | அறிவியல் | வெப்பம் | அலகு 1| பகுதி1 | KalviTv",
                "channel_title": "KalviTVOfficial",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "U3xiZ7-gwQc",
                "title": "6th science term 2 \"வெப்பம்\" - அலகு 1",
                "channel_title": "ANIMATED STUDY LAB",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "1RhvJiftjKw",
                "title": "Q42-. தனிச்சுழி வெப்பநிலை என்றால் என்ன?-HEAT-9TH SCIENCE-#shortsfeed",
                "channel_title": "MAHA TNPSC",
                "duration": "9 min",
                "views": "100K views"
            }
        ]
    },
    "t2_ch2": {
        "English": [
            {
                "video_id": "NbKj2450saQ",
                "title": "Electricity and Circuits | Class 6",
                "channel_title": "Aasoka",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "2kVG-LgVMgI",
                "title": "Electricity And Circuits | Part 1/2 | English | Class 6",
                "channel_title": "TicTacLearn English",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "vlotVbzrwxg",
                "title": "Grade 6 | Science | Electric Circuits | Free Tutorial | CBSE | ICSE | State Board",
                "channel_title": "instyn education",
                "duration": "10 min",
                "views": "150K views"
            }
        ],
        "Tamil": [
            {
                "video_id": "D0XR3gjVHS4",
                "title": "6th book term-1 ||இயற்பியல் || மின்னியல்  ||@policetraining786erthangamuthu",
                "channel_title": "POLICE COACH Er.THANGAMUTHU",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "4BMWxDHBVos",
                "title": "6th Science | மின்னியல் | Part-1 | Important Lesson | tnpsc | Dhrona Academy",
                "channel_title": "DHRONA ACADEMY",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "E-H6xl_1cbA",
                "title": "6th Science | மின்னியல் | Electricity | Sais Academy",
                "channel_title": "SAIS SCIENCE BATCH 2021",
                "duration": "9 min",
                "views": "100K views"
            }
        ]
    },
    "t2_ch3": {
        "English": [
            {
                "video_id": "4KYqxn1DalE",
                "title": "Grade 6 | Science | Changes Around Us | Free Tutorial | CBSE | ICSE | State Board",
                "channel_title": "instyn education",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "NW5FWViOz38",
                "title": "Changes Around Us |  Full Chapter | Class 6: Science | NCERT Science | Class 6 | Chapter 6",
                "channel_title": "Orchids eLearning",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "z2j3g3cSdis",
                "title": "Changes Around Us | Part 1/1 | English | Class 6",
                "channel_title": "TicTacLearn English",
                "duration": "10 min",
                "views": "150K views"
            }
        ],
        "Tamil": [
            {
                "video_id": "1f1RH2pH_bU",
                "title": "New Book - 6th Term 2 - நம்மைச் சுற்றி நிகழும் மாற்றங்கள்",
                "channel_title": "Ladies Stuff TNPSC",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "NTE2Ev3Cugs",
                "title": "6th Science - New Book - 2nd Term - Unit 3 - நம்மைச் சுற்றி நிகழும் மாற்றங்கள்.",
                "channel_title": "Rapid Fire",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "g61OH48_Ydo",
                "title": "6th STD SCIENCE TERM II|6 ம் வகுப்பு அறிவியல்| II பருவம் |unit 3|நம்மை சுற்றி நிகழும் மாற்றங்கள்",
                "channel_title": "VETRI IAS ACADEMY - TENKASI",
                "duration": "9 min",
                "views": "100K views"
            }
        ]
    },
    "t2_ch4": {
        "English": [
            {
                "video_id": "Mxc6FyEK574",
                "title": "Air around us|| class-6th|| science chapter -15 #animation",
                "channel_title": "Klassklub educare ",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "9sVBz9FnwrU",
                "title": "Class 6th Science Air Around Us | Animated Video |Tutorkids",
                "channel_title": "TutorKids",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "HOJy9BkVr68",
                "title": "Grade 6 | Science | Air Around Us | Free Tutorial | CBSE | ICSE | State Board",
                "channel_title": "instyn education",
                "duration": "10 min",
                "views": "150K views"
            }
        ],
        "Tamil": [
            {
                "video_id": "nOaANQ0F_fE",
                "title": "6th STD SCIENCE |TERM II|6 ம் வகுப்பு அறிவியல்| II பருவம் |unit 4|காற்று|TNPSC|TET|POLICE|SAMACHEER",
                "channel_title": "VETRI IAS ACADEMY - TENKASI",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "pzAVEoFdDnA",
                "title": "6th  science 2nd term - lesson 4 - air | Mr. Jeyapal @ SAIS ACADEMY",
                "channel_title": "SAIS SCIENCE BATCH 2021",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "bZroabMw6Ms",
                "title": "காற்று | 6th New Book Science | Term 2 | 37 Questions",
                "channel_title": "V V TNPSC ACADEMY",
                "duration": "9 min",
                "views": "100K views"
            }
        ]
    },
    "t2_ch5": {
        "English": [
            {
                "video_id": "DPhMks1qUDE",
                "title": "Plant Cell vs Animal Cell | Differences Explained in 3D Animation | Science for Students",
                "channel_title": "Chaitra Info",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "8pVJzSnUZbQ",
                "title": "Plant vs. Animal Cells Explained  | Cell Structure & Functions #biology #cellbiology #humancell",
                "channel_title": "Study Nova",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "lXuVUeq8mbc",
                "title": "Plant Cell vs Animal Cell Difference in 3D animation #plantcell #animal #biology #ncert #shorts",
                "channel_title": "Heaven biology ",
                "duration": "10 min",
                "views": "150K views"
            }
        ],
        "Tamil": [
            {
                "video_id": "eyHOq01t4ZQ",
                "title": "மனித செல்கள் | Human Cells | Science Videos In Tamil | Dr. Binocs Tamil | Kids Learning Video",
                "channel_title": "Dr. Binocs Thamil",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "Ox57AwqDaqI",
                "title": "6th Science | செல் | Sais Academy",
                "channel_title": "SAIS SCIENCE BATCH 2021",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "7a1HE3aDZRI",
                "title": "New Book - 6th Term 2 - செல்",
                "channel_title": "Ladies Stuff TNPSC",
                "duration": "9 min",
                "views": "100K views"
            }
        ]
    },
    "t2_ch6": {
        "English": [
            {
                "video_id": "AHQGNb0zBgg",
                "title": "Human Body - Science for Kids - Rock 'N Learn",
                "channel_title": "Rock 'N Learn",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "i5aXwiC3wWc",
                "title": "Human body organs for kids - Circulatory system, digestive system and respiratory system for kids",
                "channel_title": "Smile and Learn - English",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "6pVdzz2_JUw",
                "title": "Human Body Systems",
                "channel_title": "NBC News Learn",
                "duration": "10 min",
                "views": "150K views"
            }
        ],
        "Tamil": [
            {
                "video_id": "hiV5g8slwVo",
                "title": "6th science: term 2- HUMAN ORGAN SYSTEM part 1: Mr. Jeyapal @ sais academy",
                "channel_title": "SAIS SCIENCE BATCH 2021",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "42GDPtZwtyI",
                "title": "5. மனித உறுப்பு மண்டலங்கள் | உயிரியல் | 6th New Book Science Term 2 | Best Revision Video ",
                "channel_title": "V V TNPSC ACADEMY",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "aLi5f0lGnjo",
                "title": "6th Science - New Book - 2nd Term - Unit 6 - மனித உறுப்பு மண்டலங்கள்",
                "channel_title": "Rapid Fire",
                "duration": "9 min",
                "views": "100K views"
            }
        ]
    },
    "t3_ch1": {
        "English": [
            {
                "video_id": "5JHfhgSb6HY",
                "title": "Class6 Science|Chapter4- Exploring Magnets |Animated Video| Explanation| Curiosity",
                "channel_title": "Study with fun",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "MKahoS0mUr4",
                "title": "Fun With Magnets | Class 6 Science",
                "channel_title": "Aasoka",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "UAi6NjIqUGU",
                "title": "Grade 6 | Science | Fun with Magnets | Free Tutorial | CBSE | ICSE | State Board",
                "channel_title": "instyn education",
                "duration": "10 min",
                "views": "150K views"
            }
        ],
        "Tamil": [
            {
                "video_id": "Soy2PUst4As",
                "title": "6th Science | காந்தவியல் | Part-1 | Full Lesson Explanation | tnpsc | Dhrona Academy",
                "channel_title": "DHRONA ACADEMY",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "3NQWFZ9axWI",
                "title": "6th Science Term 3 unit 1 book back answer Tamil Medium காந்தவியல்",
                "channel_title": "Learn The Science",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "ISMUeIos2gc",
                "title": "6th Science - New Book - 3rd Term - Unit 1 - காந்தவியல்",
                "channel_title": "Rapid Fire",
                "duration": "9 min",
                "views": "100K views"
            }
        ]
    },
    "t3_ch2": {
        "English": [
            {
                "video_id": "sRSBDDWO1iY",
                "title": "Water | Class 6 | Full Chapter | CBSE | NCERT | STATE BOARD | Free Animated Video",
                "channel_title": "Rudra Tutorials",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "ncORPosDrjI",
                "title": "The Water Cycle | The Dr. Binocs Show | Learn Videos For Kids",
                "channel_title": "Peekaboo Kidz",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "bNWuQD7QHBc",
                "title": "The Water Bodies | The Dr. Binocs Show | Educational Videos For Kids",
                "channel_title": "Peekaboo Kidz",
                "duration": "10 min",
                "views": "150K views"
            }
        ],
        "Tamil": [
            {
                "video_id": "gQEYNx9YXh4",
                "title": "6th Science - New Book - 3rd Term - Unit 2 - நீர்",
                "channel_title": "Rapid Fire",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "s7BIF7lrT4M",
                "title": "New Book - 6th Term 3- நீர்",
                "channel_title": "Ladies Stuff TNPSC",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "mKGF4D6ftMs",
                "title": "நீர் | 6th New Book Science | Term 3 | 76 Questions",
                "channel_title": "V V TNPSC ACADEMY",
                "duration": "9 min",
                "views": "100K views"
            }
        ]
    },
    "t3_ch3": {
        "English": [
            {
                "video_id": "LGxHDT8KlFA",
                "title": "TNPSC|TET|POLICE|6 TH STD SCIENCE|TERM III|UNIT 3|CHEMISTRY IN EVERYDAY LIFE|VETRI IAS ACADEMY",
                "channel_title": "VETRI TNPSC ENGLISH MEDIUM - TENKASI",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "7S5GhRgFVzM",
                "title": "Chemistry in Daliy Life - 6th standard || Samacheer Kalvi book",
                "channel_title": "Viruksham TNPSC Academy",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "KJT2KeOfXtc",
                "title": "Class 6 Science Term -3 Ln-3 Chemistry in Everyday Life",
                "channel_title": "vignesh waran",
                "duration": "10 min",
                "views": "150K views"
            }
        ],
        "Tamil": [
            {
                "video_id": "EgCijWLhWJ8",
                "title": "6th Science | அன்றாட வாழ்வில் வேதியியல் | Sais Academy",
                "channel_title": "SAIS SCIENCE BATCH 2021",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "Qrc0KeXtKL4",
                "title": "TNPSC Science Bookback 6th Term 3 -பாடம் 3 - அன்றாட வாழ்வில் வேதியியல் Part 1",
                "channel_title": "Ramax Academy",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "cYX8YtBHrYo",
                "title": "TNPSC Science Bookback 6th Term 3 -பாடம் 3 - அன்றாட வாழ்வில் வேதியியல் Part 3",
                "channel_title": "Ramax Academy",
                "duration": "9 min",
                "views": "100K views"
            }
        ]
    },
    "t3_ch4": {
        "English": [
            {
                "video_id": "jfGwmrs6U2k",
                "title": "Master Your Environment: Ecosystems & Food Webs",
                "channel_title": "Brainy Bites...",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "hjWvmyjiJtw",
                "title": "Diversity in Living Organisms | Chapter 4 | Std 6 Science | Maharashtra Board Dicotyledonous seed",
                "channel_title": "NEP Wala",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "WPo9fdqPF-0",
                "title": "What Is an Ecosystem? The Giant Nature Puzzle  #shorts",
                "channel_title": "Pandu and Friends",
                "duration": "10 min",
                "views": "150K views"
            }
        ],
        "Tamil": [
            {
                "video_id": "vBv3DyEBlrU",
                "title": "6th Science | நமது சுற்றுச்சூழல் | Lesson Full Explaination | Dhrona Academy",
                "channel_title": "DHRONA ACADEMY",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "sxbOkP27Y2A",
                "title": "6th Science - New Book - 3rd Term - Unit 4 - நமது சுற்றுச்சூழல்",
                "channel_title": "Rapid Fire",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "Y-h9Dz3Uwzo",
                "title": "6. நமது சுற்றுச்சூழல் | உயிரியல் | 6th New Book Science | Term 3  | Best Revision Video ",
                "channel_title": "V V TNPSC ACADEMY",
                "duration": "9 min",
                "views": "100K views"
            }
        ]
    },
    "t3_ch5": {
        "English": [
            {
                "video_id": "0GwSjZ-1rlg",
                "title": "Plants in daily life / Class 6  / Ln 5 Science/ Samacheer kalvi l Term 3 lexplain in bilingual",
                "channel_title": "Conceptual Educational Channel",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "mJZKNCT8WM8",
                "title": "6th science 3rd term: Plants in daily life : Mr. Jeyapal @ sais academy",
                "channel_title": "SAIS SCIENCE BATCH 2021",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "6rAQzWUuntM",
                "title": "Plants In Everyday Life || அன்றாட வாழ்வியல் தாவரங்கள் || 6th Science Term 3 Tnpsc",
                "channel_title": "NSWE IAS ACADEMY",
                "duration": "10 min",
                "views": "150K views"
            }
        ],
        "Tamil": [
            {
                "video_id": "2y-1IF-g_Ng",
                "title": "7. அன்றாட வாழ்வில் தாவரங்கள் | உயிரியல் | 6th New Science Book Term 3 | Best Revision Video ",
                "channel_title": "V V TNPSC ACADEMY",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "Bu8nBxsfZUY",
                "title": "6th Science - New Book - 3rd Term - Unit 5 - அன்றாட வாழ்வில் தாவரங்கள்",
                "channel_title": "Rapid Fire",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "53fXsdYqcwo",
                "title": "New Book - 6th Term 3- அன்றாட வாழ்வில் தாவரங்கள்",
                "channel_title": "Ladies Stuff TNPSC",
                "duration": "9 min",
                "views": "100K views"
            }
        ]
    },
    "t3_ch6": {
        "English": [
            {
                "video_id": "YbARkFqcAWw",
                "title": " What are Hardware and Software? | Computer Science for Kids Part 4 | Grades K-2",
                "channel_title": "Ms. Dorismond's Virtual Corner",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "zlT-Lg_QFTA",
                "title": "COMPUTER HARDWARE AND SOFTWARE || COMPUTER FUNDAMENTALS FOR CHILDREN",
                "channel_title": "Make It Easy Education",
                "duration": "10 min",
                "views": "150K views"
            },
            {
                "video_id": "cCT9hjpyLHs",
                "title": "COMPUTER HARDWARE AND SOFTWARE - class 3 chapter 1 (English)",
                "channel_title": "VEDV PUBLICATION",
                "duration": "10 min",
                "views": "150K views"
            }
        ],
        "Tamil": [
            {
                "video_id": "CyQM6O46RJg",
                "title": "6th Science - New Book - 3rd Term - Unit 6 - வன்பொருளும் மென்பொருளும்",
                "channel_title": "Rapid Fire",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "uGkDELSWwxI",
                "title": "6th Science Term 3 unit 6 book back answer in Tamil வன்பொருளும் மென்பொருளும்",
                "channel_title": "Learn The Science",
                "duration": "9 min",
                "views": "100K views"
            },
            {
                "video_id": "_Sn4S4TSePM",
                "title": "6th std Science new book /ஆறாம் வகுப்பு மூன்றாம் பருவம்/ lesson6/வன்பொருள் மென்பொருள்/Full explain",
                "channel_title": "Ramsan Academy",
                "duration": "9 min",
                "views": "100K views"
            }
        ]
    }
}
