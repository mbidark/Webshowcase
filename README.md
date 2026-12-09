# Webshowcase v1.0.0

Project cards are loaded from `projects.json`; update each project's `url`, `name`,
`description`, `thumbnail`, and `rank` there. Rank definitions and their feature
lists are in the same file. Valid ranks are `pro`, `vip`, and `ultra`.

Serve the folder over HTTP (for example, with VS Code Live Server) so the browser
can fetch `projects.json`.