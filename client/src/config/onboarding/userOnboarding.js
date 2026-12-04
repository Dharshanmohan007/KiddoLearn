import aboutYouImg from "../../assets/onboarding/user/about-you.png";
import preferencesImg from "../../assets/onboarding/user/preferences.png";
import learningGoalsImg from "../../assets/onboarding/user/learning-goals.png";
import { buildStudentOnboardingPayload } from "../../services/onboardingService";

export const userOnboardingConfig = {
  role: "user",
  roleLabel: "Student",
  submitLabel: "Finish Setup",
  buildPayload: buildStudentOnboardingPayload,
  steps: [
    {
      id: "about-you",
      title: "About you",
      rightPanel: {
        illustration: aboutYouImg,
        illustrationAlt: "Student studying at a desk with a book and magnifying glass",
        heading: "Learn At Your Own Pace",
        description:
          "Personalized learning paths crafted to help you master concepts and achieve your best.",
      },
      questions: [
        {
          id: "grade",
          label: "Which class are you currently studying?",
          type: "single",
          required: true,
          columns: 5,
          errorMessage: "Please select your current class.",
          options: [
            { value: "Pre-KG", label: "Pre-KG", icon: "Sun" },
            { value: "LKG", label: "LKG", icon: "Moon" },
            { value: "UKG", label: "UKG", icon: "Star" },
            { value: "Class 1", label: "Class 1", icon: "BookText" },
            { value: "Class 2", label: "Class 2", icon: "Pencil" },
            { value: "Class 3", label: "Class 3", icon: "Triangle" },
            { value: "Class 4", label: "Class 4", icon: "Globe" },
            { value: "Class 5", label: "Class 5", icon: "Sparkles" },
            { value: "Class 6", label: "Class 6", icon: "Calculator" },
            { value: "Class 7", label: "Class 7", icon: "BookOpen" },
            { value: "Class 8", label: "Class 8", icon: "Code2" },
            { value: "Class 9", label: "Class 9", icon: "FlaskConical" },
            { value: "Class 10", label: "Class 10", icon: "Trophy" },
            { value: "Class 11", label: "Class 11", icon: "Target" },
            { value: "Class 12", label: "Class 12", icon: "GraduationCap" },
          ],
        },
        {
          id: "board",
          label: "Which educational board do you follow?",
          type: "single",
          required: true,
          columns: 5,
          errorMessage: "Please select your educational board.",
          options: [
            { value: "ICSE", label: "ICSE", icon: "Award" },
            { value: "CBSE", label: "CBSE", icon: "BookmarkCheck" },
            { value: "State Board", label: "State Board", icon: "Landmark" },
            { value: "IB", label: "IB", icon: "Globe2" },
            { value: "Other", label: "Other", icon: "LayoutGrid" },
          ],
        },
      ],
    },
    {
      id: "learning-preferences",
      title: "LEARNING PREFERENCES",
      rightPanel: {
        illustration: preferencesImg,
        illustrationAlt: "Student cheering with arms raised",
        heading: "Shape Your Study Rhythm",
        description:
          "Choose the lesson formats and daily routine that keep you curious, focused, and confident.",
      },
      questions: [
        {
          id: "learningStyle",
          label: "How do you prefer to learn?",
          type: "single",
          required: true,
          columns: 3,
          errorMessage: "Please choose your preferred learning style.",
          options: [
            { value: "Video Lessons", label: "Video Lessons", icon: "Play" },
            { value: "Audio Lessons", label: "Audio Lessons", icon: "Headphones" },
            { value: "Reading & Notes", label: "Reading & Notes", icon: "BookOpenText" },
            { value: "Interactive Quizzes", label: "Interactive Quizzes", icon: "Gamepad2" },
            { value: "A Mix of Everything", label: "A Mix of Everything", icon: "Star" },
          ],
        },
        {
          id: "dailyStudyTime",
          label: "How much time can you spend learning each day?",
          type: "single",
          required: true,
          columns: 3,
          errorMessage: "Please choose your daily study time.",
          options: [
            { value: "15-30 Minutes", label: "15–30 Minutes", icon: "Clock" },
            { value: "30-60 Minutes", label: "30–60 Minutes", icon: "Clock3" },
            { value: "1-2 Hours", label: "1–2 Hours", icon: "Hourglass" },
            { value: "More than 2 Hours", label: "More than 2 Hours", icon: "Zap" },
          ],
        },
      ],
    },
    {
      id: "learning-goals",
      title: "YOUR LEARNING GOALS",
      rightPanel: {
        illustration: learningGoalsImg,
        illustrationAlt: "Student standing and giving a thumbs up",
        heading: "Reach Every Milestone",
        description:
          "Set clear learning goals and dive into the subjects that excite you most every day.",
      },
      questions: [
        {
          id: "primaryGoal",
          label: "What's your main learning goal?",
          type: "single",
          required: true,
          columns: 3,
          errorMessage: "Please select your main learning goal.",
          options: [
            { value: "Score Better in Exams", label: "Score Better in Exams", icon: "Target" },
            {
              value: "Improve Subject Knowledge",
              label: "Improve Subject Knowledge",
              icon: "Lightbulb",
            },
            { value: "Learn New Skills", label: "Learn New Skills", icon: "Rocket" },
          ],
        },
        {
          id: "favoriteSubjects",
          label: "Which subjects interest you the most?",
          helperText: "Select one or more subjects",
          type: "multiple",
          required: true,
          columns: 3,
          errorMessage: "Please select at least one subject.",
          options: [
            { value: "Mathematics", label: "Mathematics", icon: "Calculator" },
            { value: "Science", label: "Science", icon: "Atom" },
            { value: "English", label: "English", icon: "BookOpen" },
            { value: "Social Science", label: "Social Science", icon: "Globe" },
            { value: "Computer Science", label: "Computer Science", icon: "Monitor" },
            { value: "All Subjects", label: "All Subjects", icon: "LayoutGrid" },
          ],
        },
      ],
    },
  ],
};

export default userOnboardingConfig;
