import type { RecipeOptionValue } from "./recipes";

export const websiteEffects = [
  {
    value: "particle-scatter", label: "Particle Scatter", resources: ["three-js"],
    instruction: "Turn one approved hero image into a Three.js point cloud. Let the pointer push nearby dots and spring them back to their source positions. Target up to 90,000 dots on capable desktops, scale particle count and resolution with measured frame time, and keep the original image as the still fallback.",
    checks: ["The dots visibly scatter near the pointer and settle back into the source image when it leaves. Record the tested particle count and frame behavior."],
  },
  {
    value: "blueprint-reveal", label: "Blueprint Reveal", resources: ["three-js"],
    instruction: "Pair a blueprint treatment with an approved full image. Use a Three.js shader mask with a soft, liquid edge to paint in the full image as the pointer moves. Add a keyboard and touch control to reveal the complete image immediately, and use that image as the static fallback.",
    checks: ["The liquid mask tracks the pointer without shifting the underlying image. The full reveal control works without pointer movement."],
  },
  {
    value: "gravity-page", label: "Gravity Page", resources: ["matter-js"],
    instruction: "Add an explicit play control for an isolated Matter.js scene. Use visual copies of the chosen page elements so they fall and can be dragged and thrown while the site's real controls remain usable. Keep the static page on slow or reduced-motion devices and provide an obvious reset or exit.",
    checks: ["Activating the scene makes the visual bodies fall and lets a pointer throw them. Reset restores initial positions and returns focus to the launch control."],
  },
  {
    value: "exploded-view", label: "Exploded View", resources: ["three-js"],
    instruction: "Use an approved product model or separable image layers. With Three.js, map local section scroll progress to an assembled, labeled exploded, and reassembled product. Make scrolling reversible and provide a still diagram with the same part labels.",
    checks: ["The product separates and rejoins as the section scrolls in either direction, and every visible part has a readable label in the fallback."],
  },
  {
    value: "jelly-scroll", label: "Jelly Scroll", resources: ["motion", "apple-web-motion"],
    instruction: "Use the existing motion system or lightweight CSS transforms to bend decorative card layers based on smoothed, bounded scroll velocity. Spring them back to their resting shape while preserving text legibility and stable link targets. Show the standard card layout in the static fallback.",
    checks: ["Cards settle after scrolling stops and remain readable and operable during fast scroll and direction changes."],
  },
  {
    value: "page-road", label: "Page Road", resources: ["three-js"],
    instruction: "Offer an opt-in Three.js scene where representations of page sections fold flat into a road. Support keyboard and touch steering, label stops with real destinations, and keep a visible exit. Use the existing page section list as the static fallback.",
    checks: ["Keyboard and touch users can start, steer, reach a stop, and exit. The original section links provide the same destinations without the scene."],
  },
  {
    value: "flavor-spin", label: "Flavor Spin", resources: ["three-js"],
    instruction: "Use an approved product model or labeled product layers for each variant. Animate a Three.js turn on local scroll and synchronize the label and page accent at each variant boundary. Provide ordinary variant buttons and still product images as the static fallback.",
    checks: ["Scrolling in either direction and choosing a variant via buttons keep the product, label, and accent synchronized. The selected label stays readable at every accent."],
  },
  {
    value: "photo-tunnel", label: "Photo Tunnel", resources: ["three-js"],
    instruction: "Arrange the user's approved photos along a Three.js camera path. Let a deliberate control move through the tunnel and add a bounded speed-dependent blur only during motion. Keep captions and access to each photo in a still gallery.",
    checks: ["The image in focus is sharp when the camera stops. Each photo and caption is reachable from simple gallery controls and the static layout."],
  },
  {
    value: "spiral-gallery", label: "Spiral Gallery", resources: ["three-js", "apple-web-motion"],
    instruction: "Arrange the approved images on a Three.js spiral and let the user drag to browse with bounded, interruptible momentum and a clear selected image. Provide previous and next buttons and a conventional static gallery with the same images and captions.",
    checks: ["Dragging and using the navigation buttons reach the same photos, and a new drag can interrupt momentum without jumping selection."],
  },
  {
    value: "letter-portal", label: "Letter Portal", resources: ["three-js"],
    instruction: "Create an opt-in Three.js zoom through one letter of the existing headline. Keep the real headline readable and use an ordinary link to the destination with a keyboard-accessible trigger. Offer instant navigation with a still poster when animation is unavailable.",
    checks: ["Activating the portal reaches the same destination with animation disabled, and the destination heading receives logical focus without duplicating the source headline."],
  },
] as const satisfies readonly RecipeOptionValue[];
