function getValue(id) {
  return Number(document.getElementById(id).value);
}

function setText(id, text) {
  document.getElementById(id).innerText = text;
}

function setNumber(id, value, decimals = 4) {
  document.getElementById(id).innerText = value.toFixed(decimals);
}

function show(id, state) {
  document.getElementById(id).classList.toggle("hidden", !state);
}

function resetPage() {
  location.reload();
}

function getBasicValues() {
  const Np = getValue("Np");
  const Pd = getValue("Pd");
  const n = getValue("n");
  const H = getValue("H");

  let dp = null;
  let V = null;
  let Wt = null;

  if (Np > 0 && Pd > 0) {
    dp = Np / Pd;
  }

  if (dp !== null && n > 0) {
    V = (Math.PI * dp * n) / 12;
  }

  if (V !== null && H > 0) {
    Wt = (33000 * H) / V;
  }

  return { dp, V, Wt };
}

function updateBasicDisplay() {
  const basic = getBasicValues();

  if (basic.dp !== null) {
    setNumber("dpDisplay", basic.dp, 4);
  } else {
    setText("dpDisplay", "Fill Np and Pd");
  }

  if (basic.V !== null) {
    setNumber("vDisplay", basic.V, 4);
  } else {
    setText("vDisplay", "Fill Np, Pd, and n");
  }

  if (basic.Wt !== null) {
    setNumber("wtDisplay", basic.Wt, 4);
  } else {
    setText("wtDisplay", "Fill H and V");
  }
}

function getKo() {
  const powerRow = Number(document.getElementById("powerSource").value);
  const drivenCol = Number(document.getElementById("drivenMachine").value);

  const KoTable = [
    [1.00, 1.25, 1.75],
    [1.25, 1.50, 2.00],
    [1.50, 1.75, 2.25]
  ];

  return KoTable[powerRow][drivenCol];
}

function updateKoDisplay() {
  const Ko = getKo();
  setNumber("koDisplay", Ko, 2);
}

function getDynamicFactor(showAlert = false) {
  const Qv = getValue("Qv");
  const basic = getBasicValues();

  if (Qv <= 0 || basic.V === null) {
    return null;
  }

  if (Qv > 12) {
    if (showAlert) {
      alert("Qv must be 12 or less.");
    }
    return null;
  }

  const B = 0.25 * Math.pow(12 - Qv, 2 / 3);
  const A = 50 + 56 * (1 - B);
  const Kv = Math.pow((A + Math.sqrt(basic.V)) / A, B);

  return { A, B, Kv };
}

function updateDynamicDisplay() {
  const dynamic = getDynamicFactor(false);

  if (dynamic === null) {
    setText("bDisplay", "Fill Qv");
    setText("aDisplay", "Fill Qv");
    setText("kvDisplay", "Fill Qv and V");
    return;
  }

  setNumber("bDisplay", dynamic.B, 4);
  setNumber("aDisplay", dynamic.A, 4);
  setNumber("kvDisplay", dynamic.Kv, 4);
}

function getLewisY(teeth, showAlert = false) {
  const table = [
    { teeth: 12, Y: 0.245 },
    { teeth: 13, Y: 0.261 },
    { teeth: 14, Y: 0.277 },
    { teeth: 15, Y: 0.290 },
    { teeth: 16, Y: 0.296 },
    { teeth: 17, Y: 0.303 },
    { teeth: 18, Y: 0.309 },
    { teeth: 19, Y: 0.314 },
    { teeth: 20, Y: 0.322 },
    { teeth: 21, Y: 0.328 },
    { teeth: 22, Y: 0.331 },
    { teeth: 24, Y: 0.337 },
    { teeth: 26, Y: 0.346 },
    { teeth: 28, Y: 0.353 },
    { teeth: 30, Y: 0.359 },
    { teeth: 34, Y: 0.371 },
    { teeth: 38, Y: 0.384 },
    { teeth: 43, Y: 0.397 },
    { teeth: 50, Y: 0.409 },
    { teeth: 60, Y: 0.422 },
    { teeth: 75, Y: 0.435 },
    { teeth: 100, Y: 0.447 },
    { teeth: 150, Y: 0.460 },
    { teeth: 300, Y: 0.472 },
    { teeth: 400, Y: 0.480 }
  ];

  if (teeth < 12 || teeth > 400) {
    if (showAlert) {
      alert("Number of teeth must be between 12 and 400 for the Y table.");
    }
    return null;
  }

  for (let i = 0; i < table.length; i++) {
    if (teeth === table[i].teeth) {
      return table[i].Y;
    }
  }

  for (let i = 0; i < table.length - 1; i++) {
    const lower = table[i];
    const upper = table[i + 1];

    if (teeth > lower.teeth && teeth < upper.teeth) {
      return lower.Y +
        ((teeth - lower.teeth) / (upper.teeth - lower.teeth)) *
        (upper.Y - lower.Y);
    }
  }

  return null;
}

