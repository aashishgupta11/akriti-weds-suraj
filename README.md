# Akriti & Suraj — Wedding Invitation

A static, zero-build wedding invitation website inspired by classic heirloom stationery (`#F5EEE6` cream paper, `#6B2D35` deep maroon, `#C9A24A` antique gold, `Great Vibes` + `Cormorant Garamond` + `Noto Serif Devanagari`).

## Included Details
- **Invocation:** Om Shri Ganeshaya Namah (`ॐ श्री गणेशाय नमः`) / शुभ विवाह
- **Bride:** Akriti Shrivastav — D/O Shri Mohan Kumar Shrivastav & Ragani Shrivastav (Gaur-05, Rautahat, Nepal 🇳🇵)
- **Groom:** Er. Suraj Shrivastava — S/O Shri Rakesh Chandra Shrivastava & Chanda Devi (Jagiraha Bijabani, Ghodasahan, India 🇮🇳)
- **Program:**
  - Puja Matkor — 29 Jan 2027 (Magh 15, 2083 · Friday)
  - Haldi & Mehendi — 30 Jan 2027 (Magh 16, 2083 · Saturday)
  - Priti Bhoj — 30 Jan 2027 (Magh 16, 2083 · Saturday, starts from 3:00 PM from our own residence)
  - Marriage — 31 Jan 2027 (Magh 17, 2083 · Sunday)

## Local Preview
Open `index.html` directly in your browser, or run:
```bash
python3 -m http.server 4173 --directory .
```

## Optional Custom Song
By default, clicking **Open the Invitation** plays a soft built-in ambient melody (Web Audio API) so there are zero external dependencies or broken audio links. To use your own MP3:
1. Place it at `assets/wedding-music.mp3`.
2. Add `src="./assets/wedding-music.mp3"` to `<audio id="wedding-audio" loop preload="none">` in `index.html`.

## Deploy to Netlify
Drag and drop this `akriti-weds-suraj` folder directly onto [Netlify Drop](https://app.netlify.com/drop) — no build step required.
