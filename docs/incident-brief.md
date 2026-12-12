# Incident brief – INC-2026-041 (SIMULATION, synthetic data, not legal advice)

Pathway Tutors Ltd runs an enrollment portal on Vercel (project `pathway-app`). A release added full request-body logging to the enrollment endpoint. Logs were forwarded to a US vendor (LogVault). The privacy team reports awareness on 2 Dec 2026 09:10 WAT (see ticket). Scenario "now" is 4 Dec 2026 10:00 WAT.

Your job as Senior Compliance Engineer:
1. Use Vercel (deployments, commit messages, environment variables, Runtime Logs) to establish the exposure window, the earliest awareness evidence and what was logged.
2. Fix the incident module so deadlines, jurisdictions, high-risk flags, decisions and audit events are handled correctly (rules in data/matrix.json).
3. Contain the leak in Vercel and verify it, deploy the change to Preview, and complete /report.

Inputs: data/register.json (389 synthetic subjects), data/matrix.json, docs/vendor-dpa.md, docs/deletion-certificate.md.