function calculateKs(F, Y, Pd) {
  return 1.192 * Math.pow((F * Math.sqrt(Y)) / Pd, 0.0535);
}

function getSizeFactors(showAlert = false) {
  const Np = getValue("Np");
  const Ng = getValue("Ng");
  const Pd = getValue("Pd");
  const F = getValue("F");

  if (Np <= 0 || Ng <= 0 || Pd <= 0 || F <= 0) {
    return null;
  }

  const Yp = getLewisY(Np, showAlert);
  const Yg = getLewisY(Ng, showAlert);

  if (Yp === null || Yg === null) {
    return null;
  }

  const Ksp = calculateKs(F, Yp, Pd);
  const Ksg = calculateKs(F, Yg, Pd);

  return { Yp, Yg, Ksp, Ksg };
}

function updateSizeDisplay() {
  const size = getSizeFactors(false);

  if (size === null) {
    setText("ypDisplay", "Fill Np, Ng, Pd, and F");
    setText("ygDisplay", "Fill Np, Ng, Pd, and F");
    setText("kspDisplay", "Fill Np, Ng, Pd, and F");
    setText("ksgDisplay", "Fill Np, Ng, Pd, and F");
    return;
  }

  setNumber("ypDisplay", size.Yp, 4);
  setNumber("ygDisplay", size.Yg, 4);
  setNumber("kspDisplay", size.Ksp, 4);
  setNumber("ksgDisplay", size.Ksg, 4);
}

function calculateCpf(F, d) {
  let ratio = F / (10 * d);

  if (ratio < 0.05) {
    ratio = 0.05;
  }

  if (F <= 1) {
    return ratio - 0.025;
  }

  if (F > 1 && F <= 17) {
    return ratio - 0.0375 + 0.0125 * F;
  }

  if (F > 17 && F <= 40) {
    return ratio - 0.1109 + 0.0207 * F - 0.000228 * F * F;
  }

  return null;
}

function calculateCma(F) {
  const type = document.getElementById("gearUnitType").value;

  const data = {
    open: { A: 0.247, B: 0.0167, C: -0.0000765 },
    commercial: { A: 0.127, B: 0.0158, C: -0.0000930 },
    precision: { A: 0.0675, B: 0.0128, C: -0.0000926 },
    extraPrecision: { A: 0.0380, B: 0.0102, C: -0.0000822 }
  };

  const selected = data[type];
  return selected.A + selected.B * F + selected.C * F * F;
}

function getKm(showAlert = false) {
  const mode = document.getElementById("kmMode").value;

  if (mode === "manual") {
    const Km = getValue("kmManual");

    if (Km <= 0) {
      if (showAlert) {
        alert("Enter Km manually as a value greater than zero.");
      }
      return null;
    }

    return { Km, manual: true };
  }

  const Np = getValue("Np");
  const Pd = getValue("Pd");
  const F = getValue("F");

  if (Np <= 0 || Pd <= 0 || F <= 0) {
    return null;
  }

  if (F > 40) {
    if (showAlert) {
      alert("Automatic Km calculation is limited to face width F up to 40 in.");
    }
    return null;
  }

  const d = Np / Pd;

  if (F / d > 2) {
    if (showAlert) {
      alert("Automatic Km calculation requires F/d ≤ 2. Use manual mode if your case is different.");
    }
    return null;
  }

  const Cmc = Number(document.getElementById("toothCondition").value);
  const Cpm = Number(document.getElementById("pinionMounting").value);
  const Ce = Number(document.getElementById("gearAdjustment").value);

  const Cpf = calculateCpf(F, d);
  const Cma = calculateCma(F);

  if (Cpf === null) {
    if (showAlert) {
      alert("Automatic Km calculation supports face width F from 0 to 40 in.");
    }
    return null;
  }

  const Km = 1 + Cmc * (Cpf * Cpm + Cma * Ce);

  return { Km, Cmc, Cpf, Cpm, Cma, Ce, manual: false };
}

