# RTL JSON Editor

Small one-page HTML, CSS, and JavaScript app for viewing a JSON file in a right-to-left layout and editing only the values.

## What It Does

- Uploads a `.json` file from your computer
- Renders JSON keys as fixed labels
- Renders JSON values as editable fields
- Supports nested objects and arrays
- Lets you download the edited JSON file

## Project Files

- `index.html` - page structure
- `styles.css` - layout and visual styling
- `app.js` - file upload, JSON rendering, editing, and download logic

## How To Use

1. Open `index.html` in a browser.
2. Click **Upload JSON** and choose a JSON file.
3. Edit the values in the generated form.
4. Click **Download edited JSON** to save the updated file.

## Notes

- The page is designed for a simple static setup with no build step.
- Keys stay fixed in the UI; only values are editable.
- The editor is displayed in a compact RTL-friendly layout.