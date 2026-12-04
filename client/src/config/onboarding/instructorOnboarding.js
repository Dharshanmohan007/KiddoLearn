import aboutYouImg from "../../assets/onboarding/instructor/about-you.png";
import teachingPreferencesImg from "../../assets/onboarding/instructor/teaching-preferences.png";
import teachingGoalsImg from "../../assets/onboarding/instructor/teaching-goals.png";
import { buildInstructorOnboardingPayload } from "../../services/onboardingService";

export const instructorOnboardingConfig = {
  role: "instructor",
  roleLabel: "Instructor",
  submitLabel: "Submit Profile",
  buildPayload: buildInstructorOnboardingPayload,
  steps: [
    {
      id: "about-you",
      title: "About you",
      rightPanel: {
        illustration: aboutYouImg,
        illustrationAlt: "Friendly educator holding an open textbook",
        heading: "Share Your Expertise",
        description:
          "Tell students and administrators about your core subject specialization and academic credentials.",
      },
      questions: [
        {
          id: "subjectSpecialization",
          label: "Subject Specialization",
          helperText: "Enter your primary subject area or pick a common combination below.",
          type: "text",
          required: true,
          placeholder: "e.g. Mathematics & Science",
          errorMessage: "Please enter your subject specialization.",
          suggestions: [
            { label: "Mathematics & Science", icon: "Atom" },
            { label: "English & Literature", icon: "BookOpen" },
            { label: "Computer Science", icon: "Monitor" },
            { label: "Social Science", icon: "Globe" },
            { label: "Physics & Chemistry", icon: "FlaskConical" },
          ],
        },
        {
          id: "qualifications",
          label: "Qualifications",
          helperText: "Include your degrees or teaching certifications.",
          type: "text",
          required: true,
          placeholder: "e.g. M.Sc. Mathematics, B.Ed",
          errorMessage: "Please enter your qualifications.",
          suggestions: [
            { label: "M.Sc., B.Ed", icon: "GraduationCap" },
            { label: "M.A., B.Ed", icon: "Award" },
            { label: "B.Tech", icon: "Code2" },
            { label: "B.Ed", icon: "BookmarkCheck" },
            { label: "Ph.D.", icon: "Sparkles" },
          ],
        },
      ],
    },
    {
      id: "teaching-experience",
      title: "TEACHING EXPERIENCE",
      rightPanel: {
        illustration: teachingPreferencesImg,
        illustrationAlt: "Enthusiastic educator holding a tablet with a glowing lightbulb",
        heading: "Inspire Every Classroom",
        description:
          "Highlight your years in education so learners and reviewers understand your classroom depth.",
      },
      questions: [
        {
          id: "experienceYears",
          label: "Years of Experience",
          helperText: "Enter total years of teaching or tutoring experience (0 or more).",
          type: "number",
          required: true,
          min: 0,
          max: 60,
          step: 1,
          placeholder: "e.g. 5",
          errorMessage: "Please enter a valid non-negative number of years.",
          quickPicks: [
            { value: 1, label: "1 Year", icon: "Star" },
            { value: 3, label: "3 Years", icon: "BookOpen" },
            { value: 5, label: "5 Years", icon: "Award" },
            { value: 10, label: "10+ Years", icon: "Trophy" },
          ],
        },
      ],
    },
    {
      id: "teaching-goals",
      title: "YOUR TEACHING PROFILE",
      rightPanel: {
        illustration: teachingGoalsImg,
        illustrationAlt: "Inspiring educator holding a graduation cap and star trophy",
        heading: "Empower Young Minds",
        description:
          "Introduce yourself and your teaching mission before submitting your profile for admin approval.",
      },
      questions: [
        {
          id: "bio",
          label: "Professional Bio",
          helperText:
            "Describe your teaching background, grade levels you enjoy mentoring, and approach.",
          type: "textarea",
          required: true,
          rows: 5,
          maxLength: 600,
          placeholder:
            "e.g. Passionate STEM educator with 5+ years teaching middle and high school students.",
          errorMessage: "Please write a short professional bio.",
        },
      ],
    },
  ],
};

export default instructorOnboardingConfig;
