/* Built-in Creator Workshop templates. Same shape as curriculum creator-workshop-prompts.json (settings, presets, twistIdeas,
   builderPromptTemplate, testChecklist, starterQuestions). App extras (builderChips, extraSettings, theme) are merged in js/wings/workshop.js. */
(function () {
  "use strict";
  var D = window.Spark.data;
  function s(id, label, unit, min, max, step, def, explain) { return { id: id, label: label, unit: unit, min: min, max: max, step: step, "default": def, explain: explain }; }

  D.workshopGames = [
    {
      id: "space_arena", title: "Space Arena", tagline: "Fly, dodge, and collect energy stars.",
      howItPlays: "Steer your ship with arrow keys, WASD, or the on-screen pad. Dodge asteroids, grab energy stars, and survive the round.",
      winCondition: "Survive until the timer ends, or collect enough stars.", loseCondition: "Lose all lives.",
      settings: [
        s("shipSpeed", "Ship speed", "points", 1, 10, 1, 5, "How fast the ship moves."),
        s("gravityPull", "Gravity pull", "points", 0, 10, 1, 3, "How strongly the ship is dragged down."),
        s("asteroidCount", "Asteroids", "asteroids", 1, 20, 1, 8, "How many asteroids fly at once."),
        s("asteroidSpeed", "Asteroid speed", "points", 1, 10, 1, 4, "How fast asteroids move."),
        s("lives", "Lives", "lives", 1, 5, 1, 3, "How many hits you can take."),
        s("roundSeconds", "Round length", "seconds", 15, 120, 5, 45, "How long to survive.")
      ],
      builderPromptTemplate: "Build a Space Arena game. My ship moves at speed {shipSpeed} out of 10. Gravity pull is {gravityPull} out of 10. There are {asteroidCount} asteroids moving at speed {asteroidSpeed} out of 10. I have {lives} lives and the round lasts {roundSeconds} seconds. My twist: {twist} Explain what each setting changes, and give me a test I can run to check it works.",
      twistIdeas: ["Every 10 seconds one more asteroid appears.", "A star pickup gives one extra life.", "Gravity flips direction halfway through."],
      presets: [
        { id: "easy", name: "Calm Orbit", settings: { shipSpeed: 6, gravityPull: 1, asteroidCount: 5, asteroidSpeed: 2, lives: 5, roundSeconds: 30 }, twist: "A star pickup gives one extra life." },
        { id: "medium", name: "Asteroid Alley", settings: { shipSpeed: 5, gravityPull: 3, asteroidCount: 10, asteroidSpeed: 4, lives: 3, roundSeconds: 45 }, twist: "Every 10 seconds one more asteroid appears." },
        { id: "wild", name: "Gravity Storm", settings: { shipSpeed: 8, gravityPull: 7, asteroidCount: 14, asteroidSpeed: 7, lives: 3, roundSeconds: 60 }, twist: "Gravity flips direction halfway through." }
      ],
      testChecklist: ["Does the ship move in all four directions?", "Does an asteroid hit take away exactly one life?", "Does the game end when lives reach 0?", "Does the timer end the round with a win?", "Did a grown-up or friend play it and tell you one thing to fix?"]
    },
    {
      id: "maze_runner", title: "Maze Runner", tagline: "Grab the keys, dodge the bots, find the portal.",
      howItPlays: "Move through a new maze every time. Collect keys and gems, avoid patrol bots, and reach the exit portal.",
      winCondition: "Reach the open exit portal.", loseCondition: "The timer runs out.",
      settings: [
        s("mazeSize", "Maze size", "cells per side", 5, 15, 1, 8, "A bigger maze takes longer."),
        s("playerSpeed", "Player speed", "points", 1, 10, 1, 5, "How fast the player moves."),
        s("enemyCount", "Patrol bots", "bots", 0, 6, 1, 1, "Bots send you back to the start."),
        s("enemySpeed", "Bot speed", "points", 1, 10, 1, 3, "How fast bots move."),
        s("timeLimit", "Time limit", "seconds", 20, 180, 10, 60, "How long to finish."),
        s("keysNeeded", "Keys needed", "keys", 0, 4, 1, 1, "Keys to collect before the exit opens."),
        s("fogOfWar", "Fog of war", "0 off, 1 on", 0, 1, 1, 0, "On means you only see cells near you.")
      ],
      builderPromptTemplate: "Build a Maze Runner game. The maze is {mazeSize} by {mazeSize} cells. My player speed is {playerSpeed} out of 10. There are {enemyCount} patrol bots with speed {enemySpeed} out of 10. I have {timeLimit} seconds and need {keysNeeded} keys to open the exit. Fog of war is {fogOfWar} (0 is off, 1 is on). My twist: {twist} Explain what each setting changes, and give me a test I can run to check it works.",
      twistIdeas: ["A slow-down trap sits in one corner.", "A bonus key gives extra time.", "Gems are worth double points."],
      presets: [
        { id: "easy", name: "Garden Path", settings: { mazeSize: 6, playerSpeed: 6, enemyCount: 0, enemySpeed: 1, timeLimit: 90, keysNeeded: 1, fogOfWar: 0 }, twist: "A bonus key gives extra time." },
        { id: "medium", name: "Twisty Halls", settings: { mazeSize: 9, playerSpeed: 5, enemyCount: 2, enemySpeed: 3, timeLimit: 70, keysNeeded: 2, fogOfWar: 0 }, twist: "A slow-down trap sits in one corner." },
        { id: "wild", name: "Midnight Maze", settings: { mazeSize: 12, playerSpeed: 6, enemyCount: 4, enemySpeed: 5, timeLimit: 90, keysNeeded: 3, fogOfWar: 1 }, twist: "Gems are worth double points." }
      ],
      testChecklist: ["Do walls always block the player?", "Does the exit stay closed until all keys are collected?", "Does a bot touch send you back to the start?", "Does the timer end the game at zero?", "Did someone else play it and tell you one thing to fix?"]
    },
    {
      id: "boss_quiz", title: "Boss Quiz", tagline: "Answer questions to beat a quirky boss.",
      howItPlays: "Each right answer zaps the boss. Use hints wisely. Write your own questions and check every answer for real.",
      winCondition: "Bring the boss power to 0.", loseCondition: "The questions run out before the boss is beaten.",
      settings: [
        s("questionCount", "Questions", "questions", 3, 15, 1, 6, "How many questions are in the quiz."),
        s("bossPower", "Boss power", "points", 3, 15, 1, 5, "How much power the boss has."),
        s("damagePerRight", "Damage per right answer", "points", 1, 5, 1, 1, "How much a right answer hurts the boss."),
        s("timePerQuestion", "Time per question", "seconds", 5, 30, 5, 20, "How long to answer."),
        s("wrongPenaltySeconds", "Wrong answer penalty", "seconds", 0, 10, 1, 2, "Time lost on a wrong answer."),
        s("hintsAllowed", "Hints allowed", "hints", 0, 3, 1, 1, "How many hints the player can use.")
      ],
      builderPromptTemplate: "Build a Boss Quiz game. The quiz has {questionCount} questions. The boss has {bossPower} power, and each right answer does {damagePerRight} damage. Each question has {timePerQuestion} seconds, and a wrong answer costs {wrongPenaltySeconds} seconds. Hints allowed: {hintsAllowed}. My twist: {twist} Explain what each setting changes, and give me a test I can run to check it works. Also remind me to check every quiz answer in a book or with a grown-up.",
      twistIdeas: ["After half the boss power is gone, the timer gets shorter.", "A shield blocks damage on every third question.", "A lucky streak of 3 right answers gives a bonus hit."],
      starterQuestions: [
        { question: "Which planet is closest to the Sun?", options: ["Mercury", "Earth", "Jupiter", "Neptune"], answerIndex: 0, explanation: "Mercury is the closest planet to the Sun.", verifyHow: "Check a solar system chart in a space book." },
        { question: "What do plants use to make their own food?", options: ["Sunlight", "Moonlight", "Sand", "Wind"], answerIndex: 0, explanation: "Plants use sunlight, water, and air.", verifyHow: "Look up photosynthesis in a science book." },
        { question: "What is melted rock under the ground called?", options: ["Ash", "Magma", "Gravel", "Steam"], answerIndex: 1, explanation: "Magma is melted rock underground.", verifyHow: "Look up magma in a science dictionary." },
        { question: "What does a bulb need to glow in a circuit?", options: ["A gap", "A complete loop", "No battery", "Water"], answerIndex: 1, explanation: "Electricity needs a complete loop.", verifyHow: "Test a safe circuit kit with a grown-up." },
        { question: "What is 6 x 7?", options: ["36", "42", "48", "49"], answerIndex: 1, explanation: "6 groups of 7 is 42.", verifyHow: "Count by 7s six times." },
        { question: "Which animal is a mammal?", options: ["Shark", "Dolphin", "Octopus", "Trout"], answerIndex: 1, explanation: "Dolphins breathe air and feed milk to babies.", verifyHow: "Check an ocean animal guide." }
      ],
      presets: [
        { id: "easy", name: "Baby Blob Boss", settings: { questionCount: 6, bossPower: 3, damagePerRight: 1, timePerQuestion: 25, wrongPenaltySeconds: 0, hintsAllowed: 3 }, twist: "A lucky streak of 3 right answers gives a bonus hit." },
        { id: "medium", name: "Cave Guardian", settings: { questionCount: 8, bossPower: 6, damagePerRight: 1, timePerQuestion: 15, wrongPenaltySeconds: 3, hintsAllowed: 1 }, twist: "A shield blocks damage on every third question." },
        { id: "wild", name: "Galaxy Overlord", settings: { questionCount: 10, bossPower: 9, damagePerRight: 1, timePerQuestion: 10, wrongPenaltySeconds: 4, hintsAllowed: 0 }, twist: "After half the boss power is gone, the timer gets shorter." }
      ],
      testChecklist: ["Does a right answer lower the boss power by the right amount?", "Does a wrong answer show the right answer?", "Does the game end when the boss power is 0?", "Did you check EVERY quiz answer in a book or with a grown-up?", "Did someone else play it and tell you one thing to fix?"]
    }
  ];

  D.coBuilderExport = {
    realityAnchorChecklist: ["I ran the game myself and it started with no errors.", "I tested each setting by changing it and watching what happened.", "I wrote down one thing the AI got wrong or that I had to fix.", "I checked any facts in the game (like quiz answers) in a book or with a grown-up.", "A friend or grown-up played it and told me one thing to improve."],
    parentGuide: ["Sit with your explorer. Let them steer and you stay the guide.", "Ask the AI for one small change at a time.", "Do not paste personal information into any AI tool.", "If the AI says something confident that you are unsure about, look it up together."]
  };
})();
