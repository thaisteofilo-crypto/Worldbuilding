# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\orcamento\orcamento.spec.ts >> Leitora >> 10 · ficha de qualquer personagem a partir da home
- Location: tests\e2e\orcamento\orcamento.spec.ts:268:7

# Error details

```
Test timeout of 60000ms exceeded.
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [active]:
    - generic [ref=e4]:
      - generic [ref=e5]:
        - navigation [ref=e7]:
          - button [disabled] [ref=e8]:
            - img "previous" [ref=e9]
          - generic [ref=e11]:
            - generic [ref=e12]: 1/
            - text: "1"
          - button [disabled] [ref=e13]:
            - img "next" [ref=e14]
        - link "Next.js 16.2.3 (stale) Webpack" [ref=e17] [cursor=pointer]:
          - /url: https://nextjs.org/docs/messages/version-staleness
          - generic "There is a newer version (16.4.5) available, upgrade recommended!" [ref=e20]: Next.js 16.2.3 (stale)
          - generic [ref=e21]: Webpack
      - dialog "Runtime TypeError" [ref=e23]:
        - generic [ref=e27]:
          - generic [ref=e28]:
            - generic [ref=e29]: Runtime TypeError
            - generic [ref=e31]:
              - button "Copy Error Info" [ref=e32] [cursor=pointer]
              - button "No related documentation found" [disabled] [ref=e35]
              - button "Attach Node.js inspector" [ref=e38] [cursor=pointer]
          - generic [ref=e47]: network error
        - generic [ref=e49]: "1"
        - generic [ref=e50]: "2"
    - generic [ref=e55] [cursor=pointer]:
      - button "Open Next.js Dev Tools" [ref=e56]
      - generic [ref=e60]:
        - button "Open issues overlay" [ref=e61]:
          - generic [ref=e62]:
            - generic [aria-hidden] [ref=e63]: "0"
            - generic [ref=e64]: "1"
          - generic [ref=e65]: Issue
        - button "Collapse issues badge" [ref=e66]
  - generic [ref=e70]:
    - heading "This page couldn’t load" [level=1] [ref=e73]
    - paragraph [ref=e74]: Reload to try again, or go back.
    - generic [ref=e75]:
      - button "Reload" [ref=e77] [cursor=pointer]
      - button "Back" [ref=e78] [cursor=pointer]
```