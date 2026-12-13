/* Home Learning Bridge defaults: studios and quick warm-up sparks by grade. Destination links are set by a parent in the Parent Deck. */
(function () {
  "use strict";
  var D = window.Spark.data;

  D.studios = [
    { id: "math", name: "Math Studio", icon: "\uD83E\uDDEE", color: "#fff3cf", desc: "Practice number sense, fractions, and problem solving with games." },
    { id: "science", name: "Science Studio", icon: "\uD83D\uDD2C", color: "#c9f5ea", desc: "Explore experiments, the scientific method, and big ideas about our world." },
    { id: "library", name: "Learning Library", icon: "\uD83D\uDCDA", color: "#e4dcff", desc: "Find reading adventures, word builders, and fun guides." }
  ];

  D.warmups = {
    math: {
      3: [
        { q: "There are 4 bags with 6 apples in each bag. How many apples in all?", options: ["10", "24", "20", "18"], a: 1, why: "4 groups of 6 is 4 x 6 = 24." },
        { q: "Which fraction shows half of a pizza?", options: ["1/4", "1/3", "1/2", "2/3"], a: 2, why: "Half means 1 out of 2 equal parts." },
        { q: "What is 300 + 450?", options: ["750", "700", "650", "800"], a: 0, why: "300 + 400 = 700, then 700 + 50 = 750." }
      ],
      4: [
        { q: "What is 12 x 5?", options: ["50", "55", "60", "65"], a: 2, why: "10 x 5 = 50 and 2 x 5 = 10, so 60." },
        { q: "Which fraction is equal to 2/4?", options: ["1/2", "2/3", "3/4", "1/4"], a: 0, why: "2/4 simplifies to 1/2." },
        { q: "Round 4,678 to the nearest hundred.", options: ["4,600", "4,700", "5,000", "4,680"], a: 1, why: "The tens digit is 7, so round up to 4,700." }
      ],
      5: [
        { q: "What is 0.5 + 0.25?", options: ["0.30", "0.75", "0.55", "1.0"], a: 1, why: "Half plus a quarter is three quarters, or 0.75." },
        { q: "What is 3/4 of 20?", options: ["12", "15", "16", "5"], a: 1, why: "20 divided by 4 is 5, and 5 x 3 = 15." },
        { q: "A box is 2 by 3 by 4 units. What is its volume?", options: ["9 cubic units", "14 cubic units", "24 cubic units", "20 cubic units"], a: 2, why: "Volume = length x width x height = 2 x 3 x 4 = 24." }
      ]
    },
    science: {
      3: [
        { q: "What does a plant need to make its own food?", options: ["Sunlight", "Sand", "Music", "Plastic"], a: 0, why: "Plants use sunlight, water, and air to make food." },
        { q: "Which is a solid?", options: ["Juice", "Steam", "An ice cube", "Air"], a: 2, why: "Ice keeps its shape, so it is a solid." },
        { q: "What pulls things down toward Earth?", options: ["Magnets", "Gravity", "Wind", "Light"], a: 1, why: "Gravity pulls objects toward Earth." }
      ],
      4: [
        { q: "What kind of energy does a battery store?", options: ["Sound", "Chemical", "Light", "Wind"], a: 1, why: "Batteries store chemical energy and turn it into electricity." },
        { q: "Which slowly breaks rocks into tiny pieces?", options: ["Weathering", "Freezing time", "Magnetism", "Echoes"], a: 0, why: "Weathering from water, wind, and ice breaks rocks down." },
        { q: "Why do we have day and night?", options: ["The Sun turns off", "Earth spins", "The Moon blocks the Sun", "Clouds move"], a: 1, why: "Earth spins on its axis about once every 24 hours." }
      ],
      5: [
        { q: "In a food chain, what does a producer do?", options: ["Eats animals", "Makes its own food", "Breaks down waste only", "Hunts at night"], a: 1, why: "Producers, like plants, make food from sunlight." },
        { q: "Which is a mixture you can separate with a magnet?", options: ["Salt water", "Iron filings and sand", "Sugar water", "Lemonade"], a: 1, why: "Iron is magnetic, so a magnet can pull it out of sand." },
        { q: "What keeps planets in orbit around the Sun?", options: ["Wind", "Gravity", "Light", "Heat"], a: 1, why: "The Sun's gravity pulls on the planets as they move." }
      ]
    }
  };
})();
