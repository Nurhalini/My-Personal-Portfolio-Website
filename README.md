# My E-Portfolio

## Start here

Extract the whole ZIP, keep the folders together and open `index.html` in a current desktop browser. The editor runs without installing anything. For a consistent local address during development, you can also run `python -m http.server 8000` inside this folder and open `http://localhost:8000`.

## Personalise the page

1. Choose **Edit profile** to fill in the bracketed fields, change your picture and add a PDF CV (up to 10 MB) or a link to your CV. The camera button also changes the picture.
2. Choose **Add assignment** to enter a title, a date and the body of your post. The course and materials link are optional. Choose up to 12 JPG, PNG or WebP files. Pictures appear inline. Click a picture to enlarge it and use Previous or Next to browse.
3. Choose **Edit** beside a post to update it, remove individual pictures or delete the post. The three sample assignments and the illustration are examples. Replace or delete the examples before sharing. Posts are sorted by date, newest first.
4. In **Contacts**, choose **Edit contacts** to add your GitHub, LinkedIn, Instagram and email. Blank links are omitted from the visitor copy.

## Saving and sharing

This portable editor saves in the browser's IndexedDB for the current path. Keep using the same browser profile and address. Moving the folder, changing browsers, private browsing or clearing site data may make local changes unavailable. It does not synchronise with the private hosted site.

**Download visitor copy** in the footer creates a stand-alone HTML snapshot of the current portfolio. It includes its pictures, contact information and any uploaded CV. Review it before sharing. External links still need internet access. Use a fresh download after edits. You can rename the snapshot to `index.html` to publish it on a static website such as GitHub Pages. Keep the editable folder separate. The visitor snapshot cannot import changes back into the editor.

## Source files

- `index.html` contains the three sections and the dialogs.
- `style.css` contains the responsive layouts and colour variables.
- `portfolio.js` contains the placeholders, sample data, editors, gallery, saving and export functions.
- `assets/` and `favicon.svg` contain the illustrations and sample images.
- `fonts/` contains Lora and DM Sans with their licences.
- `offline-assets.js` bundles resources for exporting directly from disk. After changing styles or replacing bundled assets, run `node refresh-assets.cjs` to update it. Editing posts in the browser does not need this step.
