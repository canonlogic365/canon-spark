/* Built-in AI Gym content (Grades 3 to 5). Curriculum JSON from Spark Curriculum & Labs can add to or replace these through js/data/adapter.js.
   Mission kinds: choose, build, glitch, rounds, order, cobuild. Each mission lists the grades it fits. */
(function () {
  "use strict";
  var D = window.Spark.data;

  D.muscles = [
    { id: "prompt-craft", name: "Prompt Craft", icon: "\uD83C\uDFAF", color: "#fff3cf", habit: "Be clear and specific.", tagline: "Turn fuzzy asks into sharp prompts." },
    { id: "truth-detector", name: "Truth Detector", icon: "\uD83D\uDD0D", color: "#ffe1e1", habit: "Check facts, never trust blindly.", tagline: "Spot the glitch in AI answers." },
    { id: "iteration-loop", name: "Iteration Loop", icon: "\uD83D\uDD01", color: "#c9f5ea", habit: "Good work comes from good follow-ups.", tagline: "Level up a first draft, round by round." },
    { id: "break-it-down", name: "Break It Down", icon: "\uD83E\uDDF1", color: "#e9ecff", habit: "Big jobs become small steps.", tagline: "Order a big project into smart steps." },
    { id: "co-builder", name: "Co-Builder Cards", icon: "\uD83E\uDD1D", color: "#e4dcff", habit: "You are the director. AI is the helper.", tagline: "Direct an AI teammate with clear roles." }
  ];

  D.missions = [
    /* ---------- Prompt Craft ---------- */
    {
      id: "prompt-craft:plant-fair", muscle: "prompt-craft", grades: [3, 4, 5], kind: "choose",
      title: "Science Fair Spark",
      intro: "You want ideas for a science fair project about plants. Which prompt will get you a better answer?",
      question: "Pick the stronger prompt.",
      options: [
        { text: "plants", correct: false, fb: "One word is too fuzzy. The AI has to guess what you want." },
        { text: "Give me 3 science fair ideas about how light helps plants grow. I am in Grade 3 and have 2 weeks.", correct: true, fb: "Yes! It has a topic, a number, your grade, and your time limit." },
        { text: "Tell me something cool.", correct: false, fb: "Cool is nice, but the AI does not know your topic or goal." }
      ],
      coach: "Strong prompts answer: What topic? What do I want back? Who is it for?"
    },
    {
      id: "prompt-craft:robot-story", muscle: "prompt-craft", grades: [3, 4], kind: "build",
      title: "Build a Story Prompt",
      intro: "Build a prompt that asks an AI helper for a fun story. Pick one tile from each row.",
      slots: [
        { label: "Who or what", options: [{ text: "a robot", score: 1 }, { text: "a shy robot who wants to join a soccer team", score: 2 }, { text: "stuff", score: 0 }] },
        { label: "Who will read it", options: [{ text: "for anyone", score: 0 }, { text: "for a Grade 4 reader", score: 2 }, { text: "for me I guess", score: 1 }] },
        { label: "Shape of the answer", options: [{ text: "make it good", score: 0 }, { text: "long", score: 1 }, { text: "in 5 short paragraphs with a happy ending", score: 2 }] },
        { label: "Extra detail", options: [{ text: "the robot is afraid of rain", score: 2 }, { text: "whatever you want", score: 0 }, { text: "add some things", score: 1 }] }
      ],
      starter: "Write a story about",
      coach: "Each tile you pick should help the AI see the story in your head."
    },
    {
      id: "prompt-craft:shark-fix", muscle: "prompt-craft", grades: [4, 5], kind: "choose",
      title: "Fix the Shark Prompt",
      intro: "A classmate typed: 'Tell me about sharks.' The answer was way too long and confusing.",
      question: "Which rewrite will work best for a short class report?",
      options: [
        { text: "Tell me about sharks!!!", correct: false, fb: "Extra excitement does not add information." },
        { text: "Tell me 3 surprising facts about how sharks find food, in simple words for a Grade 5 report.", correct: true, fb: "Great! It sets the number, the focus, the reading level, and the purpose." },
        { text: "Sharks? Everything please.", correct: false, fb: "Asking for everything gets a giant pile of words." }
      ],
      coach: "Add a focus, a number, and who it is for."
    },
    {
      id: "prompt-craft:fraction-game", muscle: "prompt-craft", grades: [3, 5], kind: "build",
      title: "Fraction Game Planner",
      intro: "You want an AI helper to help you plan a math game about fractions. Build the best prompt.",
      slots: [
        { label: "Goal", options: [{ text: "a game", score: 0 }, { text: "a 10-minute card game that practices fractions", score: 2 }, { text: "a math game", score: 1 }] },
        { label: "Players", options: [{ text: "for 2 to 4 kids", score: 2 }, { text: "for people", score: 0 }, { text: "for my class", score: 1 }] },
        { label: "Materials", options: [{ text: "using only paper and markers", score: 2 }, { text: "using stuff", score: 0 }, { text: "using cards", score: 1 }] },
        { label: "What to send back", options: [{ text: "rules as a numbered list", score: 2 }, { text: "anything", score: 0 }, { text: "some ideas", score: 1 }] }
      ],
      starter: "Help me plan",
      coach: "Limits like time, players, and materials make answers more useful."
    },

    /* ---------- Truth Detector ---------- */
    {
      id: "truth-detector:moon", muscle: "truth-detector", grades: [3, 4, 5], kind: "glitch",
      title: "Moon Facts Check",
      intro: "An AI helper wrote this about the Moon. One sentence has a glitch. Tap it!",
      sentences: [
        "The Moon travels around Earth about once a month.",
        "It has no light of its own, so it shines by reflecting sunlight.",
        "The Moon is made mostly of a soft cheese-like rock called lunarite.",
        "Astronauts first walked on the Moon in 1969."
      ],
      glitch: 2,
      explain: "Lunarite is made up! The Moon is made of rock and dust, a lot like rocks on Earth. AI can invent words that sound real.",
      check: "Look it up in a space book or a science website your teacher trusts."
    },
    {
      id: "truth-detector:spiders", muscle: "truth-detector", grades: [3, 4], kind: "glitch",
      title: "Spider Report",
      intro: "Here is an AI answer about spiders. Find the sentence that is not true.",
      sentences: [
        "Spiders have 8 legs.",
        "Insects have 6 legs, so spiders are not insects.",
        "Most spiders can make silk.",
        "Many spiders fly from place to place using tiny wings on their backs."
      ],
      glitch: 3,
      explain: "Spiders do not have wings. Some baby spiders float on silk threads in the wind, but that is not flying with wings.",
      check: "Count legs and look for wings in a real photo or animal guide."
    },
    {
      id: "truth-detector:water", muscle: "truth-detector", grades: [4, 5], kind: "glitch",
      title: "Water Cycle Mix-Up",
      intro: "This answer explains the water cycle. One number is wrong. Can you catch it?",
      sentences: [
        "The Sun warms water in oceans and lakes, and some of it evaporates.",
        "Water vapor rises, cools, and forms clouds.",
        "At sea level, water boils at 50 degrees Celsius.",
        "Rain and snow bring the water back down to Earth."
      ],
      glitch: 2,
      explain: "At sea level, water boils at 100 degrees Celsius, not 50. Numbers are a common place for AI glitches.",
      check: "Double-check numbers in a science book or by asking a teacher."
    },
    {
      id: "truth-detector:planets", muscle: "truth-detector", grades: [3, 5], kind: "glitch",
      title: "Planet Lineup",
      intro: "An AI helper listed planet facts. One fact is off. Tap the glitch.",
      sentences: [
        "Our solar system has 8 planets.",
        "Jupiter is the biggest planet.",
        "Mars looks red because of rusty dust on its surface.",
        "Venus is the closest planet to the Sun."
      ],
      glitch: 3,
      explain: "Mercury is the closest planet to the Sun. Venus is second. Venus is the hottest planet, which may be why the AI mixed them up.",
      check: "Compare with a planet chart in a book or at a science museum."
    },

    /* ---------- Iteration Loop ---------- */
    {
      id: "iteration-loop:leaf-poem", muscle: "iteration-loop", grades: [3, 4, 5], kind: "rounds",
      title: "Level Up a Leaf Poem",
      intro: "You asked an AI helper for a short poem about fall leaves. Here is its first try.",
      draft: "Leaves fall. They are nice. The end.",
      rounds: [
        {
          question: "Round 1: What should you ask next?",
          options: [
            { text: "Make it better.", correct: false, fb: "Better how? The AI has to guess." },
            { text: "Add colors and sounds, like crunchy red and gold leaves.", correct: true, fb: "Yes! You told it exactly what to add." },
            { text: "Make it 100 pages long.", correct: false, fb: "Longer is not always better for a short poem." }
          ],
          result: "Red and gold leaves twirl and spin. Crunch, crunch, crunch under my boots."
        },
        {
          question: "Round 2: How can you polish it?",
          options: [
            { text: "Use the biggest words you know.", correct: false, fb: "Big words can make a poem harder to enjoy." },
            { text: "Start over with a new topic.", correct: false, fb: "You would lose the good parts you already built." },
            { text: "Make it 4 lines that rhyme, and end with a feeling.", correct: true, fb: "Awesome! Clear shape plus a feeling makes a strong ending." }
          ],
          result: "Red and gold leaves twirl around,\nThey dance and spin without a sound,\nThen crunch, crunch, crunch beneath my feet,\nFall days feel cozy, cool, and sweet."
        }
      ]
    },
    {
      id: "iteration-loop:poster-title", muscle: "iteration-loop", grades: [4, 5], kind: "rounds",
      title: "Science Poster Title",
      intro: "Your project tests which paper towel soaks up the most water. The AI suggested a title.",
      draft: "Paper Towels",
      rounds: [
        {
          question: "Round 1: Pick your follow-up.",
          options: [
            { text: "Make the title tell what I tested, as a question.", correct: true, fb: "Nice! A question title shows your experiment right away." },
            { text: "Make it funny.", correct: false, fb: "Funny can be fun, but it might hide what you tested." },
            { text: "Use all capital letters.", correct: false, fb: "That changes the look, not the meaning." }
          ],
          result: "Which Paper Towel Soaks Up the Most Water?"
        },
        {
          question: "Round 2: Make it pop for the science fair.",
          options: [
            { text: "Add a short catchy subtitle about my test, under 8 words.", correct: true, fb: "Great! A short subtitle grabs attention and stays clear." },
            { text: "Add 3 more questions to the title.", correct: false, fb: "Too many questions make it confusing." },
            { text: "Remove the word water.", correct: false, fb: "Water is the key part of your test." }
          ],
          result: "Which Paper Towel Soaks Up the Most Water?\nThe Great Spill Showdown"
        }
      ]
    },
    {
      id: "iteration-loop:pet-checklist", muscle: "iteration-loop", grades: [3, 4], kind: "rounds",
      title: "Class Fish Checklist",
      intro: "Your class has a pet fish. You asked an AI for a care checklist. Here is draft 1.",
      draft: "Feed the fish. Be nice to the fish.",
      rounds: [
        {
          question: "Round 1: What would help most?",
          options: [
            { text: "Add how often to do each job, like daily or weekly.", correct: true, fb: "Yes! Times make a checklist easy to follow." },
            { text: "Add fish jokes.", correct: false, fb: "Jokes are fun, but they will not keep the fish healthy and happy." },
            { text: "Make it shorter.", correct: false, fb: "It is already too short to be useful." }
          ],
          result: "Daily: Feed a small pinch of food. Weekly: Check the water level. Monthly: Help a grown-up clean the tank."
        },
        {
          question: "Round 2: One more upgrade.",
          options: [
            { text: "Turn it into checkboxes with a helper name slot for each job.", correct: true, fb: "Smart! Checkboxes and job slots make teamwork easy. Use class job titles, not full names." },
            { text: "Write it as a long paragraph.", correct: false, fb: "Paragraphs are harder to check off." },
            { text: "Ask the AI to feed the fish.", correct: false, fb: "AI cannot feed a fish. People do the real jobs." }
          ],
          result: "[ ] Daily: Feed a small pinch of food. Helper: Fish Captain\n[ ] Weekly: Check the water level. Helper: Water Watcher\n[ ] Monthly: Clean the tank with a grown-up. Helper: Tank Team"
        }
      ]
    },
    {
      id: "iteration-loop:game-pitch", muscle: "iteration-loop", grades: [3, 5], kind: "rounds",
      title: "Game Idea Pitch",
      intro: "You asked an AI to describe your game idea. Its first draft is very plain.",
      draft: "A game where you jump.",
      rounds: [
        {
          question: "Round 1: What should you add?",
          options: [
            { text: "Add a hero, a goal, and a place, like a frog crossing a lava river to save eggs.", correct: true, fb: "Yes! Hero, goal, and place make a game idea come alive." },
            { text: "Add more jumping.", correct: false, fb: "More of the same does not add anything new." },
            { text: "Make it scary.", correct: false, fb: "That changes the mood, but we still do not know the goal." }
          ],
          result: "Hop the frog must cross a bubbling lava river on floating rocks to save her eggs."
        },
        {
          question: "Round 2: Make it a real game.",
          options: [
            { text: "Add one rule for winning and one challenge that gets harder.", correct: true, fb: "Perfect! Rules and rising challenge make it playable." },
            { text: "Give the frog a longer name.", correct: false, fb: "Names are fun, but they do not change how to play." },
            { text: "Remove the lava.", correct: false, fb: "The lava is the exciting challenge!" }
          ],
          result: "Hop the frog must cross a lava river on floating rocks to save her eggs. Win by reaching the nest in 60 seconds. Each level, the rocks sink faster."
        }
      ]
    },

    /* ---------- Break It Down ---------- */
    {
      id: "break-it-down:volcano", muscle: "break-it-down", grades: [3, 4, 5], kind: "order",
      title: "Science Fair Volcano",
      intro: "Put these steps for a baking soda volcano project in a smart order.",
      steps: [
        "Ask a sharp question: Does more vinegar make a bigger eruption?",
        "Gather materials with a grown-up: baking soda, vinegar, cups, a tray.",
        "Build the volcano shape around a cup on the tray.",
        "Test with small, medium, and large amounts of vinegar.",
        "Write down what you see each time.",
        "Make a poster that shows your results."
      ],
      coach: "Question first, then supplies, then build, test, record, and share."
    },
    {
      id: "break-it-down:space-story", muscle: "break-it-down", grades: [4, 5], kind: "order",
      title: "Space Story Plan",
      intro: "You want to write a space adventure story. Order the steps.",
      steps: [
        "Brainstorm 3 story ideas and pick your favorite.",
        "Create your main character and what they want.",
        "Plan a beginning, a problem in the middle, and an ending.",
        "Write your first draft.",
        "Ask a friend or AI helper for 2 ideas to improve it.",
        "Revise and share your final story."
      ],
      coach: "Ideas, character, plan, draft, feedback, then revise."
    },
    {
      id: "break-it-down:bean", muscle: "break-it-down", grades: [3, 4], kind: "order",
      title: "Bean Sprout Test",
      intro: "Test whether bean seeds sprout faster in light or dark. Order the steps.",
      steps: [
        "Predict which seeds will sprout first.",
        "Put a wet paper towel and 3 beans in each of 2 bags.",
        "Place one bag in a sunny window and one in a dark closet.",
        "Check the beans every day and keep the towels damp.",
        "Record sprouts in a chart for one week.",
        "Compare your results to your prediction."
      ],
      coach: "Predict, set up, place, check, record, compare."
    },
    {
      id: "break-it-down:build-game", muscle: "break-it-down", grades: [3, 5], kind: "order",
      title: "Make a Mini-Game",
      intro: "You want to build a game in the Creator Workshop. Order the steps.",
      steps: [
        "Pick a game template like Space Arena.",
        "Decide your goal, like collect 20 stars to win.",
        "Change one setting, like meteor speed.",
        "Play test your game.",
        "Fix anything that feels too easy or too hard.",
        "Save your build and show a grown-up."
      ],
      coach: "Pick, plan, change one thing, test, fix, save."
    },

    /* ---------- Co-Builder Mission Cards ---------- */
    {
      id: "co-builder:moon-base", muscle: "co-builder", grades: [3, 4, 5], kind: "cobuild",
      title: "Moon Base Mission",
      intro: "Direct your AI teammate to help design a moon base for 4 astronauts. Pick the best card in each row.",
      slots: [
        { label: "AI teammate role", options: [{ text: "Be my space architect helper.", score: 2 }, { text: "Do the whole project for me.", score: 0 }, { text: "Be a helper.", score: 1 }] },
        { label: "My role", options: [{ text: "I am the mission director who makes the final choices.", score: 2 }, { text: "I will just watch.", score: 0 }, { text: "I will help a little.", score: 1 }] },
        { label: "Constraint", options: [{ text: "The base must have air, water, food, and a place to sleep.", score: 2 }, { text: "Make it awesome.", score: 0 }, { text: "Make it big.", score: 1 }] },
        { label: "Check step", options: [{ text: "Give me 2 facts I can check about living on the Moon.", score: 2 }, { text: "No need to check anything.", score: 0 }, { text: "Tell me if it is good.", score: 1 }] }
      ],
      reply: "Space Architect here! Draft plan: 1) An air recycler room. 2) A water tank that cleans used water. 3) A small greenhouse for food. 4) Four sleep pods. Facts to check: The Moon has almost no air. A day on the Moon lasts about 2 Earth weeks. Director, which part should we build first?",
      coach: "Great teams have clear roles, clear limits, and a way to check facts."
    },
    {
      id: "co-builder:recycle-bot", muscle: "co-builder", grades: [4, 5], kind: "cobuild",
      title: "Recycling Robot",
      intro: "Plan a robot that sorts recycling at school. Direct your AI teammate with the best cards.",
      slots: [
        { label: "AI teammate role", options: [{ text: "Be my robot engineer sidekick who explains ideas simply.", score: 2 }, { text: "Be a robot.", score: 0 }, { text: "Be smart.", score: 1 }] },
        { label: "My role", options: [{ text: "I lead the design and test the ideas.", score: 2 }, { text: "You decide everything.", score: 0 }, { text: "I will pick colors.", score: 1 }] },
        { label: "Constraint", options: [{ text: "It must sort paper, plastic, and cans using sensors.", score: 2 }, { text: "It should be cool.", score: 0 }, { text: "It sorts stuff.", score: 1 }] },
        { label: "Output", options: [{ text: "Give me a labeled parts list and 3 build steps.", score: 2 }, { text: "Write whatever.", score: 0 }, { text: "Give me some ideas.", score: 1 }] }
      ],
      reply: "Engineer sidekick reporting! Parts: 1) Camera sensor to see shapes. 2) Metal sensor to find cans. 3) Three bins with flaps. Steps: Build the conveyor belt, add the sensors, then test with 10 clean items. Leader, which sensor do you want to test first?",
      coach: "Asking for a labeled list and steps makes the answer easy to build from."
    },
    {
      id: "co-builder:water-game", muscle: "co-builder", grades: [3, 4], kind: "cobuild",
      title: "Water Cycle Board Game",
      intro: "Create a board game about the water cycle with your AI teammate.",
      slots: [
        { label: "AI teammate role", options: [{ text: "Be my game designer partner.", score: 2 }, { text: "Make it all.", score: 0 }, { text: "Help.", score: 1 }] },
        { label: "My role", options: [{ text: "I choose the rules and test the game with friends.", score: 2 }, { text: "I do nothing.", score: 0 }, { text: "I draw the box.", score: 1 }] },
        { label: "Constraint", options: [{ text: "Players move through evaporation, clouds, rain, and collection.", score: 2 }, { text: "Make it long.", score: 0 }, { text: "Add water.", score: 1 }] },
        { label: "Check step", options: [{ text: "Check that each space matches a real water cycle step.", score: 2 }, { text: "Skip checking.", score: 0 }, { text: "Maybe check later.", score: 1 }] }
      ],
      reply: "Game partner here! Board idea: Start in the Ocean. Roll to Evaporate into the sky. Land on Cloud spaces to collect drops. Rain spaces send you to Mountains or Rivers. First drop back to the Ocean wins! Let us check each space with your science book.",
      coach: "You set the rules and check the science. The AI helps fill in ideas."
    },
    {
      id: "co-builder:new-animal", muscle: "co-builder", grades: [3, 5], kind: "cobuild",
      title: "Invent a Rainforest Animal",
      intro: "Invent a new animal for a rainforest story. Use real adaptations. Direct your AI teammate!",
      slots: [
        { label: "AI teammate role", options: [{ text: "Be my nature scientist helper.", score: 2 }, { text: "Be anything.", score: 0 }, { text: "Be fun.", score: 1 }] },
        { label: "My role", options: [{ text: "I am the story author and pick the final animal.", score: 2 }, { text: "You write the whole story.", score: 0 }, { text: "I will name it.", score: 1 }] },
        { label: "Constraint", options: [{ text: "Give it 3 adaptations real rainforest animals use, like camouflage.", score: 2 }, { text: "Give it laser eyes.", score: 0 }, { text: "Make it weird.", score: 1 }] },
        { label: "Check step", options: [{ text: "Tell me which real animals have each adaptation so I can check.", score: 2 }, { text: "Do not tell me sources.", score: 0 }, { text: "Just trust you.", score: 1 }] }
      ],
      reply: "Nature scientist here! Meet the Leafback Glider: 1) Green spotted fur for camouflage, like a sloth with algae. 2) Skin flaps for gliding, like a flying squirrel. 3) A sticky tongue for ants, like an anteater. Author, which adaptation is the star of your story?",
      coach: "Asking for real examples lets you verify that the science makes sense."
    }
  ];
})();
