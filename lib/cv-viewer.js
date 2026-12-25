// PDF-style viewer (zoom, fit, rotate, thumbnails), carried over from the original page.
export function initCvViewer() {
  var _ac = new AbortController();
  var sc = document.getElementById("cv-scroll");
  if (!sc) return function () {};
  var wr = sc.querySelectorAll(".pgw"),
    im = sc.querySelectorAll(".cv-pg"),
    side = document.getElementById("cv-side"),
    pn = document.getElementById("cv-pn"),
    pt = document.getElementById("cv-pt"),
    zv = document.getElementById("cv-zv"),
    fb = document.getElementById("cv-fit");
  var W = 794,
    R = 1988 / 1406,
    H = W * R,
    ST = [
      0.25, 0.33, 0.5, 0.67, 0.75, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3,
      4,
    ],
    z = 1,
    mode = "fitw",
    rot = 0,
    cur = 0,
    auto = true,
    vw = document.getElementById("cv-viewer");
  var ICW = "M4 12l4-4v3h8V8l4 4-4 4v-3H8v3z",
    ICP = "M5 5h14v14H5V5zm2 2v10h10V7H7z";
  pt.textContent = "/ " + wr.length;
  var ths = [];
  for (var i = 0; i < im.length; i++) {
    (function (i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "th";
      b.setAttribute("aria-label", "Page " + (i + 1));
      var g = document.createElement("img");
      g.alt = "";
      g.src = im[i].src;
      var n = document.createElement("span");
      n.textContent = i + 1;
      b.appendChild(g);
      b.appendChild(n);
      b.onclick = function () {
        goto(i);
      };
      side.appendChild(b);
      ths.push(b);
    })(i);
  }
  if (window.innerWidth < 700) side.classList.add("off");
  document.getElementById("cv-menu").onclick = function () {
    side.classList.toggle("off");
    if (mode !== "custom") {
      z = mode === "fitw" ? fitW() : fitP();
    }
    apply(true);
    autoH();
  };
  function side_w() {
    return 0;
  }
  function fitW() {
    var pw = rot % 180 ? H : W;
    // Start at a comfortable reading size; the fit button can go wider.
    return Math.min(
      auto ? 1 : 4,
      Math.max(0.25, (sc.clientWidth - (sc.clientWidth < 700 ? 20 : 64)) / pw),
    );
  }
  function autoH() {
    if (!auto) return;
    var ph = (rot % 180 ? W : H) * z;
    vw.style.height =
      Math.round(Math.min(1300, Math.max(520, 56 + 14 + ph + 30))) + "px";
  }
  function fitP() {
    var ph = rot % 180 ? W : H;
    return Math.min(fitW(), Math.max(0.25, (sc.clientHeight - 40) / ph));
  }
  function apply(keep) {
    var r = keep ? sc.scrollTop / Math.max(1, sc.scrollHeight) : 0,
      w = Math.round(W * z),
      h = Math.round(w * R);
    for (var i = 0; i < wr.length; i++) {
      wr[i].style.width = (rot % 180 ? h : w) + "px";
      wr[i].style.height = (rot % 180 ? w : h) + "px";
      im[i].style.width = w + "px";
      im[i].style.height = h + "px";
      im[i].style.transform = "translate(-50%,-50%) rotate(" + rot + "deg)";
    }
    zv.value = Math.round(z * 100) + "%";
    sc.scrollTop = r * sc.scrollHeight;
    page();
    fb.title = mode === "fitw" ? "Fit to page" : "Fit to width";
    fb.setAttribute("aria-label", fb.title);
    fb.firstChild.firstChild.setAttribute("d", mode === "fitw" ? ICP : ICW);
  }
  function page() {
    var mid = sc.scrollTop + sc.clientHeight / 3,
      idx = 0;
    for (var i = 0; i < wr.length; i++) {
      if (wr[i].offsetTop <= mid) idx = i;
    }
    if (document.activeElement !== pn) pn.value = idx + 1;
    if (idx !== cur || !ths[idx].classList.contains("on")) {
      cur = idx;
      for (var j = 0; j < ths.length; j++)
        ths[j].classList.toggle("on", j === idx);
      var t = ths[idx];
      if (side.scrollHeight > side.clientHeight) {
        var tt = t.offsetTop,
          tb = tt + t.offsetHeight;
        if (tt < side.scrollTop || tb > side.scrollTop + side.clientHeight)
          side.scrollTop = tt - 20;
      }
    }
  }
  function goto(i) {
    sc.scrollTo({ top: wr[i].offsetTop - 14, behavior: "smooth" });
  }
  function set(v, m) {
    auto = false;
    z = Math.min(4, Math.max(0.25, v));
    mode = m || "custom";
    apply(true);
  }
  document.getElementById("cv-zi").onclick = function () {
    var n =
      ST.filter(function (s) {
        return s > z + 0.005;
      })[0] || 4;
    set(n);
  };
  document.getElementById("cv-zo").onclick = function () {
    var n =
      ST.filter(function (s) {
        return s < z - 0.005;
      }).pop() || 0.25;
    set(n);
  };
  fb.onclick = function () {
    if (mode === "fitw") set(fitP(), "fitp");
    else set(fitW(), "fitw");
  };
  document.getElementById("cv-rot").onclick = function () {
    auto = false;
    rot = (rot + 90) % 360;
    if (mode === "fitw") z = fitW();
    else if (mode === "fitp") z = fitP();
    apply(true);
  };
  zv.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      var v = parseFloat(zv.value);
      if (v > 0) set(v / 100);
      zv.blur();
    }
  });
  zv.addEventListener("focus", function () {
    zv.select();
  });
  zv.addEventListener("blur", function () {
    zv.value = Math.round(z * 100) + "%";
  });
  pn.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      var n = Math.min(wr.length, Math.max(1, parseInt(pn.value, 10) || 1));
      goto(n - 1);
      pn.blur();
    }
  });
  pn.addEventListener("focus", function () {
    pn.select();
  });
  pn.addEventListener("blur", page);
  var o2 = document.getElementById("cv-open2"),
    o1 = document.getElementById("cv-open");
  if (o2 && o1)
    o2.onclick = function () {
      o1.click();
    };
  sc.addEventListener("scroll", page);
  window.addEventListener(
    "resize",
    function () {
      if (mode === "fitw") z = fitW();
      else if (mode === "fitp") z = fitP();
      apply(true);
      autoH();
    },
    { signal: _ac.signal },
  );
  mode = "fitw";
  z = fitW();
  apply(false);
  z = fitW();
  apply(false);
  autoH();
  requestAnimationFrame(function () {
    if (auto) {
      z = fitW();
      apply(false);
      autoH();
    }
  });
  window.addEventListener(
    "load",
    function () {
      if (auto) {
        z = fitW();
        apply(false);
        autoH();
      }
    },
    { signal: _ac.signal },
  );
  return function () {
    _ac.abort();
  };
}
