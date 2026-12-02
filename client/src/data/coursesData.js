import scienceImg from "../assets/courses/science-explorers.jpg";
import algebraImg from "../assets/courses/board-exam-mastery.jpg";
import seniorImg from "../assets/courses/senior-physics-calculus.jpg";
import suryaAvatar from "../assets/instructors/surya-chandran.jpg";
import arjunAvatar from "../assets/instructors/arjun-mehta.jpg";
import ananyaAvatar from "../assets/instructors/ananya-iyer.jpg";

export const SAVED_STORAGE_KEY = "kiddo_saved_courses";
export const ENROLLED_STORAGE_KEY = "kiddo_enrolled_courses";

const RAW_COURSES = [
  {
    id: "early-phonics-numbers",
    gradeLabel: "Pre-KG - Std 3",
    minGrade: 0,
    maxGrade: 3,
    category: "English",
    board: "CBSE",
    level: "Early Learners",
    duration: "10h 20m",
    image:
      "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=640&q=75&auto=format&fit=crop",
    rating: 4.9,
    reviewCount: 7420,
    enrolledCount: 12180,
    title: "Early Phonics, Reading & Joyful Words",
    description:
      "Playful letter sounds, sight words, storytelling, and early reading confidence for young learners.",
    overview:
      "Built for Pre-KG through Std 3 students, this joyful reading studio introduces phonics blends, rhyming patterns, guided read-alouds, and picture-story comprehension at a gentle, engaging pace.",
    fee: 449,
    originalFee: 899,
    instructor: {
      name: "Ananya Iyer",
      designation: "Early Literacy Educator",
      avatar: ananyaAvatar,
      experience: "8+ years in early childhood reading & phonics",
      bio: "Creates story-led phonics sessions that spark reading curiosity and strong pronunciation habits early on.",
    },
    highlights: [
      "Letter sounds, vowel blends, and interactive word-building cards",
      "Animated picture-story read-alouds for vocabulary growth",
      "Simple tracing and sentence-building practice sheets",
      "Parent-guided weekend reading mini-games",
    ],
    curriculum: [
      {
        title: "Module 1: Phonics Sounds & Blends",
        duration: "3h 20m",
        lessons: [
          { id: "epn-1", title: "Letter Sounds & Short Vowel Fun", duration: "22m" },
          { id: "epn-2", title: "Consonant Blends & Word Families", duration: "26m" },
        ],
      },
      {
        title: "Module 2: Sight Words & Short Sentences",
        duration: "3h 30m",
        lessons: [
          { id: "epn-3", title: "Everyday Sight Words Flash Studio", duration: "24m" },
          { id: "epn-4", title: "Building Simple Picture Sentences", duration: "28m" },
        ],
      },
      {
        title: "Module 3: Storytime & Listening Comprehension",
        duration: "3h 30m",
        lessons: [
          { id: "epn-5", title: "Read-Along Adventure Stories", duration: "30m" },
          { id: "epn-6", title: "Retelling Stories in Your Own Words", duration: "25m" },
        ],
      },
    ],
  },
  {
    id: "foundational-maths",
    gradeLabel: "Std 1 - 5",
    minGrade: 0,
    maxGrade: 5,
    category: "Mathematics",
    board: "CBSE",
    level: "Beginner Friendly",
    duration: "12h 30m",
    image:
      "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=640&q=75&auto=format&fit=crop",
    rating: 4.8,
    reviewCount: 12420,
    enrolledCount: 18540,
    title: "Foundational Maths & Mental Arithmetic",
    description:
      "Build strong number sense, fractions, and geometry through interactive visual puzzles and guided practice.",
    overview:
      "Designed for primary learners from Std 1 to Std 5, this course turns foundational arithmetic into an engaging visual journey. Students master number sense, quick mental math tricks, fractions, and everyday geometry with guided step-by-step practice sheets.",
    fee: 499,
    originalFee: 999,
    instructor: {
      name: "Ananya Iyer",
      designation: "Primary Mathematics Mentor",
      avatar: ananyaAvatar,
      experience: "8+ years teaching primary & middle school maths",
      bio: "Specializes in visual math models and joyful problem-solving techniques that help young learners build lasting confidence with numbers.",
    },
    highlights: [
      "Visual number lines, fraction bars, and interactive geometry puzzles",
      "Daily 10-minute mental arithmetic speed drills for accuracy",
      "Chapter-wise practice worksheets with step-by-step solutions",
      "Parent-friendly weekly progress checkpoints and revision quizzes",
    ],
    curriculum: [
      {
        title: "Module 1: Number Sense & Place Value",
        duration: "4h 10m",
        lessons: [
          { id: "fm-1", title: "Understanding Place Value Visually", duration: "22m" },
          { id: "fm-2", title: "Mental Addition & Subtraction Shortcuts", duration: "28m" },
          { id: "fm-3", title: "Number Patterns & Skip Counting Games", duration: "25m" },
        ],
      },
      {
        title: "Module 2: Multiplication, Division & Fractions",
        duration: "4h 15m",
        lessons: [
          { id: "fm-4", title: "Array Models for Quick Multiplication", duration: "30m" },
          { id: "fm-5", title: "Equal Sharing & Fair Division", duration: "26m" },
          { id: "fm-6", title: "Comparing Fractions with Visual Strips", duration: "32m" },
        ],
      },
      {
        title: "Module 3: Shapes, Measurement & Word Problems",
        duration: "4h 05m",
        lessons: [
          { id: "fm-7", title: "2D & 3D Shapes Around Us", duration: "24m" },
          { id: "fm-8", title: "Time, Money & Metric Units", duration: "29m" },
        ],
      },
    ],
  },
  {
    id: "creative-science-discovery",
    gradeLabel: "Std 1 - 5",
    minGrade: 1,
    maxGrade: 5,
    category: "Science",
    board: "State Board",
    level: "Primary Discovery",
    duration: "11h 15m",
    image:
      "https://images.unsplash.com/photo-1516627145497-ae6968895b74?w=640&q=75&auto=format&fit=crop",
    rating: 4.8,
    reviewCount: 6890,
    enrolledCount: 10920,
    title: "Creative Science & Everyday Discovery",
    description:
      "Explore plants, weather, solar system, and safe kitchen experiments made for curious young minds.",
    overview:
      "Hands-on primary science explorations that explain how seeds sprout, why seasons change, how magnets attract, and what keeps our planet healthy through animated visuals and fun home activities.",
    fee: 549,
    originalFee: 1099,
    instructor: {
      name: "Surya Chandran",
      designation: "Primary Science Educator",
      avatar: suryaAvatar,
      experience: "10+ years designing activity-based science kits",
      bio: "Turns household objects into safe, eye-opening science discoveries that nurture lifelong curiosity.",
    },
    highlights: [
      "Animated earth, weather, and solar system explorations",
      "Safe kitchen-table mini experiments with observation logs",
      "Animal habitats, plant life cycles, and nutrition basics",
      "Visual picture quizzes at the end of every module",
    ],
    curriculum: [
      {
        title: "Module 1: Plants, Animals & Habitats",
        duration: "3h 45m",
        lessons: [
          { id: "csd-1", title: "How Seeds Grow & Leaves Make Food", duration: "25m" },
          { id: "csd-2", title: "Animal Adaptations Across Habitats", duration: "27m" },
        ],
      },
      {
        title: "Module 2: Water, Weather & Our Solar System",
        duration: "3h 50m",
        lessons: [
          { id: "csd-3", title: "The Water Cycle & Cloud Types", duration: "26m" },
          { id: "csd-4", title: "Journey Through the Eight Planets", duration: "30m" },
        ],
      },
      {
        title: "Module 3: Magnets, Shadows & Simple Machines",
        duration: "3h 40m",
        lessons: [
          { id: "csd-5", title: "Playful Magnets & Compass Magic", duration: "24m" },
          { id: "csd-6", title: "Light, Shadows & Levers in Toys", duration: "28m" },
        ],
      },
    ],
  },
  {
    id: "olympiad-reasoning",
    gradeLabel: "Std 3 - 8",
    minGrade: 3,
    maxGrade: 8,
    category: "Coding & Logic",
    board: "CBSE",
    level: "Intermediate",
    duration: "15h 00m",
    image:
      "https://images.unsplash.com/photo-1588072432836-e10032774350?w=640&q=75&auto=format&fit=crop",
    rating: 4.8,
    reviewCount: 5460,
    enrolledCount: 9840,
    title: "Logical Reasoning & Olympiad Foundation",
    description:
      "Sharpen analytical thinking, pattern recognition, and speed-solving techniques for competitive school exams.",
    overview:
      "Develop structured analytical reasoning for national math & science Olympiads. Covers series completion, spatial puzzles, coding-decoding, Venn diagrams, and timed aptitude drills.",
    fee: 649,
    originalFee: 1299,
    instructor: {
      name: "Arjun Mehta",
      designation: "Olympiad Aptitude Coach",
      avatar: arjunAvatar,
      experience: "10+ years coaching IMO & NSO qualifiers",
      bio: "Equips students with pattern-recognition playbooks and elimination strategies to solve tricky Olympiad questions in seconds.",
    },
    highlights: [
      "Verbal & non-verbal reasoning patterns explained step by step",
      "Spatial visualization, mirror images, and cube folding techniques",
      "Elimination heuristics for multiple-choice Olympiad tests",
      "Timed Achievers Section practice sets with video walkthroughs",
    ],
    curriculum: [
      {
        title: "Module 1: Patterns, Series & Analogies",
        duration: "5h 00m",
        lessons: [
          { id: "or-1", title: "Number & Alphabet Sequence Rules", duration: "28m" },
          { id: "or-2", title: "Coding-Decoding & Blood Relations", duration: "31m" },
        ],
      },
      {
        title: "Module 2: Visual & Spatial Reasoning",
        duration: "5h 15m",
        lessons: [
          { id: "or-3", title: "Mirror, Water Images & Paper Folding", duration: "29m" },
          { id: "or-4", title: "Counting Figures & Embedded Shapes", duration: "30m" },
        ],
      },
      {
        title: "Module 3: Olympiad Mock Drills",
        duration: "4h 45m",
        lessons: [
          { id: "or-5", title: "Achievers Section High-Order Puzzles", duration: "35m" },
          { id: "or-6", title: "Timed Full Olympiad Mock Practice", duration: "40m" },
        ],
      },
    ],
  },
  {
    id: "english-grammar-writing",
    gradeLabel: "Std 4 - 10",
    minGrade: 4,
    maxGrade: 10,
    category: "English",
    board: "State Board",
    level: "All Levels",
    duration: "14h 10m",
    image:
      "https://images.unsplash.com/photo-1513258496099-48168024aec0?w=640&q=75&auto=format&fit=crop",
    rating: 4.9,
    reviewCount: 9510,
    enrolledCount: 16900,
    title: "English Grammar, Reading & Writing Studio",
    description:
      "Master comprehension, essay writing, and confident communication with structured weekly feedback.",
    overview:
      "Strengthen grammar accuracy, reading comprehension speed, and persuasive essay and letter writing. Ideal for students looking to elevate both school English scores and everyday spoken/written clarity.",
    fee: 599,
    originalFee: 1199,
    instructor: {
      name: "Surya Chandran",
      designation: "English Communication Coach",
      avatar: suryaAvatar,
      experience: "9+ years coaching academic writing & comprehension",
      bio: "Helps students organize thoughts cleanly and eliminate common grammar pitfalls using practical writing frameworks.",
    },
    highlights: [
      "Tenses, active/passive voice, clauses, and punctuation workshops",
      "Unseen passage comprehension strategies for high exam accuracy",
      "Structured templates for essays, formal letters, and reports",
      "Weekly writing prompts with rubric-based self-review guides",
    ],
    curriculum: [
      {
        title: "Module 1: Core Grammar Foundations",
        duration: "4h 50m",
        lessons: [
          { id: "egw-1", title: "Mastering Tenses & Subject-Verb Agreement", duration: "30m" },
          { id: "egw-2", title: "Direct/Indirect Speech & Active/Passive Voice", duration: "32m" },
        ],
      },
      {
        title: "Module 2: Reading Comprehension & Vocabulary",
        duration: "4h 20m",
        lessons: [
          { id: "egw-3", title: "Inference & Tone in Unseen Passages", duration: "28m" },
          { id: "egw-4", title: "Context Clues & Academic Vocabulary", duration: "26m" },
        ],
      },
      {
        title: "Module 3: Structured Writing Studio",
        duration: "5h 00m",
        lessons: [
          { id: "egw-5", title: "Paragraph Cohesion & Essay Outlining", duration: "34m" },
          { id: "egw-6", title: "Formal Letters, Notices & Analytical Paragraphs", duration: "31m" },
        ],
      },
    ],
  },
  {
    id: "science-explorers",
    gradeLabel: "Std 6 - 8",
    minGrade: 6,
    maxGrade: 8,
    category: "Science",
    board: "CBSE",
    level: "Middle School Core",
    duration: "16h 15m",
    image: scienceImg,
    rating: 4.7,
    reviewCount: 8910,
    enrolledCount: 14200,
    title: "Science Explorers: Physics & Living World",
    description:
      "Clear concept breakdowns, animated experiments, and chapter-end quizzes aligned to school syllabi.",
    overview:
      "Explore how forces, light, electricity, and living ecosystems work in the real world. Every chapter pairs crisp concept explanations with virtual lab demonstrations and exam-ready conceptual quizzes aligned to middle-school curricula.",
    fee: 699,
    originalFee: 1299,
    instructor: {
      name: "Surya Chandran",
      designation: "Senior Science Educator",
      avatar: suryaAvatar,
      experience: "11+ years in middle school physics & life sciences",
      bio: "Passionate about inquiry-based learning, turning everyday phenomena into memorable classroom experiments and clear visual explanations.",
    },
    highlights: [
      "Animated lab experiments for optics, circuits, and motion",
      "Illustrated biology breakdowns covering cells, plants, and human systems",
      "Diagram labeling practice and NCERT/CBSE aligned chapter quizzes",
      "Downloadable summary notes for fast pre-exam revision",
    ],
    curriculum: [
      {
        title: "Module 1: Motion, Force & Light",
        duration: "5h 40m",
        lessons: [
          { id: "se-1", title: "Forces, Friction & Pressure in Action", duration: "32m" },
          { id: "se-2", title: "Reflection & Refraction with Ray Diagrams", duration: "35m" },
          { id: "se-3", title: "Simple Electric Circuits & Safety", duration: "28m" },
        ],
      },
      {
        title: "Module 2: Matter & Chemical Changes",
        duration: "5h 10m",
        lessons: [
          { id: "se-4", title: "Physical vs Chemical Changes Lab", duration: "27m" },
          { id: "se-5", title: "Acids, Bases & Natural Indicators", duration: "31m" },
        ],
      },
      {
        title: "Module 3: The Living World & Ecosystems",
        duration: "5h 25m",
        lessons: [
          { id: "se-6", title: "Plant Nutrition & Photosynthesis", duration: "29m" },
          { id: "se-7", title: "Human Respiration & Circulation", duration: "34m" },
        ],
      },
    ],
  },
  {
    id: "young-coders-python",
    gradeLabel: "Std 6 - 12",
    minGrade: 6,
    maxGrade: 12,
    category: "Coding & Logic",
    board: "CBSE",
    level: "Beginner to Intermediate",
    duration: "19h 50m",
    image:
      "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=640&q=75&auto=format&fit=crop",
    rating: 4.8,
    reviewCount: 7180,
    enrolledCount: 15120,
    title: "Young Coders: Logic, Web & Python",
    description:
      "Hands-on coding projects designed for school students to learn programming fundamentals from scratch.",
    overview:
      "A project-first coding program where school learners build interactive web pages with HTML & CSS and transition smoothly into Python programming, loops, functions, and mini-games.",
    fee: 799,
    originalFee: 1599,
    instructor: {
      name: "Arjun Mehta",
      designation: "Computer Science Instructor",
      avatar: arjunAvatar,
      experience: "7+ years teaching youth coding & CS fundamentals",
      bio: "Guides school students from block logic to clean Python and web code through fun, tangible weekend builds.",
    },
    highlights: [
      "Zero prior coding experience required — starts from computational logic",
      "Build 3 responsive web mini-projects with HTML5 & modern CSS",
      "Learn Python variables, loops, lists, and functions with mini-games",
      "Debugging challenges that build real problem-solving independence",
    ],
    curriculum: [
      {
        title: "Module 1: Computational Thinking & Web Basics",
        duration: "6h 20m",
        lessons: [
          { id: "ycp-1", title: "How Websites Work: HTML Structure", duration: "30m" },
          { id: "ycp-2", title: "Styling Pages with CSS Flexbox & Cards", duration: "36m" },
        ],
      },
      {
        title: "Module 2: Python Foundations",
        duration: "7h 10m",
        lessons: [
          { id: "ycp-3", title: "Variables, Input & Conditional Logic", duration: "33m" },
          { id: "ycp-4", title: "Loops, Lists & Reusable Functions", duration: "38m" },
        ],
      },
      {
        title: "Module 3: Capstone Mini-Games",
        duration: "6h 20m",
        lessons: [
          { id: "ycp-5", title: "Quiz Engine & Score Tracker in Python", duration: "40m" },
          { id: "ycp-6", title: "Publishing Your Student Portfolio Page", duration: "35m" },
        ],
      },
    ],
  },
  {
    id: "board-exam-mastery",
    gradeLabel: "Std 9 - 10",
    minGrade: 9,
    maxGrade: 10,
    category: "Mathematics",
    board: "State Board",
    level: "Board Prep Intensive",
    duration: "22h 40m",
    image: algebraImg,
    rating: 4.9,
    reviewCount: 15724,
    enrolledCount: 24680,
    title: "Board Exam Mastery: Algebra & Trigonometry",
    description:
      "Step-by-step problem solving, timed mock tests, and live doubt sessions for high-scoring board prep.",
    overview:
      "Built for Std 9 and Std 10 students targeting top scores in board examinations. Covers quadratic equations, coordinate geometry, triangles, and trigonometric identities with worked previous-year questions and timed mock test series.",
    fee: 899,
    originalFee: 1799,
    instructor: {
      name: "Arjun Mehta",
      designation: "Mathematics Lead Mentor",
      avatar: arjunAvatar,
      experience: "12+ years mentoring Class 10 board toppers",
      bio: "Known for structured step-marking strategies and breaking tough board problems into simple, repeatable methods.",
    },
    highlights: [
      "Complete coverage of Polynomials, Quadratics, AP, and Trigonometry",
      "10+ full-length timed mock papers with detailed marking schemes",
      "Previous 10 years' board exam problem walkthroughs",
      "Weekly live doubt-clearing sessions and formula cheat sheets",
    ],
    curriculum: [
      {
        title: "Module 1: Algebra & Quadratic Equations",
        duration: "8h 10m",
        lessons: [
          { id: "bem-1", title: "Pair of Linear Equations: Graphical & Algebraic", duration: "38m" },
          { id: "bem-2", title: "Quadratic Roots & Discriminant Mastery", duration: "42m" },
          { id: "bem-3", title: "Arithmetic Progressions Word Problems", duration: "36m" },
        ],
      },
      {
        title: "Module 2: Trigonometry & Applications",
        duration: "7h 45m",
        lessons: [
          { id: "bem-4", title: "Trigonometric Ratios & Identity Proofs", duration: "40m" },
          { id: "bem-5", title: "Heights and Distances Exam Drills", duration: "35m" },
        ],
      },
      {
        title: "Module 3: Coordinate Geometry & Mock Series",
        duration: "6h 45m",
        lessons: [
          { id: "bem-6", title: "Distance, Section Formula & Triangles", duration: "34m" },
          { id: "bem-7", title: "Full Syllabus Timed Mock Evaluation", duration: "45m" },
        ],
      },
    ],
  },
  {
    id: "board-science-combo",
    gradeLabel: "Std 9 - 10",
    minGrade: 9,
    maxGrade: 10,
    category: "Science",
    board: "State Board",
    level: "Board Prep",
    duration: "21h 15m",
    image:
      "https://images.unsplash.com/photo-1582719471384-894fbb16e074?w=640&q=75&auto=format&fit=crop",
    rating: 4.8,
    reviewCount: 11230,
    enrolledCount: 19400,
    title: "Board Science: Physics, Chemistry & Biology",
    description:
      "High-yield board diagrams, balanced chemical equations, and numerical drills for Std 9 & 10.",
    overview:
      "Master Class 9 and 10 Science with crystal-clear ray & circuit diagrams, carbon compounds, metals/non-metals, and life processes backed by case-study and assertion-reason exam questions.",
    fee: 849,
    originalFee: 1699,
    instructor: {
      name: "Surya Chandran",
      designation: "Board Science Lead",
      avatar: suryaAvatar,
      experience: "11+ years preparing Std 9–10 board batches",
      bio: "Specializes in diagram accuracy, chemical equation balancing, and assertion-reason question mastery.",
    },
    highlights: [
      "Ray diagrams, Ohm's law circuits, and magnetic field numericals",
      "Chemical reactions, acids-bases, and carbon compounds simplified",
      "Life processes, heredity, and high-scoring labeled biology diagrams",
      "Chapter-wise case-based and assertion-reason practice tests",
    ],
    curriculum: [
      {
        title: "Module 1: Light, Electricity & Magnetism",
        duration: "7h 15m",
        lessons: [
          { id: "bsc-1", title: "Mirror & Lens Formula Numerical Mastery", duration: "38m" },
          { id: "bsc-2", title: "Series-Parallel Circuits & Electric Power", duration: "40m" },
        ],
      },
      {
        title: "Module 2: Chemical Reactions & Carbon Compounds",
        duration: "7h 00m",
        lessons: [
          { id: "bsc-3", title: "Balancing Equations & Redox Reactions", duration: "34m" },
          { id: "bsc-4", title: "Carbon Bonding & Functional Groups", duration: "36m" },
        ],
      },
      {
        title: "Module 3: Life Processes & Heredity",
        duration: "7h 00m",
        lessons: [
          { id: "bsc-5", title: "Nutrition, Respiration & Transport Diagrams", duration: "35m" },
          { id: "bsc-6", title: "Mendel's Laws & Exam Case Studies", duration: "33m" },
        ],
      },
    ],
  },
  {
    id: "senior-physics-calculus",
    gradeLabel: "Std 11 - 12",
    minGrade: 11,
    maxGrade: 12,
    category: "Science",
    board: "CBSE",
    level: "Advanced Senior",
    duration: "28h 20m",
    image: seniorImg,
    rating: 4.8,
    reviewCount: 6340,
    enrolledCount: 11350,
    title: "Senior Secondary Physics & Calculus",
    description:
      "Deep conceptual clarity with visual derivations, solved numericals, and mentor-guided weekly tests.",
    overview:
      "Master mechanics, electromagnetism, differential calculus, and integration with first-principles derivations and multi-concept numerical sets tailored for Class 11–12 board and entrance readiness.",
    fee: 1199,
    originalFee: 2499,
    instructor: {
      name: "Ananya Iyer",
      designation: "Physics & Calculus Faculty",
      avatar: ananyaAvatar,
      experience: "10+ years teaching senior secondary physics & calculus",
      bio: "Focuses on building deep intuition behind derivations so students can tackle unfamiliar numerical problems confidently.",
    },
    highlights: [
      "First-principles derivations for Mechanics, Electrostatics & Optics",
      "Limits, continuity, derivatives, and definite integrals linked to physics",
      "200+ graded numerical problems from foundational to advanced levels",
      "Mentor-reviewed weekly diagnostic tests and solution keys",
    ],
    curriculum: [
      {
        title: "Module 1: Kinematics, Vectors & Differential Calculus",
        duration: "9h 30m",
        lessons: [
          { id: "spc-1", title: "Motion Graphs & Calculus Interpretations", duration: "44m" },
          { id: "spc-2", title: "Laws of Motion & Free-Body Diagrams", duration: "48m" },
          { id: "spc-3", title: "Chain Rule, Maxima & Minima Applications", duration: "40m" },
        ],
      },
      {
        title: "Module 2: Work, Energy & Integral Calculus",
        duration: "9h 40m",
        lessons: [
          { id: "spc-4", title: "Conservation Laws & Rotational Dynamics", duration: "46m" },
          { id: "spc-5", title: "Integration by Substitution & Parts", duration: "42m" },
        ],
      },
      {
        title: "Module 3: Electrostatics & Electromagnetism",
        duration: "9h 10m",
        lessons: [
          { id: "spc-6", title: "Gauss Law & Electric Potential Surfaces", duration: "45m" },
          { id: "spc-7", title: "Faraday's Law & AC Circuits", duration: "43m" },
        ],
      },
    ],
  },
  {
    id: "organic-chemistry-lab",
    gradeLabel: "Std 11 - 12",
    minGrade: 11,
    maxGrade: 12,
    category: "Science",
    board: "CBSE",
    level: "Senior Secondary",
    duration: "20h 15m",
    image:
      "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=640&q=75&auto=format&fit=crop",
    rating: 4.9,
    reviewCount: 4890,
    enrolledCount: 8740,
    title: "Organic Chemistry & Lab Foundations",
    description:
      "Visual reaction mechanisms, functional group mastery, and practical lab problem sets for senior grades.",
    overview:
      "Stop memorizing reactions blindly—understand electron flow, reaction intermediates, stereochemistry, and named conversions through clear arrow-pushing visuals and board/entrance problem sets.",
    fee: 999,
    originalFee: 1999,
    instructor: {
      name: "Surya Chandran",
      designation: "Senior Chemistry Educator",
      avatar: suryaAvatar,
      experience: "11+ years teaching organic & analytical chemistry",
      bio: "Transforms organic chemistry from rote memorization into logical mechanism patterns anyone can predict and verify.",
    },
    highlights: [
      "General Organic Chemistry (GOC): inductive, resonance & hyperconjugation",
      "Step-by-step arrow pushing for SN1, SN2, E1, E2, and electrophilic reactions",
      "Functional group conversion roadmaps and named reaction summaries",
      "Qualitative organic lab tests and practical viva preparation",
    ],
    curriculum: [
      {
        title: "Module 1: General Organic Chemistry & Isomerism",
        duration: "6h 45m",
        lessons: [
          { id: "ocl-1", title: "IUPAC Naming & Structural Isomerism", duration: "34m" },
          { id: "ocl-2", title: "Resonance, Stability & Acid-Base Strength", duration: "41m" },
        ],
      },
      {
        title: "Module 2: Hydrocarbons & Haloalkanes",
        duration: "6h 50m",
        lessons: [
          { id: "ocl-3", title: "Substitution vs Elimination Mechanisms", duration: "43m" },
          { id: "ocl-4", title: "Electrophilic Aromatic Substitution", duration: "37m" },
        ],
      },
      {
        title: "Module 3: Carbonyls, Biomolecules & Lab Tests",
        duration: "6h 40m",
        lessons: [
          { id: "ocl-5", title: "Aldol, Cannizzaro & Functional Conversions", duration: "42m" },
          { id: "ocl-6", title: "Distinguishing Chemical Lab Tests", duration: "32m" },
        ],
      },
    ],
  },
  {
    id: "senior-maths-vectors",
    gradeLabel: "Std 11 - 12",
    minGrade: 11,
    maxGrade: 12,
    category: "Mathematics",
    board: "State Board",
    level: "Senior Honours",
    duration: "24h 30m",
    image:
      "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=640&q=75&auto=format&fit=crop",
    rating: 4.9,
    reviewCount: 5910,
    enrolledCount: 10450,
    title: "Senior Maths: Vectors, Matrices & Probability",
    description:
      "Conquer 3D geometry, determinants, linear programming, and Bayes probability for Std 11 & 12.",
    overview:
      "Comprehensive senior mathematics program covering Matrices, Determinants, Vector Algebra, 3D Lines & Planes, and Conditional Probability with geometric visualizations and full-length board practice tests.",
    fee: 1099,
    originalFee: 2199,
    instructor: {
      name: "Arjun Mehta",
      designation: "Senior Mathematics Faculty",
      avatar: arjunAvatar,
      experience: "12+ years teaching Class 11–12 Mathematics",
      bio: "Breaks complex 3D spatial problems and matrix transformations into intuitive geometric steps.",
    },
    highlights: [
      "Matrix inverses, determinant properties, and system of linear equations",
      "Dot/cross products and shortest distance between 3D skew lines",
      "Conditional probability, Bayes' theorem, and distributions",
      "5-mark board long-answer templates and timed mock papers",
    ],
    curriculum: [
      {
        title: "Module 1: Matrices & Determinants",
        duration: "8h 00m",
        lessons: [
          { id: "smv-1", title: "Matrix Operations & Adjoint Inverse Method", duration: "39m" },
          { id: "smv-2", title: "Solving Linear Systems Using Determinants", duration: "42m" },
        ],
      },
      {
        title: "Module 2: Vectors & 3D Geometry",
        duration: "8h 30m",
        lessons: [
          { id: "smv-3", title: "Scalar & Vector Triple Products Visualized", duration: "44m" },
          { id: "smv-4", title: "Direction Cosines, Lines & Shortest Distance", duration: "45m" },
        ],
      },
      {
        title: "Module 3: Probability & Linear Programming",
        duration: "8h 00m",
        lessons: [
          { id: "smv-5", title: "Bayes' Theorem & Random Variables", duration: "40m" },
          { id: "smv-6", title: "Graphical Linear Optimization Problems", duration: "36m" },
        ],
      },
    ],
  },
];

export const COURSES = RAW_COURSES.map((course) => ({
  ...course,
  lessonsCount: course.curriculum.reduce(
    (sum, mod) => sum + mod.lessons.length,
    0
  ),
}));

export const getCourseById = (courseId) =>
  COURSES.find((course) => course.id === courseId) || null;

export const getCourseLessons = (course) =>
  (course?.curriculum || []).flatMap((mod) => mod.lessons || []);
