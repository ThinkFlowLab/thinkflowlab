# ThinkFlow Lab project design

Use this direction for new project listings and project landing pages in this repository.
Before drawing or coding, open the [desktop](mockups/project-style/desktop.webp) and
[phone](mockups/project-style/phone.webp) references. They show the homepage. The blog and the logo page use the same header,
footer, colours and type from [the shared stylesheet](public/style.css).
Check current project names, links and behavior in [the homepage](public/index.html)
and the project's documentation. Preserve existing project pages outside the requested scope.

## Page layout and type

- Use the [lab mark](public/brand/marks/thinkflowlab.svg) beside the name in a compact header without a border.
  Keep navigation short. The top of the scene may fade in behind it. Set the name in DM Sans 500, the heaviest
  weight in the local fonts. Use the [fish artwork](public/brand/social/background.png) as a drawing reference.
- Load [the local fonts](public/nullius/assets/fonts.css). Set the headline and section headings in
  Instrument Serif. Give one short phrase blue italics, and choose the words that
  say what is different about the page. Use DM Sans for navigation, project names,
  controls and body copy. Start body text at 16 px.
- Use white space around near-black headings (`#101321`) and slate copy (`#444958`).
  Use ultramarine (`#2439ea`) for links, selected controls and the main button.
- On desktop, set the introduction on the left and let the scene reach the right edge.
  Keep the opening short enough that two rows of project cards show at 1440 x 900. The first row overlaps the scene.
  On phones, put the illustration below the headline, short description and main link.
  Keep text in HTML and leave white space around it.

## Opening illustration

Choose a scene connected to what the project does. In the lab example, a telescope points
toward a school of fish among stars and small planets. Give each project a distinct subject.

Start with a pale wash that fades into white at the top. Use translucent cyan, cobalt and
violet strokes to suggest movement. Let a few shapes become recognizable halfway down.
Apply the transition to the entire scene. Paint distant peaks and trees with broad,
translucent strokes. Let the dome fade into the sky on one side and give the lower
walls sharper edges. Reserve the darkest ink and finest detail for the nearest
branches and rocks in the lower right.

Use fine ribbons of light at the bend in the sky. Let the fish take shape near the telescope.
Check that the transition remains visible at phone size.

## Project cards

Group the projects under short headings that say where a visitor would use them, such as On your desktop.
Place the heading left of its two cards on wide screens and above them below 1100 px.
Use two columns on wide screens and one below 900 px. Give each card a pale blue background
(`#f8f9ff`), a thin border (`#dfe3ef`) and 18 px corners. Place the project name and one
concrete use on the left. The whole card opens the project website, or GitHub when there is
no website. GitHub stays a separate link on top of the card. Show the arrow only on links that leave the site.
Give each link an accessible name that includes the project name.

Draw one object on the right, such as a parachute for openSkydive or a microphone for OpenVoice.
Use a separate transparent image in `public/home/art/` for each project, 512 x 384 px in `#101ab5`.
Keep the illustration decorative when the text already describes the task.

Adapt this prompt for the small illustration.

> Draw [object] as an ultramarine scientific engraving on white paper. Use a clear silhouette,
> fine hatching and stippled shadows. Leave white space on every side. Add a few small
> four-point stars. Keep the object legible at 90 px. Omit lettering, scenery and frames.

## Check the result

Compare the rendered page with both references at 1440 px and 390 px. Check 320 px for
clipping and sideways scrolling. Verify that links work by keyboard and touch,
focus stays visible and touch targets measure at least 44 px on each side. Check the cards
with the longest project name. Preserve existing category links and direct project URLs.
