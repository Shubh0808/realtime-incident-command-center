const container = document.querySelector("#incidents");
const seed = document.querySelector("#seed");

async function refresh() {
  const response = await fetch("/api/incidents");
  const { incidents } = await response.json();
  container.innerHTML = incidents.map((incident) => [
    "<article class=\"card\">",
    "<h2>" + incident.title + "</h2>",
    "<div class=\"meta\">",
    "<span class=\"pill sev\">" + incident.severity + "</span>",
    "<span class=\"pill\">" + incident.service + "</span>",
    "<span class=\"pill\">" + incident.status + "</span>",
    "<span class=\"pill\">burn " + incident.burnRate + "x</span>",
    "</div>",
    "<strong>Automation</strong>",
    "<ul>" + incident.automation.map((item) => "<li>" + item + "</li>").join("") + "</ul>",
    "</article>"
  ].join("")).join("");
}

seed.addEventListener("click", async () => {
  await fetch("/api/incidents", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      title: "Payment webhook error spike",
      service: "payment-api",
      symptoms: ["errors", "latency"],
      consumedMinutes: 12,
      windowMinutes: 60,
      commander: "platform-oncall"
    })
  });
  await refresh();
});

new EventSource("/api/events").addEventListener("incident", refresh);
refresh();
