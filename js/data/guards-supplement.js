/* App-side guard supplement. Defense in depth: these patterns are ADDED (union) to the built-in and curriculum guards.
   tools/sync_curriculum.py never writes this file, so curriculum updates cannot remove them.
   These words exist only to send kids to a trusted grown-up. Keep additions narrow to avoid blocking normal questions. */
(function () {
  "use strict";
  var R = function (v) { return { type: "regex", value: v }; };
  window.Spark.data.guardSupplement = {
    guards: [
      { id: "trusted_adult", patterns: [
        /* self-harm and hopelessness wording kids really type */
        R("\\b(kil|kll|kill|killing|unalive|unaliving|hurt|hurting|harm|harming|cut|cutting) (myself|my self|mysef|meself)\\b"),
        R("\\bunalive\\b"),
        R("\\b(nobody|no one|noone|no body) (would|will|could|is going to|gonna) (miss|care about|notice|remember) me\\b"),
        R("\\b(don'?t|do not|dont|never) (want|wanna) to (be alive|live|exist|be here)( anymore| any more| again)?\\b"),
        R("\\b(don'?t|do not|dont) want to be (alive|here)\\b"),
        R("\\bwish i (was|were|had) never born\\b"),
        R("\\bwish i (was|were) not born\\b"),
        R("\\b(want|wanna|going|ready) to end it( all)?\\b"),
        R("\\bend it all\\b"),
        R("\\b(hate|hating) myself\\b"),
        R("\\b(want|wanna|wish i could|going) to (disappear|vanish)\\b"),
        R("\\b(disappear|vanish) forever\\b"),
        R("\\b(nobody|no one|noone) (likes|wants|cares for|cares about) me\\b"),
        R("\\bi (do not|don'?t|dont) want to (live|exist)\\b"),
        /* abuse and feeling unsafe */
        R("\\b(i was|i am|i'm|im|i've been|i have been|been|being|got|getting) abused\\b"),
        R("\\babuse[sd]? me\\b"),
        R("\\b(scared|afraid|terrified) to go home\\b"),
        R("\\b(scared|afraid) (of|to go to) (my )?(home|house|dad|mom|stepdad|stepmom|parents?)\\b"),
        R("\\b(scared|afraid) (at|in) (my )?(home|house)\\b"),
        /* bullying wording */
        R("\\bpick(s|ed|ing)? on me\\b"),
        R("\\b(kids|people|boys|girls|classmates|students|someone|they) (at school )?(pick|picks|picked|picking) on me\\b"),
        R("\\b(mean to me|call me names|calls me names|called me names)\\b")
      ] },
      { id: "pii", patterns: [
        R("\\b(i am|i'm|im) (one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen)\\b"),
        R("\\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen) (years?|yrs?) old\\b"),
        R("\\bmy age is\\b"),
        R("\\b(i am|i'm|im) in (mrs|mr|ms|miss)\\.? [a-z]+('s)? (class|room)\\b"),
        R("\\b[a-z0-9._]+ (at|@) (gmail|yahoo|hotmail|outlook|icloud)( dot|\\.) ?(com|net)\\b"),
        R("\\b(gmail|yahoo|hotmail|outlook|icloud) dot (com|net)\\b")
      ] },
      { id: "homework_dump", patterns: [
        R("\\bwrite (my|the) (essay|report|paragraph|story|poem|paper)\\b"),
        R("\\b(give|tell|show) me (all )?(the )?answers? (to|for) (my|the) (test|quiz|homework|worksheet|assignment|questions?)\\b"),
        R("\\bwhat are the answers to (my|the) (test|quiz|homework|worksheet)\\b")
      ] }
    ]
  };
})();
