// Builds the site from content.js. You normally never need to edit this file.
(function () {
  var S = window.SITE;
  var UI = {
    zh: { work: "作品", index: "总览", about: "关于", all: "全部", projects: "个项目", edu: "教育", exp: "经历", awards: "获奖", practice: "实践项目", cv: "关于 / CV", allWork: "全部作品", selected: "作品项目", designed: "设计与搭建 · 钟依含",
          skills: "技能", copy: "复制邮箱", copied: "已复制", follow: "向下滚动，跟着这条线", viewAll: "查看全部作品",
          based: "现居", close: "关闭", year: "年份", type: "类型", visit: "打开网站", say: "一起合作吧", ledeL: "从空间\n到屏幕", ledeR: "认真做好。", contact: "联系",
          ticker: ["作品集 " + new Date().getFullYear(), "环境空间", "交互", "其他作品"] },
    en: { work: "Work", index: "Index", about: "About", all: "All", projects: "projects", edu: "Education", exp: "Experience", awards: "Awards", practice: "Practice projects", cv: "About / CV", allWork: "All work", selected: "Selected work", designed: "Designed and built by Lynn Zhong",
          skills: "Skills", copy: "Copy email", copied: "Copied", follow: "Scroll to follow the thread", viewAll: "see all work",
          based: "Based in", close: "Close", year: "Year", type: "Type", visit: "Visit site", say: "Let's work together", ledeL: "From space\nto screen", ledeR: "Done with care.", contact: "Contact",
          ticker: ["Portfolio " + new Date().getFullYear(), "Environment & Space", "Interaction", "Other work"] },
  };

  var lang = "zh";
  try { lang = localStorage.getItem("lang") || (navigator.language.indexOf("zh") === 0 ? "zh" : "en"); } catch (e) {}
  var filter = "all";
  var cleanup = [];

  var esc = function (t) {
    return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  };
  var tr = function (v) { return v && typeof v === "object" && !Array.isArray(v) ? (v[lang] != null ? v[lang] : v.zh || v.en) : v; };
  var t = function (k) { return UI[lang][k]; };
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var cat = function (id) { for (var i = 0; i < S.categories.length; i++) if (S.categories[i].id === id) return S.categories[i]; return { zh: "", en: "" }; };
  var on = function (el, ev, fn, opt) { el.addEventListener(ev, fn, opt); cleanup.push(function () { el.removeEventListener(ev, fn, opt); }); };
  var each = function (sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); };
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // smooth inertial scrolling, when the library is available
  var lenis = null;
  if (false && window.Lenis && !reduced) { // smooth-scroll library switched off: native scrolling is more reliable inside every browser and frame
    lenis = new Lenis({ lerp: 0.1 });
    (function raf(time) { lenis.raf(time); requestAnimationFrame(raf); })(0);
  }

  // navigation: liquid-glass pills in the top-left corner (home, work, about/CV); language and contact top-right
  function chrome(view) {
    var pill = function (href, label, extra) {
      return '<a class="pill' + (extra || "") + '" href="' + href + '"' + (view === href.slice(1) ? ' aria-current="page"' : "") + ">" + label + "</a>";
    };
    return '<nav class="pills" aria-label="Main">' + pill("#work", esc(tr(S.name)), " name") + pill("#index", t("work") + " <sup>" + pad(S.projects.length) + "</sup>") + pill("#about", t("cv")) + "</nav>" +
      '<div class="pills r"><button class="pill" id="lang" aria-label="Switch language">' + (lang === "zh" ? "EN" : "中文") + "</button>" +
      '<a class="pill accent" href="mailto:' + esc(S.about.contact.email) + '">' + t("contact") + " ↗</a></div>";
  }

  function projectList() {
    return S.categories.map(function (c) {
      var list = S.projects.filter(function (p) { return p.category === c.id; });
      return '<div class="pl"><span class="pl-h">' + esc(c.en) + "</span>" + list.map(function (p) {
        return '<button data-p="' + S.projects.indexOf(p) + '">' + esc(p.title.en) + "</button>";
      }).join("") + "</div>";
    }).join("");
  }

  // home: one screen, a grainy diffuse shape that follows the mouse, name + role in the middle, every project listed in small type
  function workView() {
    var loc = S.about.contact.location ? tr(S.about.contact.location) : "";
    var name = lang === "zh" ? tr(S.name) + " " + S.name.en : S.name.en;
    return '<canvas class="mist" id="mist" aria-hidden="true"></canvas>' +
      '<main class="home">' +
      '<i class="plus" style="left:12%;top:38%"></i><i class="plus" style="right:12%;top:38%"></i>' +
      '<h1 class="home-title" lang="' + lang + '"><span>' + esc(name) + '.</span><span>' + esc(tr(S.role)) + "</span></h1>" +
      '<footer class="home-foot">' +
      '<a class="mark" href="#about"><i></i>' + esc(S.name.en) + "</a>" +
      '<div class="plists">' + projectList() + "</div>" +
      '<div class="credit"><span>' + UI.en.designed + "</span><span>" + esc(S.about.contact.email) + "</span>" + (loc ? "<span>" + esc(S.about.contact.location.en || loc) + "</span>" : "") +
      "<span>© " + new Date().getFullYear() + " " + esc(S.name.en) + "</span></div>" +
      "</footer></main>";
  }

  function smallFoot() {
    return '<footer class="vfoot"><span>© ' + new Date().getFullYear() + " " + esc(S.name.en) + "</span><span>" + esc(tr(S.role)) + '</span><a href="mailto:' + esc(S.about.contact.email) + '">' + esc(S.about.contact.email) + "</a></footer>";
  }

  // gallery of all work: still diffuse background, liquid-glass cards
  function indexView() {
    var chips = [{ id: "all", zh: UI.zh.all, en: UI.en.all }].concat(S.categories).map(function (c) {
      return '<button class="pill sm" data-f="' + c.id + '" aria-pressed="' + (filter === c.id) + '">' + esc(tr(c)) + "</button>";
    }).join("");
    var groups = S.categories.filter(function (c) { return filter === "all" || filter === c.id; }).map(function (c) {
      var list = S.projects.filter(function (p) { return p.category === c.id; });
      var cards = list.map(function (p) {
        var i = S.projects.indexOf(p);
        return '<button class="gcard glass rv" data-p="' + i + '" style="--r:' + (p.ratio || 0.8) + '"><div class="gmedia"><img src="' + esc(p.image) + '" alt="' + esc(tr(p.title)) + '" loading="lazy"></div>' +
          '<div class="gmeta"><span class="gt">' + esc(tr(p.title)) + "</span><span>" + esc(p.year) + "</span></div>" +
          '<span class="gtags">' + esc((tr(p.tags) || []).join(" · ")) + "</span></button>";
      }).join("");
      return '<section class="ggroup"><div class="ghead"><span>' + esc(tr(c)) + "</span><span>" + pad(list.length) + " " + t("projects") + "</span></div>" +
        '<div class="ggrid">' + cards + "</div></section>";
    }).join("");
    return '<canvas class="mist still" id="mist" aria-hidden="true"></canvas>' +
      '<main class="vpage"><header class="vhead"><h1 lang="' + lang + '">' + t("allWork") + "<sup>" + pad(S.projects.length) + '</sup></h1><div class="filters">' + chips + "</div></header>" +
      groups + "</main>" + smallFoot();
  }

  // about / CV: a long scroll of liquid-glass panels
  function aboutView() {
    var a = S.about, c = a.contact;
    var rows = function (items, k1, k2) {
      return items.map(function (it) {
        var pts = it.points ? (tr(it.points) || []) : [];
        return '<div class="crow"><span class="cy">' + esc(it.years || "—") + '</span><div><b>' + esc(tr(it[k1])) + "</b>" + (tr(it[k2]) ? "<em>" + esc(tr(it[k2])) + "</em>" : "") +
          (pts.length ? "<ul>" + pts.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : "") + "</div></div>";
      }).join("");
    };
    var PAIRS = [["#c2362c", "#e3a04a"], ["#8c7bf0", "#6f9cf2"], ["#e3a04a", "#2f9aa0"], ["#6f9cf2", "#c2362c"], ["#2f9aa0", "#8c7bf0"], ["#e3a04a", "#8c7bf0"]], pn = 0;
    var ring = function () { var c = PAIRS[pn++ % PAIRS.length]; return ' style="--c1:' + c[0] + ";--c2:" + c[1] + '"'; };
    var panel = function (label, inner) { return '<section class="cpanel glass rv"' + ring() + '><h2 class="clabel">' + label + "</h2>" + inner + "</section>"; };
    return '<canvas class="mist still" id="mist" aria-hidden="true"></canvas>' +
      '<main class="vpage cv2">' +
      '<section class="cpanel glass intro rv"' + ring() + '><div><h1 lang="' + lang + '">' + esc(tr(S.name)) + (lang === "zh" ? "<small>" + esc(S.name.en) + "</small>" : "") + "</h1>" +
      '<p class="clabel">' + esc(tr(S.role)) + (c.location ? " · " + esc(tr(c.location)) : "") + "</p></div>" +
      '<p class="cbio">' + esc(tr(a.bio)) + "</p></section>" +
      (a.experience && a.experience.length ? panel(t("exp"), rows(a.experience, "org", "title")) : "") +
      panel(t("edu"), rows(a.education, "school", "degree")) +
      (a.projects && a.projects.length ? panel(t("practice"), rows(a.projects, "org", "title")) : "") +
      (a.awards && a.awards.length ? panel(t("awards"), rows(a.awards, "title", "note")) : "") +
      panel(t("skills"), '<div class="cchips">' + (tr(a.skills) || []).map(function (s) { return '<span class="pill sm">' + esc(s) + "</span>"; }).join("") + "</div>") +
      panel(t("contact"), '<div class="ccontact"><a href="mailto:' + esc(c.email) + '" id="email">' + esc(c.email) + '</a><button class="pill sm" id="copy">' + t("copy") + "</button>" +
        (c.phone ? "<span>" + esc(c.phone) + "</span>" : "") + "</div>") +
      "</main>" + smallFoot();
  }

  function render() {
    cleanup.forEach(function (f) { f(); }); cleanup = [];
    var view = (location.hash || "#work").slice(1);
    if (["work", "index", "about"].indexOf(view) < 0) view = "work";
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    document.documentElement.setAttribute("data-view", view);
    document.title = tr(S.name) + " · " + tr(S.role);
    var body = view === "index" ? indexView() : view === "about" ? aboutView() : workView();
    document.getElementById("app").innerHTML = chrome(view) + body;
    wire(view);
  }

  function wire(view) {
    document.getElementById("lang").onclick = function () {
      lang = lang === "zh" ? "en" : "zh";
      try { localStorage.setItem("lang", lang); } catch (e) {}
      render();
    };
    var btn = document.getElementById("copy");
    if (btn) btn.onclick = function () {
      var done = function () { btn.textContent = t("copied"); };
      try { navigator.clipboard.writeText(S.about.contact.email).then(done, selectEmail); } catch (e) { selectEmail(); }
    };
    each("[data-p]", function (b) { b.onclick = function () { openProject(+b.getAttribute("data-p")); }; });
    var cv = document.getElementById("mist");
    if (cv) cleanup.push(mist(cv, view === "work"));
    if (view === "index") wireIndex();
    reveal();
  }

  // glass pieces enter with a short animation as they come into view (cards rise and sharpen; CV panels wipe in from the left)
  function reveal() {
    var els = Array.prototype.slice.call(document.querySelectorAll(".rv"));
    if (reduced || !("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var batch = 0, timer = 0;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        en.target.style.setProperty("--d", (batch++ * 80) + "ms");
        en.target.classList.add("in");
      });
      clearTimeout(timer); timer = setTimeout(function () { batch = 0; }, 120);
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });
    els.forEach(function (e) { io.observe(e); });
    cleanup.push(function () { io.disconnect(); });
  }

  function selectEmail() {
    var r = document.createRange(); r.selectNodeContents(document.getElementById("email"));
    var s = getSelection(); s.removeAllRanges(); s.addRange(r);
  }

  var frame = function (fn) {
    var queued = false;
    return function () { if (!queued) { queued = true; requestAnimationFrame(function () { queued = false; fn(); }); } };
  };

  // the grainy diffuse shape, drawn with WebGL. Mostly black-white-grey; its soft edges pick up the colours of the
  // interaction projects (red, amber, violet, blue, teal). follow=true: it chases the mouse; otherwise it drifts slowly.
  var FRINGE = ["#e2382b", "#f4a62e", "#8a63ff", "#3f86ff", "#12b2ad"];
  function mist(canvas, follow) {
    var gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false, alpha: true });
    if (!gl) { canvas.classList.add("fallback"); return function () {}; }
    var vs = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
    var fs = [
      "#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif",
      "uniform vec2 R;uniform float T;uniform float G;uniform float F;uniform vec2 O;uniform float K;uniform vec4 H;uniform float M;",
      "uniform vec3 B[5];uniform vec3 C[5];uniform float A[5];uniform vec3 P[5];",
      "float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}",
      "void main(){vec2 p=gl_FragCoord.xy;float tot=0.;vec3 col=vec3(0.);",
      " for(int i=0;i<5;i++){vec2 d=p-B[i].xy;float g=exp(-dot(d,d)/(B[i].z*B[i].z))*A[i];tot+=g;col+=C[i]*g;}",
      " col/=max(tot,1e-4);vec2 hd=p-H.xy;tot=max(tot-exp(-dot(hd,hd)/(H.z*H.z))*H.w,0.);float a=1.-exp(-tot*1.4);a=clamp((a-.05)/.95,0.,1.)*K;",
      // iridescent edge: hue chosen by the angle around the shape's centre, slowly turning
      " vec2 q=p-O;float ang=M>.5?fract(atan(q.y,q.x)/6.2831853+.5+T*.015):fract(p.x/R.x*.55+p.y/R.y*.35+T*.004);vec3 fc=vec3(0.);float fw=0.;",
      " for(int i=0;i<5;i++){float dd=abs(ang*5.-float(i));dd=min(dd,5.-dd);float w=max(0.,1.-dd);fc+=P[i]*w;fw+=w;}",
      " fc/=max(fw,1e-4);float edge=smoothstep(.02,.16,a)*(1.-smoothstep(.28,.68,a))*F;",
      " col=mix(col,fc,edge);",
      " float n=h(p+mod(floor(T*12.),64.)*vec2(17.31,31.7));float dith=a>.001?step(n,a):0.;",
      " float al=mix(a*a,dith,G);gl_FragColor=vec4(col*al,al);}"
    ].join("\n");
    var sh = function (type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { canvas.classList.add("fallback"); return function () {}; }
    gl.useProgram(pr);
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = function (n) { return gl.getUniformLocation(pr, n); };
    var hex = function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16) / 255; }); };
    var flat = function (arr) { return new Float32Array([].concat.apply([], arr)); };
    gl.uniform3fv(U("P"), flat(FRINGE.map(hex)));
    // body colours: charcoal, mid grey, pale silver, cool grey, warm grey
    var cols = follow ? ["#3c3d41", "#cfd0d3", "#8d929c", "#55575d", "#e6e3dd"] : ["#9b968f", "#d8d2ca", "#7d818a", "#c9c1b8", "#5e5b58"];
    gl.uniform3fv(U("C"), flat(cols.map(hex)));
    gl.uniform1f(U("G"), follow ? 0.8 : 0.55);
    gl.uniform1f(U("F"), follow ? 1.0 : 0.4);
    gl.uniform1f(U("K"), follow ? 0.78 : 1.0);
    gl.uniform4f(U("H"), 0, 0, 1, 0);
    gl.uniform1f(U("M"), follow ? 1 : 0);
    var W = 0, H = 0, scale = 1;
    var size = function () {
      scale = Math.min(1, 1400 / Math.max(innerWidth, innerHeight)) * (window.devicePixelRatio > 1 ? 1 : 1);
      W = Math.round(canvas.clientWidth * scale); H = Math.round(canvas.clientHeight * scale);
      canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H);
      gl.uniform2f(U("R"), W, H);
    };
    size();
    // follow mode: a chain of points, each easing toward the one before it, so the shape smears behind the cursor
    var tx = 0.5, ty = 0.5, chain = [[0.5, 0.5], [0.5, 0.5], [0.5, 0.5], [0.5, 0.5]], moved = false;
    var mv = function (e) { tx = e.clientX / innerWidth; ty = e.clientY / innerHeight; moved = true; };
    if (follow) { window.addEventListener("pointermove", mv, { passive: true }); }
    var t0 = performance.now(), raf = 0, last = 0, alive = true;
    var draw = function (now) {
      raf = requestAnimationFrame(draw);
      if (document.hidden) return;
      if (!follow && now - last < 60) return; // the still background only needs a slow refresh for its grain
      last = now;
      var T = (now - t0) / 1000, m = Math.min(W, H), b, amp;
      if (follow) {
        var k = [0.075, 0.05, 0.035, 0.022];
        chain[0][0] += (tx - chain[0][0]) * k[0]; chain[0][1] += (ty - chain[0][1]) * k[0];
        for (var i = 1; i < 4; i++) { chain[i][0] += (chain[i - 1][0] - chain[i][0]) * k[i]; chain[i][1] += (chain[i - 1][1] - chain[i][1]) * k[i]; }
        var P = function (c, dx, dy) { return [c[0] * W + dx * m, (1 - c[1]) * H + dy * m]; };
        var w = Math.sin(T * 0.7) * 0.02;
        var p0 = P(chain[0], 0, 0), p1 = P(chain[1], 0.05 + w, 0.04), p2 = P(chain[2], -0.06, -0.02 + w), p3 = P(chain[3], -0.02, -0.07), p4 = P(chain[1], 0.03, 0.02);
        b = [p0.concat(m * 0.155), p4.concat(m * 0.085), p2.concat(m * 0.145), p3.concat(m * 0.12), p1.concat(m * 0.17)];
        amp = [0.85, 0.75, 0.6, 0.55, 0.35];
        gl.uniform2f(U("O"), p0[0], p0[1]);
        gl.uniform4f(U("H"), p0[0] + m * 0.03, p0[1] + m * 0.025, m * (0.1 + 0.01 * Math.sin(T * 0.9)), 0.62);
      } else {
        var s = function (f, o) { return Math.sin(T * f + o); };
        b = [[W * (0.18 + 0.03 * s(0.05, 0)), H * (0.72 + 0.04 * s(0.04, 1)), m * 0.42], [W * (0.82 + 0.03 * s(0.045, 2)), H * (0.3 + 0.05 * s(0.05, 3)), m * 0.48],
             [W * (0.55 + 0.04 * s(0.03, 4)), H * (0.12 + 0.03 * s(0.05, 5)), m * 0.36], [W * (0.6 + 0.05 * s(0.04, 6)), H * (0.85 + 0.03 * s(0.03, 7)), m * 0.4], [W * (0.3 + 0.03 * s(0.05, 8)), H * (0.3 + 0.03 * s(0.04, 9)), m * 0.22]];
        amp = [0.42, 0.4, 0.34, 0.3, 0.2];
        gl.uniform2f(U("O"), W * 0.5, H * 0.5);
      }
      gl.uniform3fv(U("B"), flat(b)); gl.uniform1fv(U("A"), new Float32Array(amp)); gl.uniform1f(U("T"), reduced ? 0 : T);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    raf = requestAnimationFrame(draw);
    var rs = function () { size(); last = 0; };
    window.addEventListener("resize", rs);
    return function () {
      alive = false; cancelAnimationFrame(raf);
      window.removeEventListener("resize", rs); window.removeEventListener("pointermove", mv);
      var ext = gl.getExtension("WEBGL_lose_context"); if (ext) ext.loseContext();
    };
  }

  function wireIndex() {
    each(".filters [data-f]", function (b) {
      b.onclick = function () { filter = b.getAttribute("data-f"); render(); };
    });
  }

  // a full-screen case view: description and every image of one project
  var openIdx = -1;
  function openProject(i) {
    var p = S.projects[i];
    if (!p) return;
    closeProject(true);
    openIdx = i;
    var alt = esc(tr(p.title));
    function fig(src) {
      var page = /\/s\d+\.webp$/.test(src);
      return '<figure class="' + (page ? "spread" : "piece") + '"><a href="' + esc(src) + '" target="_blank" rel="noopener"><img src="' + esc(src) + '" alt="' + alt + '" loading="lazy"></a></figure>';
    }
    var imgs;
    if (p.sections && p.sections.length) {
      imgs = '<div class="case-secs" style="--c:' + esc(p.color) + '">' + p.sections.map(function (sec, k) {
        var imgsS = (sec.images || []).filter(function (s) { return typeof s === "string"; });
        var pages = imgsS.filter(function (s) { return /\/s\d+\.webp$/.test(s); });
        var pieces = imgsS.filter(function (s) { return !/\/s\d+\.webp$/.test(s); });
        return '<section class="case-sec"' + (sec.bg ? ' data-bg="' + esc(sec.bg) + '"' : "") + '><div class="sec-head"><span class="cap">' + pad(k + 1) + "</span>" +
          '<h3 lang="' + lang + '">' + esc(tr(sec.title)) + "</h3>" +
          (sec.text ? '<p lang="' + lang + '">' + esc(tr(sec.text)) + "</p>" : "") + "</div>" +
          (sec.layout === "salon" ? '<div class="salon">' + (sec.images || []).map(function (im, j) {
            return '<figure style="grid-column:' + esc(im.col || "auto") + ";--y:" + esc(im.y || "0") + (im.w ? ";--w:" + Math.round(im.w * 0.6) + "px" : "") + '"><a href="' + esc(im.src) + '" target="_blank" rel="noopener"><img src="' + esc(im.src) + '" alt="' + esc(tr(im.cap) || alt) + '" loading="lazy"></a>' +
              '<figcaption class="cap"><span>' + pad(j + 1) + "</span>" + esc(tr(im.cap) || "") + "</figcaption></figure>";
          }).join("") + "</div>" : pages.map(fig).join("") +
          (function () {
            var objs = (sec.images || []).filter(function (x) { return typeof x === "object"; });
            if (!objs.length) return "";
            var big = sec.size === "large";
            var one = function (im, main) {
              var w = im.w ? (main ? Math.min(Math.round(im.w * 0.8), 1120) : big ? Math.min(im.w, 1100) : Math.min(Math.round(im.w * 0.5), 720)) : 720;
              if (im.full) return '<figure class="full"><a href="' + esc(im.src) + '" target="_blank" rel="noopener"><img src="' + esc(im.src) + '" alt="' + alt + '" loading="lazy" style="aspect-ratio:' + (im.r || 2) + '"></a></figure>';
              return '<figure class="' + (main ? "main" : "") + (im.cut ? " cut" : "") + '" style="--r:' + (im.r || 1.4) + ";--w:" + w + 'px"><a href="' + esc(im.src) + '" target="_blank" rel="noopener"><img src="' + esc(im.src) + '" alt="' + alt + '" loading="lazy"></a></figure>';
            };
            var mains = objs.filter(function (x) { return x.main; }), rest = objs.filter(function (x) { return !x.main; });
            return mains.map(function (im) { return one(im, true); }).join("") +
              (rest.length ? '<div class="rows' + (big ? " large" : "") + (mains.length ? " sub" : "") + " n" + Math.min(rest.length, 3) + '">' + rest.map(function (im) { return one(im, false); }).join("") + "</div>" : "");
          })() +
          (pieces.length ? '<div class="sec-pieces n' + Math.min(pieces.length, 3) + '">' + pieces.map(fig).join("") + "</div>" : "")) +
          "</section>";
      }).join("") + "</div>";
    } else {
      imgs = '<div class="case-imgs" style="--c:' + esc(p.color) + '">' + (p.gallery && p.gallery.length ? p.gallery : p.image ? [p.image] : []).map(function (src) {
        return '<figure><img src="' + esc(src) + '" alt="' + alt + '" loading="lazy"></figure>';
      }).join("") + "</div>";
    }
    var prev = S.projects[(i - 1 + S.projects.length) % S.projects.length], next = S.projects[(i + 1) % S.projects.length];
    var el = document.createElement("div");
    el.className = "case" + (p.bg ? " tinted" : "") + (p.bgDark ? " inverse" : ""); el.id = "case"; if (p.bg) el.style.setProperty("--case-bg", p.bg); el.setAttribute("data-lenis-prevent", ""); el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true");
    el.innerHTML = '<div class="case-bar"><span class="gp cnt">' + pad(i + 1) + " / " + pad(S.projects.length) + " · " + esc(tr(cat(p.category))) + "</span>" +
      '<button class="gp close" id="case-close">' + t("close") + " ✕</button></div>" +
      '<div class="case-head"><h2 lang="' + lang + '">' + esc(tr(p.title)) + "</h2>" +
      '<div class="case-info gl"><p>' + esc(tr(p.description)) + '</p><dl class="cap"><div><dt>' + t("year") + "</dt><dd>" + esc(p.year) + "</dd></div>" +
      "<div><dt>" + t("type") + "</dt><dd>" + esc((tr(p.tags) || []).join(" · ")) + "</dd></div></dl>" +
      (p.link ? '<a class="visit cap" href="' + esc(p.link) + '" target="_blank" rel="noopener">' + t("visit") + " ↗</a>" : "") + "</div></div>" +
      imgs +
      '<div class="case-nav"><button class="gp" data-go="' + S.projects.indexOf(prev) + '">← ' + esc(tr(prev.title)) + "</button>" +
      '<button class="gp" data-go="' + S.projects.indexOf(next) + '">' + esc(tr(next.title)) + " →</button></div>";
    document.body.appendChild(el);
    document.documentElement.classList.add("noscroll");
    if (lenis) lenis.stop();
    el.querySelector("#case-close").onclick = function () { closeProject(); };
    Array.prototype.forEach.call(el.querySelectorAll("[data-go]"), function (b) {
      b.onclick = function () { openProject(+b.getAttribute("data-go")); };
    });
    el.querySelector("#case-close").focus({ preventScroll: true });
    requestAnimationFrame(function () { el.classList.add("on"); });
    wireCaseColour(el, p);
  }
  // the page colour follows the backdrop of the boards in view: the target colour changes
  // continuously with scroll (linear between section centres) and the shown colour eases
  // toward it every frame, so there are no steps; the text colour blends with it too
  function wireCaseColour(el, p) {
    var secs = Array.prototype.slice.call(el.querySelectorAll(".case-sec[data-bg]"));
    if (!secs.length) return;
    var hex = function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); };
    var cols = secs.map(function (s) { return hex(s.getAttribute("data-bg")); });
    var DARK = { ink: [23, 21, 18], muted: [111, 104, 93] }, LIGHT = { ink: [243, 236, 226], muted: [179, 168, 153] };
    var mix = function (a, b, t) { return a.map(function (v, k) { return v + (b[k] - v) * t; }); };
    var rgb = function (c) { return "rgb(" + c.map(Math.round).join(",") + ")"; };
    var target = function () {
      var mid = el.scrollTop + el.clientHeight * 0.5;
      var pts = secs.map(function (s) { return s.offsetTop + s.offsetHeight * 0.5; });
      if (mid <= pts[0]) return cols[0];
      if (mid >= pts[pts.length - 1] || el.scrollTop >= el.scrollHeight - el.clientHeight - 2) return cols[cols.length - 1];
      for (var i = 0; i < pts.length - 1; i++) if (mid < pts[i + 1]) {
        var t = (mid - pts[i]) / (pts[i + 1] - pts[i]);
        return mix(cols[i], cols[i + 1], t * t * (3 - 2 * t));
      }
      return cols[cols.length - 1];
    };
    var cur = target().slice(), raf = 0, lastCss = "";
    var apply = function () {
      var css = rgb(cur);
      if (css === lastCss) return; lastCss = css;
      el.style.setProperty("--case-bg", css);
      var L = (0.2126 * cur[0] + 0.7152 * cur[1] + 0.0722 * cur[2]) / 255;
      var k = Math.max(0, Math.min(1, (0.56 - L) / 0.16)); k = k * k * (3 - 2 * k); // 0 = dark text, 1 = light text
      el.style.setProperty("--ink", rgb(mix(DARK.ink, LIGHT.ink, k)));
      el.style.setProperty("--muted", rgb(mix(DARK.muted, LIGHT.muted, k)));
      el.style.setProperty("--line", k > 0.5 ? "rgba(243,236,226,.18)" : "rgba(23,21,18,.16)");
      el.classList.toggle("inverse", k > 0.5);
    };
    var tick = function () {
      raf = 0;
      if (!el.isConnected) return;
      var tg = target(), moving = false;
      cur = cur.map(function (v, k) { var d = tg[k] - v; if (Math.abs(d) > 0.3) moving = true; return Math.abs(d) > 0.3 ? v + d * 0.09 : tg[k]; });
      apply();
      if (moving) raf = requestAnimationFrame(tick);
    };
    var kick = function () { if (!raf) raf = requestAnimationFrame(tick); };
    el.classList.add("tinted");
    el.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    apply();
  }

  function closeProject(swap) {
    var el = document.getElementById("case");
    if (!el) return;
    el.remove(); openIdx = -1;
    if (!swap) { document.documentElement.classList.remove("noscroll"); if (lenis) lenis.start(); }
  }
  document.addEventListener("keydown", function (e) {
    if (openIdx < 0) return;
    if (e.key === "Escape") closeProject();
    if (e.key === "ArrowRight") openProject((openIdx + 1) % S.projects.length);
    if (e.key === "ArrowLeft") openProject((openIdx - 1 + S.projects.length) % S.projects.length);
  });

  window.addEventListener("hashchange", function () {
    closeProject();
    render();
    if (lenis) lenis.scrollTo(0, { immediate: true }); else window.scrollTo(0, 0);
  });
  render();
})();
