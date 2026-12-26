# Detail: push-through

Pasangan `techniques.md` §3–§4. Jatah dan alasannya ada di dokumen utama; file ini hanya kode dan dua detail penerapannya.

```js
const camThrough = (atCut, {push=2.0, from=1.5, inDur=.5, outDur=.95,
                            oOut='50% 50%', oIn='50% 50%'} = {}) => {
  tl.set(rig, {transformOrigin:oOut}, atCut-inDur);
  tl.to (rig, {scale:push, duration:inDur, ease:'power2.in'}, atCut-inDur);
  tl.set(rig, {transformOrigin:oIn, scale:from}, atCut);
  tl.to (rig, {scale:1, duration:outDur, ease:'power3.out'}, atCut);
};
```

- `transformOrigin` diarahkan ke POSISI TEKS: tengah untuk hero; sekitar `'50% 22%'` untuk adegan yang teksnya di atas — zoom harus menuju subjek.
- Menyelaraskan dengan kamera WebGL (`camZ`) menambah kedalaman, namun rig DOM-lah yang menghadirkan rasa "kamera".
