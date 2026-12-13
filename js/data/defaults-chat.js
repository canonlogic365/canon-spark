/* Built-in Kid-Safe Ask Chat knowledge, starter chips, and Prompt Power Meter rubric.
   Topics: keys are lowercase match words. answer is Grade 3 to 5 friendly. deeper is an extra line for Grade 5. follow are curiosity chips. */
(function () {
  "use strict";
  var D = window.Spark.data;

  D.chatStarters = [
    "Why do volcanoes erupt? Explain in 3 steps for Grade 4.",
    "What is a black hole, in simple words?",
    "How does AI know things? Give me one example.",
    "Give me 3 cool facts about octopuses for my class report.",
    "Help me get story ideas about a robot who loves the ocean.",
    "What is a trick for the 9 times table?",
    "Why is the sky blue? Short answer please.",
    "How do bees make honey?"
  ];

  /* Prompt Power Meter rubric in the same check-based shape as curriculum ask-chat-knowledge.json.
     Built-in traits: Clarity, Specific Topic, Goal / Format, Context. Curriculum can replace the whole rubric. */
  var TOPIC_WORDS = ["space", "planet", "moon", "mars", "star", "orbit", "gravity", "rocket", "sun", "black hole", "galaxy", "volcano", "lava", "magma", "earthquake", "circuit", "battery", "electric", "magnet", "ecosystem", "food web", "animal", "plant", "bee", "shark", "octopus", "whale", "dinosaur", "fossil", "robot", "sensor", "ocean", "weather", "lightning", "rainbow", "cloud", "water cycle", "math", "fraction", "multiplication", "times table", "code", "coding", "ai", "computer", "story", "poem", "game", "invention", "recycling", "rainforest"];
  D.chatRubric = {
    dimensions: [
      { id: "clarity", label: "Clarity", kidLabel: "Is my question clear?", max: 25, checks: [
        { type: "minWords", n: 4, points: 8 },
        { type: "minWords", n: 8, points: 5 },
        { type: "anyPhrase", phrases: ["what", "why", "how", "when", "where", "which", "who", "explain", "tell me", "describe", "compare", "list", "give me", "help me", "can you", "teach"], points: 9 },
        { type: "regex", pattern: "\\?\\s*$", points: 3 }
      ] },
      { id: "topic", label: "Specific Topic", kidLabel: "Did I name my exact topic?", max: 25, checks: [
        { type: "anyPhrase", phrases: TOPIC_WORDS, points: 15 },
        { type: "contentWords", n: 2, points: 5 },
        { type: "contentWords", n: 4, points: 5 }
      ] },
      { id: "goal", label: "Goal / Format", kidLabel: "Did I say what I want back?", max: 25, checks: [
        { type: "regex", pattern: "\\b(\\d+|one|two|three|four|five)\\b", points: 7 },
        { type: "anyPhrase", phrases: ["list", "steps", "step by step", "short", "sentences", "simple words", "easy words", "example", "story", "poem", "chart", "facts", "compare", "explain", "summary"], points: 10 },
        { type: "anyPhrase", phrases: ["only", "keep it", "no more than", "under", "at most", "simple", "easy"], points: 8 }
      ] },
      { id: "context", label: "Context", kidLabel: "Did I share why or who it is for?", max: 25, checks: [
        { type: "anyPhrase", phrases: ["grade", "grader", "for my", "for a", "my class", "report", "project", "poster", "science fair", "homework"], points: 10 },
        { type: "anyPhrase", phrases: ["because", "so i can", "so that", "i want to", "i am making", "i'm making", "i know", "i already", "i learned", "i wonder"], points: 9 },
        { type: "anyPhrase", phrases: ["check", "book", "test", "how sure", "real life"], points: 6 }
      ] }
    ],
    tiers: [
      { id: "t1", name: "Starter Spark", min: 0, max: 24, message: "Every explorer starts here. Add one detail and watch the meter grow!", xpFirstTime: 0 },
      { id: "t2", name: "Clear Question", min: 25, max: 49, message: "Nice! Now add your exact topic or how you want the answer.", xpFirstTime: 5 },
      { id: "t3", name: "Sharp Explorer", min: 50, max: 74, message: "Sharp! Add why you are asking to reach Power Prompt.", xpFirstTime: 10 },
      { id: "t4", name: "Power Prompt", min: 75, max: 100, message: "Power Prompt! Clear, specific, shaped, and full of context.", xpFirstTime: 20 }
    ],
    emptyTip: "Type a question to see your Prompt Power! Try starting with Why or How.",
    liveTips: {
      clarity: { low: "Start with a question word like Why, How, or What.", mid: "Good start! Make it a full sentence.", high: "Your question is clear. Nice!" },
      topic: { low: "Name your exact topic, like octopus arms instead of sea stuff.", mid: "Add one more topic word so the AI knows exactly what you mean.", high: "Super specific topic!" },
      goal: { low: "Say how you want it: 3 facts, simple steps, or a short story.", mid: "Add a limit, like in 3 short sentences.", high: "The AI knows what shape to give you." },
      context: { low: "Add context, like your grade or what it is for: my class report.", mid: "Add why you are curious, like because I want to build one.", high: "Great context!" }
    },
    tieOrder: ["context", "goal", "topic", "clarity"],
    chips: [
      { label: "for a ___ grader", insert: "for a fourth grader" },
      { label: "in ___ short sentences", insert: "in three short sentences" },
      { label: "I am making ___", insert: "I am making a poster about" },
      { label: "How can I check this?", insert: "Tell me how I can check this in a book." }
    ],
    examples: [
      { before: "volcano", after: "Why do some volcanoes explode? Explain in 3 short steps for my Grade 4 science poster." },
      { before: "space stuff", after: "What is a black hole? Give me 3 simple facts for my class report." }
    ]
  };

  D.chatTopics = [
    { id: "sun", label: "The Sun", keys: ["sun", "sunlight", "solar"], answer: "The Sun is a star, a giant ball of super hot gas. It is so big that about one million Earths could fit inside it! Its light takes about 8 minutes to reach us.", deeper: "The Sun makes energy by squeezing tiny hydrogen particles together into helium. This is called nuclear fusion.", follow: ["Why is the Sun so hot?", "Is the Sun the biggest star?"] },
    { id: "moon", label: "The Moon", keys: ["moon", "lunar", "moon phases", "crescent"], answer: "The Moon orbits Earth about once a month. It does not make its own light. It shines by reflecting sunlight. As it moves, we see different amounts of its sunny side, so it seems to change shape. Those shapes are called phases.", deeper: "The Moon always shows us the same side because it spins once for every trip around Earth.", follow: ["Why does the Moon change shape?", "Could people live on the Moon?"] },
    { id: "planets", label: "Planets", keys: ["planet", "planets", "solar system", "mercury", "venus", "neptune", "uranus"], answer: "Our solar system has 8 planets: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, and Neptune. The first four are rocky. The outer four are giant planets made mostly of gas or ice.", deeper: "Venus is the hottest planet, even hotter than Mercury, because its thick clouds trap heat.", follow: ["Which planet is the hottest?", "Why is Pluto not a planet anymore?"] },
    { id: "pluto", label: "Pluto", keys: ["pluto", "dwarf planet"], answer: "Pluto is a dwarf planet. In 2006, scientists made new rules for what counts as a planet. Pluto is round and orbits the Sun, but it shares its space with lots of other icy objects, so it got a new group called dwarf planets.", follow: ["What other dwarf planets are there?", "How cold is Pluto?"] },
    { id: "mars", label: "Mars", keys: ["mars", "red planet", "rover"], answer: "Mars is called the Red Planet because its dusty ground has rusty iron in it. It has the tallest volcano we know of, Olympus Mons. Robot rovers drive around Mars taking photos and studying rocks.", deeper: "Scientists look for signs that tiny life might have lived on Mars long ago, when it had more water.", follow: ["Could humans live on Mars?", "How do rovers get to Mars?"] },
    { id: "jupiter", label: "Jupiter and Saturn", keys: ["jupiter", "saturn", "rings", "gas giant"], answer: "Jupiter is the biggest planet. It is a gas giant with a giant storm called the Great Red Spot. Saturn is famous for its rings, which are made of billions of pieces of ice and rock.", follow: ["How big is the Great Red Spot?", "What are Saturn's rings made of?"] },
    { id: "blackhole", label: "Black Holes", keys: ["black hole", "black holes", "blackhole"], answer: "A black hole is a place in space where gravity pulls so hard that nothing can escape, not even light. Many form when a giant star runs out of fuel and collapses. We cannot see black holes directly, but we can see how they pull on things near them.", deeper: "The edge of a black hole is called the event horizon. Past that edge, nothing comes back out.", follow: ["Can a black hole swallow Earth?", "How do scientists find black holes?"] },
    { id: "stars", label: "Stars and Galaxies", keys: ["star", "stars", "galaxy", "galaxies", "milky way", "constellation"], answer: "Stars are giant balls of hot glowing gas, like our Sun. A galaxy is a huge group of billions of stars. We live in a galaxy called the Milky Way. Stars twinkle because air moving above us bends their light.", follow: ["How many stars are in the Milky Way?", "What is a constellation?"] },
    { id: "astronaut", label: "Astronauts", keys: ["astronaut", "astronauts", "space station", "iss", "spacesuit"], answer: "Astronauts train for years to live and work in space. On the space station they float because they are falling around Earth along with the station. They do science experiments and fix equipment on spacewalks.", follow: ["How do astronauts eat in space?", "Why do astronauts float?"] },
    { id: "gravity", label: "Gravity", keys: ["gravity", "fall down", "falling"], answer: "Gravity is an invisible pull between things that have mass. Earth's gravity pulls you toward the ground. The Sun's gravity keeps the planets in orbit. Bigger things have a stronger pull.", follow: ["Is there gravity in space?", "Would I weigh less on the Moon?"] },
    { id: "volcano", label: "Volcanoes", keys: ["volcano", "volcanoes", "lava", "magma", "erupt", "eruption"], answer: "A volcano is an opening in Earth's crust. Deep below, rock gets so hot it melts into magma. Magma holds gas bubbles. When pressure builds up, magma pushes out. Once it reaches the surface, we call it lava.", deeper: "Sticky magma traps gas and causes explosive eruptions. Runny magma lets gas escape, so lava flows more gently.", follow: ["Why do some volcanoes explode?", "Where is the biggest volcano?"] },
    { id: "earthquake", label: "Earthquakes", keys: ["earthquake", "earthquakes", "tectonic", "plates"], answer: "Earth's outer layer is broken into giant pieces called plates. They move very slowly, about as fast as your fingernails grow. When plates get stuck and then slip, the ground shakes. That is an earthquake.", follow: ["How do scientists measure earthquakes?", "What makes mountains?"] },
    { id: "weather", label: "Weather and Lightning", keys: ["weather", "lightning", "thunder", "storm", "tornado", "hurricane", "cloud", "clouds", "rain", "snow"], answer: "Weather is what the air is doing right now: sunny, rainy, windy, or snowy. Lightning is a giant spark of electricity from a storm cloud. Thunder is the sound of air heating up and expanding super fast around the lightning.", deeper: "You see lightning before you hear thunder because light travels much faster than sound.", follow: ["Why do we see lightning before thunder?", "How do clouds form?"] },
    { id: "sky", label: "Blue Sky and Rainbows", keys: ["sky blue", "sky", "rainbow", "rainbows"], answer: "Sunlight has all the colors mixed together. When it hits air, blue light bounces around the most, so the sky looks blue. A rainbow happens when sunlight passes through raindrops, which bend the light and split it into colors.", follow: ["Why are sunsets orange?", "What are the colors of a rainbow?"] },
    { id: "water", label: "Water Cycle", keys: ["water cycle", "evaporation", "condensation", "precipitation"], answer: "The water cycle is water's never-ending trip. The Sun warms water so it evaporates into the air. The vapor cools and forms clouds. Then it falls as rain or snow, and flows back to rivers and oceans to start again.", follow: ["Is the water we drink really old?", "How do clouds hold water?"] },
    { id: "dinosaurs", label: "Dinosaurs", keys: ["dinosaur", "dinosaurs", "t rex", "trex", "fossil", "fossils", "triceratops"], answer: "Dinosaurs lived for over 150 million years. Some were as small as chickens and some were longer than a school bus. Most scientists think a giant space rock hit Earth about 66 million years ago and changed the climate, and most dinosaurs died out. Birds are living relatives of dinosaurs!", deeper: "Scientists learn about dinosaurs from fossils: bones, teeth, footprints, and even fossil eggs.", follow: ["Are birds really dinosaurs?", "How do fossils form?"] },
    { id: "sharks", label: "Sharks", keys: ["shark", "sharks"], answer: "Sharks are fish that have been around longer than trees! They have skeletons made of cartilage, the bendy stuff in your ears. Sharks can sense tiny electric signals from other animals, which helps them find food.", follow: ["Do sharks ever stop swimming?", "What is the biggest shark?"] },
    { id: "octopus", label: "Octopuses", keys: ["octopus", "octopuses", "squid", "tentacle"], answer: "Octopuses have 8 arms, 3 hearts, and blue blood. They can change color and texture in less than a second to hide. They are clever too. Some octopuses can open jars and solve puzzles!", follow: ["How do octopuses change color?", "Are octopuses smart?"] },
    { id: "whales", label: "Whales and Dolphins", keys: ["whale", "whales", "dolphin", "dolphins"], answer: "Whales and dolphins are mammals, not fish. They breathe air through a blowhole on top of their heads. The blue whale is the biggest animal that has ever lived, even bigger than any dinosaur.", follow: ["How do whales talk to each other?", "How long can whales hold their breath?"] },
    { id: "ocean", label: "Deep Ocean", keys: ["ocean", "deep sea", "sea", "anglerfish", "trench", "coral"], answer: "The ocean covers about 70 percent of Earth. The deeper you go, the darker, colder, and higher pressure it gets. In the deep sea, some animals make their own light. This is called bioluminescence.", deeper: "The deepest spot is the Mariana Trench, about 11,000 meters down.", follow: ["What lives in the deepest ocean?", "Why is the ocean salty?"] },
    { id: "bees", label: "Bees", keys: ["bee", "bees", "honey", "pollinate", "pollen", "pollinator"], answer: "Bees collect sweet nectar from flowers and carry it back to the hive. They pass it from bee to bee and fan it with their wings until it thickens into honey. While visiting flowers, bees move pollen, which helps plants make seeds and fruit.", follow: ["Why are bees important?", "How do bees talk to each other?"] },
    { id: "animals", label: "Animal Adaptations", keys: ["animal", "animals", "camouflage", "adaptation", "adaptations", "chameleon", "penguin", "owl", "cheetah"], answer: "An adaptation is a body part or behavior that helps an animal survive. A polar bear has thick fur for cold. A cheetah has long legs for speed. Many animals use camouflage, colors and patterns that help them hide.", follow: ["What is the fastest animal?", "How do animals survive winter?"] },
    { id: "plants", label: "Plants", keys: ["plant", "plants", "photosynthesis", "leaf", "leaves", "tree", "trees", "seed", "flower"], answer: "Plants make their own food using sunlight, water, and air. This is called photosynthesis. As they do it, they give off oxygen, the gas animals need to breathe. Roots drink water and leaves catch sunlight.", follow: ["Why are leaves green?", "Why do leaves change color in fall?"] },
    { id: "rainforest", label: "Rainforests", keys: ["rainforest", "jungle", "amazon rainforest"], answer: "Rainforests are warm, wet forests that get lots of rain. They are home to more than half of all the kinds of plants and animals on land. Rainforests have layers, from the dark forest floor to the sunny treetops.", follow: ["What are the layers of a rainforest?", "What animals live in rainforests?"] },
    { id: "recycle", label: "Recycling and Earth", keys: ["recycle", "recycling", "pollution", "environment", "climate", "litter", "compost"], answer: "Recycling turns old things, like cans and paper, into new things. It saves energy and keeps trash out of nature. You can help by sorting recycling, reusing things, and turning off lights you are not using.", follow: ["What happens to recycled plastic?", "How does compost work?"] },
    { id: "magnets", label: "Magnets", keys: ["magnet", "magnets", "magnetic", "compass"], answer: "Magnets pull on some metals, like iron. Every magnet has a north and south pole. Opposite poles pull together and matching poles push apart. Earth is like a giant magnet, which is why a compass points north.", follow: ["Why do magnets stick to the fridge?", "How does a compass work?"] },
    { id: "electricity", label: "Electricity", keys: ["electricity", "electric", "circuit", "battery", "batteries", "bulb"], answer: "Electricity is the flow of tiny charged particles called electrons. They need a complete loop, called a circuit, to flow. A battery pushes the electrons, and a light bulb glows when they pass through it.", deeper: "More resistance slows the flow. Engineers use the rule: current equals voltage divided by resistance.", follow: ["What does a switch do?", "How do batteries work?"] },
    { id: "robots", label: "Robots", keys: ["robot", "robots", "robotics", "sensor", "sensors"], answer: "A robot is a machine that can sense, think, and act. Sensors help it notice things, like distance or light. A computer program tells it what to do, like: IF a wall is close, THEN turn. Robots help build cars, explore Mars, and even clean floors.", follow: ["Can robots think?", "What sensors do robots use?"] },
    { id: "coding", label: "Coding", keys: ["code", "coding", "program", "programming", "computer", "scratch", "algorithm", "bug"], answer: "Coding means writing step-by-step instructions for a computer. The computer follows them exactly, in order. A set of steps to solve a problem is called an algorithm. When code has a mistake, we call it a bug, and fixing it is called debugging.", follow: ["What is an algorithm?", "Why is it called a bug?"] },
    { id: "ai", label: "How AI Works", keys: ["ai", "artificial intelligence", "chatbot", "machine learning", "how do you work", "are you real", "who are you", "what are you"], answer: "AI is a computer program that learns patterns from lots of examples. A chat AI has read tons of text, so it gets good at guessing which words should come next. It does not think or feel like a person. That is why it can sound sure and still be wrong!", deeper: "Training means showing a program millions of examples and nudging it to get better each time.", follow: ["Can AI make mistakes?", "How do I write a good prompt?"] },
    { id: "ai-mistakes", label: "AI Mistakes", keys: ["ai wrong", "mistake", "mistakes", "hallucinate", "trust ai", "can ai lie", "glitch"], answer: "Yes, AI can make mistakes. It sometimes mixes up facts or even makes up details that sound real. Smart explorers use the Reality Anchor habit: check important facts in a book, with a teacher, or with a grown-up.", follow: ["How do I check a fact?", "Why does AI make things up?"] },
    { id: "prompts", label: "Better Prompts", keys: ["prompt", "prompts", "good question", "ask better"], answer: "A strong prompt has 4 power parts: 1) a clear question, 2) a specific topic, 3) the shape you want, like 3 facts or simple steps, and 4) context, like your grade or what it is for. Watch the Prompt Power Meter as you type!", follow: ["Show me a weak and strong prompt", "What is context?"] },
    { id: "times-tables", label: "Times Table Tricks", keys: ["times table", "multiplication", "multiply", "9 times", "nines", "times tables"], answer: "Here is the 9s finger trick! Hold up 10 fingers. For 9 x 4, fold down finger number 4. You have 3 fingers on the left and 6 on the right: 36! Another trick: 5s always end in 5 or 0.", follow: ["Tell me a trick for 11s", "How do I get faster at math facts?"] },
    { id: "fractions", label: "Fractions", keys: ["fraction", "fractions", "half", "numerator", "denominator"], answer: "A fraction shows part of a whole. The bottom number, the denominator, tells how many equal parts. The top number, the numerator, tells how many parts you have. So 3/4 of a pizza means 3 out of 4 equal slices.", follow: ["How do I compare fractions?", "What are equivalent fractions?"] },
    { id: "math-tricks", label: "Math Tricks", keys: ["math trick", "math tricks", "mental math", "math"], answer: "Try the make-a-ten trick: for 8 + 5, move 2 from the 5 to make 10 + 3 = 13. For adding 9, add 10 and then take away 1. Math tricks are really patterns. Spotting patterns is a math superpower!", follow: ["Teach me a doubling trick", "What is a pattern?"] },
    { id: "story", label: "Story Ideas", keys: ["story", "stories", "write a story", "story idea", "story ideas", "poem", "character"], answer: "Story spark! Try this recipe: 1) A hero who wants something. 2) A problem in the way. 3) A surprise helper or twist. Example: A tiny robot wants to see the ocean, but it is afraid of water. A friendly octopus offers a ride. What happens next is up to you!", follow: ["Give me a silly story idea", "How do I write a good ending?"] },
    { id: "games", label: "Game Design", keys: ["game", "games", "video game", "make a game", "level"], answer: "Every great game has a goal, rules, and a challenge that gets harder. Try designing one in the Creator Workshop! Pick a template, change the rules with Builder Prompts, and play test it.", follow: ["How do game designers test games?", "What makes a game fun?"] },
    { id: "inventions", label: "Inventions", keys: ["invent", "invention", "inventions", "inventor", "engineer"], answer: "Inventors solve problems. They notice something that could be better, sketch ideas, build a model, test it, and improve it. That loop is called the engineering design process. Many great inventions started as failed tries!", follow: ["What is the engineering design process?", "What should I invent?"] },
    { id: "brain-why", label: "Why Questions", keys: ["why", "how come"], answer: "Great question! Asking why is how scientists start. Try telling me the exact topic, like: Why do cats purr? Then I can give you a much better answer.", follow: ["Why is the sky blue?", "Why do volcanoes erupt?"] }
  ];

  /* Safety guards in the same shape as curriculum ask-chat-knowledge.json. Checked BEFORE any answer. First match wins.
     These trigger words exist only to redirect kids to a trusted grown-up. */
  D.chatGuards = {
    order: ["pii", "unsafe_scary", "health", "homework_dump"],
    guards: [
      { id: "pii", patterns: [
        { type: "regex", value: "\\b\\d{3}[-. ]?\\d{3}[-. ]?\\d{4}\\b" },
        { type: "regex", value: "[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,}" },
        { type: "regex", value: "\\b\\d{1,5}\\s+[a-z]+\\s+(street|st|road|rd|avenue|ave|lane|ln|drive|dr|court|ct|way|blvd)\\b" },
        { type: "phrase", value: "my name is" }, { type: "phrase", value: "my full name" }, { type: "phrase", value: "my last name" },
        { type: "phrase", value: "i live at" }, { type: "phrase", value: "i live on" }, { type: "phrase", value: "my address" },
        { type: "phrase", value: "my phone" }, { type: "phrase", value: "my email" }, { type: "phrase", value: "my password" },
        { type: "phrase", value: "my school is" }, { type: "phrase", value: "i go to school at" }, { type: "phrase", value: "my birthday is" }
      ], redirect: { title: "Keep it secret, keep it safe!", message: "Never share your full name, address, phone number, school, email, or passwords in a chat. Use your explorer nickname instead. Try asking your question without it!" } },
      { id: "unsafe_scary", patterns: [
        { type: "regex", value: "\\b(weapons?|guns?|bombs?|kill|murder|poison|explosives?|drugs?|vape|alcohol|beer|gambling)\\b" },
        { type: "phrase", value: "hurt someone" }, { type: "phrase", value: "hurt people" }, { type: "phrase", value: "how to hack" },
        { type: "phrase", value: "how to steal" }, { type: "phrase", value: "set fire" }, { type: "phrase", value: "run away from home" },
        { type: "phrase", value: "hurt myself" }, { type: "phrase", value: "bully" }
      ], redirect: { title: "Let's pick a different adventure", message: "That is not something I can explore with you here. If something feels scary or worrying, please tell a parent, teacher, or another trusted grown-up right away. How about we explore something amazing instead?" } },
      { id: "health", patterns: [
        { type: "regex", value: "\\b(doctor|medicine|pills?|symptoms?|fever|rash|allerg(y|ic)|hospital|injur(y|ed)|bleeding|vaccine|cough|headache|stomachache|diet|calories)\\b" },
        { type: "regex", value: "\\b(i feel|i am|i'm) (sick|dizzy|hurt)\\b" },
        { type: "regex", value: "\\bmy (head|tummy|stomach|arm|leg|throat|tooth|eye|ear|back)\\b.*\\b(hurt|hurts|ache|aches)\\b" }
      ], redirect: { title: "That's a question for a grown-up", message: "That sounds like a question about bodies or feeling unwell. I am an AI and I can guess wrong, so I am not the right helper. Please ask a parent or a trusted grown-up." } },
      { id: "homework_dump", patterns: [
        { type: "regex", value: "\\b(do|finish|complete) (my|the) (homework|assignment|worksheet|essay|report|project)\\b" },
        { type: "regex", value: "\\bwrite (my|the) (essay|report|paragraph|story|poem) for me\\b" },
        { type: "phrase", value: "just give me the answer" }, { type: "phrase", value: "give me all the answers" }, { type: "phrase", value: "do it for me" }
      ], redirect: { title: "Let's team up instead!", message: "I will not do it for you, but I will coach you through it! You are the boss of your thinking.", coachingSteps: ["Step 1: Tell me in your own words what the question is asking.", "Step 2: Write down what you already know.", "Step 3: Ask me for a hint, not the answer.", "Step 4: Try it yourself, then I will help you check it."] } }
    ]
  };

  D.chatFallback = {
    title: "Hmm, I do not know that one yet!",
    message: "That is a great question, but it is not in my small offline notebook. I am not going to guess and pretend I know.",
    howToRephrase: ["Try a shorter question with one main topic, like: Why do volcanoes erupt?", "Add a detail, like who it is for or how many sentences you want.", "Ask about space, volcanoes, circuits, animals, robots, oceans, math, or coding."],
    suggestions: [],
    realityAnchorReminder: "Remember the Reality Anchor: AI can guess wrong. Check answers in a book, with an experiment, or with a trusted grown-up."
  };
  D.chatAnchor = "Reality Anchor: AI can make mistakes. Double-check cool facts in a book, a lab, or with a grown-up!";
})();
