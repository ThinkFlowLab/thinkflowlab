const key = "openskydive.hideStarRequest";
const steps = {
  dmg: "Open the disk image and drag openSkydive to Applications.",
  exe: "Open the setup file and follow the Windows installer.",
  deb: "Open the package in your software installer on Debian or Ubuntu.",
};

function setupRequest(page, host) {
  const request = page.querySelector("#star-request");
  function checkDismissal() {
    if (request.hidden) return;
    try {
      request.hidden = host.localStorage.getItem(key) === "yes";
    } catch (error) {
      request.hidden = true;
      console.warn("Could not read the star request preference", error);
    }
  }
  function dismiss() {
    request.hidden = true;
    try {
      host.localStorage.setItem(key, "yes");
    } catch (error) {
      console.warn("Could not remember the star request dismissal", error);
    }
  }
  for (const control of page.querySelectorAll("[data-star], #star-request button")) {
    control.addEventListener("click", dismiss);
  }
  return checkDismissal;
}

async function showCount(page) {
  try {
    const response = await fetch("/openskydive/stars");
    if (response.ok) page.querySelector("#star-count").textContent = (await response.json()).toLocaleString();
  } catch (error) {
    console.warn("Could not load the star count", error);
  }
}

export function setupDownloads(page, host) {
  const checkDismissal = setupRequest(page, host);
  const help = page.querySelector("#download-help");
  for (const installer of page.querySelectorAll("[data-installer]")) {
    installer.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const filename = installer.pathname.split("/").pop();
      page.querySelector("#installer").textContent = filename;
      page.querySelector("#install-step").textContent = steps[filename.split(".").pop()];
      page.querySelector("#retry").href = installer.href;
      checkDismissal();
      help.hidden = false;
      page.querySelector("#download-title").focus({ preventScroll: true });
      help.scrollIntoView({ block: "start" });
    });
  }
  showCount(page);
}
