
import re


# Common technical skills to identify in CVs
TECHNICAL_SKILLS = [
    "Python", "Java", "JavaScript", "TypeScript", "C",
    "C++", "C#", "PHP", "R", "SQL", "HTML", "CSS",
    "React", "Angular", "Vue", "Node.js", "FastAPI",
    "Django", "Flask", "Spring Boot",
    "MySQL", "PostgreSQL", "MongoDB", "SQL Server",
    "Power BI", "Tableau", "Excel",
    "Machine Learning", "Deep Learning",
    "Data Science", "Data Analytics",
    "Artificial Intelligence", "NLP",
    "TensorFlow", "PyTorch", "Scikit-learn",
    "Pandas", "NumPy", "Matplotlib",
    "Git", "GitHub", "Docker", "AWS", "Azure",
    "Linux", "REST API", "Kubernetes"
]


# --------------------------------------------------
# 1. Extract Email
# --------------------------------------------------

def extract_email(text: str):
    """Extract an email address from CV text."""

    pattern = (
        r"\b[A-Za-z0-9._%+-]+@"
        r"[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b"
    )

    match = re.search(pattern, text)

    return match.group(0).lower() if match else None


# --------------------------------------------------
# 2. Extract Phone Number
# --------------------------------------------------

def extract_phone(text: str):
    """Extract a phone number from CV text."""

    pattern = (
        r"(?<!\w)(?:\+?\d{1,3}[\s.-]?)?"
        r"(?:\(?\d{2,4}\)?[\s.-]?)?"
        r"\d{3,4}[\s.-]?\d{4}(?!\w)"
    )

    matches = re.findall(pattern, text)

    for phone in matches:

        digits = re.sub(r"\D", "", phone)

        if 9 <= len(digits) <= 15:
            return phone.strip()

    return None


# --------------------------------------------------
# 3. Extract Candidate Name
# --------------------------------------------------

def extract_name(text: str):
    """
    Extract candidate name from the beginning of a CV.

    Supports names split across consecutive lines,
    such as:

        ALEXANDER JAMES
        MORGAN

    Returns the combined candidate name.
    """

    lines = [
        line.strip()
        for line in text.splitlines()
        if line.strip()
    ]

    ignored_phrases = [
        "curriculum vitae",
        "resume",
        "personal profile",
        "contact",
        "professional summary",
        "profile",
        "education",
        "academic qualifications",
        "academic background",
        "university",
        "work experience",
        "professional experience",
        "employment history",
        "technical skills",
        "skills",
        "projects",
        "certifications",
        "references",
        "computer science",
        "undergraduate",
        "phone",
        "email",
        "mobile",
        "address"
    ]

    def clean_name_line(line: str):
        """Remove unwanted characters from a possible name."""

        return re.sub(
            r"[^A-Za-z\s.'-]",
            "",
            line
        ).strip()

    def is_name_line(line: str, allow_single=False):
        """Check whether a line looks like part of a name."""

        cleaned = clean_name_line(line)

        if not cleaned:
            return False

        normalized = cleaned.lower()

        if any(
            phrase in normalized
            for phrase in ignored_phrases
        ):
            return False

        words = cleaned.split()

        minimum_words = 1 if allow_single else 2

        if not minimum_words <= len(words) <= 5:
            return False

        return all(
            word[0].isupper()
            for word in words
            if word
        )

    # Examine the first 15 non-empty lines
    search_limit = min(15, len(lines))

    for index, line in enumerate(lines[:search_limit]):

        if not is_name_line(line):
            continue

        candidate_name = clean_name_line(line)

        # Check whether the candidate name continues
        # on the immediately following line.
        if index + 1 < search_limit:

            next_line = lines[index + 1]

            if is_name_line(next_line, allow_single=True):

                next_name_part = clean_name_line(next_line)

                combined_name = (
                    candidate_name + " " + next_name_part
                )

                # Prevent excessively long names
                if len(combined_name.split()) <= 5:
                    candidate_name = combined_name

        return candidate_name

    return None


# --------------------------------------------------
# 4. Extract Technical Skills
# --------------------------------------------------

def extract_skills(text: str):
    """Identify technical skills mentioned in a CV."""

    found_skills = []

    for skill in TECHNICAL_SKILLS:

        pattern = (
            r"(?<![A-Za-z0-9])"
            + re.escape(skill)
            + r"(?![A-Za-z0-9])"
        )

        if re.search(pattern, text, re.IGNORECASE):
            found_skills.append(skill)

    return ", ".join(found_skills) if found_skills else None


# --------------------------------------------------
# 5. Extract CV Sections
# --------------------------------------------------

def extract_section(text: str, keywords: list):
    """Extract text belonging to a particular CV section."""

    lines = text.splitlines()

    start_index = None

    section_headers = [
        "education",
        "academic qualifications",
        "academic background",
        "work experience",
        "professional experience",
        "employment history",
        "experience",
        "skills",
        "technical skills",
        "projects",
        "certifications",
        "references",
        "personal details",
        "contact details"
    ]

    for index, line in enumerate(lines):

        normalized = line.strip().lower().strip(": ")

        if normalized in keywords:
            start_index = index + 1
            break

    if start_index is None:
        return None

    extracted_lines = []

    for line in lines[start_index:]:

        normalized = line.strip().lower().strip(": ")

        if normalized in section_headers:
            break

        if line.strip():
            extracted_lines.append(line.strip())

    result = "\n".join(extracted_lines).strip()

    return result if result else None


# --------------------------------------------------
# 6. Extract All Candidate Information
# --------------------------------------------------

def extract_candidate_info(text: str):
    """
    Extract candidate information from raw CV text.

    Returns a dictionary matching the Candidate database model.
    """

    if not text or not text.strip():
        raise ValueError("CV text is empty.")

    candidate_data = {

        "full_name": extract_name(text),

        "email": extract_email(text),

        "phone": extract_phone(text),

        "education": extract_section(
            text,
            [
                "education",
                "academic qualifications",
                "academic background"
            ]
        ),

        "work_experience": extract_section(
            text,
            [
                "work experience",
                "professional experience",
                "employment history",
                "experience"
            ]
        ),

        "skills": extract_skills(text)
    }

    return candidate_data
