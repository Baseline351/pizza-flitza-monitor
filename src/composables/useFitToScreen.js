import { onMounted, onUnmounted } from "vue";

// Verkleinert den Inhalt so weit, bis er ohne Scrollen auf den Monitor passt.
// Die Monitore hängen an Raspberry Pis, dort kann niemand scrollen.
// Es wird nur die Größe angepasst, das Layout bleibt wie es ist.
export function useFitToScreen(element) {
  let mutationObserver = null;
  let resizeObserver = null;
  let timeout = null;

  const fit = () => {
    const container = element.value;
    if (!container) {
      return;
    }
    const wrapper = container.parentElement;
    if (!wrapper) {
      return;
    }

    // erst zurücksetzen, damit die echte Höhe gemessen wird
    container.style.transform = "";
    container.style.width = "";
    container.style.flex = "";

    const styles = window.getComputedStyle(wrapper);
    const padding =
      parseFloat(styles.paddingTop) + parseFloat(styles.paddingBottom);

    // die Leiste unten liegt über dem Inhalt, ihre Höhe bleibt frei
    let bottomBar = 0;
    const bar = wrapper.querySelector(".bottom-bar");
    if (bar) {
      bottomBar = bar.offsetHeight;
    }

    const available = wrapper.clientHeight - padding - bottomBar;
    if (available <= 0 || container.scrollHeight <= 0) {
      return;
    }

    // Breite und Verkleinerung hängen voneinander ab: wird der Inhalt
    // verkleinert, bekommt er mehr Breite, dadurch bricht Text seltener um
    // und er wird flacher - was wieder eine größere Schrift erlaubt.
    // Deshalb wird nicht gerechnet, sondern probiert: stellt die Breite auf
    // eine Verkleinerung ein und misst, ob es damit passt.
    // flex: none ist nötig, weil der Container sonst als Flex-Element
    // wieder auf die ursprüngliche Breite zusammengeschoben wird.
    // Auch die Breite prüfen: Spalten haben eine Mindestbreite, die sie nicht
    // unterschreiten. Reicht der Platz nicht, ragen sie aus ihrer Karte heraus.
    // Das meldet nur das betroffene Element selbst, nicht der Container,
    // deshalb werden alle durchgesehen.
    // Beim Prüfen ist die Verkleinerung noch nicht gesetzt, es wird nur die
    // Breite verstellt. Alle Maße hier sind daher unskaliert.
    const passtInDieBreite = () => {
      const alle = container.querySelectorAll("*");
      for (let i = 0; i < alle.length; i++) {
        const element = alle[i];
        if (element.scrollWidth > element.clientWidth + 1) {
          return false;
        }
        if (element.children.length < 2) {
          continue;
        }
        const styles = window.getComputedStyle(element);
        if (styles.display.indexOf("grid") === -1) {
          continue;
        }
        // Bei Spalten mit Mindestbreite wird still der Innenabstand
        // aufgebraucht, statt dass der Browser einen Überlauf meldet.
        // Deshalb hier gegen den Innenbereich prüfen, nicht gegen den Rand.
        const abstand =
          parseFloat(styles.paddingRight) + parseFloat(styles.borderRightWidth);
        const innenRechts = element.getBoundingClientRect().right - abstand;
        for (let k = 0; k < element.children.length; k++) {
          if (element.children[k].getBoundingClientRect().right > innenRechts + 1) {
            return false;
          }
        }
      }
      return container.scrollWidth <= container.clientWidth + 1;
    };

    const passt = (value) => {
      if (value >= 1) {
        container.style.flex = "";
        container.style.width = "";
      } else {
        container.style.flex = "none";
        container.style.width = `${100 / value}%`;
      }
      if (container.scrollHeight * value > available) {
        return false;
      }
      return passtInDieBreite();
    };

    let scale = 1;
    if (!passt(1)) {
      // größter Wert, der noch passt: von 20% bis 100% einkreisen
      let klein = 0.2;
      let gross = 1;
      for (let i = 0; i < 12; i++) {
        const mitte = (klein + gross) / 2;
        if (passt(mitte)) {
          klein = mitte;
        } else {
          gross = mitte;
        }
      }
      scale = klein;
      passt(scale);
    }

    if (scale >= 1) {
      return;
    }

    container.style.transformOrigin = "top left";
    container.style.transform = `scale(${scale})`;
  };

  // Laufende Animationen vergrößern Elemente kurzzeitig, z.B. der pulsierende
  // Banner beim Tagesangebot. Wird mitten im Pulsieren gemessen, gilt der
  // Banner als breiter als seine Karte und die ganze Seite schrumpft aufs
  // Minimum. Deshalb für die Messung auf den Anfang (ohne Vergrößerung)
  // stellen und danach an derselben Stelle weiterlaufen lassen.
  const fitOhneAnimationen = () => {
    const container = element.value;
    const animationen =
      container && container.getAnimations
        ? container.getAnimations({ subtree: true })
        : [];
    const vorher = animationen.map((animation) => ({
      zeit: animation.currentTime,
      lief: animation.playState === "running",
    }));
    animationen.forEach((animation) => {
      animation.pause();
      animation.currentTime = 0;
    });
    try {
      fit();
    } finally {
      animationen.forEach((animation, i) => {
        animation.currentTime = vorher[i].zeit;
        if (vorher[i].lief) {
          animation.play();
        }
      });
    }
  };

  const fitDelayed = () => {
    clearTimeout(timeout);
    timeout = setTimeout(fitOhneAnimationen, 50);
  };

  onMounted(() => {
    fitOhneAnimationen();
    // die Artikel kommen erst nach dem Laden aus dem Shop dazu
    mutationObserver = new MutationObserver(fitDelayed);
    // greift auch, wenn sich die Höhe ohne neue Elemente ändert
    // (nachgeladene Styles, Schriften, Bilder, anderer Monitor)
    resizeObserver = new ResizeObserver(fitDelayed);
    if (element.value) {
      mutationObserver.observe(element.value, {
        childList: true,
        subtree: true,
      });
      resizeObserver.observe(element.value);
      if (element.value.parentElement) {
        resizeObserver.observe(element.value.parentElement);
      }
    }
    window.addEventListener("resize", fitDelayed);
    // Schriften ändern die Höhe, sobald sie geladen sind
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(fitDelayed);
    }
  });

  onUnmounted(() => {
    if (mutationObserver) {
      mutationObserver.disconnect();
    }
    if (resizeObserver) {
      resizeObserver.disconnect();
    }
    window.removeEventListener("resize", fitDelayed);
    clearTimeout(timeout);
  });
}
