/**
 * BuildView Embed Script
 *
 * Usage:
 *   <div id="buildview-widget"></div>
 *   <script src="https://buildview.io/embed.js" data-shop="your-shop-slug" async></script>
 *
 * Or with a specific container:
 *   <script src="..." data-shop="slug" data-target="#my-container" async></script>
 *
 * The script creates a responsive iframe pointing to the widget page for the shop.
 */
(function () {
  "use strict";

  var script = document.currentScript ||
    (function () {
      var scripts = document.getElementsByTagName("script");
      return scripts[scripts.length - 1];
    })();

  var shop = script.getAttribute("data-shop");
  var targetSelector = script.getAttribute("data-target") || "#buildview-widget";
  var height = script.getAttribute("data-height") || "720";
  var origin = script.src.replace(/\/embed\.js.*$/, "");

  if (!shop) {
    console.error("[BuildView] Missing data-shop attribute on embed script.");
    return;
  }

  var src = origin + "/embed/" + encodeURIComponent(shop);

  function createWidget(container) {
    var iframe = document.createElement("iframe");
    iframe.src = src;
    iframe.width = "100%";
    iframe.height = height + "px";
    iframe.frameBorder = "0";
    iframe.setAttribute("allow", "camera; clipboard-write");
    iframe.setAttribute("allowfullscreen", "true");
    iframe.style.borderRadius = "12px";
    iframe.style.border = "1px solid #e5e7eb";
    iframe.style.display = "block";
    iframe.style.maxWidth = "100%";
    iframe.title = "Wheel Visualizer";

    // Make height responsive on mobile
    var style = document.createElement("style");
    style.textContent =
      "@media (max-width: 640px) { .buildview-iframe { height: 90vh !important; } }";
    document.head.appendChild(style);
    iframe.className = "buildview-iframe";

    container.appendChild(iframe);
  }

  function init() {
    var container = document.querySelector(targetSelector);
    if (container) {
      createWidget(container);
    } else {
      // Fallback: inject after the script tag itself
      var wrapper = document.createElement("div");
      wrapper.id = "buildview-widget";
      script.parentNode.insertBefore(wrapper, script.nextSibling);
      createWidget(wrapper);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
