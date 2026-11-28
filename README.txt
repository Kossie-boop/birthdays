FIRST CLASS SRN GRADUATION WEBSITE

Files:
- index.html
- style.css
- script.js

BACKGROUND VIDEO FIX
The hero now uses a graduation video hosted by Pexels and streams it through the HTML5 video element. Internet access is required for the video to load. The video is muted, loops continuously, uses playsinline for mobile, and is layered above the fallback gradient but below the dark readability overlay and text.

The video source is in index.html inside #heroVideo. If you later download a different MP4, put it in assets/video/background.mp4 and change the source to:
  <source src="assets/video/background.mp4" type="video/mp4">

The page retains a gradient fallback if the remote video cannot load. Some mobile browsers may delay autoplay until the page is active; refresh the page if needed.

Pexels source: https://www.pexels.com/video/graduates-celebrating-7713000/
The clip is listed as free on its Pexels page.
