"""Chapter review for the one chapter absent from MI's original 19 banks."""
def computer_practice(language):
    if language == "Tamil":
        choices = [
            ("ஒரு படத்தைத் தாளில் பெற எதைப் பயன்படுத்துவாய்?", ["ஒலிபெருக்கி", "அச்சுப்பொறி", "சுட்டி", "விசைப்பலகை"], 1),
            ("எந்தக் கருவி தரவைச் செயலாக்குகிறது?", ["திரை", "விசைப்பலகை", "மையச் செயலகம்", "அச்சுப்பொறி"], 2),
            ("ஒரு பைட்டில் எத்தனை பிட்கள் உள்ளன?", ["எட்டு", "நான்கு", "இரண்டு", "பதினாறு"], 0),
            ("கம்பியில்லாமல் சுட்டியை இணைக்க உதவுவது எது?", ["மின்வடம்", "திரை", "அச்சுப்பொறி", "புளூடூத்"], 3),
            ("ஒரு கட்டுரையைத் தட்டச்சு செய்ய எது தேவை?", ["திரை", "விசைப்பலகை", "அச்சுப்பொறி", "ஒலிபெருக்கி"], 1)]
        prompts = [
            ("உள்ளீட்டுக் கருவிகள் இரண்டைக் கூறுக.", "சுட்டி, விசைப்பலகை."),
            ("ஒரு பிட்டின் மதிப்புகள் யாவை?", "பூச்சியம் அல்லது ஒன்று."),
            ("வைஃபையின் பயன் என்ன?", "கம்பியின்றிக் கணினியை வலையமைப்புடன் இணைக்க உதவுகிறது."),
            ("தட்டச்சு செய்த எழுத்து திரையில் தோன்றுவதை விளக்குக.", "விசைப்பலகை உள்ளீட்டை அனுப்புகிறது. மையச் செயலகம் தரவைச் செயலாக்குகிறது. திரை எழுத்தைக் காட்டுகிறது."),
            ("வடம் மற்றும் கம்பியில்லா இணைப்புகளை ஒப்பிடுக.", "யூ.எஸ்.பி. வடம் வழியாகச் சுட்டியை இணைக்கலாம். புளூடூத் சுட்டிக்கு இணைப்பு வடம் தேவையில்லை.")]
    else:
        choices = [
            ("Which device puts your drawing on paper?", ["Speaker", "Printer", "Mouse", "Keyboard"], 1),
            ("Which component processes instructions?", ["Screen", "Keyboard", "CPU", "Printer"], 2),
            ("How many bits make one byte?", ["Eight", "Four", "Two", "Sixteen"], 0),
            ("Which connection lets you use a nearby mouse without a cable?", ["Power cable", "HDMI", "Printer cable", "Bluetooth"], 3),
            ("Which device lets you type an essay?", ["Monitor", "Keyboard", "Printer", "Speaker"], 1)]
        prompts = [
            ("Name two input devices.", "A mouse and a keyboard."),
            ("Which values can a bit represent?", "Zero or one."),
            ("What does Wi-Fi let your laptop do?", "Join a wireless network."),
            ("Trace a letter from a key press to the screen.", "The keyboard sends input, the CPU processes the data and the screen displays the letter as output."),
            ("Compare two ways to connect a mouse.", "A wired mouse connects through a cable to a USB port. A wireless Bluetooth mouse can pair with a nearby computer without that cable.")]
    return [dict(type="mcq", text=q, options=o, correctAnswer=str(a), marks=1) for q,o,a in choices] + [
        dict(type="short" if i<3 else "descriptive", text=q, correctAnswer=a, marks=2 if i<3 else 5)
        for i,(q,a) in enumerate(prompts)]
