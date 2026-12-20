(function () {
  "use strict";

  var year = document.getElementById("year");
  if (year) {
    year.textContent = String(new Date().getFullYear());
  }

  var track = document.getElementById("hero-screens");
  if (track) {
    var controls = document.querySelector(".hero-gallery__controls");
    var buttons = Array.from(controls.querySelectorAll("button"));

    function updateSelection() {
      var index = Math.round(track.scrollLeft / track.clientWidth);
      buttons.forEach(function (button, buttonIndex) {
	button.setAttribute("aria-current", String(buttonIndex === index));
      });
    }

    buttons.forEach(function (button, index) {
      button.addEventListener("click", function () {
	track.scrollTo({ left: track.clientWidth * index });
      });
    });

    track.addEventListener("scroll", updateSelection, { passive: true });
    window.addEventListener("resize", updateSelection);
    updateSelection();
    controls.hidden = false;
  }
})();
