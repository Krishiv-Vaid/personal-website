# krishvaid.me

Personal site of Krishiv Vaid. Plain HTML, CSS and a little JavaScript. No framework and no build step.

## Run locally

```sh
python3 -m http.server 8000   # then open http://localhost:8000
```

## Where things live

| File | What it is |
| --- | --- |
| `index.html` | Home: intro, live figure, short lists of papers, projects and roles |
| `research.html` | Papers in full, then research positions |
| `projects.html` | Every project, with links and images |
| `experience.html` | Work, background, competitions, interests |
| `css/styles.css` | Design tokens (light, dark and ivory) at the top, then components |
| `js/main.js` | Theme toggle, visitor-counter display, double-pendulum canvas |
| `js/bins.js` | The figure of optimal solutions from *Sorting Pairs in Bins*, with the solution data for 3 to 39 bins |
| `public/icon.svg`, `public/favicon.svg` | The icon: a serif V with vines woven around it, and a simpler version for browser tabs. The header repeats it inline so it can move and follow the theme |
| `js/sleep.js`, `js/burst.js` | The sleep and radio burst figures. All their signals are simulated |
| `js/circles.js`, `js/steer.js` | The maximal average and brain-steering figures on the research page |
| `public/papers/` | The *Dream Engineering* PDF |
| `public/images/` | Project screenshots and the social preview |
| `public/logos/` | Small org logos |
| `counter/` | Cloudflare Worker behind the visitor counter |
| `404.html` | Not-found page |
| `resume.html`, `js/resume.js` | Resume page: an access code unlocks the full PDF, or visitors request it by email |
| `public/resume.enc` | The full resume, encrypted. The format is described in `js/resume.js`. Never commit the plain PDF or the code |
| `projects/*.html`, … | Redirects so old URLs still land somewhere useful |

To edit content, change the text in the HTML directly. The header and footer are repeated in each page, so change them in all of them. When you edit the CSS or a script, bump its `?v=` number in every page.

## Theme

There are three themes: light, dark, and ivory (ivory and vermilion). New visitors see ivory. Once a visitor picks a theme in the header, the choice is saved in `localStorage`. An inline script in `<head>` applies it before first paint, so the page never flashes the wrong theme. To change colors, edit the variables in `:root` and `:root[data-theme="…"]`. To change the default, edit `data-theme` on `<html>` and the fallback in the inline script in each page, plus the fallback in `js/main.js`.

## Visitor counter

Every load of the home page, including a reload, adds one visit. The other pages don't count, so browsing the site isn't counted several times. The counter runs on a Cloudflare Worker (`counter/`), with a single Durable Object holding the count, so increments are atomic and a request takes about 50 ms.

- The request is sent from an inline script in `<head>` (`window.__visit`), so it doesn't wait for CSS, fonts or `main.js`. `main.js` only renders the result.
- Only krishvaid.me can bump the real count. Pages served from localhost count into a separate `dev` counter, and any other origin gets a 403.
- `START_COUNT` in `counter/wrangler.toml` was the count carried over when the counter launched. It's used only once, while storage is empty.

Deploy changes to the worker with:

```sh
cd counter && npx wrangler deploy
```

## Deploy

GitHub Pages serves `main` from the repository root, using the custom domain in `CNAME`. Merge to `main` and the site goes live in about a minute.