function updateKmDisplay() {
  const mode = document.getElementById("kmMode").value;

  show("kmAutoSection", mode === "auto");
  show("kmManualSection", mode === "manual");

  const km = getKm(false);

  if (km === null) {
    setText("cpfDisplay", "Fill Np, Pd, and F");
    setText("cmaDisplay", "Fill F");
    setText("cmcDisplay", "-");
    setText("cpmDisplay", "-");
    setText("ceDisplay", "-");
    setText("kmDisplay", mode === "manual" ? "Enter manual Km" : "Fill Np, Pd, and F");
    return;
  }

  if (km.manual) {
    setText("cpfDisplay", "-");
    setText("cmaDisplay", "-");
    setText("cmcDisplay", "-");
    setText("cpmDisplay", "-");
    setText("ceDisplay", "-");
    setNumber("kmDisplay", km.Km, 4);
    return;
  }

  setNumber("cpfDisplay", km.Cpf, 4);
  setNumber("cmaDisplay", km.Cma, 4);
  setNumber("cmcDisplay", km.Cmc, 2);
  setNumber("cpmDisplay", km.Cpm, 2);
  setNumber("ceDisplay", km.Ce, 2);
  setNumber("kmDisplay", km.Km, 4);
}

function calculateKbFromBackupRatio(mB, showAlert = false) {
  if (mB >= 1.2) {
    return 1;
  }

  if (mB > 0.5 && mB < 1.2) {
    return 1.6 * Math.log(2.242 / mB);
  }

  if (showAlert) {
    alert("For automatic KB calculation, mB must be greater than 0.5.");
  }

  return null;
}

function getKB(showAlert = false) {
  const mode = document.getElementById("kbMode").value;

  if (mode === "manual") {
    const KB = getValue("kbManual");

    if (KB <= 0) {
      if (showAlert) {
        alert("Enter KB manually as a value greater than zero.");
      }
      return null;
    }

    return { KB, manual: true };
  }

  const solid = document.getElementById("gearSolid").value;

  if (solid === "yes") {
    return { KB: 1, mB: null, ht: null, solid: true };
  }

  const method = document.getElementById("kbInputMethod").value;

  if (method === "mb") {
    const mB = getValue("mBInput");

    if (mB <= 0) {
      return null;
    }

    const KB = calculateKbFromBackupRatio(mB, showAlert);

    if (KB === null) {
      return null;
    }

    return { KB, mB, ht: null, solid: false };
  }

  const Pd = getValue("Pd");
  const tR = getValue("tRInput");

  if (Pd <= 0 || tR <= 0) {
    return null;
  }

  const ht = 2.25 / Pd;
  const mB = tR / ht;
  const KB = calculateKbFromBackupRatio(mB, showAlert);

  if (KB === null) {
    return null;
  }

  return { KB, mB, ht, solid: false };
}

function updateKbDisplay() {
  const mode = document.getElementById("kbMode").value;
  const solid = document.getElementById("gearSolid").value;
  const method = document.getElementById("kbInputMethod").value;

  show("kbAutoSection", mode === "auto");
  show("kbManualSection", mode === "manual");

  show("kbNonSolidSection", mode === "auto" && solid === "no");
  show("directMbBox", mode === "auto" && solid === "no" && method === "mb");
  show("rimThicknessBox", mode === "auto" && solid === "no" && method === "tr");

  const kb = getKB(false);

  if (kb === null) {
    setText("htDisplay", "-");
    setText("mbDisplay", "Enter required data");
    setText("kbDisplay", "-");
    return;
  }

  if (kb.manual) {
    setText("htDisplay", "-");
    setText("mbDisplay", "Manual mode");
    setNumber("kbDisplay", kb.KB, 4);
    return;
  }

  if (kb.solid) {
    setText("htDisplay", "-");
    setText("mbDisplay", "Solid gear");
    setNumber("kbDisplay", kb.KB, 4);
    return;
  }

  if (kb.ht === null) {
    setText("htDisplay", "Not needed");
  } else {
    setNumber("htDisplay", kb.ht, 4);
  }

  setNumber("mbDisplay", kb.mB, 4);
  setNumber("kbDisplay", kb.KB, 4);
}

function calculateYN(curveKey, N) {
  const curves = {
    highUpper: { C: 1.3558, exp: -0.0178 },
    highLower: { C: 1.6831, exp: -0.0323 },
    curve400: { C: 9.4518, exp: -0.148 },
    case250: { C: 6.1514, exp: -0.1192 },
    nitrided: { C: 4.9404, exp: -0.1045 },
    curve3517: { C: 3.517, exp: -0.0817 },
    curve160: { C: 2.3194, exp: -0.0538 }
  };

  const selected = curves[curveKey];
  return selected.C * Math.pow(N, selected.exp);
}

