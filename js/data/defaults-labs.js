/* Built-in Curiosity & Science Lab content.
   Uses the SAME shape as curriculum/curiosity-labs.json (variables, derivedValues, outcomeRules, bonusRules, challengeGoal, mythVsFact),
   so curriculum files from Spark Curriculum & Labs can replace any lab by id with zero code changes.
   Extra app-only fields: icon, color, vague, outcomes. The live visuals live in js/wings/labs-sims.js, keyed by lab id. */
(function () {
  "use strict";
  var D = window.Spark.data;
  function v(id, label, unit, min, max, step, def, hint) { return { id: id, label: label, unit: unit, min: min, max: max, step: step, "default": def, hint: hint || "" }; }
  function rule(id, all, observation, visualState) { return { id: id, when: { all: all }, observation: observation, visualState: visualState || {} }; }
  function c(varId, op, value) { return { "var": varId, op: op, value: value }; }
  function mf(id, statement, isFact, explanation, howToVerify) { return { id: id, statement: statement, isFact: isFact, explanation: explanation, howToVerify: howToVerify }; }

  D.labs = [
    {
      id: "space", title: "Orbit & Gravity Lab", icon: "\uD83E\uDE90", color: "#e4dcff", tier: "primary", gradeBands: [3, 4, 5], xp: 80,
      introHook: "Gravity is an invisible pull. A planet's gravity tugs on your ship, and your sideways speed keeps you from crashing. Can you find a perfect orbit?",
      vague: "Why is space cool?",
      outcomes: ["the orbit shape", "whether the ship crashes", "whether the ship escapes"],
      sharpQuestions: [
        { question: "What happens to my ship if I go too slowly close to the planet?", tryThis: "Set distance to 1 and speed to 4." },
        { question: "Do ships far from the planet need to go slower to stay in orbit?", tryThis: "Try distance 1, 3, and 5 and find the best speed each time." }
      ],
      simulation: {
        variables: [v("distance", "Orbit distance", "rings", 1, 5, 1, 2, "Higher means farther away."), v("speed", "Sideways speed", "points", 1, 10, 1, 5, "Higher means faster sideways."), v("shipWeight", "Ship weight", "points", 1, 5, 1, 3, "Does weight change the orbit?")],
        derivedValues: [{ id: "idealSpeed", label: "Speed for a circle", formula: "10.5 - 1.5 * distance" }, { id: "speedGap", label: "Your speed minus ideal", formula: "speed - idealSpeed" }],
        liveReadouts: [{ id: "idealSpeed", label: "Speed needed for a circle" }, { id: "speedGap", label: "How far off you are" }],
        outcomeRules: [
          rule("crash", [c("speedGap", "<=", -3)], "Way too slow! Gravity wins and the ship falls toward the planet.", { shipPath: "fall_in" }),
          rule("spiral", [c("speedGap", "<", -1.2)], "A little slow. The ship spirals closer and closer.", { shipPath: "spiral_in" }),
          rule("stable", [c("speedGap", "between", [-1.2, 1.2])], "Perfect balance! The ship loops around again and again.", { shipPath: "stable_circle" }),
          rule("oval", [c("speedGap", "<", 3)], "A bit fast. The ship swings out in a long stretched loop.", { shipPath: "stretched_oval" }),
          rule("escape", [], "Way too fast! The ship zooms away and does not come back.", { shipPath: "fly_away" })
        ],
        bonusRules: [rule("weight", [c("shipWeight", "!=", 3)], "You changed the ship weight. Did the orbit shape change? In orbit, heavy and light things fall together.")],
        challengeGoal: { text: "Get a stable orbit at distance 4!", when: { all: [c("distance", "==", 4), c("speedGap", "between", [-1.2, 1.2])] }, successMessage: "You did it! Farther away, gravity pulls less, so you need less speed." },
        realityAnchorNote: "This is a simple learning model. Real orbits use exact math and real measurements."
      },
      mythVsFact: [
        mf("s1", "There is no gravity in space.", false, "Myth! Gravity is everywhere in space. Astronauts float because they are falling around Earth with their station.", "Find a space station book and look for the words free fall."),
        mf("s2", "The Moon's gravity is weaker than Earth's, so jumps go higher there.", true, "Fact! Moon gravity is about one sixth of Earth's.", "Look up Moon gravity in a space book."),
        mf("s3", "Bigger planets always orbit faster than small ones.", false, "Myth! Orbit speed depends mostly on distance and the pull of what it orbits, not the planet's size.", "Compare planet orbit times on a solar system chart.")
      ]
    },
    {
      id: "volcanoes", title: "Magma Pressure Lab", icon: "\uD83C\uDF0B", color: "#ffd6cc", tier: "primary", gradeBands: [3, 4, 5], xp: 80,
      introHook: "Deep underground, melted rock called magma holds gas bubbles. Sticky magma traps gas. When pressure builds, the volcano erupts!",
      vague: "Are volcanoes scary?",
      outcomes: ["the eruption style", "how tall the ash cloud gets", "how much pressure builds"],
      sharpQuestions: [
        { question: "Does stickier magma make a bigger blast when there is lots of gas?", tryThis: "Set gas to 8, then try stickiness 2 and 5." },
        { question: "Does a wider vent let pressure escape more gently?", tryThis: "Keep gas and stickiness high. Try vent width 2 and 5." }
      ],
      simulation: {
        variables: [v("stickiness", "Magma stickiness", "level", 1, 5, 1, 3), v("gas", "Gas in magma", "level", 1, 10, 1, 5), v("ventWidth", "Vent width", "level", 1, 5, 1, 2)],
        derivedValues: [{ id: "pressure", label: "Pressure score", formula: "round(gas * stickiness / ventWidth)" }],
        liveReadouts: [{ id: "pressure", label: "Pressure score" }],
        outcomeRules: [
          rule("explosive", [c("gas", ">=", 7), c("stickiness", ">=", 4), c("ventWidth", "<=", 3)], "BOOM! Sticky magma trapped lots of gas. A tall ash cloud blasts into the sky.", { eruptionStyle: "explosive", ashColumn: "tall" }),
          rule("puffing", [c("gas", ">=", 7), c("stickiness", ">=", 4)], "The wide vent lets some gas out in big puffs of ash.", { eruptionStyle: "puffing", ashColumn: "medium" }),
          rule("fountain", [c("gas", ">=", 7)], "Runny magma with lots of gas sprays a glowing lava fountain.", { eruptionStyle: "fountain", ashColumn: "small" }),
          rule("dome", [c("stickiness", ">=", 4)], "Thick magma with little gas piles up into a lava dome.", { eruptionStyle: "dome", ashColumn: "none" }),
          rule("flow", [], "Runny lava oozes gently down the sides.", { eruptionStyle: "gentle_flow", ashColumn: "none" })
        ],
        bonusRules: [],
        challengeGoal: { text: "Make a lava fountain without an ash blast!", when: { all: [c("gas", ">=", 7), c("stickiness", "<=", 3)] }, successMessage: "Nice! Runny magma lets gas escape, so you get a fountain, not a blast." },
        realityAnchorNote: "Real volcanoes are much more complex. Scientists use many tools to study them safely from far away."
      },
      mythVsFact: [
        mf("v1", "All volcanoes explode in giant blasts.", false, "Myth! Many volcanoes ooze runny lava gently. Explosive ones usually have sticky magma.", "Compare photos of Hawaiian volcanoes with other volcanoes in a book."),
        mf("v2", "Magma is called lava once it reaches the surface.", true, "Fact! Underground it is magma. Above ground it is lava.", "Check the glossary of an Earth science book."),
        mf("v3", "Volcanoes only happen on land.", false, "Myth! Most of Earth's volcanoes are under the ocean, along the sea floor.", "Look at a map of the ocean floor with a grown-up.")
      ]
    },
    {
      id: "circuits", title: "Circuit Lab", icon: "\uD83D\uDD0C", color: "#fff3cf", tier: "primary", gradeBands: [3, 4, 5], xp: 80,
      introHook: "Electricity flows in a loop called a circuit. Batteries push it. Each bulb shares the push. A switch opens or closes the loop.",
      vague: "How does electricity work?",
      outcomes: ["bulb brightness", "how fast charge flows", "whether the bulbs light at all"],
      sharpQuestions: [
        { question: "What happens to brightness when I add more bulbs in a row?", tryThis: "Keep 2 batteries. Try 1 bulb, then 3 bulbs." },
        { question: "Will the bulb light if the switch is open?", tryThis: "Turn the switch off and watch the wires." }
      ],
      simulation: {
        variables: [v("batteries", "Batteries", "", 1, 4, 1, 2), v("bulbs", "Bulbs in a row", "", 1, 4, 1, 1), v("switchOn", "Switch (0 off, 1 on)", "", 0, 1, 1, 1)],
        derivedValues: [{ id: "brightness", label: "Brightness", formula: "switchOn * batteries / bulbs" }],
        liveReadouts: [{ id: "brightness", label: "Brightness per bulb" }],
        outcomeRules: [
          rule("open", [c("switchOn", "==", 0)], "The loop is open, so nothing flows. The bulbs stay dark.", { bulbGlow: "off", wireFlow: "stopped" }),
          rule("flash", [c("brightness", ">=", 2.5)], "Super bright! Too much push for one bulb can burn it out.", { bulbGlow: "flash", wireFlow: "fast" }),
          rule("bright", [c("brightness", ">=", 1.5)], "Bright and steady.", { bulbGlow: "bright", wireFlow: "steady" }),
          rule("medium", [c("brightness", ">=", 0.8)], "A medium glow.", { bulbGlow: "medium", wireFlow: "steady" }),
          rule("dim", [], "Dim. The bulbs share a small push.", { bulbGlow: "dim", wireFlow: "slow" })
        ],
        bonusRules: [],
        challengeGoal: { text: "Light 3 bulbs at bright or better!", when: { all: [c("bulbs", "==", 3), c("brightness", ">=", 1.5)] }, successMessage: "You matched the push to the bulbs. More bulbs need more batteries." },
        realityAnchorNote: "Only build real circuits with a grown-up and safe kit batteries. Never play with wall outlets."
      },
      mythVsFact: [
        mf("c1", "A circuit must be a complete loop for a bulb to light.", true, "Fact! A gap stops the flow. That is how a switch works.", "Try a safe circuit kit with a grown-up."),
        mf("c2", "Batteries are full of electricity like a jar of water.", false, "Myth! Batteries store chemical energy that pushes charge when the loop is closed.", "Read how batteries work in a science book."),
        mf("c3", "Adding more bulbs in a row makes each bulb brighter.", false, "Myth! Bulbs in a row share the push, so each one gets dimmer.", "Watch the lab readout as you add bulbs.")
      ]
    },
    {
      id: "ecosystems", title: "Food Web Lab", icon: "\uD83E\uDD8A", color: "#c9f5ea", tier: "primary", gradeBands: [3, 4, 5], xp: 80,
      introHook: "In this meadow, grass feeds rabbits and rabbits feed foxes. Change one part and the whole web shifts. Can you find balance?",
      vague: "Do animals eat stuff?",
      outcomes: ["the rabbit population", "the fox population", "how much grass is left"],
      sharpQuestions: [
        { question: "What happens to the grass when there are no foxes?", tryThis: "Set foxes to 0 and watch the meadow." },
        { question: "How many foxes keep the rabbits balanced?", tryThis: "Keep grass and rabbits the same. Try foxes 1 to 5." }
      ],
      simulation: {
        variables: [v("grass", "Grass growth", "level", 1, 10, 1, 6), v("rabbits", "Rabbits", "groups", 1, 10, 1, 6), v("foxes", "Foxes", "", 0, 6, 1, 2)],
        derivedValues: [{ id: "foodPerRabbit", label: "Food per rabbit", formula: "grass / rabbits" }, { id: "rabbitsPerFox", label: "Rabbits per fox", formula: "rabbits / max(foxes, 1)" }],
        liveReadouts: [{ id: "foodPerRabbit", label: "Food per rabbit group" }, { id: "rabbitsPerFox", label: "Rabbit groups per fox" }],
        outcomeRules: [
          rule("nofox", [c("foxes", "==", 0)], "No foxes! Rabbits multiply and munch the grass down.", { meadow: "crowded_rabbits", grassLevel: "dropping" }),
          rule("short", [c("foodPerRabbit", "<", 1)], "Not enough grass for all the rabbits. Bare patches appear.", { meadow: "bare_patches", grassLevel: "low" }),
          rule("manyfox", [c("rabbitsPerFox", "<", 2)], "Too many foxes for the rabbits. Fox numbers will drop.", { meadow: "crowded_foxes", grassLevel: "growing" }),
          rule("fewfox", [c("rabbitsPerFox", ">", 6)], "Few foxes. Rabbits are getting crowded.", { meadow: "crowded_rabbits", grassLevel: "thinning" }),
          rule("balanced", [], "Balanced! Grass, rabbits, and foxes all have what they need.", { meadow: "balanced", grassLevel: "good" })
        ],
        bonusRules: [],
        challengeGoal: { text: "Find a balanced meadow with 3 foxes!", when: { all: [c("foxes", "==", 3), c("foodPerRabbit", ">=", 1), c("rabbitsPerFox", "between", [2, 6])] }, successMessage: "Balanced web! Every part has enough food." },
        realityAnchorNote: "Real ecosystems have many more living things. Scientists count animals for years to see patterns."
      },
      mythVsFact: [
        mf("e1", "Removing all the predators always makes an ecosystem healthier.", false, "Myth! Without predators, prey can eat too much and run out of food.", "Read about wolves returning to a national park."),
        mf("e2", "Plants are producers because they make food from sunlight.", true, "Fact! Almost every food web starts with plants.", "Check the food chain page of a science book."),
        mf("e3", "When rabbits increase, fox numbers often rise a little later.", true, "Fact! More food means more young foxes survive, after a delay.", "Look for a predator and prey graph in a nature book.")
      ]
    },
    {
      id: "robotics", title: "Rover Sensor Lab", icon: "\uD83E\uDD16", color: "#d9e4ff", tier: "bonus", gradeBands: [3, 4, 5], xp: 80,
      introHook: "Your rover uses a distance sensor and a rule: IF a rock is close, THEN turn. Tune the sensor and speed so it never bumps.",
      vague: "Are robots smart?",
      outcomes: ["the number of bumps", "how smoothly the rover drives", "whether the rover gets stuck"],
      sharpQuestions: [
        { question: "What happens when the rover drives fast but the sensor reach is short?", tryThis: "Set speed to 9 and sensor reach to 3." },
        { question: "Can a sensor be too sensitive?", tryThis: "Set reach to 10 and rocks to 5." }
      ],
      simulation: {
        variables: [v("sensorReach", "Sensor reach", "steps", 1, 10, 1, 5), v("roverSpeed", "Rover speed", "level", 1, 10, 1, 4), v("rocks", "Rocks on the field", "", 0, 5, 1, 2)],
        derivedValues: [{ id: "stopMargin", label: "Stop margin", formula: "sensorReach - roverSpeed * 0.8" }],
        liveReadouts: [{ id: "stopMargin", label: "Stop margin" }],
        outcomeRules: [
          rule("freeze", [c("sensorReach", ">=", 9), c("rocks", ">=", 4)], "The sensor sees rocks everywhere, so the rover keeps stopping and spinning.", { roverState: "frozen" }),
          rule("bump", [c("stopMargin", "<", 0)], "Bump! The rover is too fast for its short sensor.", { roverState: "bump" }),
          rule("zigzag", [c("rocks", ">=", 4), c("stopMargin", "<", 2)], "Lots of rocks. The rover zigzags carefully.", { roverState: "zigzag" }),
          rule("close", [c("stopMargin", "<", 2)], "Close call! It turns just in time.", { roverState: "turning_late" }),
          rule("smooth", [], "Smooth and safe driving!", { roverState: "smooth" })
        ],
        bonusRules: [],
        challengeGoal: { text: "Drive at speed 6 or more with smooth driving!", when: { all: [c("roverSpeed", ">=", 6), c("stopMargin", ">=", 2)] }, successMessage: "Fast and safe! Faster rovers need longer sensor reach." },
        realityAnchorNote: "Real robots use many sensors and lots of testing. Engineers test again and again."
      },
      mythVsFact: [
        mf("r1", "Robots can think and feel just like people.", false, "Myth! Robots follow rules and programs. They do not have feelings.", "Ask a grown-up to help you read about how robots are programmed."),
        mf("r2", "A sensor helps a robot notice things like light, sound, or distance.", true, "Fact! Sensors are how robots notice the world.", "Look for sensors on a robot kit or in a robotics book."),
        mf("r3", "Robots never make mistakes.", false, "Myth! Blocked sensors or wrong rules make robots bump or get stuck. That is why people test them.", "Watch the rover in this lab bump when the rule does not fit.")
      ]
    },
    {
      id: "oceans", title: "Ocean Zones Lab", icon: "\uD83D\uDC19", color: "#d6f1f5", tier: "bonus", gradeBands: [3, 4, 5], xp: 80,
      introHook: "Pilot a mini sub! The deeper you dive, the more water presses on you and the darker it gets. Can your sub handle the deep?",
      vague: "What is in the ocean?",
      outcomes: ["the water pressure", "how much sunlight there is", "whether the sub is safe"],
      sharpQuestions: [
        { question: "How much does pressure grow when I dive 1,000 meters deeper?", tryThis: "Compare the pressure at 1000 m and 2000 m." },
        { question: "Does a stronger hull let the sub go deeper safely?", tryThis: "Set depth to 4000. Try hull strength 2 and 4." }
      ],
      simulation: {
        variables: [v("depth", "Dive depth", "m", 0, 6000, 100, 100), v("hullStrength", "Hull strength", "level", 1, 5, 1, 3), v("lampPower", "Lamp power", "level", 1, 5, 1, 3)],
        derivedValues: [{ id: "pressureAtm", label: "Pressure", formula: "1 + depth / 10" }, { id: "safeDepth", label: "Safe depth", formula: "hullStrength * 1200" }, { id: "safeMargin", label: "Safety margin", formula: "safeDepth - depth" }],
        liveReadouts: [{ id: "pressureAtm", label: "Pressure (atm)" }, { id: "safeDepth", label: "Safe depth (m)" }],
        outcomeRules: [
          rule("deep", [c("safeMargin", "<", 0)], "Too deep for this hull! The sub's safety system lifts it back up.", { subState: "auto_lift", waterColor: "dark_blue", warningLight: "on" }),
          rule("sun", [c("depth", "<=", 200)], "Sunlight Zone: bright water, lots of fish and plankton.", { waterColor: "bright_blue" }),
          rule("twi", [c("depth", "<=", 1000)], "Twilight Zone: dim blue light. Some animals glow.", { waterColor: "mid_blue" }),
          rule("mid", [c("depth", "<=", 4000)], "Midnight Zone: totally dark and very cold.", { waterColor: "dark_blue" }),
          rule("abyss", [], "Abyss: near the deep sea floor. Huge pressure!", { waterColor: "almost_black" })
        ],
        bonusRules: [],
        challengeGoal: { text: "Reach the Abyss (over 4000 m) safely!", when: { all: [c("depth", ">", 4000), c("safeMargin", ">=", 0)] }, successMessage: "Deep dive success! A strong hull handles huge pressure." },
        realityAnchorNote: "Real deep-sea subs are built and tested by expert teams. This is a simple learning model."
      },
      mythVsFact: [
        mf("o1", "Sunlight reaches all the way to the deep sea floor.", false, "Myth! Most sunlight fades in the top 200 meters. Below 1,000 meters it is dark.", "Look at an ocean zones chart in a book."),
        mf("o2", "Some deep-sea animals make their own light.", true, "Fact! It is called bioluminescence.", "Search an ocean animal guide for anglerfish."),
        mf("o3", "Water pressure gets stronger the deeper you go.", true, "Fact! More water above you means more weight pressing down.", "Watch the pressure readout as you dive.")
      ]
    }
  ];
})();
