# farooqhassaan.github.io

Source for my personal webpage. Plain static HTML/CSS/JS, no build step.

## Preview locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Editing content

All text and project entries live in `assets/js/data.js`.

To add a project, drop its media into `assets/projects/` and add an entry to `projects`:

```js
{
  id: 'my-project',
  tag: 'Where · What',
  title: 'My Project',
  summary: 'One line shown on the tile.',
  description: ['Paragraphs shown in the viewer.'],
  tools: ['Python'],
  cover: { type: 'image', src: 'assets/projects/my-project.jpg' },
  media: [
    { type: 'video', src: 'assets/projects/my-project.mp4', poster: 'assets/projects/my-project.jpg', caption: '...' },
    { type: 'youtube', id: 'VIDEO_ID' }
  ],
  links: [{ label: 'Code', url: 'https://github.com/...' }]
}
```

Media types are `image`, `video`, `youtube` and `generated` (code-drawn animations defined in `assets/js/visuals.js`). Tiles are laid out three per row; when the count does not divide by three, the first ones are shown larger, two per row.

Organisation badges show short text by default; add `logo: 'assets/img/logos/name.png'` to an experience or education entry to use a logo instead.

## Layout

- `index.html` – page skeleton
- `assets/css/style.css` – styles, light and dark theme colours at the top
- `assets/js/data.js` – content
- `assets/js/main.js` – renders the content and handles the theme toggle and project viewer
- `assets/js/visuals.js` – hero backdrop and generated project visuals
- `cv/` – local only, ignored by git
