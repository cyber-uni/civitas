---
"civitas": minor
---

Add the `adversarial-tester` persona. It takes what a change promises, runs throwaway attackers against the finished
code in isolation, and reports which got through and how to reproduce each. The security reviewer, test engineer, and
code reviewer now say when to hand work to it; run `refit` to update their automatons.