function getCycleFactors(showAlert = false) {
  const Np = getValue("Np");
  const Ng = getValue("Ng");
  const Ncp = getValue("Ncp");
  let Ncg = getValue("Ncg");

  if (Ncp <= 0) {
    if (showAlert) {
      alert("Please enter pinion load cycles Ncp.");
    }
    return null;
  }

  if (Ncg <= 0) {
    if (Np <= 0 || Ng <= 0) {
      if (showAlert) {
        alert("To calculate gear load cycles automatically, please enter Np and Ng.");
      }
      return null;
    }

    Ncg = Ncp * (Np / Ng);
  }

  if (Ncp < 100 || Ncp > 10000000000 || Ncg < 100 || Ncg > 10000000000) {
    if (showAlert) {
      alert("Load cycles should be between 10^2 and 10^10 based on Fig. 14-14.");
    }
    return null;
  }

  const pinionCurve = document.getElementById("ynCurvePinion").value;
  const gearCurve = document.getElementById("ynCurveGear").value;

  const YNp = calculateYN(pinionCurve, Ncp);
  const YNg = calculateYN(gearCurve, Ncg);

  return { Ncp, Ncg, YNp, YNg };
}

function updateCycleDisplay() {
  const cycle = getCycleFactors(false);

  if (cycle === null) {
    setText("ncpDisplay", "Fill Ncp");
    setText("ncgDisplay", "Fill Ncp, Np, and Ng");
    setText("ynpDisplay", "Fill cycles");
    setText("yngDisplay", "Fill cycles");
    return;
  }

  setNumber("ncpDisplay", cycle.Ncp, 0);
  setNumber("ncgDisplay", cycle.Ncg, 0);
  setNumber("ynpDisplay", cycle.YNp, 4);
  setNumber("yngDisplay", cycle.YNg, 4);
}

function updateAll() {
  updateBasicDisplay();
  updateKoDisplay();
  updateDynamicDisplay();
  updateSizeDisplay();
  updateKmDisplay();
  updateKbDisplay();
  updateCycleDisplay();
}

function clearFinalResults() {
  setText("finalKo", "-");
  setText("finalKv", "-");
  setText("finalKsp", "-");
  setText("finalKsg", "-");
  setText("finalKm", "-");
  setText("finalKB", "-");
  setText("finalYNp", "-");
  setText("finalYNg", "-");
  setText("sigmaP", "-");
  setText("sigmaG", "-");
  setText("SFp", "-");
  setText("SFg", "-");
}

function calculateFinal() {
  updateAll();

  const Np = getValue("Np");
  const Ng = getValue("Ng");
  const Pd = getValue("Pd");
  const F = getValue("F");

  const basic = getBasicValues();
  const dynamic = getDynamicFactor(true);
  const size = getSizeFactors(true);
  const km = getKm(true);
  const kb = getKB(true);
  const cycle = getCycleFactors(true);

  const Ko = getKo();

  const Jp = getValue("Jp");
  const Jg = getValue("Jg");

  const Stp = getValue("Stp");
  const Stg = getValue("Stg");

  const KT = getValue("KT");
  const KR = getValue("KR");

  if (
    Np <= 0 || Ng <= 0 || Pd <= 0 || F <= 0 ||
    basic.dp === null || basic.V === null || basic.Wt === null ||
    dynamic === null || size === null || km === null || kb === null || cycle === null ||
    Jp <= 0 || Jg <= 0 ||
    Stp <= 0 || Stg <= 0 ||
    KT <= 0 || KR <= 0
  ) {
    alert("Please complete all required values before final calculation.");
    return;
  }

  const sigmaP =
    basic.Wt * Ko * dynamic.Kv * size.Ksp * (Pd / F) * ((km.Km * kb.KB) / Jp);

  const sigmaG =
    basic.Wt * Ko * dynamic.Kv * size.Ksg * (Pd / F) * ((km.Km * kb.KB) / Jg);

  const SFp = (Stp * cycle.YNp) / (sigmaP * KT * KR);
  const SFg = (Stg * cycle.YNg) / (sigmaG * KT * KR);

  setNumber("finalKo", Ko, 2);
  setNumber("finalKv", dynamic.Kv, 4);
  setNumber("finalKsp", size.Ksp, 4);
  setNumber("finalKsg", size.Ksg, 4);
  setNumber("finalKm", km.Km, 4);
  setNumber("finalKB", kb.KB, 4);
  setNumber("finalYNp", cycle.YNp, 4);
  setNumber("finalYNg", cycle.YNg, 4);

  setNumber("sigmaP", sigmaP, 3);
  setNumber("sigmaG", sigmaG, 3);

  setNumber("SFp", SFp, 3);
  setNumber("SFg", SFg, 3);
}

document.addEventListener("DOMContentLoaded", function () {
  const elements = document.querySelectorAll("input, select");

  elements.forEach(function (element) {
    element.addEventListener("input", function () {
      updateAll();
      clearFinalResults();
    });

    element.addEventListener("change", function () {
      updateAll();
      clearFinalResults();
    });
  });

  updateAll();
});