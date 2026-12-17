# ThinkFlow Lab project design

Use this direction for new project listings and project landing pages in this repository.
Before drawing or coding, open the [desktop](mockups/project-style/desktop.webp) and
[phone](mockups/project-style/phone.webp) references. They show the design proposal.
Check current project names, links and behavior in [the homepage](public/index.html)
and the project's documentation. Preserve existing project pages outside the requested scope.

## Page layout and type

- Use the [lab mark](public/brand/marks/thinkflowlab.svg) beside the name in a compact white header.
  Keep navigation short. Use the [fish artwork](public/brand/social/background.png) as a drawing reference.
- Load [the local fonts](public/nullius/assets/fonts.css). Set the headline and section headings in
  Instrument Serif. Give one short phrase blue italics. Use DM Sans for navigation, project names,
  controls and body copy. Start body text at 16 px.
- Use white space around near-black headings (`#101321`) and slate copy (`#444958`).
  Use ultramarine (`#2439ea`) for links, selected controls and the main button.
- On desktop, set the introduction on the left and let the scene reach the right edge.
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
In the fish motif, taper the silhouettes like the banner artwork. Keep faces and scales
out of the upper sky. Check that the transition remains visible at phone size.

## Project cards

Use two columns on wide screens and one on phones. Give each card a pale blue background
(`#f8f9ff`), a thin border (`#dfe3ef`) and 18 px corners. Place the project name and one
concrete use on the left. Link directly to GitHub and to the project website when available.
Give each link an accessible name that includes the project name.

Draw one object on the right, such as a parachute for openSkydive or a microphone for OpenVoice.
Use a separate image for each new project. Keep the illustration decorative when the text
already describes the task. In compact lists, let the copy use the space reserved for the drawing.

Adapt this prompt for the small illustration.

> Draw [object] as an ultramarine scientific engraving on white paper. Use a clear silhouette,
> fine hatching and stippled shadows. Leave white space on every side. Add a few small
> four-point stars. Keep the object legible at 90 px. Omit lettering, scenery and frames.

## Check the result

Compare the rendered page with both references at 1440 px and 390 px. Check 320 px for
clipping and sideways scrolling. Verify that links and filters work by keyboard and touch,
focus stays visible and touch targets measure at least 44 px on each side. Check each available
layout with the longest project name. Preserve existing category links and direct project URLs.
