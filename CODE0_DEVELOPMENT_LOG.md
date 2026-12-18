# Code0 Development Log

This log records only development activities confirmed for the Frigga Cloud Software Developer Intern assessment. It does not include work performed by other AI tools or agents.

## 1. Repository Understanding

**Task/problem:** Understand the repository analysis and development assistance capabilities available through Code0.

**How Code0 was used:** I explored Code0 help and playbook material to learn about its repository exploration, debugging, testing, and review workflows.

**What Code0 helped identify or explain:** Code0 explained the available types of repository and development assistance.

**What I independently did or verified:** I confirmed the help/playbook information was about guidance and workflow support. No project files or application behavior were treated as changed based on this lookup.

**Final outcome:** I gained a clear understanding of the supported repository exploration and development workflows. No code implementation or project-file change resulted from this activity.

## 2. Backend Port and Project Copy Debugging

**Task/problem:** A backend process appeared to be running on port 5000, but authentication requests were being handled by the wrong VQueue backend copy and returning an authentication route error.

**How Code0 was used:** Code0 helped investigate the issue and identify that multiple copies of the VQueue project existed locally.

**What Code0 helped identify or explain:** Code0 identified the likely causes: an older backend process was occupying port 5000, and requests were reaching the wrong backend copy.

**What I independently did or verified:** I inspected the running Node processes, identified the old backend process, and stopped it. I then started the correct backend from `C:\Projects\vqueue-v2\server`.

**Final outcome:** The correct backend for `C:\Projects\vqueue-v2\server` was running on the intended port for further testing.

## Assessment Activity Count

The assessment requires 3–5 development activities. Only the two activities above are confirmed in the available evidence.

**Remaining activity slots:** Genuine additional Code0 work is required before documenting a third, fourth, or fifth activity. Do not add these slots unless supported by independently observed evidence, such as a repository change, test run, debugging result, or code review performed with Code0.
