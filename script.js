(() => {
  const stage = document.getElementById("stage");
  const fragment = document.getElementById("fragment");
  const cards = Array.from(document.querySelectorAll(".card"));

  if (!stage || !fragment || cards.length === 0) {
    console.error("Vérifie #stage, #fragment et .card dans ton HTML.");
    return;
  }

  // Fragments courts (pas de blabla)
  const lines = [
    "Everything is aligned.",
    "The system starts to slip.",
    "It becomes difficult to gather what was clear."
  ];

  // petit “random” déterministe pour éviter le flicker
  function rand01(seed) {
    const x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  }

  function clamp01(v){ return Math.max(0, Math.min(1, v)); }

  function setInstability(v) {
    const instability = clamp01(v);
    stage.style.setProperty("--instability", instability);

    // texte
    const idx = instability < 0.25 ? 0 : (instability < 0.7 ? 1 : 2);
    fragment.textContent = lines[idx];

    // Active le mode chaos après un seuil
    if (instability > 0.45) document.body.classList.add("chaos");
    else document.body.classList.remove("chaos");

    // Applique un chaos fort : positions + rotations + skews + z-index
    // Plus instability est grand, plus les offsets se rapprochent du centre => superposition
    cards.forEach((card, i) => {
      const s = (i + 1) * 97.13;

      // amplitudes
      const spread = (1 - instability) * 260 + 40;      // quand instability ↑, spread ↓ (ça se compacte)
      const chaos = Math.pow(instability, 1.35);        // courbe plus agressive

      const rx = (rand01(s + instability * 10) * 2 - 1);
      const ry = (rand01(s + 33 + instability * 10) * 2 - 1);

      // Offsets : se resserre au centre + tremble
      const dx = rx * spread + Math.sin((instability * 14) + i) * (80 * chaos);
      const dy = ry * (spread * 0.72) + Math.cos((instability * 12) + i) * (70 * chaos);

      // Transformations
      const rot = ((rand01(s + 7) * 2 - 1) * (22 * chaos));   // degrés
      const skx = ((rand01(s + 17) * 2 - 1) * (10 * chaos));
      const sky = ((rand01(s + 27) * 2 - 1) * (7 * chaos));
      const sc  = 1 - chaos * 0.10 + rand01(s + 99) * 0.02;

      // z-index : mélange
      const z = Math.floor(rand01(s + instability * 100) * 10);

      card.style.setProperty("--dx", `${dx}px`);
      card.style.setProperty("--dy", `${dy}px`);
      card.style.setProperty("--rot", `${rot}deg`);
      card.style.setProperty("--skx", `${skx}deg`);
      card.style.setProperty("--sky", `${sky}deg`);
      card.style.setProperty("--sc", sc.toFixed(3));
      card.style.setProperty("--z", z);
    });
  }

  function updateFromScroll() {
    const scrollTop = stage.scrollTop;
    const scrollMax = (stage.scrollHeight - stage.clientHeight) || 1;
    let t = scrollTop / scrollMax; // 0..1

    // Courbe chaos : monte vite, reste haut, finit très instable
    // (pas de “retour à l’ordre” ici, puisque tu veux très chaotique)
    t = Math.pow(t, 0.65);         // accélère la montée
    const instability = clamp01(t * 1.25); // boost

    setInstability(instability);
  }

  // scroll interne
  stage.addEventListener("scroll", updateFromScroll, { passive: true });

  // Permet de scroller l'œuvre même si la souris n'est pas sur la barre
  window.addEventListener("wheel", (e) => {
    stage.scrollTop += e.deltaY;
    e.preventDefault();
  }, { passive: false });

  // init
  setInstability(0);
  updateFromScroll();
})();

