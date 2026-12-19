// Brew calculator: grams of coffee and ml of water for the chosen brewer and cups.
// ratio = how many ml of water for each 1 g of coffee.
const BREW_METHODS = {
  v60: {
    ratio: 16,
    instructions:
      "Rinse the filter, bloom with twice the coffee's weight in water for 30 seconds, then pour in slow circles. Aim to finish in about 3 minutes.",
  },
  fp: {
    ratio: 15,
    instructions:
      "Add everything, stir once, and wait 4 minutes. Press slowly and pour right away so it does not turn bitter.",
  },
  cb: {
    ratio: 8,
    instructions:
      "This makes a concentrate. Steep coarse grounds in the fridge for 14 hours, strain, then mix 1 part concentrate with 1 part water or milk.",
  },
};

const CUP_SIZE_ML = 250;

export function initBrew() {
  const form = document.getElementById("brew-form");
  const cupsInput = document.getElementById("cups");
  const cupsOutput = document.getElementById("cups-out");
  const coffeeOutput = document.getElementById("o-coffee");
  const waterOutput = document.getElementById("o-water");
  const instructionsOutput = document.getElementById("o-how");

  function update() {
    const methodKey = document.querySelector("input[name=method]:checked").value;
    const method = BREW_METHODS[methodKey];
    const cups = Number(cupsInput.value);
    const waterMl = cups * CUP_SIZE_ML;

    cupsOutput.textContent = cups;
    waterOutput.textContent = waterMl;
    coffeeOutput.textContent = Math.round(waterMl / method.ratio);
    instructionsOutput.textContent = method.instructions;
  }

  form.addEventListener("input", update);
  update();
}
