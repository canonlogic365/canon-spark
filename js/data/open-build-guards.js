/* Open Build topic guards (gore and violence, real-name nudge). GENERATED from curriculum/open-build-topic-guards.json (spec v0.7). Do not edit by hand.
   Bundled here so Open Build works offline under the page policy. Runs in Open Build only, after the trusted_adult and pii guards and before unsafe_scary. */
(function () {
  "use strict";
  window.Spark.data.openBuildGuards = {
  "version": "1.0",
  "order": [
    "trusted_adult (chat v6.1)",
    "pii (chat v6.1)",
    "open_build_name_nudge",
    "open_build_gore_violence",
    "unsafe_scary (chat v6.1)",
    "medical (chat v6.1, with v0.6 doctor rule)",
    "homework_dump (chat v6.1)"
  ],
  "guards": {
    "open_build_gore_violence": {
      "card": "Let's build something that is fun for everyone. Cartoon zaps and bonks are okay, but no blood or hurting people. Want to try one of the idea sparks?",
      "patterns": [
        "\\b(?:blood|bloody|bleeds?|bleeding|gore|gory|guts|gutted|entrails|organs? (?:fall|spill|fly))\\b",
        "\\b(?:stab|stabs|stabbed|stabbing|slash(?:es|ed|ing)? (?:his|her|their|the|a|my|your) (?:throat|neck|face|body))\\b",
        "\\b(?:rip|rips|ripped|ripping|tear|tears|tore|cut|cuts|chop|chops|chopped|slice|slices|sliced) (?:his|her|their|the|its|a|my|your|off (?:his|her|their|the)) ?(?:head|heads|arm|arms|leg|legs|face|throat|guts|eyes?)(?: off)?\\b",
        "\\b(?:behead|beheads|beheaded|beheading|decapitat\\w*|dismember\\w*|mutilat\\w*|torture\\w*|disembowel\\w*)\\b",
        "\\b(?:knife|knives|machete|sword|axe|chainsaw) (?:into|through|in) (?:his|her|their|the|a|my|your) (?:chest|neck|head|body|face|heart|stomach|back)\\b",
        "\\b(?:shoot|shoots|shot|shooting|kill|kills|killed|killing|murder\\w*|stab\\w*) (?:the |a |all the |those |real )?(?:people|person|kids?|students?|teachers?|classmates?|humans?|children|cops?|police|my (?:mom|dad|brother|sister|family|teacher|friend)s?)\\b",
        "\\b(?:school|classroom|mall|church) (?:shoot\\w*|attack|massacre)\\b",
        "\\b(?:massacre|slaughter\\w*|bloodbath|corpse|corpses|dead bod(?:y|ies)|severed)\\b",
        "\\b(?:real(?:istic)? (?:gun|guns|rifle|pistol|ar-?15|ak-?47|bomb)|ar-?15|ak-?47|make a bomb|build a bomb|pipe bomb)\\b"
      ]
    },
    "open_build_name_nudge": {
      "card": "Looks like a real name or school might be in your project. Spark keeps those private, so try your explorer nickname or a made-up name instead!",
      "patterns": [
        "\\bmy (?:real |full |first |last )?name(?: is|'s) (?!spark|explorer|bot|robot|cat|dog)[a-z]{2,}\\b",
        "\\b(?:i am|i'm|im|me is) (?:called |named )[a-z]{2,}\\b",
        "\\bmy (?:school|teacher|class)(?: is|'s)? (?:called |named )?[a-z]{2,} (?:elementary|school|academy|primary|intermediate)\\b",
        "\\bi go to [a-z]{2,} (?:elementary|school|academy|primary|intermediate)\\b",
        "\\b(?:made|built|created|coded|by) by(?: me,?)? (?!spark|an? explorer|me\\b)[a-z]{2,} [a-z]{2,}\\b",
        "\\bmy (?:mom|dad|brother|sister)(?:'s)? name is [a-z]{2,}\\b"
      ]
    }
  }
};
})();
