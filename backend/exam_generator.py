"""
Vocabulary bank extracted from:
- A1_SD1_Wortliste_02.pdf (Goethe A1 official word list)
- 68532-vocabulary-list-by-topic.pdf (topical vocabulary)
- Collins_German_3000_words_and_phrases.pdf (Collins 3000 words)

This module builds structured prompts for each exam section.
"""

A1_VOCABULARY = {
    "greetings": ["Hallo", "Guten Morgen", "Guten Tag", "Guten Abend", "Auf Wiedersehen", "Tschüss", "Bitte", "Danke", "Entschuldigung", "ja", "nein"],
    "numbers": ["eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "zwanzig", "hundert"],
    "family": ["die Mutter", "der Vater", "die Schwester", "der Bruder", "die Familie", "der Mann", "die Frau", "das Kind", "die Eltern", "der Sohn", "die Tochter"],
    "colors": ["rot", "blau", "grün", "gelb", "schwarz", "weiß", "grau", "braun", "orange", "pink"],
    "food": ["das Brot", "die Butter", "der Käse", "das Fleisch", "der Fisch", "das Gemüse", "das Obst", "die Milch", "der Kaffee", "der Tee", "das Wasser", "der Wein", "das Bier"],
    "days": ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"],
    "months": ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"],
    "time": ["die Uhr", "die Stunde", "die Minute", "heute", "morgen", "gestern", "jetzt", "früh", "spät"],
    "places": ["die Schule", "das Haus", "die Wohnung", "das Büro", "der Bahnhof", "das Krankenhaus", "die Post", "der Supermarkt", "die Stadt", "das Land"],
    "transport": ["das Auto", "der Bus", "der Zug", "das Fahrrad", "das Flugzeug", "das Taxi", "die U-Bahn", "zu Fuß"],
    "body": ["der Kopf", "das Auge", "die Nase", "der Mund", "der Arm", "die Hand", "der Fuß", "der Bauch"],
    "weather": ["das Wetter", "die Sonne", "der Regen", "der Schnee", "der Wind", "heiß", "kalt", "warm", "kühl"],
    "verbs": ["sein", "haben", "machen", "gehen", "kommen", "sprechen", "essen", "trinken", "schlafen", "arbeiten", "wohnen", "heißen", "kaufen", "lernen", "lesen", "schreiben"],
    "adjectives": ["groß", "klein", "alt", "jung", "schön", "gut", "schlecht", "neu", "lang", "kurz", "schnell", "langsam", "billig", "teuer"],
    "professions": ["der Arzt", "die Ärztin", "der Lehrer", "die Lehrerin", "der Student", "die Studentin", "der Kellner", "die Kellnerin", "der Koch", "die Köchin"],
}

A2_VOCABULARY = {
    **A1_VOCABULARY,
    "shopping": ["der Preis", "die Kasse", "das Angebot", "der Rabatt", "bezahlen", "kosten", "günstig", "der Einkauf", "der Laden", "das Kaufhaus"],
    "health": ["das Rezept", "die Apotheke", "der Schmerz", "die Erkältung", "das Fieber", "gesund", "krank", "die Tablette", "der Termin"],
    "travel": ["die Reise", "das Hotel", "das Zimmer", "die Reservierung", "der Koffer", "der Pass", "das Visum", "die Grenze", "die Abreise", "die Ankunft"],
    "work": ["der Beruf", "das Gehalt", "der Chef", "die Kollegin", "die Besprechung", "das Projekt", "der Auftrag", "kündigen", "bewerben", "der Vertrag"],
    "communication": ["das Handy", "die E-Mail", "der Brief", "das Internet", "telefonieren", "schicken", "empfangen", "anrufen", "die Nachricht"],
    "housing": ["die Miete", "der Vermieter", "die Küche", "das Badezimmer", "das Wohnzimmer", "das Schlafzimmer", "der Keller", "der Garten", "die Möbel", "einziehen"],
    "education": ["die Universität", "die Prüfung", "das Zeugnis", "der Abschluss", "das Fach", "der Kurs", "die Note", "bestehen", "durchfallen"],
    "emotions": ["glücklich", "traurig", "wütend", "ängstlich", "überrascht", "zufrieden", "müde", "aufgeregt", "langweilig", "interessant"],
    "environment": ["die Umwelt", "der Müll", "recyceln", "der Strom", "die Energie", "sparen", "die Natur", "das Klima"],
}

SECTION_DURATIONS = {
    "listening": 20,
    "reading": 25,
    "writing": 20,
    "speaking": 15,
}

SECTION_QUESTION_COUNTS = {
    "listening": 5,
    "reading": 6,
    "writing": 3,
    "speaking": 3,
}


def get_vocabulary_context(level: str) -> str:
    vocab = A2_VOCABULARY if level == "A2" else A1_VOCABULARY
    lines = []
    for category, words in vocab.items():
        lines.append(f"  [{category}]: {', '.join(words[:15])}")
    return "\n".join(lines)


def build_listening_prompt(level: str, count: int) -> str:
    vocab_ctx = get_vocabulary_context(level)
    return f"""You are an expert German language examiner creating a {level} Goethe Institute listening exam.

Available {level} vocabulary (use these words appropriately):
{vocab_ctx}

Create {count} listening comprehension questions. For each question:
1. Write a short German audio dialogue or announcement (2-4 sentences) that would be SPOKEN aloud
2. Ask a comprehension question about it
3. Provide 4 answer options (A, B, C, D)
4. Mark the correct answer
5. Give a brief explanation in English

IMPORTANT: 
- Level {level}: {"Simple vocabulary, present tense, everyday situations" if level == "A1" else "Slightly more complex, mix of tenses, broader topics"}
- Audio text should be natural spoken German
- Questions test real listening comprehension

Return ONLY valid JSON in this exact format:
{{
  "questions": [
    {{
      "id": 1,
      "type": "mcq",
      "audio_text": "German text to be read aloud...",
      "question": "Question about what was heard?",
      "options": [
        {{"label": "A", "text": "Option A"}},
        {{"label": "B", "text": "Option B"}},
        {{"label": "C", "text": "Option C"}},
        {{"label": "D", "text": "Option D"}}
      ],
      "correct_answer": "A",
      "explanation": "Explanation in English..."
    }}
  ]
}}"""


def build_reading_prompt(level: str, count: int) -> str:
    vocab_ctx = get_vocabulary_context(level)
    return f"""You are an expert German language examiner creating a {level} Goethe Institute reading exam.

Available {level} vocabulary (use these words appropriately):
{vocab_ctx}

Create {count} reading comprehension questions. Structure them as:
- 2 questions based on a SHORT TEXT (advertisement, notice, or email) 
- 2 questions based on a SHORT DIALOGUE or CONVERSATION
- 2 questions that test vocabulary understanding (fill in or meaning)

For each question, provide 4 options (A, B, C, D) with the correct answer and explanation.

IMPORTANT:
- Level {level}: {"Very simple texts, 3-5 sentences max" if level == "A1" else "Simple to moderate texts, 5-8 sentences, varied topics"}

Return ONLY valid JSON in this exact format:
{{
  "questions": [
    {{
      "id": 1,
      "type": "mcq",
      "passage": "German text passage (include for text-based questions, null for vocab questions)",
      "question": "Question text?",
      "options": [
        {{"label": "A", "text": "Option A"}},
        {{"label": "B", "text": "Option B"}},
        {{"label": "C", "text": "Option C"}},
        {{"label": "D", "text": "Option D"}}
      ],
      "correct_answer": "B",
      "explanation": "Explanation in English..."
    }}
  ]
}}"""


def build_writing_prompt(level: str, count: int) -> str:
    vocab_ctx = get_vocabulary_context(level)
    scenarios = {
        "A1": [
            "Write a short introduction about yourself (name, age, where you live, what you do). Write 3-5 sentences.",
            "Write a short message to a friend cancelling a meeting and suggesting a new time. Write 3-5 sentences.",
            "Fill in a simple form: name, address, telephone, email, occupation.",
        ],
        "A2": [
            "Write an email to a German hotel to book a room for two nights. Include your dates, room preference, and ask about breakfast. Write 5-8 sentences.",
            "Write a short message to your German colleague explaining you will be late to work and why. Write 4-6 sentences.",
            "Describe your daily routine in German. Include what you do in the morning, afternoon, and evening. Write 6-8 sentences.",
        ]
    }
    prompts_list = scenarios.get(level, scenarios["A1"])

    questions_json = []
    for i, prompt in enumerate(prompts_list[:count], 1):
        questions_json.append(f"""    {{
      "id": {i},
      "type": "open",
      "question": "{prompt}",
      "options": null,
      "correct_answer": null,
      "explanation": "Your writing will be evaluated by AI on grammar, vocabulary, and task completion."
    }}""")

    return ",\n".join(questions_json)


def build_speaking_prompt(level: str, count: int) -> str:
    scenarios = {
        "A1": [
            "Introduce yourself: Say your name, where you are from, and what you do.",
            "Describe this picture: You see two people at a table eating. What are they doing?",
            "Answer this question: What do you like to eat and drink?",
        ],
        "A2": [
            "Talk about your last weekend: What did you do? Where did you go? Who were you with?",
            "Describe your home: How many rooms does it have? What do you like most about it?",
            "Role play: You are calling a doctor's office to make an appointment. You have a headache.",
        ]
    }
    prompts = scenarios.get(level, scenarios["A1"])

    questions_json = []
    for i, prompt in enumerate(prompts[:count], 1):
        questions_json.append(f"""    {{
      "id": {i},
      "type": "speaking",
      "question": "{prompt}",
      "options": null,
      "correct_answer": null,
      "explanation": "Speak clearly in German. Your response will be transcribed and evaluated by AI."
    }}""")

    return ",\n".join(questions_json)


def build_evaluation_prompt(level: str, section: str, question: str, user_answer: str) -> str:
    criteria = {
        "writing": f"""Evaluate this {level} German writing response:
TASK: {question}
STUDENT ANSWER: {user_answer}

Evaluate on:
1. Task completion (did they answer the prompt?)
2. Grammar accuracy (correct verb forms, cases, articles)
3. Vocabulary appropriateness (suitable for {level})
4. Fluency and naturalness

Give score 0-100, grade (Excellent/Good/Needs Work/Poor), feedback in English, and specific corrections.""",
        "speaking": f"""Evaluate this {level} German speaking response (transcribed from speech):
TASK: {question}
TRANSCRIBED ANSWER: {user_answer}

Evaluate on:
1. Relevance (did they address the prompt?)
2. Grammar (even in spoken form)
3. Vocabulary range for {level}
4. Communication effectiveness

Give score 0-100, grade (Excellent/Good/Needs Work/Poor), feedback in English, and suggestions for improvement."""
    }
    prompt_text = criteria.get(section, criteria["writing"])
    return f"""{prompt_text}

Return ONLY valid JSON:
{{
  "score": 75,
  "grade": "Good",
  "feedback": "Detailed feedback in English...",
  "corrections": "Specific grammar/vocabulary corrections..."
}}"""


# ── PRACTICE MODE PROMPTS ─────────────────────────────────────────────────────

def build_grammar_prompt(level: str, count: int) -> str:
    """Generates targeted A1/A2 grammar MCQ + fill-in-the-blank questions."""
    topics = {
        "A1": """Topics (cover ALL of these, rotate through them):
1. Articles (der/die/das/den): Use nouns where students commonly mix up gender
2. 'sein' conjugation: include tricky persons (er/sie/es vs wir/ihr)
3. 'haben' conjugation: mix du/er/sie forms which look similar
4. Regular verb conjugation: use verbs where stem-change confuses learners (fahren, laufen, essen, sprechen)
5. Negation: kein/keine/keinen vs nicht — position in sentence matters
6. Adjective endings after definite articles (der alte Mann, die kleine Frau)
7. Time expressions: prepositions with time (am Montag, im Januar, um 8 Uhr)""",
        "A2": """Topics (cover ALL of these, rotate through them):
1. Dative prepositions — include tricky ones: seit (duration vs point), zu vs nach vs in for destinations
2. Accusative vs Dative case choice — same preposition, different meaning (in den Park vs im Park)
3. Modal verbs: conjugation AND meaning + position of infinitive at sentence end
4. Perfect tense: choosing haben vs sein as auxiliary, AND correct participle form
5. Separable verbs: correct particle placement in main clause vs subordinate clause
6. Comparative/Superlative: irregular forms (gut → besser → am besten)
7. Subordinate clause word order with weil/dass/wenn: verb goes to END"""
    }

    mcq_count = max(1, count - 3)  # most are MCQ
    fill_count = min(3, count - mcq_count)  # 2-3 fill-in-the-blank

    return f"""You are a strict German grammar examiner. Create a CHALLENGING {level} grammar quiz.

{topics.get(level, topics["A1"])}

CRITICAL RULES FOR DISTRACTORS (wrong options):
- Wrong options must be PLAUSIBLE — they should be real German words/forms that exist
- They must differ from the correct answer by exactly ONE grammar rule
- Use the most common student MISTAKES as distractors (e.g. for 'das Buch': use 'der', 'die', 'dem' — NOT random words)
- NEVER use obviously silly distractors. Every option should look like it COULD be correct to a beginner
- For verb conjugation: use neighboring persons (du instead of er, wir instead of ich)
- For articles: always use forms from the article table (der/die/das/dem/den/ein/eine/einen/einem)
- For word order: all wrong options should be grammatically possible in some context

Create exactly {count} questions:
- {mcq_count} questions of type "mcq" (choose the correct form)
- {fill_count} questions of type "fill_blank" (student types the missing word — give a short, one-word answer with NO article, just the word form needed)

For fill_blank questions:
- "question" field contains the German sentence with "___" as the blank
- "options" field MUST be null
- "correct_answer" is the EXACT German word that fills the blank (lowercase, no article unless article IS the answer)
- "hint" field: give a one-sentence grammar hint in English (e.g. "Use the dative form after 'mit'")

For mcq questions:
- 4 options (A, B, C, D) — all plausible, differ by one rule

Return ONLY valid JSON:
{{
  "questions": [
    {{
      "id": 1,
      "type": "mcq",
      "passage": null,
      "question": "Wähle den richtigen Artikel: ___ Mutter kocht gern.",
      "options": [
        {{"label": "A", "text": "Der"}},
        {{"label": "B", "text": "Die"}},
        {{"label": "C", "text": "Das"}},
        {{"label": "D", "text": "Den"}}
      ],
      "correct_answer": "B",
      "explanation": "'Mutter' (mother) is feminine → die Mutter. Der = masculine, Das = neuter, Den = masculine accusative — all wrong here.",
      "hint": null
    }},
    {{
      "id": 2,
      "type": "fill_blank",
      "passage": null,
      "question": "Er kommt ___ Deutschland. (from — use the correct preposition)",
      "options": null,
      "correct_answer": "aus",
      "explanation": "'aus' is used for countries of origin (aus Deutschland, aus Indien). 'von' is used for people or specific places.",
      "hint": "Which preposition means 'from' for countries?"
    }}
  ]
}}"""



def build_sentence_prompt(level: str, count: int) -> str:
    """Generates sentence formation exercises with plausible distractors + fill_blank."""
    task_types = {
        "A1": """Include ALL of these question types, rotate evenly:
1. Word order (Verbzweitstellung): The verb MUST be in 2nd position in a statement. Make all wrong options look like they could be sentences.
2. Translation challenge: Translate from English to German. Wrong options use wrong articles, wrong verb form, or wrong word order — each differing by one mistake.
3. Fill-in-the-blank (type=fill_blank): Give a sentence with one word missing (___). Student types: a verb conjugation OR an article OR a preposition.
4. Error spotting: All 4 options look like sentences. Only one is grammatically correct. Others have ONE specific mistake each.""",
        "A2": """Include ALL of these question types, rotate evenly:
1. Time-Manner-Place word order: Sentences with time + place + manner info rearranged. Wrong options swap only one element.
2. Conjunction subordinate clause: 'weil/dass/wenn' clause — verb goes to end. Wrong options have verb in middle.
3. Fill-in-the-blank (type=fill_blank): Missing modal verb form, OR missing past participle, OR missing separable prefix.
4. Modal verb + infinitive: Does the infinitive go to end? Which modal fits the context? Distractors use wrong modals with similar meaning."""
    }

    mcq_count = max(1, count - 3)
    fill_count = min(3, count - mcq_count)

    return f"""You are a strict German language examiner creating CHALLENGING {level} sentence exercises.

{task_types.get(level, task_types["A1"])}

CRITICAL RULES FOR INTENSITY:
- Wrong MCQ options must LOOK almost correct — they should differ from the right answer by only ONE mistake
- All options must be real German sentences (no gibberish). A beginner should genuinely hesitate.
- For fill_blank: the missing word should be a specific inflected form (e.g. 'geht' not just any verb)
- Use real everyday situations: ordering food, asking directions, school, family — things an A1 learner encounters
- Make the question text clear about WHAT to do (Word order? Translation? Fill-in?)

Create exactly {count} questions:
- {mcq_count} of type "mcq"
- {fill_count} of type "fill_blank" (student types the answer; correct_answer is the EXACT word/phrase, options is null)

For fill_blank: question contains "___", options is null, correct_answer is the exact word needed.
For mcq: 4 options each being a full sentence or a single word — all plausible.

Return ONLY valid JSON:
{{
  "questions": [
    {{
      "id": 1,
      "type": "mcq",
      "passage": null,
      "question": "Word order — Which sentence is grammatically correct?",
      "options": [
        {{"label": "A", "text": "Heute ich gehe in die Schule."}},
        {{"label": "B", "text": "Heute gehe ich in die Schule."}},
        {{"label": "C", "text": "Ich heute gehe in die Schule."}},
        {{"label": "D", "text": "In die Schule gehe heute ich."}}
      ],
      "correct_answer": "B",
      "explanation": "When a sentence starts with a time word (Heute), the verb (gehe) must come SECOND, pushing 'ich' to third position: Heute — gehe — ich.",
      "hint": null
    }},
    {{
      "id": 2,
      "type": "fill_blank",
      "passage": null,
      "question": "Er ___ jeden Tag Deutsch. (lernen — conjugate for 'er')",
      "options": null,
      "correct_answer": "lernt",
      "explanation": "Regular verbs: drop '-en' and add '-t' for er/sie/es → lernen → lernt. Common mistake: writing 'lerne' (ich-form) or 'lernen' (infinitive).",
      "hint": "Conjugate 'lernen' for the pronoun 'er'"
    }}
  ]
}}"""

