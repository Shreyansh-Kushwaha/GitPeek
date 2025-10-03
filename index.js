const https = require("https");


const username = process.argv[2];

if (!username) {
  console.error("❌ Please provide a GitHub username.");
  process.exit(1);
}

const url = `https://api.github.com/users/${username}/events`;

// Fetch data from GitHub API
https.get(
  url,
  { headers: { "User-Agent": "node.js" } }, 
  (res) => {
    let data = "";

    if (res.statusCode !== 200) {
      console.error(`❌ Failed to fetch activity (Status: ${res.statusCode})`);
      process.exit(1);
    }

    res.on("data", (chunk) => (data += chunk));
    res.on("end", () => {
      try {
        const events = JSON.parse(data);

        if (!Array.isArray(events)) {
          console.log("No activity found.");
          return;
        }

        events.slice(0, 10).forEach((event) => {
          switch (event.type) {
            case "PushEvent":
              console.log(
                `- Pushed ${event.payload.commits.length} commits to ${event.repo.name}`
              );
              break;
            case "IssuesEvent":
              console.log(`- ${event.payload.action} an issue in ${event.repo.name}`);
              break;
            case "WatchEvent":
              console.log(`- Starred ${event.repo.name}`);
              break;
            default:
              console.log(`- ${event.type} in ${event.repo.name}`);
          }
        });
      } catch (err) {
        console.error("❌ Error parsing response:", err.message);
      }
    });
  }
).on("error", (err) => {
  console.error("❌ Request error:", err.message);
});
