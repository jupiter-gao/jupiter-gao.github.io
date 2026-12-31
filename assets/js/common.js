document.querySelectorAll(".publications .links").forEach((links) => {
  const paper = links.parentElement;
  const panels = ["abstract", "award", "bibtex"];
  for (const name of panels) {
    const toggle = links.querySelector("." + name);
    if (!toggle) continue;
    toggle.addEventListener("click", () => {
      for (const panel of panels) {
        const content = paper.querySelector("." + panel + ".hidden");
        if (!content) continue;
        const open = panel === name && !content.classList.contains("open");
        content.classList.toggle("open", open);
        links.querySelector("." + panel)?.setAttribute("aria-expanded", open);
      }
    });
  }

  const copy = links.querySelector(".copy-bib");
  if (!copy) return;
  copy.addEventListener("click", async () => {
    const code = paper.querySelector(".bibtex.hidden code");
    try {
      await navigator.clipboard.writeText(code.textContent.trim());
    } catch {
      // Keep the citation selectable when clipboard access is disabled.
      if (!code.closest(".open")) links.querySelector(".bibtex").click();
      window.getSelection().selectAllChildren(code);
      return;
    }
    copy.firstElementChild.className = "ti ti-check";
    copy.setAttribute("aria-label", "Copied!");
    setTimeout(() => {
      copy.firstElementChild.className = "ti ti-copy";
      copy.setAttribute("aria-label", "Copy BibTeX");
    }, 1800);
  });
});

$(document).ready(function () {
  $("a").removeClass("waves-effect waves-light");

  // bootstrap-toc
  if ($("#toc-sidebar").length) {
    // remove related publications years from the TOC
    $(".publications h2").each(function () {
      $(this).attr("data-toc-skip", "");
    });
    var navSelector = "#toc-sidebar";
    var $myNav = $(navSelector);
    Toc.init($myNav);
    $("body").scrollspy({
      target: navSelector,
      offset: 100,
    });
  }

  // add css to jupyter notebooks
  const cssLink = document.createElement("link");
  cssLink.href = "../css/jupyter.css";
  cssLink.rel = "stylesheet";
  cssLink.type = "text/css";

  let jupyterTheme = determineComputedTheme();

  $(".jupyter-notebook-iframe-container iframe").each(function () {
    $(this).contents().find("head").append(cssLink);

    if (jupyterTheme == "dark") {
      $(this).bind("load", function () {
        $(this).contents().find("body").attr({
          "data-jp-theme-light": "false",
          "data-jp-theme-name": "JupyterLab Dark",
        });
      });
    }
  });

  // trigger popovers
  $('[data-toggle="popover"]').popover({
    trigger: "hover",
  });
});
