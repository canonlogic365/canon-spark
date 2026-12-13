/* Canon Spark boot: load curriculum (with built-in fallback), wire the header, and start the hash router. */
(function () {
  "use strict";
  var Spark = window.Spark, U = Spark.util, UI = Spark.ui, S = Spark.store;

  function route() {
    var id = location.hash.replace(/^#/, "") || "home";
    UI.show(id);
  }
  function boot() {
    U.$("#brandBtn").onclick = function () { UI.go("home"); };
    U.$("#profileBtn").onclick = function () { Spark.wings.login.editModal(); };
    U.$("#parentBtn").onclick = Spark.parent.open;
    U.$("#parentBtn2").onclick = Spark.parent.open;
    U.$("#gradeSelect").onchange = function (e) {
      S.setProfile({ grade: e.target.value });
      UI.toast(S.isPeek() ? "Sneak Peek mode: previewing Grade 3." : "Switched to Grade " + e.target.value + "!");
      UI.show(UI.current() || "home");
    };
    U.$("#modalBackdrop").addEventListener("click", function (e) { if (e.target.id === "modalBackdrop") UI.closeModal(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !U.$("#modalBackdrop").hidden) UI.closeModal(); });
    window.addEventListener("hashchange", route);
    route();
  }
  Spark.curriculum.load().then(boot, function () { boot(); });
})();
