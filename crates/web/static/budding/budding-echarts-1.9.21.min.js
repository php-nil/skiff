/*! Budding Pack echarts v0.1.0 | MIT */
// \0rolldown/runtime.js
var e = Object.defineProperty, t = (e, t, n) => () => {
	if (n) throw n[0];
	try {
		return e && (t = e(e = 0)), t;
	} catch (e) {
		throw n = [e], e;
	}
}, n = (t, n) => {
	let r = Object.setPrototypeOf({}, null);
	for (var i in t) e(r, i, {
		get: t[i],
		enumerable: !0
	});
	return n & 1 || e(r, Symbol.toStringTag, { value: "Module" }), n & 2 ? r : Object.preventExtensions(r);
}, r = globalThis.__BUDDING_SHARED__, i = r && r["@budding/kernel/renderer-sdk"];
if (!i) throw Error("[budding] Pack 需要共享作用域中的 @budding/kernel/renderer-sdk，但当前页面还没有加载 Budding SDK。请先加载 budding.js（零构建发行版），再用 BuddingSDK.registerPack() 引入 Pack 产物。");
var a = i.booleanValue, o = i.conditionOrFalse, s = i.cssColor, c = i.cssLength, l = i.defineRenderer, u = i.luminanceOf, d = i.runtimeId, f = i.templateText, p = i.useNodeContext, m = i.useNodeSourceBinding, h = i.useRuntime, g = i.useScope, _ = globalThis.__BUDDING_SHARED__, v = _ && _.vue;
if (!v) throw Error("[budding] Pack 需要共享作用域中的 vue，但当前页面还没有加载 Budding SDK。请先加载 budding.js（零构建发行版），再用 BuddingSDK.registerPack() 引入 Pack 产物。");
var y = v.vShow, b = v.ref, x = v.normalizeStyle, S = v.toDisplayString, C = v.Fragment, w = v.computed, T = v.createCommentVNode, E = v.createElementBlock, D = v.createElementVNode, O = v.createTextVNode, k = v.defineComponent, A = v.onMounted, ee = v.onUnmounted, te = v.openBlock, ne = v.renderSlot, re = v.watch, ie = v.withDirectives;
// node_modules/.pnpm/tslib@2.3.0/node_modules/tslib/tslib.es6.js
function j(e, t) {
	if (typeof t != "function" && t !== null) throw TypeError("Class extends value " + String(t) + " is not a constructor or null");
	ae(e, t);
	function n() {
		this.constructor = e;
	}
	e.prototype = t === null ? Object.create(t) : (n.prototype = t.prototype, new n());
}
var ae, M = t((() => {
	ae = function(e, t) {
		return ae = Object.setPrototypeOf || { __proto__: [] } instanceof Array && function(e, t) {
			e.__proto__ = t;
		} || function(e, t) {
			for (var n in t) Object.prototype.hasOwnProperty.call(t, n) && (e[n] = t[n]);
		}, ae(e, t);
	};
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/core/env.js
function oe(e, t) {
	var n = t.browser, r = e.match(/Firefox\/([\d.]+)/), i = e.match(/MSIE\s([\d.]+)/) || e.match(/Trident\/.+?rv:(([\d.]+))/), a = e.match(/Edge?\/([\d.]+)/), o = /micromessenger/i.test(e);
	if (r && (n.firefox = !0, n.version = r[1]), i && (n.ie = !0, n.version = i[1]), a && (n.edge = !0, n.version = a[1], n.newEdge = +a[1].split(".")[0] > 18), o && (n.weChat = !0), t.svgSupported = typeof SVGRect < "u", t.touchEventsSupported = "ontouchstart" in window && !n.ie && !n.edge, t.pointerEventsSupported = "onpointerdown" in window && (n.edge || n.ie && +n.version >= 11), t.domSupported = typeof document < "u") {
		var s = document.documentElement.style;
		t.transform3dSupported = (n.ie && "transition" in s || n.edge || "WebKitCSSMatrix" in window && "m11" in new WebKitCSSMatrix() || "MozPerspective" in s) && !("OTransition" in s), t.transformSupported = t.transform3dSupported || n.ie && +n.version >= 9;
	}
}
var se, N, ce = t((() => {
	se = function() {
		this.firefox = !1, this.ie = !1, this.edge = !1, this.newEdge = !1, this.weChat = !1;
	}, N = new function() {
		this.browser = new se(), this.node = !1, this.wxa = !1, this.worker = !1, this.svgSupported = !1, this.touchEventsSupported = !1, this.pointerEventsSupported = !1, this.domSupported = !1, this.transformSupported = !1, this.transform3dSupported = !1, this.hasGlobalWindow = typeof window < "u";
	}(), typeof wx == "object" && typeof wx.getSystemInfoSync == "function" ? (N.wxa = !0, N.touchEventsSupported = !0) : typeof document > "u" && typeof self < "u" ? N.worker = !0 : !N.hasGlobalWindow || "Deno" in window || typeof navigator < "u" && typeof navigator.userAgent == "string" && navigator.userAgent.indexOf("Node.js") > -1 ? (N.node = !0, N.svgSupported = !0) : oe(navigator.userAgent, N);
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/core/platform.js
function le(e) {
	var t = {};
	if (typeof JSON > "u") return t;
	for (var n = 0; n < e.length; n++) {
		var r = String.fromCharCode(n + 32);
		t[r] = (e.charCodeAt(n) - F) / de;
	}
	return t;
}
var P, ue, F, de, fe, pe, me, he = t((() => {
	P = "sans-serif", ue = "12px " + P, F = 20, de = 100, fe = "007LLmW'55;N0500LLLLLLLLLL00NNNLzWW\\\\WQb\\0FWLg\\bWb\\WQ\\WrWWQ000CL5LLFLL0LL**F*gLLLL5F0LF\\FFF5.5N", pe = le(fe), me = {
		createCanvas: function() {
			return typeof document < "u" && document.createElement("canvas");
		},
		measureText: (function() {
			var e, t;
			return function(n, r) {
				if (!e) {
					var i = me.createCanvas();
					e = i && i.getContext("2d");
				}
				if (e) return t !== r && (t = e.font = r || "12px sans-serif"), e.measureText(n);
				n = n || "", r = r || "12px sans-serif";
				var a = /((?:\d+)?\.?\d*)px/.exec(r), o = a && +a[1] || 12, s = 0;
				if (r.indexOf("mono") >= 0) s = o * n.length;
				else for (var c = 0; c < n.length; c++) {
					var l = pe[n[c]];
					s += l == null ? o : l * o;
				}
				return { width: s };
			};
		})(),
		loadImage: function(e, t, n) {
			var r = new Image();
			return r.onload = t, r.onerror = n, r.src = e, r;
		},
		getTime: function() {
			return Date.now ? Date.now() : +/* @__PURE__ */ new Date();
		}
	};
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/core/util.js
function ge() {
	return ln >= un && (ln = 0), ln++;
}
function _e() {
	var e = [...arguments];
	typeof console < "u" && console.error.apply(console, e);
}
function I(e) {
	if (typeof e != "object" || !e) return e;
	var t = e, n = Et.call(e);
	if (n === "[object Array]") {
		if (!vt(e)) {
			t = [];
			for (var r = 0, i = e.length; r < i; r++) t[r] = I(e[r]);
		}
	} else if (Tt[n]) {
		if (!vt(e)) {
			var a = e.constructor;
			if (a.from) t = a.from(e);
			else {
				t = new a(e.length);
				for (var r = 0, i = e.length; r < i; r++) t[r] = e[r];
			}
		}
	} else if (!wt[n] && !vt(e) && !ct(e)) for (var o in t = {}, e) e.hasOwnProperty(o) && o !== cn && (t[o] = I(e[o]));
	return t;
}
function ve(e, t, n) {
	if (!U(t) || !U(e)) return n ? I(t) : e;
	for (var r in t) if (t.hasOwnProperty(r) && r !== cn) {
		var i = e[r], a = t[r];
		U(a) && U(i) && !B(a) && !B(i) && !ct(a) && !ct(i) && !ot(a) && !ot(i) && !vt(a) && !vt(i) ? ve(i, a, n) : (n || !(r in e)) && (e[r] = I(t[r]));
	}
	return e;
}
function L(e, t) {
	if (Object.assign) Object.assign(e, t);
	else for (var n in t) t.hasOwnProperty(n) && n !== cn && (e[n] = t[n]);
	return e;
}
function ye(e, t, n) {
	e = e || {};
	for (var r = 0; r < n.length; r++) {
		var i = n[r];
		e[i] = t[i];
	}
	return e;
}
function be(e, t, n) {
	for (var r = tt(t), i = 0, a = r.length; i < a; i++) {
		var o = r[i];
		(n ? t[o] != null : e[o] == null) && (e[o] = t[o]);
	}
	return e;
}
function xe(e, t) {
	if (e) {
		if (e.indexOf) return e.indexOf(t);
		for (var n = 0, r = e.length; n < r; n++) if (e[n] === t) return n;
	}
	return -1;
}
function Se(e, t) {
	var n = e.prototype;
	function r() {}
	for (var i in r.prototype = t.prototype, e.prototype = new r(), n) n.hasOwnProperty(i) && (e.prototype[i] = n[i]);
	e.prototype.constructor = e, e.superClass = t;
}
function Ce(e, t, n) {
	if (e = "prototype" in e ? e.prototype : e, t = "prototype" in t ? t.prototype : t, Object.getOwnPropertyNames) for (var r = Object.getOwnPropertyNames(t), i = 0; i < r.length; i++) {
		var a = r[i];
		a !== "constructor" && (n ? t[a] != null : e[a] == null) && (e[a] = t[a]);
	}
	else be(e, t, n);
}
function we(e) {
	return !e || typeof e == "string" ? !1 : typeof e.length == "number";
}
function R(e, t, n) {
	if (e && t) {
		if (e.forEach && e.forEach === tn) e.forEach(t, n);
		else if (e.length === +e.length) for (var r = 0, i = e.length; r < i; r++) t.call(n, e[r], r, e);
		else for (var a in e) e.hasOwnProperty(a) && t.call(n, e[a], a, e);
	}
}
function z(e, t, n) {
	if (!e) return [];
	if (!t) return pt(e);
	if (e.map && e.map === an) return e.map(t, n);
	for (var r = [], i = 0, a = e.length; i < a; i++) r.push(t.call(n, e[i], i, e));
	return r;
}
function Te(e, t, n, r) {
	if (e && t) {
		for (var i = 0, a = e.length; i < a; i++) n = t.call(r, n, e[i], i, e);
		return n;
	}
}
function Ee(e, t, n) {
	if (!e) return [];
	if (!t) return pt(e);
	if (e.filter && e.filter === nn) return e.filter(t, n);
	for (var r = [], i = 0, a = e.length; i < a; i++) t.call(n, e[i], i, e) && r.push(e[i]);
	return r;
}
function et(e, t, n) {
	if (e && t) {
		for (var r = 0, i = e.length; r < i; r++) if (t.call(n, e[r], r, e)) return e[r];
	}
}
function tt(e) {
	if (!e) return [];
	if (Object.keys) return Object.keys(e);
	var t = [];
	for (var n in e) e.hasOwnProperty(n) && t.push(n);
	return t;
}
function nt(e, t) {
	var n = [...arguments].slice(2);
	return function() {
		return e.apply(t, n.concat(rn.call(arguments)));
	};
}
function rt(e) {
	var t = [...arguments].slice(1);
	return function() {
		return e.apply(this, t.concat(rn.call(arguments)));
	};
}
function B(e) {
	return Array.isArray ? Array.isArray(e) : Et.call(e) === "[object Array]";
}
function V(e) {
	return typeof e == "function";
}
function H(e) {
	return typeof e == "string";
}
function it(e) {
	return Et.call(e) === "[object String]";
}
function at(e) {
	return typeof e == "number";
}
function U(e) {
	var t = typeof e;
	return t === "function" || !!e && t === "object";
}
function ot(e) {
	return !!wt[Et.call(e)];
}
function st(e) {
	return !!Tt[Et.call(e)];
}
function ct(e) {
	return typeof e == "object" && typeof e.nodeType == "number" && typeof e.ownerDocument == "object";
}
function lt(e) {
	return e.colorStops != null;
}
function ut(e) {
	return e !== e;
}
function dt() {
	for (var e = [...arguments], t = 0, n = e.length; t < n; t++) if (e[t] != null) return e[t];
}
function W(e, t) {
	return e ?? t;
}
function ft(e, t, n) {
	return e ?? t ?? n;
}
function pt(e) {
	var t = [...arguments].slice(1);
	return rn.apply(e, t);
}
function mt(e) {
	if (typeof e == "number") return [
		e,
		e,
		e,
		e
	];
	var t = e.length;
	return t === 2 ? [
		e[0],
		e[1],
		e[0],
		e[1]
	] : t === 3 ? [
		e[0],
		e[1],
		e[2],
		e[1]
	] : e;
}
function ht(e, t) {
	if (!e) throw Error(t);
}
function gt(e) {
	return e == null ? null : typeof e.trim == "function" ? e.trim() : e.replace(/^[\s\uFEFF\xA0]+|[\s\uFEFF\xA0]+$/g, "");
}
function _t(e) {
	e[dn] = !0;
}
function vt(e) {
	return e[dn];
}
function G(e) {
	return new mn(e);
}
function yt(e, t) {
	for (var n = new e.constructor(e.length + t.length), r = 0; r < e.length; r++) n[r] = e[r];
	for (var i = e.length, r = 0; r < t.length; r++) n[r + i] = t[r];
	return n;
}
function bt(e, t) {
	var n;
	if (Object.create) n = Object.create(e);
	else {
		var r = function() {};
		r.prototype = e, n = new r();
	}
	return t && L(n, t), n;
}
function xt(e) {
	var t = e.style;
	t.webkitUserSelect = "none", t.userSelect = "none", t.webkitTapHighlightColor = "rgba(0,0,0,0)", t["-webkit-touch-callout"] = "none";
}
function St(e, t) {
	return e.hasOwnProperty(t);
}
function Ct() {}
var wt, Tt, Et, en, tn, nn, rn, an, on, sn, cn, ln, un, K, dn, fn, pn, mn, hn, q = t((() => {
	he(), wt = Te([
		"Function",
		"RegExp",
		"Date",
		"Error",
		"CanvasGradient",
		"CanvasPattern",
		"Image",
		"Canvas"
	], function(e, t) {
		return e["[object " + t + "]"] = !0, e;
	}, {}), Tt = Te([
		"Int8",
		"Uint8",
		"Uint8Clamped",
		"Int16",
		"Uint16",
		"Int32",
		"Uint32",
		"Float32",
		"Float64"
	], function(e, t) {
		return e["[object " + t + "Array]"] = !0, e;
	}, {}), Et = Object.prototype.toString, en = Array.prototype, tn = en.forEach, nn = en.filter, rn = en.slice, an = en.map, on = function() {}.constructor, sn = on ? on.prototype : null, cn = "__proto__", ln = 2311, un = 2 ** 53 - 1, me.createCanvas, K = sn && V(sn.bind) ? sn.call.bind(sn.bind) : nt, dn = "__ec_primitive__", fn = function() {
		function e() {
			this.data = {};
		}
		return e.prototype.delete = function(e) {
			var t = this.has(e);
			return t && delete this.data[e], t;
		}, e.prototype.has = function(e) {
			return this.data.hasOwnProperty(e);
		}, e.prototype.get = function(e) {
			return this.data[e];
		}, e.prototype.set = function(e, t) {
			return this.data[e] = t, this;
		}, e.prototype.keys = function() {
			return tt(this.data);
		}, e.prototype.forEach = function(e) {
			var t = this.data;
			for (var n in t) t.hasOwnProperty(n) && e(t[n], n);
		}, e;
	}(), pn = typeof Map == "function", mn = function() {
		function e(t) {
			var n = B(t);
			this.data = pn ? /* @__PURE__ */ new Map() : new fn();
			var r = this;
			t instanceof e ? t.each(i) : t && R(t, i);
			function i(e, t) {
				n ? r.set(e, t) : r.set(t, e);
			}
		}
		return e.prototype.hasKey = function(e) {
			return this.data.has(e);
		}, e.prototype.get = function(e) {
			return this.data.get(e);
		}, e.prototype.set = function(e, t) {
			return this.data.set(e, t), t;
		}, e.prototype.each = function(e, t) {
			this.data.forEach(function(n, r) {
				e.call(t, n, r);
			});
		}, e.prototype.keys = function() {
			var e = this.data.keys();
			return pn ? Array.from(e) : e;
		}, e.prototype.removeKey = function(e) {
			this.data.delete(e);
		}, e;
	}(), hn = 180 / Math.PI;
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/core/vector.js
function gn(e, t) {
	return e ?? (e = 0), t ?? (t = 0), [e, t];
}
function _n(e) {
	return [e[0], e[1]];
}
function vn(e, t, n) {
	return e[0] = t, e[1] = n, e;
}
function yn(e, t, n) {
	return e[0] = t[0] + n[0], e[1] = t[1] + n[1], e;
}
function bn(e, t, n) {
	return e[0] = t[0] - n[0], e[1] = t[1] - n[1], e;
}
function xn(e, t, n) {
	return e[0] = t[0] * n, e[1] = t[1] * n, e;
}
function Sn(e, t) {
	return Math.sqrt((e[0] - t[0]) * (e[0] - t[0]) + (e[1] - t[1]) * (e[1] - t[1]));
}
function Cn(e, t) {
	return (e[0] - t[0]) * (e[0] - t[0]) + (e[1] - t[1]) * (e[1] - t[1]);
}
function wn(e, t, n, r) {
	return e[0] = t[0] + r * (n[0] - t[0]), e[1] = t[1] + r * (n[1] - t[1]), e;
}
function Tn(e, t, n) {
	var r = t[0], i = t[1];
	return e[0] = n[0] * r + n[2] * i + n[4], e[1] = n[1] * r + n[3] * i + n[5], e;
}
function En(e, t, n) {
	return e[0] = Math.min(t[0], n[0]), e[1] = Math.min(t[1], n[1]), e;
}
function er(e, t, n) {
	return e[0] = Math.max(t[0], n[0]), e[1] = Math.max(t[1], n[1]), e;
}
var tr, nr, rr = t((() => {
	tr = Sn, nr = Cn;
})), ir, ar, or = t((() => {
	ir = function(e, t) {
		this.target = e, this.topTarget = t && t.topTarget;
	}, ar = function() {
		function e(e) {
			this.handler = e, e.on("mousedown", this._dragStart, this), e.on("mousemove", this._drag, this), e.on("mouseup", this._dragEnd, this);
		}
		return e.prototype._dragStart = function(e) {
			for (var t = e.target; t && !t.draggable;) t = t.parent || t.__hostTarget;
			t && (this._draggingTarget = t, t.dragging = !0, this._x = e.offsetX, this._y = e.offsetY, this.handler.dispatchToElement(new ir(t, e), "dragstart", e.event));
		}, e.prototype._drag = function(e) {
			var t = this._draggingTarget;
			if (t) {
				var n = e.offsetX, r = e.offsetY, i = n - this._x, a = r - this._y;
				this._x = n, this._y = r, t.drift(i, a, e), this.handler.dispatchToElement(new ir(t, e), "drag", e.event);
				var o = this.handler.findHover(n, r, t).target, s = this._dropTarget;
				this._dropTarget = o, t !== o && (s && o !== s && this.handler.dispatchToElement(new ir(s, e), "dragleave", e.event), o && o !== s && this.handler.dispatchToElement(new ir(o, e), "dragenter", e.event));
			}
		}, e.prototype._dragEnd = function(e) {
			var t = this._draggingTarget;
			t && (t.dragging = !1), this.handler.dispatchToElement(new ir(t, e), "dragend", e.event), this._dropTarget && this.handler.dispatchToElement(new ir(this._dropTarget, e), "drop", e.event), this._draggingTarget = null, this._dropTarget = null;
		}, e;
	}();
})), sr, cr = t((() => {
	sr = function() {
		function e(e) {
			e && (this._$eventProcessor = e);
		}
		return e.prototype.on = function(e, t, n, r) {
			this._$handlers || (this._$handlers = {});
			var i = this._$handlers;
			if (typeof t == "function" && (r = n, n = t, t = null), !n || !e) return this;
			var a = this._$eventProcessor;
			t != null && a && a.normalizeQuery && (t = a.normalizeQuery(t)), i[e] || (i[e] = []);
			for (var o = 0; o < i[e].length; o++) if (i[e][o].h === n) return this;
			var s = {
				h: n,
				query: t,
				ctx: r || this,
				callAtLast: n.zrEventfulCallAtLast
			}, c = i[e].length - 1, l = i[e][c];
			return l && l.callAtLast ? i[e].splice(c, 0, s) : i[e].push(s), this;
		}, e.prototype.isSilent = function(e) {
			var t = this._$handlers;
			return !t || !t[e] || !t[e].length;
		}, e.prototype.off = function(e, t) {
			var n = this._$handlers;
			if (!n) return this;
			if (!e) return this._$handlers = {}, this;
			if (t) {
				if (n[e]) {
					for (var r = [], i = 0, a = n[e].length; i < a; i++) n[e][i].h !== t && r.push(n[e][i]);
					n[e] = r;
				}
				n[e] && n[e].length === 0 && delete n[e];
			} else delete n[e];
			return this;
		}, e.prototype.trigger = function(e) {
			var t = [...arguments].slice(1);
			if (!this._$handlers) return this;
			var n = this._$handlers[e], r = this._$eventProcessor;
			if (n) for (var i = t.length, a = n.length, o = 0; o < a; o++) {
				var s = n[o];
				if (!(r && r.filter && s.query != null && !r.filter(e, s.query))) switch (i) {
					case 0:
						s.h.call(s.ctx);
						break;
					case 1:
						s.h.call(s.ctx, t[0]);
						break;
					case 2:
						s.h.call(s.ctx, t[0], t[1]);
						break;
					default: s.h.apply(s.ctx, t);
				}
			}
			return r && r.afterTrigger && r.afterTrigger(e), this;
		}, e.prototype.triggerWithContext = function(e) {
			var t = [...arguments].slice(1);
			if (!this._$handlers) return this;
			var n = this._$handlers[e], r = this._$eventProcessor;
			if (n) for (var i = t.length, a = t[i - 1], o = n.length, s = 0; s < o; s++) {
				var c = n[s];
				if (!(r && r.filter && c.query != null && !r.filter(e, c.query))) switch (i) {
					case 0:
						c.h.call(a);
						break;
					case 1:
						c.h.call(a, t[0]);
						break;
					case 2:
						c.h.call(a, t[0], t[1]);
						break;
					default: c.h.apply(a, t.slice(1, i - 1));
				}
			}
			return r && r.afterTrigger && r.afterTrigger(e), this;
		}, e;
	}();
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/core/fourPointsTransform.js
function lr(e, t, n, r, i, a) {
	var o = r + "-" + i, s = e.length;
	if (a.hasOwnProperty(o)) return a[o];
	if (t === 1) {
		var c = Math.round(Math.log((1 << s) - 1 & ~i) / dr);
		return e[n][c];
	}
	for (var l = r | 1 << n, u = n + 1; r & 1 << u;) u++;
	for (var d = 0, f = 0, p = 0; f < s; f++) {
		var m = 1 << f;
		m & i || (d += (p % 2 ? -1 : 1) * e[n][f] * lr(e, t - 1, u, l, i | m, a), p++);
	}
	return a[o] = d, d;
}
function ur(e, t) {
	var n = [
		[
			e[0],
			e[1],
			1,
			0,
			0,
			0,
			-t[0] * e[0],
			-t[0] * e[1]
		],
		[
			0,
			0,
			0,
			e[0],
			e[1],
			1,
			-t[1] * e[0],
			-t[1] * e[1]
		],
		[
			e[2],
			e[3],
			1,
			0,
			0,
			0,
			-t[2] * e[2],
			-t[2] * e[3]
		],
		[
			0,
			0,
			0,
			e[2],
			e[3],
			1,
			-t[3] * e[2],
			-t[3] * e[3]
		],
		[
			e[4],
			e[5],
			1,
			0,
			0,
			0,
			-t[4] * e[4],
			-t[4] * e[5]
		],
		[
			0,
			0,
			0,
			e[4],
			e[5],
			1,
			-t[5] * e[4],
			-t[5] * e[5]
		],
		[
			e[6],
			e[7],
			1,
			0,
			0,
			0,
			-t[6] * e[6],
			-t[6] * e[7]
		],
		[
			0,
			0,
			0,
			e[6],
			e[7],
			1,
			-t[7] * e[6],
			-t[7] * e[7]
		]
	], r = {}, i = lr(n, 8, 0, 0, 0, r);
	if (i !== 0) {
		for (var a = [], o = 0; o < 8; o++) for (var s = 0; s < 8; s++) a[s] ?? (a[s] = 0), a[s] += ((o + s) % 2 ? -1 : 1) * lr(n, 7, +(o === 0), 1 << o, 1 << s, r) / i * t[o];
		return function(e, t, n) {
			var r = t * a[6] + n * a[7] + 1;
			e[0] = (t * a[0] + n * a[1] + a[2]) / r, e[1] = (t * a[3] + n * a[4] + a[5]) / r;
		};
	}
}
var dr, fr = t((() => {
	dr = Math.log(2);
}));
function pr(e, t) {
	e && n(e), t && n(t);
	function n(e) {
		var t = e[yr];
		t && (t.clearMarkers && t.clearMarkers(), delete e[yr]);
	}
}
function mr(e, t, n, r, i) {
	if (t.getBoundingClientRect && N.domSupported && !_r(t)) {
		var a = t[yr] || (t[yr] = {}), o = gr(hr(t, a), a, i);
		if (o) return o(e, n, r), !0;
	}
	return !1;
}
function hr(e, t) {
	var n = t.markers;
	if (n) return n;
	n = t.markers = [];
	for (var r = ["left", "right"], i = ["top", "bottom"], a = 0; a < 4; a++) {
		var o = document.createElement("div"), s = o.style, c = a % 2, l = (a >> 1) % 2;
		s.cssText = [
			"position: absolute",
			"visibility: hidden",
			"padding: 0",
			"margin: 0",
			"border-width: 0",
			"user-select: none",
			"width:0",
			"height:0",
			r[c] + ":0",
			i[l] + ":0",
			r[1 - c] + ":auto",
			i[1 - l] + ":auto",
			""
		].join("!important;"), e.appendChild(o), n.push(o);
	}
	return t.clearMarkers = function() {
		R(n, function(e) {
			e.parentNode && e.parentNode.removeChild(e);
		});
	}, n;
}
function gr(e, t, n) {
	for (var r = n ? "invTrans" : "trans", i = t[r], a = t.srcCoords, o = [], s = [], c = !0, l = 0; l < 4; l++) {
		var u = e[l].getBoundingClientRect(), d = 2 * l, f = u.left, p = u.top;
		o.push(f, p), c = c && a && f === a[d] && p === a[d + 1], s.push(e[l].offsetLeft, e[l].offsetTop);
	}
	return c && i ? i : (t.srcCoords = o, t[r] = n ? ur(s, o) : ur(o, s));
}
function _r(e) {
	return e.nodeName.toUpperCase() === "CANVAS";
}
function vr(e) {
	return e == null ? "" : (e + "").replace(xr, function(e, t) {
		return Sr[t];
	});
}
var yr, br, xr, Sr, Cr = t((() => {
	ce(), fr(), q(), yr = "___zrEVENTSAVED", br = [], xr = /([&<>"'])/g, Sr = {
		"&": "&amp;",
		"<": "&lt;",
		">": "&gt;",
		"\"": "&quot;",
		"'": "&#39;"
	};
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/core/event.js
function wr(e, t, n, r) {
	return n = n || {}, r ? Tr(e, t, n) : oi && t.layerX != null && t.layerX !== t.offsetX ? (n.zrX = t.layerX, n.zrY = t.layerY) : t.offsetX == null ? Tr(e, t, n) : (n.zrX = t.offsetX, n.zrY = t.offsetY), n;
}
function Tr(e, t, n) {
	if (N.domSupported && e.getBoundingClientRect) {
		var r = t.clientX, i = t.clientY;
		if (_r(e)) {
			var a = e.getBoundingClientRect();
			n.zrX = r - a.left, n.zrY = i - a.top;
			return;
		}
		if (mr(ai, e, r, i)) {
			n.zrX = ai[0], n.zrY = ai[1];
			return;
		}
	}
	n.zrX = n.zrY = 0;
}
function Er(e) {
	return e || window.event;
}
function ei(e, t, n) {
	if ((t = Er(t)).zrX != null) return t;
	var r = t.type;
	if (r && r.indexOf("touch") >= 0) {
		var i = r === "touchend" ? t.changedTouches[0] : t.targetTouches[0];
		i && wr(e, i, t, n);
	} else {
		wr(e, t, t, n);
		var a = ti(t);
		t.zrDelta = a ? a / 120 : -(t.detail || 0) / 3;
	}
	var o = t.button;
	return t.which == null && o !== void 0 && ii.test(t.type) && (t.which = o & 1 ? 1 : o & 2 ? 3 : o & 4 ? 2 : 0), t;
}
function ti(e) {
	var t = e.wheelDelta;
	if (t) return t;
	var n = e.deltaX, r = e.deltaY;
	if (n == null || r == null) return t;
	var i = Math.abs(r === 0 ? n : r), a = r > 0 ? -1 : r < 0 ? 1 : n > 0 ? -1 : 1;
	return 3 * i * a;
}
function ni(e, t, n, r) {
	e.removeEventListener(t, n, r);
}
function ri(e) {
	return e.which === 2 || e.which === 3;
}
var ii, ai, oi, si, ci = t((() => {
	cr(), ce(), Cr(), ii = /^(?:mouse|pointer|contextmenu|drag|drop)|click/, ai = [], oi = N.browser.firefox && +N.browser.version.split(".")[0] < 39, si = function(e) {
		e.preventDefault(), e.stopPropagation(), e.cancelBubble = !0;
	};
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/core/GestureMgr.js
function li(e) {
	var t = e[1][0] - e[0][0], n = e[1][1] - e[0][1];
	return Math.sqrt(t * t + n * n);
}
var ui, di, fi = t((() => {
	ci(), ui = function() {
		function e() {
			this._track = [];
		}
		return e.prototype.recognize = function(e, t, n) {
			return this._doTrack(e, t, n), this._recognize(e);
		}, e.prototype.clear = function() {
			return this._track.length = 0, this;
		}, e.prototype._doTrack = function(e, t, n) {
			var r = e.touches;
			if (r) {
				for (var i = {
					points: [],
					touches: [],
					target: t,
					event: e
				}, a = 0, o = r.length; a < o; a++) {
					var s = r[a], c = wr(n, s, {});
					i.points.push([c.zrX, c.zrY]), i.touches.push(s);
				}
				this._track.push(i);
			}
		}, e.prototype._recognize = function(e) {
			for (var t in di) if (di.hasOwnProperty(t)) {
				var n = di[t](this._track, e);
				if (n) return n;
			}
		}, e;
	}(), di = { pinch: function(e, t) {
		var n = e.length;
		if (n) {
			var r = (e[n - 1] || {}).points, i = (e[n - 2] || {}).points || r;
			if (i && i.length > 1 && r && r.length > 1) {
				var a = li(r) / li(i);
				!isFinite(a) && (a = 1), t.pinchScale = a;
				var o = function(e) {
					return [(e[0][0] + e[1][0]) / 2, (e[0][1] + e[1][1]) / 2];
				}(r);
				return t.pinchX = o[0], t.pinchY = o[1], {
					type: "pinch",
					target: e[0].target,
					event: t
				};
			}
		}
	} };
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/core/matrix.js
function pi() {
	return [
		1,
		0,
		0,
		1,
		0,
		0
	];
}
function mi(e) {
	return e[0] = 1, e[1] = 0, e[2] = 0, e[3] = 1, e[4] = 0, e[5] = 0, e;
}
function hi(e, t) {
	return e[0] = t[0], e[1] = t[1], e[2] = t[2], e[3] = t[3], e[4] = t[4], e[5] = t[5], e;
}
function gi(e, t, n) {
	var r = t[0] * n[0] + t[2] * n[1], i = t[1] * n[0] + t[3] * n[1], a = t[0] * n[2] + t[2] * n[3], o = t[1] * n[2] + t[3] * n[3], s = t[0] * n[4] + t[2] * n[5] + t[4], c = t[1] * n[4] + t[3] * n[5] + t[5];
	return e[0] = r, e[1] = i, e[2] = a, e[3] = o, e[4] = s, e[5] = c, e;
}
function _i(e, t, n) {
	return e[0] = t[0], e[1] = t[1], e[2] = t[2], e[3] = t[3], e[4] = t[4] + n[0], e[5] = t[5] + n[1], e;
}
function vi(e, t, n, r) {
	r === void 0 && (r = [0, 0]);
	var i = t[0], a = t[2], o = t[4], s = t[1], c = t[3], l = t[5], u = Math.sin(n), d = Math.cos(n);
	return e[0] = i * d + s * u, e[1] = -i * u + s * d, e[2] = a * d + c * u, e[3] = -a * u + d * c, e[4] = d * (o - r[0]) + u * (l - r[1]) + r[0], e[5] = d * (l - r[1]) - u * (o - r[0]) + r[1], e;
}
function yi(e, t, n) {
	var r = n[0], i = n[1];
	return e[0] = t[0] * r, e[1] = t[1] * i, e[2] = t[2] * r, e[3] = t[3] * i, e[4] = t[4] * r, e[5] = t[5] * i, e;
}
function bi(e, t) {
	var n = t[0], r = t[2], i = t[4], a = t[1], o = t[3], s = t[5], c = n * o - a * r;
	return c ? (c = 1 / c, e[0] = o * c, e[1] = -a * c, e[2] = -r * c, e[3] = n * c, e[4] = (r * s - o * i) * c, e[5] = (a * i - n * s) * c, e) : null;
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/core/Point.js
var J, xi = t((() => {
	J = function() {
		function e(e, t) {
			this.x = e || 0, this.y = t || 0;
		}
		return e.prototype.copy = function(e) {
			return this.x = e.x, this.y = e.y, this;
		}, e.prototype.clone = function() {
			return new e(this.x, this.y);
		}, e.prototype.set = function(e, t) {
			return this.x = e, this.y = t, this;
		}, e.prototype.equal = function(e) {
			return e.x === this.x && e.y === this.y;
		}, e.prototype.add = function(e) {
			return this.x += e.x, this.y += e.y, this;
		}, e.prototype.scale = function(e) {
			this.x *= e, this.y *= e;
		}, e.prototype.scaleAndAdd = function(e, t) {
			this.x += e.x * t, this.y += e.y * t;
		}, e.prototype.sub = function(e) {
			return this.x -= e.x, this.y -= e.y, this;
		}, e.prototype.dot = function(e) {
			return this.x * e.x + this.y * e.y;
		}, e.prototype.len = function() {
			return Math.sqrt(this.x * this.x + this.y * this.y);
		}, e.prototype.lenSquare = function() {
			return this.x * this.x + this.y * this.y;
		}, e.prototype.normalize = function() {
			var e = this.len();
			return this.x /= e, this.y /= e, this;
		}, e.prototype.distance = function(e) {
			var t = this.x - e.x, n = this.y - e.y;
			return Math.sqrt(t * t + n * n);
		}, e.prototype.distanceSquare = function(e) {
			var t = this.x - e.x, n = this.y - e.y;
			return t * t + n * n;
		}, e.prototype.negate = function() {
			return this.x = -this.x, this.y = -this.y, this;
		}, e.prototype.transform = function(e) {
			if (e) {
				var t = this.x, n = this.y;
				return this.x = e[0] * t + e[2] * n + e[4], this.y = e[1] * t + e[3] * n + e[5], this;
			}
		}, e.prototype.toArray = function(e) {
			return e[0] = this.x, e[1] = this.y, e;
		}, e.prototype.fromArray = function(e) {
			this.x = e[0], this.y = e[1];
		}, e.set = function(e, t, n) {
			e.x = t, e.y = n;
		}, e.copy = function(e, t) {
			e.x = t.x, e.y = t.y;
		}, e.len = function(e) {
			return Math.sqrt(e.x * e.x + e.y * e.y);
		}, e.lenSquare = function(e) {
			return e.x * e.x + e.y * e.y;
		}, e.dot = function(e, t) {
			return e.x * t.x + e.y * t.y;
		}, e.add = function(e, t, n) {
			e.x = t.x + n.x, e.y = t.y + n.y;
		}, e.sub = function(e, t, n) {
			e.x = t.x - n.x, e.y = t.y - n.y;
		}, e.scale = function(e, t, n) {
			e.x = t.x * n, e.y = t.y * n;
		}, e.scaleAndAdd = function(e, t, n, r) {
			e.x = t.x + n.x * r, e.y = t.y + n.y * r;
		}, e.lerp = function(e, t, n, r) {
			var i = 1 - r;
			e.x = i * t.x + r * n.x, e.y = i * t.y + r * n.y;
		}, e;
	}();
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/core/BoundingRect.js
function Si(e, t, n, r, i, a, o, s) {
	var c = Ei(t - n), l = Ei(r - e), u = wi(c, l), d = ea[i], f = ea[1 - i], p = ta[i];
	t < n || r < e ? c < l ? (a && (ca[d] = -c), s && (o[d] = t, o[p] = 0)) : (a && (ca[d] = l), s && (o[d] = e, o[p] = 0)) : (o && (o[d] = Ti(e, n), o[p] = wi(t, r) - o[d]), a && (u < la[0] || oa.useDir) && (la[0] = wi(u, la[0]), (c < l || !oa.bidirectional) && (sa[d] = c, sa[f] = 0, oa.useDir && oa.calcDirMTV()), c >= l || !oa.bidirectional) && (sa[d] = -l, sa[f] = 0, oa.useDir && oa.calcDirMTV()));
}
function Ci() {
	var e = 0, t = new J(), n = new J(), r = {
		minTv: new J(),
		maxTv: new J(),
		useDir: !1,
		dirMinTv: new J(),
		touchThreshold: 0,
		bidirectional: !0,
		negativeSize: !1,
		reset: function(i, a) {
			r.touchThreshold = 0, i && i.touchThreshold != null && (r.touchThreshold = Ti(0, i.touchThreshold)), r.negativeSize = !1, a && (r.minTv.set(1e400, 1e400), r.maxTv.set(0, 0), r.useDir = !1, i && i.direction != null && (r.useDir = !0, r.dirMinTv.copy(r.minTv), n.copy(r.minTv), e = i.direction, r.bidirectional = i.bidirectional == null || !!i.bidirectional, r.bidirectional || t.set(Math.cos(e), Math.sin(e))));
		},
		calcDirMTV: function() {
			var a = r.minTv, o = r.dirMinTv, s = a.y * a.y + a.x * a.x, c = Math.sin(e), l = Math.cos(e), u = c * a.y + l * a.x;
			i(u) ? i(a.x) && i(a.y) && o.set(0, 0) : (n.x = s * l / u, n.y = s * c / u, i(n.x) && i(n.y) ? o.set(0, 0) : (r.bidirectional || t.dot(n) > 0) && n.len() < o.len() && o.copy(n));
		}
	};
	function i(e) {
		return Ei(e) < 1e-10;
	}
	return r;
}
var wi, Ti, Ei, ea, ta, na, ra, ia, aa, oa, sa, ca, la, Y, ua, da, fa, pa, ma, ha, ga = t((() => {
	rr(), xi(), wi = Math.min, Ti = Math.max, Ei = Math.abs, ea = ["x", "y"], ta = ["width", "height"], na = new J(), ra = new J(), ia = new J(), aa = new J(), oa = Ci(), sa = oa.minTv, ca = oa.maxTv, la = [0, 0], (Y = function() {
		function e(e, t, n, r) {
			ua(this, e, t, n, r);
		}
		return e.set = function(e, t, n, r, i) {
			return r < 0 && (t += r, r = -r), i < 0 && (n += i, i = -i), e.x = t, e.y = n, e.width = r, e.height = i, e;
		}, e.prototype.union = function(e) {
			var t = wi(e.x, this.x), n = wi(e.y, this.y);
			this.width = isFinite(this.x) && isFinite(this.width) ? Ti(e.x + e.width, this.x + this.width) - t : e.width, this.height = isFinite(this.y) && isFinite(this.height) ? Ti(e.y + e.height, this.y + this.height) - n : e.height, this.x = t, this.y = n;
		}, e.prototype.applyTransform = function(t) {
			e.applyTransform(this, this, t);
		}, e.prototype.calculateTransform = function(e) {
			return fa(pi(), this, e);
		}, e.prototype.intersect = function(t, n, r) {
			return e.intersect(this, t, n, r);
		}, e.intersect = function(t, n, r, i) {
			r && J.set(r, 0, 0);
			var a = i && i.outIntersectRect || null, o = i && i.clamp;
			if (a && (a.x = a.y = a.width = a.height = NaN), !t || !n) return !1;
			t instanceof e || (t = ua(pa, t.x, t.y, t.width, t.height)), n instanceof e || (n = ua(ma, n.x, n.y, n.width, n.height));
			var s = !!r;
			oa.reset(i, s);
			var c = oa.touchThreshold, l = t.x + c, u = t.x + t.width - c, d = t.y + c, f = t.y + t.height - c, p = n.x + c, m = n.x + n.width - c, h = n.y + c, g = n.y + n.height - c;
			if (l > u || d > f || p > m || h > g) return !1;
			var _ = !(u < p || m < l || f < h || g < d);
			return (s || a) && (la[0] = 1e400, la[1] = 0, Si(l, u, p, m, 0, s, a, o), Si(d, f, h, g, 1, s, a, o), s && J.copy(r, _ ? oa.useDir ? oa.dirMinTv : sa : ca)), _;
		}, e.contain = function(e, t, n) {
			return t >= e.x && t <= e.x + e.width && n >= e.y && n <= e.y + e.height;
		}, e.prototype.contain = function(t, n) {
			return e.contain(this, t, n);
		}, e.prototype.clone = function() {
			return new e(this.x, this.y, this.width, this.height);
		}, e.prototype.copy = function(e) {
			da(this, e);
		}, e.prototype.plain = function() {
			return {
				x: this.x,
				y: this.y,
				width: this.width,
				height: this.height
			};
		}, e.prototype.isFinite = function() {
			return isFinite(this.x) && isFinite(this.y) && isFinite(this.width) && isFinite(this.height);
		}, e.prototype.isZero = function() {
			return this.width === 0 || this.height === 0;
		}, e.create = function(t) {
			return new e(t ? t.x : 0, t ? t.y : 0, t ? t.width : 0, t ? t.height : 0);
		}, e.copy = function(e, t) {
			return e.x = t.x, e.y = t.y, e.width = t.width, e.height = t.height, e;
		}, e.applyTransform = function(e, t, n) {
			if (!n) e !== t && da(e, t);
			else if (n[1] < 1e-5 && n[1] > -1e-5 && n[2] < 1e-5 && n[2] > -1e-5) {
				var r = n[0], i = n[3], a = n[4], o = n[5];
				e.x = t.x * r + a, e.y = t.y * i + o, e.width = t.width * r, e.height = t.height * i, e.width < 0 && (e.x += e.width, e.width = -e.width), e.height < 0 && (e.y += e.height, e.height = -e.height);
			} else {
				na.x = ia.x = t.x, na.y = aa.y = t.y, ra.x = aa.x = t.x + t.width, ra.y = ia.y = t.y + t.height, na.transform(n), aa.transform(n), ra.transform(n), ia.transform(n), e.x = wi(na.x, ra.x, ia.x, aa.x), e.y = wi(na.y, ra.y, ia.y, aa.y);
				var s = Ti(na.x, ra.x, ia.x, aa.x), c = Ti(na.y, ra.y, ia.y, aa.y);
				e.width = s - e.x, e.height = c - e.y;
			}
		}, e.calculateTransform = function(e, t, n) {
			var r = n.width / t.width, i = n.height / t.height;
			return e = mi(e || []), _i(e, e, vn(ha, -t.x, -t.y)), yi(e, e, vn(ha, r, i)), _i(e, e, vn(ha, n.x, n.y)), e;
		}, e;
	}()).create, ua = Y.set, da = Y.copy, fa = Y.calculateTransform, Y.applyTransform, Y.contain, pa = new Y(0, 0, 0, 0), ma = new Y(0, 0, 0, 0), ha = [];
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/Handler.js
function _a(e, t, n) {
	return {
		type: e,
		event: n,
		target: t.target,
		topTarget: t.topTarget,
		cancelBubble: !1,
		offsetX: n.zrX,
		offsetY: n.zrY,
		gestureEvent: n.gestureEvent,
		pinchX: n.pinchX,
		pinchY: n.pinchY,
		pinchScale: n.pinchScale,
		wheelDelta: n.zrDelta,
		zrByTouch: n.zrByTouch,
		which: n.which,
		stop: va
	};
}
function va() {
	si(this.event);
}
function ya(e, t, n) {
	if (e[e.rectHover ? "rectContain" : "contain"](t, n)) {
		for (var r = e, i = void 0, a = !1; r;) {
			if (r.ignoreClip && (a = !0), !a) {
				var o = r.getClipPath();
				if (o && !o.contain(t, n)) return !1;
			}
			r.silent && (i = !0);
			var s = r.__hostTarget;
			r = s ? r.ignoreHostSilent ? null : s : r.parent;
		}
		return !i || Sa;
	}
	return !1;
}
function ba(e, t, n, r, i) {
	for (var a = e.length - 1; a >= 0; a--) {
		var o = e[a], s = void 0;
		if (o !== i && !o.ignore && (s = ya(o, n, r)) && (!t.topTarget && (t.topTarget = o), s !== Sa)) {
			t.target = o;
			break;
		}
	}
}
function xa(e, t, n) {
	var r = e.painter;
	return t < 0 || t > r.getWidth() || n < 0 || n > r.getHeight();
}
var Sa, Ca, wa, Ta, Ea, eo, to = t((() => {
	M(), q(), rr(), or(), cr(), ci(), fi(), ga(), Sa = "silent", Ca = function(e) {
		j(t, e);
		function t() {
			var t = e !== null && e.apply(this, arguments) || this;
			return t.handler = null, t;
		}
		return t.prototype.dispose = function() {}, t.prototype.setCursor = function() {}, t;
	}(sr), wa = function(e, t) {
		this.x = e, this.y = t;
	}, Ta = [
		"click",
		"dblclick",
		"mousewheel",
		"mouseout",
		"mouseup",
		"mousedown",
		"mousemove",
		"contextmenu"
	], Ea = new Y(0, 0, 0, 0), eo = function(e) {
		j(t, e);
		function t(t, n, r, i, a) {
			var o = e.call(this) || this;
			return o._hovered = new wa(0, 0), o.storage = t, o.painter = n, o.painterRoot = i, o._pointerSize = a, r = r || new Ca(), o.proxy = null, o.setHandlerProxy(r), o._draggingMgr = new ar(o), o;
		}
		return t.prototype.setHandlerProxy = function(e) {
			this.proxy && this.proxy.dispose(), e && (R(Ta, function(t) {
				e.on && e.on(t, this[t], this);
			}, this), e.handler = this), this.proxy = e;
		}, t.prototype.mousemove = function(e) {
			var t = e.zrX, n = e.zrY, r = xa(this, t, n), i = this._hovered, a = i.target;
			a && !a.__zr && (i = this.findHover(i.x, i.y), a = i.target);
			var o = this._hovered = r ? new wa(t, n) : this.findHover(t, n), s = o.target, c = this.proxy;
			c.setCursor && c.setCursor(s ? s.cursor : "default"), a && s !== a && this.dispatchToElement(i, "mouseout", e), this.dispatchToElement(o, "mousemove", e), s && s !== a && this.dispatchToElement(o, "mouseover", e);
		}, t.prototype.mouseout = function(e) {
			var t = e.zrEventControl;
			t !== "only_globalout" && this.dispatchToElement(this._hovered, "mouseout", e), t !== "no_globalout" && this.trigger("globalout", {
				type: "globalout",
				event: e
			});
		}, t.prototype.resize = function() {
			this._hovered = new wa(0, 0);
		}, t.prototype.dispatch = function(e, t) {
			var n = this[e];
			n && n.call(this, t);
		}, t.prototype.dispose = function() {
			this.proxy.dispose(), this.storage = null, this.proxy = null, this.painter = null;
		}, t.prototype.setCursorStyle = function(e) {
			var t = this.proxy;
			t.setCursor && t.setCursor(e);
		}, t.prototype.dispatchToElement = function(e, t, n) {
			e = e || {};
			var r = e.target;
			if (!(r && r.silent)) {
				for (var i = "on" + t, a = _a(t, e, n); r && (r[i] && (a.cancelBubble = !!r[i].call(r, a)), r.trigger(t, a), r = r.__hostTarget ? r.__hostTarget : r.parent, !a.cancelBubble););
				a.cancelBubble || (this.trigger(t, a), this.painter && this.painter.eachOtherLayer && this.painter.eachOtherLayer(function(e) {
					typeof e[i] == "function" && e[i].call(e, a), e.trigger && e.trigger(t, a);
				}));
			}
		}, t.prototype.findHover = function(e, t, n) {
			var r = this.storage.getDisplayList(), i = new wa(e, t);
			if (ba(r, i, e, t, n), this._pointerSize && !i.target) {
				for (var a = [], o = this._pointerSize, s = o / 2, c = new Y(e - s, t - s, o, o), l = r.length - 1; l >= 0; l--) {
					var u = r[l];
					u === n || u.ignore || u.ignoreCoarsePointer || u.parent && u.parent.ignoreCoarsePointer || (Ea.copy(u.getBoundingRect()), u.transform && Ea.applyTransform(u.transform), Ea.intersect(c) && a.push(u));
				}
				if (a.length) {
					for (var d = 4, f = Math.PI / 12, p = Math.PI * 2, m = 0; m < s; m += d) for (var h = 0; h < p; h += f) if (ba(a, i, e + m * Math.cos(h), t + m * Math.sin(h), n), i.target) return i;
				}
			}
			return i;
		}, t.prototype.processGesture = function(e, t) {
			this._gestureMgr || (this._gestureMgr = new ui());
			var n = this._gestureMgr;
			t === "start" && n.clear();
			var r = n.recognize(e, this.findHover(e.zrX, e.zrY, null).target, this.proxy.dom);
			if (t === "end" && n.clear(), r) {
				var i = r.type;
				e.gestureEvent = i;
				var a = new wa();
				a.target = r.target, this.dispatchToElement(a, i, r.event);
			}
		}, t;
	}(sr), R([
		"click",
		"mousedown",
		"mouseup",
		"mousewheel",
		"dblclick",
		"contextmenu"
	], function(e) {
		eo.prototype[e] = function(t) {
			var n = t.zrX, r = t.zrY, i = xa(this, n, r), a, o;
			if (e === "mouseup" && i || (a = this.findHover(n, r), o = a.target), e === "mousedown") this._downEl = o, this._downPoint = [t.zrX, t.zrY], this._upEl = o;
			else if (e === "mouseup") this._upEl = o;
			else if (e === "click") {
				if (this._downEl !== this._upEl || !this._downPoint || tr(this._downPoint, [t.zrX, t.zrY]) > 4) return;
				this._downPoint = null;
			}
			this.dispatchToElement(a, e, t);
		};
	});
}));
function no(e, t, n, r) {
	var i = t + 1;
	if (i === n) return 1;
	if (r(e[i++], e[t]) < 0) {
		for (; i < n && r(e[i], e[i - 1]) < 0;) i++;
		ro(e, t, i);
	} else for (; i < n && r(e[i], e[i - 1]) >= 0;) i++;
	return i - t;
}
function ro(e, t, n) {
	for (n--; t < n;) {
		var r = e[t];
		e[t++] = e[n], e[n--] = r;
	}
}
function io(e, t, n, r, i) {
	for (r === t && r++; r < n; r++) {
		for (var a = e[r], o = t, s = r, c; o < s;) c = o + s >>> 1, i(a, e[c]) < 0 ? s = c : o = c + 1;
		var l = r - o;
		switch (l) {
			case 3: e[o + 3] = e[o + 2];
			case 2: e[o + 2] = e[o + 1];
			case 1:
				e[o + 1] = e[o];
				break;
			default: for (; l > 0;) e[o + l] = e[o + l - 1], l--;
		}
		e[o] = a;
	}
}
function ao(e, t, n, r, i, a) {
	var o = 0, s = 0, c = 1;
	if (a(e, t[n + i]) > 0) {
		for (s = r - i; c < s && a(e, t[n + i + c]) > 0;) o = c, (c = (c << 1) + 1) <= 0 && (c = s);
		c > s && (c = s), o += i, c += i;
	} else {
		for (s = i + 1; c < s && a(e, t[n + i - c]) <= 0;) o = c, (c = (c << 1) + 1) <= 0 && (c = s);
		c > s && (c = s);
		var l = o;
		o = i - c, c = i - l;
	}
	for (o++; o < c;) {
		var u = o + (c - o >>> 1);
		a(e, t[n + u]) > 0 ? o = u + 1 : c = u;
	}
	return c;
}
function oo(e, t, n, r, i, a) {
	var o = 0, s = 0, c = 1;
	if (a(e, t[n + i]) < 0) {
		for (s = i + 1; c < s && a(e, t[n + i - c]) < 0;) o = c, (c = (c << 1) + 1) <= 0 && (c = s);
		c > s && (c = s);
		var l = o;
		o = i - c, c = i - l;
	} else {
		for (s = r - i; c < s && a(e, t[n + i + c]) >= 0;) o = c, (c = (c << 1) + 1) <= 0 && (c = s);
		c > s && (c = s), o += i, c += i;
	}
	for (o++; o < c;) {
		var u = o + (c - o >>> 1);
		a(e, t[n + u]) < 0 ? c = u : o = u + 1;
	}
	return c;
}
function so(e, t) {
	var n = uo, r, i, a = 0, o = [];
	r = [], i = [];
	function s(n) {
		var o = r[n], s = i[n], u = r[n + 1], d = i[n + 1];
		i[n] = s + d, n === a - 3 && (r[n + 1] = r[n + 2], i[n + 1] = i[n + 2]), a--;
		var f = oo(e[u], e, o, s, 0, t);
		o += f, (s -= f) !== 0 && (d = ao(e[o + s - 1], e, u, d, d - 1, t)) !== 0 && (s <= d ? c(o, s, u, d) : l(o, s, u, d));
	}
	function c(r, i, a, s) {
		var c = 0;
		for (c = 0; c < i; c++) o[c] = e[r + c];
		var l = 0, u = a, d = r;
		if (e[d++] = e[u++], --s === 0) for (c = 0; c < i; c++) e[d + c] = o[l + c];
		else if (i === 1) {
			for (c = 0; c < s; c++) e[d + c] = e[u + c];
			e[d + s] = o[l];
		} else {
			for (var f = n, p, m, h;;) {
				m = p = 0, h = !1;
				do
					if (t(e[u], o[l]) < 0) {
						if (e[d++] = e[u++], m++, p = 0, --s === 0) {
							h = !0;
							break;
						}
					} else if (e[d++] = o[l++], p++, m = 0, --i === 1) {
						h = !0;
						break;
					}
				while ((p | m) < f);
				if (h) break;
				do {
					if ((p = oo(e[u], o, l, i, 0, t)) !== 0) {
						for (c = 0; c < p; c++) e[d + c] = o[l + c];
						if (d += p, l += p, (i -= p) <= 1) {
							h = !0;
							break;
						}
					}
					if (e[d++] = e[u++], --s === 0) {
						h = !0;
						break;
					}
					if ((m = ao(o[l], e, u, s, 0, t)) !== 0) {
						for (c = 0; c < m; c++) e[d + c] = e[u + c];
						if (d += m, u += m, (s -= m) === 0) {
							h = !0;
							break;
						}
					}
					if (e[d++] = o[l++], --i === 1) {
						h = !0;
						break;
					}
					f--;
				} while (p >= uo || m >= uo);
				if (h) break;
				f < 0 && (f = 0), f += 2;
			}
			if ((n = f) < 1 && (n = 1), i === 1) {
				for (c = 0; c < s; c++) e[d + c] = e[u + c];
				e[d + s] = o[l];
			} else if (i === 0) throw Error();
			else for (c = 0; c < i; c++) e[d + c] = o[l + c];
		}
	}
	function l(r, i, a, s) {
		var c = 0;
		for (c = 0; c < s; c++) o[c] = e[a + c];
		var l = r + i - 1, u = s - 1, d = a + s - 1, f = 0, p = 0;
		if (e[d--] = e[l--], --i === 0) for (f = d - (s - 1), c = 0; c < s; c++) e[f + c] = o[c];
		else if (s === 1) {
			for (d -= i, l -= i, p = d + 1, f = l + 1, c = i - 1; c >= 0; c--) e[p + c] = e[f + c];
			e[d] = o[u];
		} else {
			for (var m = n;;) {
				var h = 0, g = 0, _ = !1;
				do
					if (t(o[u], e[l]) < 0) {
						if (e[d--] = e[l--], h++, g = 0, --i === 0) {
							_ = !0;
							break;
						}
					} else if (e[d--] = o[u--], g++, h = 0, --s === 1) {
						_ = !0;
						break;
					}
				while ((h | g) < m);
				if (_) break;
				do {
					if ((h = i - oo(o[u], e, r, i, i - 1, t)) !== 0) {
						for (d -= h, l -= h, i -= h, p = d + 1, f = l + 1, c = h - 1; c >= 0; c--) e[p + c] = e[f + c];
						if (i === 0) {
							_ = !0;
							break;
						}
					}
					if (e[d--] = o[u--], --s === 1) {
						_ = !0;
						break;
					}
					if ((g = s - ao(e[l], o, 0, s, s - 1, t)) !== 0) {
						for (d -= g, u -= g, s -= g, p = d + 1, f = u + 1, c = 0; c < g; c++) e[p + c] = o[f + c];
						if (s <= 1) {
							_ = !0;
							break;
						}
					}
					if (e[d--] = e[l--], --i === 0) {
						_ = !0;
						break;
					}
					m--;
				} while (h >= uo || g >= uo);
				if (_) break;
				m < 0 && (m = 0), m += 2;
			}
			if ((n = m) < 1 && (n = 1), s === 1) {
				for (d -= i, l -= i, p = d + 1, f = l + 1, c = i - 1; c >= 0; c--) e[p + c] = e[f + c];
				e[d] = o[u];
			} else if (s === 0) throw Error();
			else for (f = d - (s - 1), c = 0; c < s; c++) e[f + c] = o[c];
		}
	}
	return {
		mergeRuns: function() {
			for (; a > 1;) {
				var e = a - 2;
				if (e >= 1 && i[e - 1] <= i[e] + i[e + 1] || e >= 2 && i[e - 2] <= i[e] + i[e - 1]) i[e - 1] < i[e + 1] && e--;
				else if (i[e] > i[e + 1]) break;
				s(e);
			}
		},
		forceMergeRuns: function() {
			for (; a > 1;) {
				var e = a - 2;
				e > 0 && i[e - 1] < i[e + 1] && e--, s(e);
			}
		},
		pushRun: function(e, t) {
			r[a] = e, i[a] = t, a += 1;
		}
	};
}
function co(e, t, n, r) {
	n || (n = 0), r || (r = e.length);
	var i = r - n;
	if (!(i < 2)) {
		var a = 0;
		if (i < lo) a = no(e, n, r, t), io(e, n, r, n + a, t);
		else {
			var o = so(e, t), s = function(e) {
				for (var t = 0; e >= lo;) t |= e & 1, e >>= 1;
				return e + t;
			}(i);
			do {
				if ((a = no(e, n, r, t)) < s) {
					var c = i;
					c > s && (c = s), io(e, n, n + c, n + a, t), a = c;
				}
				o.pushRun(n, a), o.mergeRuns(), i -= a, n += a;
			} while (i !== 0);
			o.forceMergeRuns();
		}
	}
}
var lo, uo, fo = t((() => {
	lo = 32, uo = 7;
})), po = t((() => {}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/Storage.js
function mo() {
	go || (go = !0, console.warn("z / z2 / zlevel of displayable is invalid, which may cause unexpected errors"));
}
function ho(e, t) {
	return e.zlevel === t.zlevel ? e.z === t.z ? e.z2 - t.z2 : e.z - t.z : e.zlevel - t.zlevel;
}
var go, _o, vo = t((() => {
	q(), fo(), po(), go = !1, _o = function() {
		function e() {
			this._roots = [], this._displayList = [], this._displayListLen = 0, this.displayableSortFunc = ho;
		}
		return e.prototype.traverse = function(e, t) {
			for (var n = 0; n < this._roots.length; n++) this._roots[n].traverse(e, t);
		}, e.prototype.getDisplayList = function(e, t) {
			t = t || !1;
			var n = this._displayList;
			return (e || !n.length) && this.updateDisplayList(t), n;
		}, e.prototype.updateDisplayList = function(e) {
			this._displayListLen = 0;
			for (var t = this._roots, n = this._displayList, r = 0, i = t.length; r < i; r++) this._updateAndAddDisplayable(t[r], null, e);
			n.length = this._displayListLen, co(n, ho);
		}, e.prototype._updateAndAddDisplayable = function(e, t, n) {
			if (!e.ignore || n) {
				e.beforeUpdate(), e.update(), e.afterUpdate();
				var r = e.getClipPath(), i = t && t.length, a = 0, o = e.__clipPaths;
				if (!e.ignoreClip && (i || r)) {
					if (o || (o = e.__clipPaths = []), i) for (var s = 0; s < t.length; s++) o[a++] = t[s];
					for (var c = r, l = e; c;) c.parent = l, c.updateTransform(), o[a++] = c, l = c, c = c.getClipPath();
				}
				if (o && (o.length = a), e.childrenRef) {
					for (var u = e.childrenRef(), d = 0; d < u.length; d++) {
						var f = u[d];
						e.__dirty && (f.__dirty |= 1), this._updateAndAddDisplayable(f, o, n);
					}
					e.__dirty = 0;
				} else {
					var p = e;
					isNaN(p.z) && (mo(), p.z = 0), isNaN(p.z2) && (mo(), p.z2 = 0), isNaN(p.zlevel) && (mo(), p.zlevel = 0), this._displayList[this._displayListLen++] = p;
				}
				var m = e.getDecalElement && e.getDecalElement();
				m && this._updateAndAddDisplayable(m, o, n);
				var h = e.getTextGuideLine();
				h && this._updateAndAddDisplayable(h, o, n);
				var g = e.getTextContent();
				g && this._updateAndAddDisplayable(g, o, n);
			}
		}, e.prototype.addRoot = function(e) {
			e.__zr && e.__zr.storage === this || this._roots.push(e);
		}, e.prototype.delRoot = function(e) {
			if (e instanceof Array) for (var t = 0, n = e.length; t < n; t++) this.delRoot(e[t]);
			else {
				var r = xe(this._roots, e);
				r >= 0 && this._roots.splice(r, 1);
			}
		}, e.prototype.delAllRoots = function() {
			this._roots = [], this._displayList = [], this._displayListLen = 0;
		}, e.prototype.getRoots = function() {
			return this._roots;
		}, e.prototype.dispose = function() {
			this._displayList = null, this._roots = null;
		}, e;
	}();
})), yo, bo = t((() => {
	ce(), yo = N.hasGlobalWindow && (window.requestAnimationFrame && window.requestAnimationFrame.bind(window) || window.msRequestAnimationFrame && window.msRequestAnimationFrame.bind(window) || window.mozRequestAnimationFrame || window.webkitRequestAnimationFrame) || function(e) {
		return setTimeout(e, 16);
	};
})), xo, So = t((() => {
	xo = {
		linear: function(e) {
			return e;
		},
		quadraticIn: function(e) {
			return e * e;
		},
		quadraticOut: function(e) {
			return e * (2 - e);
		},
		quadraticInOut: function(e) {
			return (e *= 2) < 1 ? .5 * e * e : -.5 * (--e * (e - 2) - 1);
		},
		cubicIn: function(e) {
			return e * e * e;
		},
		cubicOut: function(e) {
			return --e * e * e + 1;
		},
		cubicInOut: function(e) {
			return (e *= 2) < 1 ? .5 * e * e * e : .5 * ((e -= 2) * e * e + 2);
		},
		quarticIn: function(e) {
			return e * e * e * e;
		},
		quarticOut: function(e) {
			return 1 - --e * e * e * e;
		},
		quarticInOut: function(e) {
			return (e *= 2) < 1 ? .5 * e * e * e * e : -.5 * ((e -= 2) * e * e * e - 2);
		},
		quinticIn: function(e) {
			return e * e * e * e * e;
		},
		quinticOut: function(e) {
			return --e * e * e * e * e + 1;
		},
		quinticInOut: function(e) {
			return (e *= 2) < 1 ? .5 * e * e * e * e * e : .5 * ((e -= 2) * e * e * e * e + 2);
		},
		sinusoidalIn: function(e) {
			return 1 - Math.cos(e * Math.PI / 2);
		},
		sinusoidalOut: function(e) {
			return Math.sin(e * Math.PI / 2);
		},
		sinusoidalInOut: function(e) {
			return .5 * (1 - Math.cos(Math.PI * e));
		},
		exponentialIn: function(e) {
			return e === 0 ? 0 : 1024 ** (e - 1);
		},
		exponentialOut: function(e) {
			return e === 1 ? 1 : 1 - 2 ** (-10 * e);
		},
		exponentialInOut: function(e) {
			return e === 0 ? 0 : e === 1 ? 1 : (e *= 2) < 1 ? .5 * 1024 ** (e - 1) : .5 * (-(2 ** (-10 * (e - 1))) + 2);
		},
		circularIn: function(e) {
			return 1 - Math.sqrt(1 - e * e);
		},
		circularOut: function(e) {
			return Math.sqrt(1 - --e * e);
		},
		circularInOut: function(e) {
			return (e *= 2) < 1 ? -.5 * (Math.sqrt(1 - e * e) - 1) : .5 * (Math.sqrt(1 - (e -= 2) * e) + 1);
		},
		elasticIn: function(e) {
			var t, n = .1, r = .4;
			return e === 0 ? 0 : e === 1 ? 1 : (!n || n < 1 ? (n = 1, t = r / 4) : t = r * Math.asin(1 / n) / (2 * Math.PI), -(n * 2 ** (10 * --e) * Math.sin((e - t) * (2 * Math.PI) / r)));
		},
		elasticOut: function(e) {
			var t, n = .1, r = .4;
			return e === 0 ? 0 : e === 1 ? 1 : (!n || n < 1 ? (n = 1, t = r / 4) : t = r * Math.asin(1 / n) / (2 * Math.PI), n * 2 ** (-10 * e) * Math.sin((e - t) * (2 * Math.PI) / r) + 1);
		},
		elasticInOut: function(e) {
			var t, n = .1, r = .4;
			return e === 0 ? 0 : e === 1 ? 1 : (!n || n < 1 ? (n = 1, t = r / 4) : t = r * Math.asin(1 / n) / (2 * Math.PI), (e *= 2) < 1 ? -.5 * (n * 2 ** (10 * --e) * Math.sin((e - t) * (2 * Math.PI) / r)) : n * 2 ** (-10 * --e) * Math.sin((e - t) * (2 * Math.PI) / r) * .5 + 1);
		},
		backIn: function(e) {
			var t = 1.70158;
			return e * e * ((t + 1) * e - t);
		},
		backOut: function(e) {
			var t = 1.70158;
			return --e * e * ((t + 1) * e + t) + 1;
		},
		backInOut: function(e) {
			var t = 2.5949095;
			return (e *= 2) < 1 ? .5 * (e * e * ((t + 1) * e - t)) : .5 * ((e -= 2) * e * ((t + 1) * e + t) + 2);
		},
		bounceIn: function(e) {
			return 1 - xo.bounceOut(1 - e);
		},
		bounceOut: function(e) {
			return e < 1 / 2.75 ? 7.5625 * e * e : e < 2 / 2.75 ? 7.5625 * (e -= 1.5 / 2.75) * e + .75 : e < 2.5 / 2.75 ? 7.5625 * (e -= 2.25 / 2.75) * e + .9375 : 7.5625 * (e -= 2.625 / 2.75) * e + .984375;
		},
		bounceInOut: function(e) {
			return e < .5 ? xo.bounceIn(e * 2) * .5 : xo.bounceOut(e * 2 - 1) * .5 + .5;
		}
	};
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/core/curve.js
function Co(e) {
	return e > -ms && e < ms;
}
function wo(e) {
	return e > ms || e < -ms;
}
function To(e, t, n, r, i) {
	var a = 1 - i;
	return a * a * (a * e + 3 * i * t) + i * i * (i * r + 3 * a * n);
}
function Eo(e, t, n, r, i) {
	var a = 1 - i;
	return 3 * (((t - e) * a + 2 * (n - t) * i) * a + (r - n) * i * i);
}
function es(e, t, n, r, i, a) {
	var o = r + 3 * (t - n) - e, s = 3 * (n - t * 2 + e), c = 3 * (t - e), l = e - i, u = s * s - 3 * o * c, d = s * c - 9 * o * l, f = c * c - 3 * s * l, p = 0;
	if (Co(u) && Co(d)) {
		if (Co(s)) a[0] = 0;
		else {
			var m = -c / s;
			m >= 0 && m <= 1 && (a[p++] = m);
		}
	} else {
		var h = d * d - 4 * u * f;
		if (Co(h)) {
			var g = d / u, m = -s / o + g, _ = -g / 2;
			m >= 0 && m <= 1 && (a[p++] = m), _ >= 0 && _ <= 1 && (a[p++] = _);
		} else if (h > 0) {
			var v = ps(h), y = u * s + 1.5 * o * (-d + v), b = u * s + 1.5 * o * (-d - v);
			y = y < 0 ? -fs(-y, _s) : fs(y, _s), b = b < 0 ? -fs(-b, _s) : fs(b, _s);
			var m = (-s - (y + b)) / (3 * o);
			m >= 0 && m <= 1 && (a[p++] = m);
		} else {
			var x = (2 * u * s - 3 * o * d) / (2 * ps(u * u * u)), S = Math.acos(x) / 3, C = ps(u), w = Math.cos(S), m = (-s - 2 * C * w) / (3 * o), _ = (-s + C * (w + gs * Math.sin(S))) / (3 * o), T = (-s + C * (w - gs * Math.sin(S))) / (3 * o);
			m >= 0 && m <= 1 && (a[p++] = m), _ >= 0 && _ <= 1 && (a[p++] = _), T >= 0 && T <= 1 && (a[p++] = T);
		}
	}
	return p;
}
function ts(e, t, n, r, i) {
	var a = 6 * n - 12 * t + 6 * e, o = 9 * t + 3 * r - 3 * e - 9 * n, s = 3 * t - 3 * e, c = 0;
	if (Co(o)) {
		if (wo(a)) {
			var l = -s / a;
			l >= 0 && l <= 1 && (i[c++] = l);
		}
	} else {
		var u = a * a - 4 * o * s;
		if (Co(u)) i[0] = -a / (2 * o);
		else if (u > 0) {
			var d = ps(u), l = (-a + d) / (2 * o), f = (-a - d) / (2 * o);
			l >= 0 && l <= 1 && (i[c++] = l), f >= 0 && f <= 1 && (i[c++] = f);
		}
	}
	return c;
}
function ns(e, t, n, r, i, a) {
	var o = (t - e) * i + e, s = (n - t) * i + t, c = (r - n) * i + n, l = (s - o) * i + o, u = (c - s) * i + s, d = (u - l) * i + l;
	a[0] = e, a[1] = o, a[2] = l, a[3] = d, a[4] = d, a[5] = u, a[6] = c, a[7] = r;
}
function rs(e, t, n, r, i, a, o, s, c, l, u) {
	var d, f = .005, p = 1e400, m, h, g, _;
	vs[0] = c, vs[1] = l;
	for (var v = 0; v < 1; v += .05) ys[0] = To(e, n, i, o, v), ys[1] = To(t, r, a, s, v), (g = nr(vs, ys)) < p && (d = v, p = g);
	p = 1e400;
	for (var y = 0; y < 32 && !(f < hs); y++) m = d - f, h = d + f, ys[0] = To(e, n, i, o, m), ys[1] = To(t, r, a, s, m), g = nr(ys, vs), m >= 0 && g < p ? (d = m, p = g) : (bs[0] = To(e, n, i, o, h), bs[1] = To(t, r, a, s, h), _ = nr(bs, vs), h <= 1 && _ < p ? (d = h, p = _) : f *= .5);
	return u && (u[0] = To(e, n, i, o, d), u[1] = To(t, r, a, s, d)), ps(p);
}
function is(e, t, n, r, i, a, o, s, c) {
	for (var l = e, u = t, d = 0, f = 1 / c, p = 1; p <= c; p++) {
		var m = p * f, h = To(e, n, i, o, m), g = To(t, r, a, s, m), _ = h - l, v = g - u;
		d += Math.sqrt(_ * _ + v * v), l = h, u = g;
	}
	return d;
}
function as(e, t, n, r) {
	var i = 1 - r;
	return i * (i * e + 2 * r * t) + r * r * n;
}
function os(e, t, n, r) {
	return 2 * ((1 - r) * (t - e) + r * (n - t));
}
function ss(e, t, n, r, i) {
	var a = e - 2 * t + n, o = 2 * (t - e), s = e - r, c = 0;
	if (Co(a)) {
		if (wo(o)) {
			var l = -s / o;
			l >= 0 && l <= 1 && (i[c++] = l);
		}
	} else {
		var u = o * o - 4 * a * s;
		if (Co(u)) {
			var l = -o / (2 * a);
			l >= 0 && l <= 1 && (i[c++] = l);
		} else if (u > 0) {
			var d = ps(u), l = (-o + d) / (2 * a), f = (-o - d) / (2 * a);
			l >= 0 && l <= 1 && (i[c++] = l), f >= 0 && f <= 1 && (i[c++] = f);
		}
	}
	return c;
}
function cs(e, t, n) {
	var r = e + n - 2 * t;
	return r === 0 ? .5 : (e - t) / r;
}
function ls(e, t, n, r, i) {
	var a = (t - e) * r + e, o = (n - t) * r + t, s = (o - a) * r + a;
	i[0] = e, i[1] = a, i[2] = s, i[3] = s, i[4] = o, i[5] = n;
}
function us(e, t, n, r, i, a, o, s, c) {
	var l, u = .005, d = 1e400;
	vs[0] = o, vs[1] = s;
	for (var f = 0; f < 1; f += .05) {
		ys[0] = as(e, n, i, f), ys[1] = as(t, r, a, f);
		var p = nr(vs, ys);
		p < d && (l = f, d = p);
	}
	d = 1e400;
	for (var m = 0; m < 32 && !(u < hs); m++) {
		var h = l - u, g = l + u;
		ys[0] = as(e, n, i, h), ys[1] = as(t, r, a, h);
		var p = nr(ys, vs);
		if (h >= 0 && p < d) l = h, d = p;
		else {
			bs[0] = as(e, n, i, g), bs[1] = as(t, r, a, g);
			var _ = nr(bs, vs);
			g <= 1 && _ < d ? (l = g, d = _) : u *= .5;
		}
	}
	return c && (c[0] = as(e, n, i, l), c[1] = as(t, r, a, l)), ps(d);
}
function ds(e, t, n, r, i, a, o) {
	for (var s = e, c = t, l = 0, u = 1 / o, d = 1; d <= o; d++) {
		var f = d * u, p = as(e, n, i, f), m = as(t, r, a, f), h = p - s, g = m - c;
		l += Math.sqrt(h * h + g * g), s = p, c = m;
	}
	return l;
}
var fs, ps, ms, hs, gs, _s, vs, ys, bs, xs = t((() => {
	rr(), fs = Math.pow, ps = Math.sqrt, ms = 1e-8, hs = 1e-4, gs = ps(3), _s = 1 / 3, vs = gn(), ys = gn(), bs = gn();
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/animation/cubicEasing.js
function Ss(e) {
	var t = e && Cs.exec(e);
	if (t) {
		var n = t[1].split(","), r = +gt(n[0]), i = +gt(n[1]), a = +gt(n[2]), o = +gt(n[3]);
		if (isNaN(r + i + a + o)) return;
		var s = [];
		return function(e) {
			return e <= 0 ? 0 : e >= 1 ? 1 : es(0, r, a, 1, e, s) && To(0, i, o, 1, s[0]);
		};
	}
}
var Cs, ws = t((() => {
	xs(), q(), Cs = /cubic-bezier\(([0-9,\.e ]+)\)/;
})), Ts, Es = t((() => {
	So(), q(), ws(), Ts = function() {
		function e(e) {
			this._inited = !1, this._startTime = 0, this._pausedTime = 0, this._paused = !1, this._life = e.life || 1e3, this._delay = e.delay || 0, this.loop = e.loop || !1, this.onframe = e.onframe || Ct, this.ondestroy = e.ondestroy || Ct, this.onrestart = e.onrestart || Ct, e.easing && this.setEasing(e.easing);
		}
		return e.prototype.step = function(e, t) {
			if (this._inited || (this._startTime = e + this._delay, this._inited = !0), this._paused) this._pausedTime += t;
			else {
				var n = this._life, r = e - this._startTime - this._pausedTime, i = r / n;
				i < 0 && (i = 0), i = Math.min(i, 1);
				var a = this.easingFunc, o = a ? a(i) : i;
				if (this.onframe(o), i === 1) {
					if (this.loop) {
						var s = r % n;
						this._startTime = e - s, this._pausedTime = 0, this.onrestart();
					} else return !0;
				}
				return !1;
			}
		}, e.prototype.pause = function() {
			this._paused = !0;
		}, e.prototype.resume = function() {
			this._paused = !1;
		}, e.prototype.setEasing = function(e) {
			this.easing = e, this.easingFunc = V(e) ? e : xo[e] || Ss(e);
		}, e;
	}();
})), ec, tc, nc, rc = t((() => {
	ec = function(e) {
		this.value = e;
	}, tc = function() {
		function e() {
			this._len = 0;
		}
		return e.prototype.insert = function(e) {
			var t = new ec(e);
			return this.insertEntry(t), t;
		}, e.prototype.insertEntry = function(e) {
			this.head ? (this.tail.next = e, e.prev = this.tail, e.next = null, this.tail = e) : this.head = this.tail = e, this._len++;
		}, e.prototype.remove = function(e) {
			var t = e.prev, n = e.next;
			t ? t.next = n : this.head = n, n ? n.prev = t : this.tail = t, e.next = e.prev = null, this._len--;
		}, e.prototype.len = function() {
			return this._len;
		}, e.prototype.clear = function() {
			this.head = this.tail = null, this._len = 0;
		}, e;
	}(), nc = function() {
		function e(e) {
			this._list = new tc(), this._maxSize = 10, this._map = {}, this._maxSize = e;
		}
		return e.prototype.put = function(e, t) {
			var n = this._list, r = this._map, i = null;
			if (r[e] == null) {
				var a = n.len(), o = this._lastRemovedEntry;
				if (a >= this._maxSize && a > 0) {
					var s = n.head;
					n.remove(s), delete r[s.key], i = s.value, this._lastRemovedEntry = s;
				}
				o ? o.value = t : o = new ec(t), o.key = e, n.insertEntry(o), r[e] = o;
			}
			return i;
		}, e.prototype.get = function(e) {
			var t = this._map[e], n = this._list;
			if (t != null) return t !== n.tail && (n.remove(t), n.insertEntry(t)), t.value;
		}, e.prototype.clear = function() {
			this._list.clear(), this._map = {};
		}, e.prototype.len = function() {
			return this._list.len();
		}, e;
	}();
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/tool/color.js
function ic(e) {
	return (e = Math.round(e)) < 0 ? 0 : e > 255 ? 255 : e;
}
function ac(e) {
	return e < 0 ? 0 : e > 1 ? 1 : e;
}
function oc(e) {
	var t = e;
	return t.length && t.charAt(t.length - 1) === "%" ? ic(parseFloat(t) / 100 * 255) : ic(parseInt(t, 10));
}
function sc(e) {
	var t = e;
	return t.length && t.charAt(t.length - 1) === "%" ? ac(parseFloat(t) / 100) : ac(parseFloat(t));
}
function cc(e, t, n) {
	return n < 0 ? n += 1 : n > 1 && --n, n * 6 < 1 ? e + (t - e) * n * 6 : n * 2 < 1 ? t : n * 3 < 2 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function lc(e, t, n) {
	return e + (t - e) * n;
}
function uc(e, t, n, r, i) {
	return e[0] = t, e[1] = n, e[2] = r, e[3] = i, e;
}
function dc(e, t) {
	return e[0] = t[0], e[1] = t[1], e[2] = t[2], e[3] = t[3], e;
}
function fc(e, t) {
	wc && dc(wc, t), wc = Cc.put(e, wc || t.slice());
}
function pc(e, t) {
	if (e) {
		t = t || [];
		var n = Cc.get(e);
		if (n) return dc(t, n);
		e += "";
		var r = e.replace(/ /g, "").toLowerCase();
		if (r in Sc) return dc(t, Sc[r]), fc(e, t), t;
		var i = r.length;
		if (r.charAt(0) === "#") {
			if (i === 4 || i === 5) {
				var a = parseInt(r.slice(1, 4), 16);
				if (!(a >= 0 && a <= 4095)) {
					uc(t, 0, 0, 0, 1);
					return;
				}
				return uc(t, (a & 3840) >> 4 | (a & 3840) >> 8, a & 240 | (a & 240) >> 4, a & 15 | (a & 15) << 4, i === 5 ? parseInt(r.slice(4), 16) / 15 : 1), fc(e, t), t;
			}
			if (i === 7 || i === 9) {
				var a = parseInt(r.slice(1, 7), 16);
				if (!(a >= 0 && a <= 0xffffff)) {
					uc(t, 0, 0, 0, 1);
					return;
				}
				return uc(t, (a & 0xff0000) >> 16, (a & 65280) >> 8, a & 255, i === 9 ? parseInt(r.slice(7), 16) / 255 : 1), fc(e, t), t;
			}
		} else {
			var o = r.indexOf("("), s = r.indexOf(")");
			if (o !== -1 && s + 1 === i) {
				var c = r.substr(0, o), l = r.substr(o + 1, s - (o + 1)).split(","), u = 1;
				switch (c) {
					case "rgba":
						if (l.length !== 4) return l.length === 3 ? uc(t, +l[0], +l[1], +l[2], 1) : uc(t, 0, 0, 0, 1);
						u = sc(l.pop());
					case "rgb":
						if (l.length >= 3) return uc(t, oc(l[0]), oc(l[1]), oc(l[2]), l.length === 3 ? u : sc(l[3])), fc(e, t), t;
						uc(t, 0, 0, 0, 1);
						return;
					case "hsla":
						if (l.length !== 4) {
							uc(t, 0, 0, 0, 1);
							return;
						}
						return l[3] = sc(l[3]), mc(l, t), fc(e, t), t;
					case "hsl":
						if (l.length !== 3) {
							uc(t, 0, 0, 0, 1);
							return;
						}
						return mc(l, t), fc(e, t), t;
					default: return;
				}
			}
			uc(t, 0, 0, 0, 1);
		}
	}
}
function mc(e, t) {
	var n = (parseFloat(e[0]) % 360 + 360) % 360 / 360, r = sc(e[1]), i = sc(e[2]), a = i <= .5 ? i * (r + 1) : i + r - i * r, o = i * 2 - a;
	return t = t || [], uc(t, ic(cc(o, a, n + 1 / 3) * 255), ic(cc(o, a, n) * 255), ic(cc(o, a, n - 1 / 3) * 255), 1), e.length === 4 && (t[3] = e[3]), t;
}
function hc(e) {
	if (e) {
		var t = e[0] / 255, n = e[1] / 255, r = e[2] / 255, i = Math.min(t, n, r), a = Math.max(t, n, r), o = a - i, s = (a + i) / 2, c, l;
		if (o === 0) l = c = 0;
		else {
			l = s < .5 ? o / (a + i) : o / (2 - a - i);
			var u = ((a - t) / 6 + o / 2) / o, d = ((a - n) / 6 + o / 2) / o, f = ((a - r) / 6 + o / 2) / o;
			t === a ? c = f - d : n === a ? c = 1 / 3 + u - f : r === a && (c = 2 / 3 + d - u), c < 0 && (c += 1), c > 1 && --c;
		}
		var p = [
			c * 360,
			l,
			s
		];
		return e[3] != null && p.push(e[3]), p;
	}
}
function gc(e, t) {
	var n = pc(e);
	if (n) {
		for (var r = 0; r < 3; r++) t < 0 ? n[r] = n[r] * (1 - t) | 0 : n[r] = (255 - n[r]) * t + n[r] | 0, n[r] > 255 ? n[r] = 255 : n[r] < 0 && (n[r] = 0);
		return yc(n, n.length === 4 ? "rgba" : "rgb");
	}
}
function _c(e, t, n) {
	if (t && t.length && e >= 0 && e <= 1) {
		var r = e * (t.length - 1), i = Math.floor(r), a = Math.ceil(r), o = pc(t[i]), s = pc(t[a]), c = r - i, l = yc([
			ic(lc(o[0], s[0], c)),
			ic(lc(o[1], s[1], c)),
			ic(lc(o[2], s[2], c)),
			ac(lc(o[3], s[3], c))
		], "rgba");
		return n ? {
			color: l,
			leftIndex: i,
			rightIndex: a,
			value: r
		} : l;
	}
}
function vc(e, t, n, r) {
	var i = pc(e);
	if (e) return i = hc(i), t != null && (i[0] = function(e) {
		return (e = Math.round(e)) < 0 ? 0 : e > 360 ? 360 : e;
	}(V(t) ? t(i[0]) : t)), n != null && (i[1] = sc(V(n) ? n(i[1]) : n)), r != null && (i[2] = sc(V(r) ? r(i[2]) : r)), yc(mc(i), "rgba");
}
function yc(e, t) {
	if (e && e.length) {
		var n = e[0] + "," + e[1] + "," + e[2];
		return (t === "rgba" || t === "hsva" || t === "hsla") && (n += "," + e[3]), t + "(" + n + ")";
	}
}
function bc(e, t) {
	var n = pc(e);
	return n ? (.299 * n[0] + .587 * n[1] + .114 * n[2]) * n[3] / 255 + (1 - n[3]) * t : 0;
}
function xc(e) {
	if (H(e)) {
		var t = Tc.get(e);
		return t || (t = gc(e, -.1), Tc.put(e, t)), t;
	}
	if (lt(e)) {
		var n = L({}, e);
		return n.colorStops = z(e.colorStops, function(e) {
			return {
				offset: e.offset,
				color: gc(e.color, -.1)
			};
		}), n;
	}
	return e;
}
var Sc, Cc, wc, Tc, Ec = t((() => {
	rc(), q(), Sc = {
		transparent: [
			0,
			0,
			0,
			0
		],
		aliceblue: [
			240,
			248,
			255,
			1
		],
		antiquewhite: [
			250,
			235,
			215,
			1
		],
		aqua: [
			0,
			255,
			255,
			1
		],
		aquamarine: [
			127,
			255,
			212,
			1
		],
		azure: [
			240,
			255,
			255,
			1
		],
		beige: [
			245,
			245,
			220,
			1
		],
		bisque: [
			255,
			228,
			196,
			1
		],
		black: [
			0,
			0,
			0,
			1
		],
		blanchedalmond: [
			255,
			235,
			205,
			1
		],
		blue: [
			0,
			0,
			255,
			1
		],
		blueviolet: [
			138,
			43,
			226,
			1
		],
		brown: [
			165,
			42,
			42,
			1
		],
		burlywood: [
			222,
			184,
			135,
			1
		],
		cadetblue: [
			95,
			158,
			160,
			1
		],
		chartreuse: [
			127,
			255,
			0,
			1
		],
		chocolate: [
			210,
			105,
			30,
			1
		],
		coral: [
			255,
			127,
			80,
			1
		],
		cornflowerblue: [
			100,
			149,
			237,
			1
		],
		cornsilk: [
			255,
			248,
			220,
			1
		],
		crimson: [
			220,
			20,
			60,
			1
		],
		cyan: [
			0,
			255,
			255,
			1
		],
		darkblue: [
			0,
			0,
			139,
			1
		],
		darkcyan: [
			0,
			139,
			139,
			1
		],
		darkgoldenrod: [
			184,
			134,
			11,
			1
		],
		darkgray: [
			169,
			169,
			169,
			1
		],
		darkgreen: [
			0,
			100,
			0,
			1
		],
		darkgrey: [
			169,
			169,
			169,
			1
		],
		darkkhaki: [
			189,
			183,
			107,
			1
		],
		darkmagenta: [
			139,
			0,
			139,
			1
		],
		darkolivegreen: [
			85,
			107,
			47,
			1
		],
		darkorange: [
			255,
			140,
			0,
			1
		],
		darkorchid: [
			153,
			50,
			204,
			1
		],
		darkred: [
			139,
			0,
			0,
			1
		],
		darksalmon: [
			233,
			150,
			122,
			1
		],
		darkseagreen: [
			143,
			188,
			143,
			1
		],
		darkslateblue: [
			72,
			61,
			139,
			1
		],
		darkslategray: [
			47,
			79,
			79,
			1
		],
		darkslategrey: [
			47,
			79,
			79,
			1
		],
		darkturquoise: [
			0,
			206,
			209,
			1
		],
		darkviolet: [
			148,
			0,
			211,
			1
		],
		deeppink: [
			255,
			20,
			147,
			1
		],
		deepskyblue: [
			0,
			191,
			255,
			1
		],
		dimgray: [
			105,
			105,
			105,
			1
		],
		dimgrey: [
			105,
			105,
			105,
			1
		],
		dodgerblue: [
			30,
			144,
			255,
			1
		],
		firebrick: [
			178,
			34,
			34,
			1
		],
		floralwhite: [
			255,
			250,
			240,
			1
		],
		forestgreen: [
			34,
			139,
			34,
			1
		],
		fuchsia: [
			255,
			0,
			255,
			1
		],
		gainsboro: [
			220,
			220,
			220,
			1
		],
		ghostwhite: [
			248,
			248,
			255,
			1
		],
		gold: [
			255,
			215,
			0,
			1
		],
		goldenrod: [
			218,
			165,
			32,
			1
		],
		gray: [
			128,
			128,
			128,
			1
		],
		green: [
			0,
			128,
			0,
			1
		],
		greenyellow: [
			173,
			255,
			47,
			1
		],
		grey: [
			128,
			128,
			128,
			1
		],
		honeydew: [
			240,
			255,
			240,
			1
		],
		hotpink: [
			255,
			105,
			180,
			1
		],
		indianred: [
			205,
			92,
			92,
			1
		],
		indigo: [
			75,
			0,
			130,
			1
		],
		ivory: [
			255,
			255,
			240,
			1
		],
		khaki: [
			240,
			230,
			140,
			1
		],
		lavender: [
			230,
			230,
			250,
			1
		],
		lavenderblush: [
			255,
			240,
			245,
			1
		],
		lawngreen: [
			124,
			252,
			0,
			1
		],
		lemonchiffon: [
			255,
			250,
			205,
			1
		],
		lightblue: [
			173,
			216,
			230,
			1
		],
		lightcoral: [
			240,
			128,
			128,
			1
		],
		lightcyan: [
			224,
			255,
			255,
			1
		],
		lightgoldenrodyellow: [
			250,
			250,
			210,
			1
		],
		lightgray: [
			211,
			211,
			211,
			1
		],
		lightgreen: [
			144,
			238,
			144,
			1
		],
		lightgrey: [
			211,
			211,
			211,
			1
		],
		lightpink: [
			255,
			182,
			193,
			1
		],
		lightsalmon: [
			255,
			160,
			122,
			1
		],
		lightseagreen: [
			32,
			178,
			170,
			1
		],
		lightskyblue: [
			135,
			206,
			250,
			1
		],
		lightslategray: [
			119,
			136,
			153,
			1
		],
		lightslategrey: [
			119,
			136,
			153,
			1
		],
		lightsteelblue: [
			176,
			196,
			222,
			1
		],
		lightyellow: [
			255,
			255,
			224,
			1
		],
		lime: [
			0,
			255,
			0,
			1
		],
		limegreen: [
			50,
			205,
			50,
			1
		],
		linen: [
			250,
			240,
			230,
			1
		],
		magenta: [
			255,
			0,
			255,
			1
		],
		maroon: [
			128,
			0,
			0,
			1
		],
		mediumaquamarine: [
			102,
			205,
			170,
			1
		],
		mediumblue: [
			0,
			0,
			205,
			1
		],
		mediumorchid: [
			186,
			85,
			211,
			1
		],
		mediumpurple: [
			147,
			112,
			219,
			1
		],
		mediumseagreen: [
			60,
			179,
			113,
			1
		],
		mediumslateblue: [
			123,
			104,
			238,
			1
		],
		mediumspringgreen: [
			0,
			250,
			154,
			1
		],
		mediumturquoise: [
			72,
			209,
			204,
			1
		],
		mediumvioletred: [
			199,
			21,
			133,
			1
		],
		midnightblue: [
			25,
			25,
			112,
			1
		],
		mintcream: [
			245,
			255,
			250,
			1
		],
		mistyrose: [
			255,
			228,
			225,
			1
		],
		moccasin: [
			255,
			228,
			181,
			1
		],
		navajowhite: [
			255,
			222,
			173,
			1
		],
		navy: [
			0,
			0,
			128,
			1
		],
		oldlace: [
			253,
			245,
			230,
			1
		],
		olive: [
			128,
			128,
			0,
			1
		],
		olivedrab: [
			107,
			142,
			35,
			1
		],
		orange: [
			255,
			165,
			0,
			1
		],
		orangered: [
			255,
			69,
			0,
			1
		],
		orchid: [
			218,
			112,
			214,
			1
		],
		palegoldenrod: [
			238,
			232,
			170,
			1
		],
		palegreen: [
			152,
			251,
			152,
			1
		],
		paleturquoise: [
			175,
			238,
			238,
			1
		],
		palevioletred: [
			219,
			112,
			147,
			1
		],
		papayawhip: [
			255,
			239,
			213,
			1
		],
		peachpuff: [
			255,
			218,
			185,
			1
		],
		peru: [
			205,
			133,
			63,
			1
		],
		pink: [
			255,
			192,
			203,
			1
		],
		plum: [
			221,
			160,
			221,
			1
		],
		powderblue: [
			176,
			224,
			230,
			1
		],
		purple: [
			128,
			0,
			128,
			1
		],
		red: [
			255,
			0,
			0,
			1
		],
		rosybrown: [
			188,
			143,
			143,
			1
		],
		royalblue: [
			65,
			105,
			225,
			1
		],
		saddlebrown: [
			139,
			69,
			19,
			1
		],
		salmon: [
			250,
			128,
			114,
			1
		],
		sandybrown: [
			244,
			164,
			96,
			1
		],
		seagreen: [
			46,
			139,
			87,
			1
		],
		seashell: [
			255,
			245,
			238,
			1
		],
		sienna: [
			160,
			82,
			45,
			1
		],
		silver: [
			192,
			192,
			192,
			1
		],
		skyblue: [
			135,
			206,
			235,
			1
		],
		slateblue: [
			106,
			90,
			205,
			1
		],
		slategray: [
			112,
			128,
			144,
			1
		],
		slategrey: [
			112,
			128,
			144,
			1
		],
		snow: [
			255,
			250,
			250,
			1
		],
		springgreen: [
			0,
			255,
			127,
			1
		],
		steelblue: [
			70,
			130,
			180,
			1
		],
		tan: [
			210,
			180,
			140,
			1
		],
		teal: [
			0,
			128,
			128,
			1
		],
		thistle: [
			216,
			191,
			216,
			1
		],
		tomato: [
			255,
			99,
			71,
			1
		],
		turquoise: [
			64,
			224,
			208,
			1
		],
		violet: [
			238,
			130,
			238,
			1
		],
		wheat: [
			245,
			222,
			179,
			1
		],
		white: [
			255,
			255,
			255,
			1
		],
		whitesmoke: [
			245,
			245,
			245,
			1
		],
		yellow: [
			255,
			255,
			0,
			1
		],
		yellowgreen: [
			154,
			205,
			50,
			1
		]
	}, Cc = new nc(20), wc = null, Tc = new nc(100);
})), el = t((() => {
	typeof Buffer < "u" && Buffer.from;
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/animation/Animator.js
function tl(e, t, n) {
	return (t - e) * n + e;
}
function nl(e, t, n, r) {
	for (var i = t.length, a = 0; a < i; a++) e[a] = tl(t[a], n[a], r);
	return e;
}
function rl(e, t, n, r) {
	for (var i = t.length, a = i && t[0].length, o = 0; o < i; o++) {
		e[o] || (e[o] = []);
		for (var s = 0; s < a; s++) e[o][s] = tl(t[o][s], n[o][s], r);
	}
	return e;
}
function il(e, t, n, r) {
	for (var i = t.length, a = 0; a < i; a++) e[a] = t[a] + n[a] * r;
	return e;
}
function al(e, t, n, r) {
	for (var i = t.length, a = i && t[0].length, o = 0; o < i; o++) {
		e[o] || (e[o] = []);
		for (var s = 0; s < a; s++) e[o][s] = t[o][s] + n[o][s] * r;
	}
	return e;
}
function ol(e, t) {
	for (var n = e.length, r = t.length, i = n > r ? t : e, a = Math.min(n, r), o = i[a - 1] || {
		color: [
			0,
			0,
			0,
			0
		],
		offset: 0
	}, s = a; s < Math.max(n, r); s++) i.push({
		offset: o.offset,
		color: o.color.slice()
	});
}
function sl(e, t, n) {
	var r = e, i = t;
	if (r.push && i.push) {
		var a = r.length, o = i.length;
		if (a !== o) {
			if (a > o) r.length = o;
			else for (var s = a; s < o; s++) r.push(n === 1 ? i[s] : fl.call(i[s]));
		}
		for (var c = r[0] && r[0].length, s = 0; s < r.length; s++) if (n === 1) isNaN(r[s]) && (r[s] = i[s]);
		else for (var l = 0; l < c; l++) isNaN(r[s][l]) && (r[s][l] = i[s][l]);
	}
}
function cl(e) {
	if (we(e)) {
		var t = e.length;
		if (we(e[0])) {
			for (var n = [], r = 0; r < t; r++) n.push(fl.call(e[r]));
			return n;
		}
		return fl.call(e);
	}
	return e;
}
function ll(e) {
	return e[0] = Math.floor(e[0]) || 0, e[1] = Math.floor(e[1]) || 0, e[2] = Math.floor(e[2]) || 0, e[3] = e[3] == null ? 1 : e[3], "rgba(" + e.join(",") + ")";
}
function ul(e) {
	return e === _l || e === vl;
}
function dl(e) {
	return e === ml || e === hl;
}
var fl, pl, ml, hl, gl, _l, vl, yl, bl, xl, Sl, Cl = t((() => {
	Es(), Ec(), q(), So(), ws(), el(), fl = Array.prototype.slice, pl = 0, ml = 1, hl = 2, gl = 3, _l = 4, vl = 5, yl = 6, bl = [
		0,
		0,
		0,
		0
	], xl = function() {
		function e(e) {
			this.keyframes = [], this.discrete = !1, this._invalid = !1, this._needsSort = !1, this._lastFr = 0, this._lastFrP = 0, this.propName = e;
		}
		return e.prototype.isFinished = function() {
			return this._finished;
		}, e.prototype.setFinished = function() {
			this._finished = !0, this._additiveTrack && this._additiveTrack.setFinished();
		}, e.prototype.needsAnimate = function() {
			return this.keyframes.length >= 1;
		}, e.prototype.getAdditiveTrack = function() {
			return this._additiveTrack;
		}, e.prototype.addKeyframe = function(e, t, n) {
			this._needsSort = !0;
			var r = this.keyframes, i = r.length, a = !1, o = yl, s = t;
			if (we(t)) {
				var c = function(e) {
					return we(e && e[0]) ? 2 : 1;
				}(t);
				o = c, (c === 1 && !at(t[0]) || c === 2 && !at(t[0][0])) && (a = !0);
			} else if (at(t) && !ut(t)) o = pl;
			else if (H(t)) {
				if (!isNaN(+t)) o = pl;
				else {
					var l = pc(t);
					l && (s = l, o = gl);
				}
			} else if (lt(t)) {
				var u = L({}, s);
				u.colorStops = z(t.colorStops, function(e) {
					return {
						offset: e.offset,
						color: pc(e.color)
					};
				}), t.type === "linear" ? o = _l : t.type === "radial" && (o = vl), s = u;
			}
			i === 0 ? this.valType = o : (o !== this.valType || o === yl) && (a = !0), this.discrete = this.discrete || a;
			var d = {
				time: e,
				value: s,
				rawValue: t,
				percent: 0
			};
			return n && (d.easing = n, d.easingFunc = V(n) ? n : xo[n] || Ss(n)), r.push(d), d;
		}, e.prototype.prepare = function(e, t) {
			var n = this.keyframes;
			this._needsSort && n.sort(function(e, t) {
				return e.time - t.time;
			});
			for (var r = this.valType, i = n.length, a = n[i - 1], o = this.discrete, s = dl(r), c = ul(r), l = 0; l < i; l++) {
				var u = n[l], d = u.value, f = a.value;
				u.percent = u.time / e, o || (s && l !== i - 1 ? sl(d, f, r) : c && ol(d.colorStops, f.colorStops));
			}
			if (!o && r !== vl && t && this.needsAnimate() && t.needsAnimate() && r === t.valType && !t._finished) {
				this._additiveTrack = t;
				for (var p = n[0].value, l = 0; l < i; l++) r === pl ? n[l].additiveValue = n[l].value - p : r === gl ? n[l].additiveValue = il([], n[l].value, p, -1) : dl(r) && (n[l].additiveValue = r === ml ? il([], n[l].value, p, -1) : al([], n[l].value, p, -1));
			}
		}, e.prototype.step = function(e, t) {
			if (!this._finished) {
				this._additiveTrack && this._additiveTrack._finished && (this._additiveTrack = null);
				var n = this._additiveTrack != null, r = n ? "additiveValue" : "value", i = this.valType, a = this.keyframes, o = a.length, s = this.propName, c = i === gl, l, u = this._lastFr, d = Math.min, f, p;
				if (o === 1) f = p = a[0];
				else {
					if (t < 0) l = 0;
					else if (t < this._lastFrP) {
						for (l = d(u + 1, o - 1); l >= 0 && !(a[l].percent <= t); l--);
						l = d(l, o - 2);
					} else {
						for (l = u; l < o && !(a[l].percent > t); l++);
						l = d(l - 1, o - 2);
					}
					p = a[l + 1], f = a[l];
				}
				if (f && p) {
					this._lastFr = l, this._lastFrP = t;
					var m = p.percent - f.percent, h = m === 0 ? 1 : d((t - f.percent) / m, 1);
					p.easingFunc && (h = p.easingFunc(h));
					var g = n ? this._additiveValue : c ? bl : e[s];
					if ((dl(i) || c) && !g && (g = this._additiveValue = []), this.discrete) e[s] = h < 1 ? f.rawValue : p.rawValue;
					else if (dl(i)) i === ml ? nl(g, f[r], p[r], h) : rl(g, f[r], p[r], h);
					else if (ul(i)) {
						var _ = f[r], v = p[r], y = i === _l;
						e[s] = {
							type: y ? "linear" : "radial",
							x: tl(_.x, v.x, h),
							y: tl(_.y, v.y, h),
							colorStops: z(_.colorStops, function(e, t) {
								var n = v.colorStops[t];
								return {
									offset: tl(e.offset, n.offset, h),
									color: ll(nl([], e.color, n.color, h))
								};
							}),
							global: v.global
						}, y ? (e[s].x2 = tl(_.x2, v.x2, h), e[s].y2 = tl(_.y2, v.y2, h)) : e[s].r = tl(_.r, v.r, h);
					} else if (c) nl(g, f[r], p[r], h), n || (e[s] = ll(g));
					else {
						var b = tl(f[r], p[r], h);
						n ? this._additiveValue = b : e[s] = b;
					}
					n && this._addToTarget(e);
				}
			}
		}, e.prototype._addToTarget = function(e) {
			var t = this.valType, n = this.propName, r = this._additiveValue;
			t === pl ? e[n] = e[n] + r : t === gl ? (pc(e[n], bl), il(bl, bl, r, 1), e[n] = ll(bl)) : t === ml ? il(e[n], e[n], r, 1) : t === hl && al(e[n], e[n], r, 1);
		}, e;
	}(), Sl = function() {
		function e(e, t, n, r) {
			this._tracks = {}, this._trackKeys = [], this._maxTime = 0, this._started = 0, this._clip = null, this._target = e, this._loop = t, t && r ? _e("Can' use additive animation on looped animation.") : (this._additiveAnimators = r, this._allowDiscrete = n);
		}
		return e.prototype.getMaxTime = function() {
			return this._maxTime;
		}, e.prototype.getDelay = function() {
			return this._delay;
		}, e.prototype.getLoop = function() {
			return this._loop;
		}, e.prototype.getTarget = function() {
			return this._target;
		}, e.prototype.changeTarget = function(e) {
			this._target = e;
		}, e.prototype.when = function(e, t, n) {
			return this.whenWithKeys(e, t, tt(t), n);
		}, e.prototype.whenWithKeys = function(e, t, n, r) {
			for (var i = this._tracks, a = 0; a < n.length; a++) {
				var o = n[a], s = i[o];
				if (!s) {
					s = i[o] = new xl(o);
					var c = void 0, l = this._getAdditiveTrack(o);
					if (l) {
						var u = l.keyframes, d = u[u.length - 1];
						c = d && d.value, l.valType === gl && c && (c = ll(c));
					} else c = this._target[o];
					if (c == null) continue;
					e > 0 && s.addKeyframe(0, cl(c), r), this._trackKeys.push(o);
				}
				s.addKeyframe(e, cl(t[o]), r);
			}
			return this._maxTime = Math.max(this._maxTime, e), this;
		}, e.prototype.pause = function() {
			this._clip.pause(), this._paused = !0;
		}, e.prototype.resume = function() {
			this._clip.resume(), this._paused = !1;
		}, e.prototype.isPaused = function() {
			return !!this._paused;
		}, e.prototype.duration = function(e) {
			return this._maxTime = e, this._force = !0, this;
		}, e.prototype._doneCallback = function() {
			this._setTracksFinished(), this._clip = null;
			var e = this._doneCbs;
			if (e) for (var t = e.length, n = 0; n < t; n++) e[n].call(this);
		}, e.prototype._abortedCallback = function() {
			this._setTracksFinished();
			var e = this.animation, t = this._abortedCbs;
			if (e && e.removeClip(this._clip), this._clip = null, t) for (var n = 0; n < t.length; n++) t[n].call(this);
		}, e.prototype._setTracksFinished = function() {
			for (var e = this._tracks, t = this._trackKeys, n = 0; n < t.length; n++) e[t[n]].setFinished();
		}, e.prototype._getAdditiveTrack = function(e) {
			var t, n = this._additiveAnimators;
			if (n) for (var r = 0; r < n.length; r++) {
				var i = n[r].getTrack(e);
				i && (t = i);
			}
			return t;
		}, e.prototype.start = function(e) {
			if (!(this._started > 0)) {
				this._started = 1;
				for (var t = this, n = [], r = this._maxTime || 0, i = 0; i < this._trackKeys.length; i++) {
					var a = this._trackKeys[i], o = this._tracks[a], s = this._getAdditiveTrack(a), c = o.keyframes, l = c.length;
					if (o.prepare(r, s), o.needsAnimate()) {
						if (!this._allowDiscrete && o.discrete) {
							var u = c[l - 1];
							u && (t._target[o.propName] = u.rawValue), o.setFinished();
						} else n.push(o);
					}
				}
				if (n.length || this._force) {
					var d = new Ts({
						life: r,
						loop: this._loop,
						delay: this._delay || 0,
						onframe: function(e) {
							t._started = 2;
							var r = t._additiveAnimators;
							if (r) {
								for (var i = !1, a = 0; a < r.length; a++) if (r[a]._clip) {
									i = !0;
									break;
								}
								i || (t._additiveAnimators = null);
							}
							for (var a = 0; a < n.length; a++) n[a].step(t._target, e);
							var o = t._onframeCbs;
							if (o) for (var a = 0; a < o.length; a++) o[a](t._target, e);
						},
						ondestroy: function() {
							t._doneCallback();
						}
					});
					this._clip = d, this.animation && this.animation.addClip(d), e && d.setEasing(e);
				} else this._doneCallback();
				return this;
			}
		}, e.prototype.stop = function(e) {
			if (this._clip) {
				var t = this._clip;
				e && t.onframe(1), this._abortedCallback();
			}
		}, e.prototype.delay = function(e) {
			return this._delay = e, this;
		}, e.prototype.during = function(e) {
			return e && (this._onframeCbs || (this._onframeCbs = []), this._onframeCbs.push(e)), this;
		}, e.prototype.done = function(e) {
			return e && (this._doneCbs || (this._doneCbs = []), this._doneCbs.push(e)), this;
		}, e.prototype.aborted = function(e) {
			return e && (this._abortedCbs || (this._abortedCbs = []), this._abortedCbs.push(e)), this;
		}, e.prototype.getClip = function() {
			return this._clip;
		}, e.prototype.getTrack = function(e) {
			return this._tracks[e];
		}, e.prototype.getTracks = function() {
			var e = this;
			return z(this._trackKeys, function(t) {
				return e._tracks[t];
			});
		}, e.prototype.stopTracks = function(e, t) {
			if (!e.length || !this._clip) return !0;
			for (var n = this._tracks, r = this._trackKeys, i = 0; i < e.length; i++) {
				var a = n[e[i]];
				a && !a.isFinished() && (t ? a.step(this._target, 1) : this._started === 1 && a.step(this._target, 0), a.setFinished());
			}
			for (var o = !0, i = 0; i < r.length; i++) if (!n[r[i]].isFinished()) {
				o = !1;
				break;
			}
			return o && this._abortedCallback(), o;
		}, e.prototype.saveTo = function(e, t, n) {
			if (e) {
				t = t || this._trackKeys;
				for (var r = 0; r < t.length; r++) {
					var i = t[r], a = this._tracks[i];
					if (a && !a.isFinished()) {
						var o = a.keyframes, s = o[n ? 0 : o.length - 1];
						s && (e[i] = cl(s.rawValue));
					}
				}
			}
		}, e.prototype.__changeFinalValue = function(e, t) {
			t = t || tt(e);
			for (var n = 0; n < t.length; n++) {
				var r = t[n], i = this._tracks[r];
				if (i) {
					var a = i.keyframes;
					if (a.length > 1) {
						var o = a.pop();
						i.addKeyframe(o.time, e[r]), i.prepare(this._maxTime, i.getAdditiveTrack());
					}
				}
			}
		}, e;
	}();
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/animation/Animation.js
function wl() {
	return (/* @__PURE__ */ new Date()).getTime();
}
var Tl, El = t((() => {
	M(), cr(), bo(), Cl(), Tl = function(e) {
		j(t, e);
		function t(t) {
			var n = e.call(this) || this;
			return n._running = !1, n._time = 0, n._pausedTime = 0, n._pauseStart = 0, n._paused = !1, t = t || {}, n.stage = t.stage || {}, n;
		}
		return t.prototype.addClip = function(e) {
			e.animation && this.removeClip(e), this._head ? (this._tail.next = e, e.prev = this._tail, e.next = null, this._tail = e) : this._head = this._tail = e, e.animation = this;
		}, t.prototype.addAnimator = function(e) {
			e.animation = this;
			var t = e.getClip();
			t && this.addClip(t);
		}, t.prototype.removeClip = function(e) {
			if (e.animation) {
				var t = e.prev, n = e.next;
				t ? t.next = n : this._head = n, n ? n.prev = t : this._tail = t, e.next = e.prev = e.animation = null;
			}
		}, t.prototype.removeAnimator = function(e) {
			var t = e.getClip();
			t && this.removeClip(t), e.animation = null;
		}, t.prototype.update = function(e) {
			for (var t = wl() - this._pausedTime, n = t - this._time, r = this._head; r;) {
				var i = r.next;
				r.step(t, n) && (r.ondestroy(), this.removeClip(r)), r = i;
			}
			this._time = t, e || (this.trigger("frame", n), this.stage.update && this.stage.update());
		}, t.prototype._startLoop = function() {
			var e = this;
			this._running = !0;
			function t() {
				e._running && (yo(t), !e._paused && e.update());
			}
			yo(t);
		}, t.prototype.start = function() {
			this._running || (this._time = wl(), this._pausedTime = 0, this._startLoop());
		}, t.prototype.stop = function() {
			this._running = !1;
		}, t.prototype.pause = function() {
			this._paused || (this._pauseStart = wl(), this._paused = !0);
		}, t.prototype.resume = function() {
			this._paused && (this._pausedTime += wl() - this._pauseStart, this._paused = !1);
		}, t.prototype.clear = function() {
			for (var e = this._head; e;) {
				var t = e.next;
				e.prev = e.next = e.animation = null, e = t;
			}
			this._head = this._tail = null;
		}, t.prototype.isFinished = function() {
			return this._head == null;
		}, t.prototype.animate = function(e, t) {
			t = t || {}, this.start();
			var n = new Sl(e, t.loop);
			return this.addAnimator(n), n;
		}, t;
	}(sr);
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/dom/HandlerProxy.js
function eu(e) {
	var t = e.pointerType;
	return t === "pen" || t === "touch";
}
function tu(e) {
	e && (e.zrByTouch = !0);
}
function nu(e, t) {
	for (var n = t, r = !1; n && n.nodeType !== 9 && !(r = n.domBelongToZr || n !== t && n === e.painterRoot);) n = n.parentNode;
	return r;
}
function ru(e, t) {
	var n = t.domHandlers;
	N.pointerEventsSupported ? R(lu.pointer, function(r) {
		au(t, r, function(t) {
			n[r].call(e, t);
		});
	}) : (N.touchEventsSupported && R(lu.touch, function(r) {
		au(t, r, function(i) {
			n[r].call(e, i), function(e) {
				e.touching = !0, e.touchTimer != null && (clearTimeout(e.touchTimer), e.touchTimer = null), e.touchTimer = setTimeout(function() {
					e.touching = !1, e.touchTimer = null;
				}, 700);
			}(t);
		});
	}), R(lu.mouse, function(r) {
		au(t, r, function(i) {
			i = Er(i), t.touching || n[r].call(e, i);
		});
	}));
}
function iu(e, t) {
	N.pointerEventsSupported ? R(uu.pointer, n) : N.touchEventsSupported || R(uu.mouse, n);
	function n(n) {
		au(t, n, function(r) {
			r = Er(r), nu(e, r.target) || (r = function(e, t) {
				return ei(e.dom, new fu(e, t), !0);
			}(e, r), t.domHandlers[n].call(e, r));
		}, { capture: !0 });
	}
}
function au(e, t, n, r) {
	e.mounted[t] = n, e.listenerOpts[t] = r, function(e, t, n, r) {
		e.addEventListener(t, n, r);
	}(e.domTarget, t, n, r);
}
function ou(e) {
	var t = e.mounted;
	for (var n in t) t.hasOwnProperty(n) && ni(e.domTarget, n, t[n], e.listenerOpts[n]);
	e.mounted = {};
}
var su, cu, lu, uu, du, fu, pu, mu, hu, gu, _u = t((() => {
	M(), ci(), q(), cr(), ce(), su = 300, cu = N.domSupported, lu = (function() {
		var e = [
			"click",
			"dblclick",
			"mousewheel",
			"wheel",
			"mouseout",
			"mouseup",
			"mousedown",
			"mousemove",
			"contextmenu"
		], t = [
			"touchstart",
			"touchend",
			"touchmove"
		], n = {
			pointerdown: 1,
			pointerup: 1,
			pointermove: 1,
			pointerout: 1
		};
		return {
			mouse: e,
			touch: t,
			pointer: z(e, function(e) {
				var t = e.replace("mouse", "pointer");
				return n.hasOwnProperty(t) ? t : e;
			})
		};
	})(), uu = {
		mouse: ["mousemove", "mouseup"],
		pointer: ["pointermove", "pointerup"]
	}, du = !1, fu = function(e, t) {
		this.stopPropagation = Ct, this.stopImmediatePropagation = Ct, this.preventDefault = Ct, this.type = t.type, this.target = this.currentTarget = e.dom, this.pointerType = t.pointerType, this.clientX = t.clientX, this.clientY = t.clientY;
	}, pu = {
		mousedown: function(e) {
			e = ei(this.dom, e), this.__mayPointerCapture = [e.zrX, e.zrY], this.trigger("mousedown", e);
		},
		mousemove: function(e) {
			e = ei(this.dom, e);
			var t = this.__mayPointerCapture;
			t && (e.zrX !== t[0] || e.zrY !== t[1]) && this.__togglePointerCapture(!0), this.trigger("mousemove", e);
		},
		mouseup: function(e) {
			e = ei(this.dom, e), this.__togglePointerCapture(!1), this.trigger("mouseup", e);
		},
		mouseout: function(e) {
			e = ei(this.dom, e);
			var t = e.toElement || e.relatedTarget;
			nu(this, t) || (this.__pointerCapturing && (e.zrEventControl = "no_globalout"), this.trigger("mouseout", e));
		},
		wheel: function(e) {
			du = !0, e = ei(this.dom, e), this.trigger("mousewheel", e);
		},
		mousewheel: function(e) {
			du || (e = ei(this.dom, e), this.trigger("mousewheel", e));
		},
		touchstart: function(e) {
			e = ei(this.dom, e), tu(e), this.__lastTouchMoment = /* @__PURE__ */ new Date(), this.handler.processGesture(e, "start"), pu.mousemove.call(this, e), pu.mousedown.call(this, e);
		},
		touchmove: function(e) {
			e = ei(this.dom, e), tu(e), this.handler.processGesture(e, "change"), pu.mousemove.call(this, e);
		},
		touchend: function(e) {
			e = ei(this.dom, e), tu(e), this.handler.processGesture(e, "end"), pu.mouseup.call(this, e), +/* @__PURE__ */ new Date() - this.__lastTouchMoment < su && pu.click.call(this, e);
		},
		pointerdown: function(e) {
			pu.mousedown.call(this, e);
		},
		pointermove: function(e) {
			eu(e) || pu.mousemove.call(this, e);
		},
		pointerup: function(e) {
			pu.mouseup.call(this, e);
		},
		pointerout: function(e) {
			eu(e) || pu.mouseout.call(this, e);
		}
	}, R([
		"click",
		"dblclick",
		"contextmenu"
	], function(e) {
		pu[e] = function(t) {
			t = ei(this.dom, t), this.trigger(e, t);
		};
	}), mu = {
		pointermove: function(e) {
			eu(e) || mu.mousemove.call(this, e);
		},
		pointerup: function(e) {
			mu.mouseup.call(this, e);
		},
		mousemove: function(e) {
			this.trigger("mousemove", e);
		},
		mouseup: function(e) {
			var t = this.__pointerCapturing;
			this.__togglePointerCapture(!1), this.trigger("mouseup", e), t && (e.zrEventControl = "only_globalout", this.trigger("mouseout", e));
		}
	}, hu = function(e, t) {
		this.mounted = {}, this.listenerOpts = {}, this.touching = !1, this.domTarget = e, this.domHandlers = t;
	}, gu = function(e) {
		j(t, e);
		function t(t, n) {
			var r = e.call(this) || this;
			return r.__pointerCapturing = !1, r.dom = t, r.painterRoot = n, r._localHandlerScope = new hu(t, pu), cu && (r._globalHandlerScope = new hu(document, mu)), ru(r, r._localHandlerScope), r;
		}
		return t.prototype.dispose = function() {
			ou(this._localHandlerScope), cu && ou(this._globalHandlerScope);
		}, t.prototype.setCursor = function(e) {
			this.dom.style && (this.dom.style.cursor = e || "default");
		}, t.prototype.__togglePointerCapture = function(e) {
			if (this.__mayPointerCapture = null, cu && +this.__pointerCapturing ^ e) {
				this.__pointerCapturing = e;
				var t = this._globalHandlerScope;
				e ? iu(this, t) : ou(t);
			}
		}, t;
	}(sr);
})), vu, yu, bu, xu, Su, Cu, wu = t((() => {
	ce(), vu = 1, N.hasGlobalWindow && (vu = Math.max(window.devicePixelRatio || window.screen && window.screen.deviceXDPI / window.screen.logicalXDPI || 1, 1)), yu = vu, bu = .4, xu = "#333", Su = "#ccc", Cu = "#eee";
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/core/Transformable.js
function Tu(e) {
	return e > td || e < -td;
}
function Eu(e, t) {
	return ye(e, t, cd);
}
var ed, td, nd, rd, id, ad, od, sd, cd, ld = t((() => {
	q(), rr(), ed = mi, td = 5e-5, nd = [], rd = [], id = pi(), ad = Math.abs, od = function() {
		function e() {}
		return e.prototype.getLocalTransform = function(e) {
			return sd(this, e);
		}, e.prototype.setPosition = function(e) {
			this.x = e[0], this.y = e[1];
		}, e.prototype.setScale = function(e) {
			this.scaleX = e[0], this.scaleY = e[1];
		}, e.prototype.setSkew = function(e) {
			this.skewX = e[0], this.skewY = e[1];
		}, e.prototype.setOrigin = function(e) {
			this.originX = e[0], this.originY = e[1];
		}, e.prototype.needLocalTransform = function() {
			return Tu(this.rotation) || Tu(this.x) || Tu(this.y) || Tu(this.scaleX - 1) || Tu(this.scaleY - 1) || Tu(this.skewX) || Tu(this.skewY);
		}, e.prototype.updateTransform = function() {
			var e = this.parent && this.parent.transform, t = this.needLocalTransform(), n = this.transform;
			t || e ? (n = n || pi(), t ? this.getLocalTransform(n) : ed(n), e && (t ? gi(n, e, n) : hi(n, e)), this.transform = n, this._resolveGlobalScaleRatio(n), this.invTransform = this.invTransform || pi(), bi(this.invTransform, n)) : n && (ed(n), this.invTransform = null);
		}, e.prototype._resolveGlobalScaleRatio = function(e) {
			var t = this.globalScaleRatio;
			if (t != null && t !== 1) {
				this.getGlobalScale(nd);
				var n = nd[0] < 0 ? -1 : 1, r = nd[1] < 0 ? -1 : 1, i = ((nd[0] - n) * t + n) / nd[0] || 0, a = ((nd[1] - r) * t + r) / nd[1] || 0;
				e[0] *= i, e[1] *= i, e[2] *= a, e[3] *= a;
			}
		}, e.prototype.getComputedTransform = function() {
			for (var e = this, t = []; e;) t.push(e), e = e.parent;
			for (; e = t.pop();) e.updateTransform();
			return this.transform;
		}, e.prototype.setLocalTransform = function(e) {
			if (e) {
				var t = e[0] * e[0] + e[1] * e[1], n = e[2] * e[2] + e[3] * e[3], r = Math.atan2(e[1], e[0]), i = Math.PI / 2 + r - Math.atan2(e[3], e[2]);
				n = Math.sqrt(n) * Math.cos(i), t = Math.sqrt(t), this.skewX = i, this.skewY = 0, this.rotation = -r, this.x = +e[4], this.y = +e[5], this.scaleX = t, this.scaleY = n, this.originX = 0, this.originY = 0;
			}
		}, e.prototype.decomposeTransform = function() {
			if (this.transform) {
				var e = this.parent, t = this.transform;
				e && e.transform && (e.invTransform = e.invTransform || pi(), gi(rd, e.invTransform, t), t = rd);
				var n = this.originX, r = this.originY;
				(n || r) && (id[4] = n, id[5] = r, gi(rd, t, id), rd[4] -= n, rd[5] -= r, t = rd), this.setLocalTransform(t);
			}
		}, e.prototype.getGlobalScale = function(e) {
			var t = this.transform;
			return e = e || [], t ? (e[0] = Math.sqrt(t[0] * t[0] + t[1] * t[1]), e[1] = Math.sqrt(t[2] * t[2] + t[3] * t[3]), t[0] < 0 && (e[0] = -e[0]), t[3] < 0 && (e[1] = -e[1]), e) : (e[0] = 1, e[1] = 1, e);
		}, e.prototype.transformCoordToLocal = function(e, t) {
			var n = [e, t], r = this.invTransform;
			return r && Tn(n, n, r), n;
		}, e.prototype.transformCoordToGlobal = function(e, t) {
			var n = [e, t], r = this.transform;
			return r && Tn(n, n, r), n;
		}, e.prototype.getLineScale = function() {
			var e = this.transform;
			return e && ad(e[0] - 1) > 1e-10 && ad(e[3] - 1) > 1e-10 ? Math.sqrt(ad(e[0] * e[3] - e[2] * e[1])) : 1;
		}, e.prototype.copyTransform = function(e) {
			Eu(this, e);
		}, e.getLocalTransform = function(e, t) {
			t = t || [];
			var n = e.originX || 0, r = e.originY || 0, i = e.scaleX, a = e.scaleY, o = e.anchorX, s = e.anchorY, c = e.rotation || 0, l = e.x, u = e.y, d = e.skewX ? Math.tan(e.skewX) : 0, f = e.skewY ? Math.tan(-e.skewY) : 0;
			if (n || r || o || s) {
				var p = n + o, m = r + s;
				t[4] = -p * i - d * m * a, t[5] = -m * a - f * p * i;
			} else t[4] = t[5] = 0;
			return t[0] = i, t[3] = a, t[1] = f * i, t[2] = d * a, c && vi(t, t, c), t[4] += n + l, t[5] += r + u, t;
		}, e.initDefaultProps = (function() {
			var t = e.prototype;
			t.scaleX = t.scaleY = t.globalScaleRatio = 1, t.x = t.y = t.originX = t.originY = t.skewX = t.skewY = t.rotation = t.anchorX = t.anchorY = 0;
		})(), e;
	}(), sd = od.getLocalTransform, cd = [
		"x",
		"y",
		"originX",
		"originY",
		"anchorX",
		"anchorY",
		"rotation",
		"scaleX",
		"scaleY",
		"skewX",
		"skewY"
	];
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/contain/text.js
function ud(e) {
	xd || (xd = new nc(100)), e = e || "12px sans-serif";
	var t = xd.get(e);
	return t || (t = {
		font: e,
		strWidthCache: new nc(500),
		asciiWidthMap: null,
		asciiWidthMapTried: !1,
		stWideCharWidth: me.measureText("国", e).width,
		asciiCharWidth: me.measureText("a", e).width
	}, xd.put(e, t)), t;
}
function dd(e) {
	if (!(Sd >= Cd)) {
		e = e || "12px sans-serif";
		for (var t = [], n = +/* @__PURE__ */ new Date(), r = 0; r <= 127; r++) t[r] = me.measureText(String.fromCharCode(r), e).width;
		var i = +/* @__PURE__ */ new Date() - n;
		return i > 16 ? Sd = Cd : i > 2 && Sd++, t;
	}
}
function fd(e, t) {
	return e.asciiWidthMapTried || (e.asciiWidthMap = dd(e.font), e.asciiWidthMapTried = !0), 0 <= t && t <= 127 ? e.asciiWidthMap == null ? e.asciiCharWidth : e.asciiWidthMap[t] : e.stWideCharWidth;
}
function pd(e, t) {
	var n = e.strWidthCache, r = n.get(t);
	return r ?? (r = me.measureText(t, e.font).width, n.put(t, r)), r;
}
function md(e, t, n, r) {
	var i = pd(ud(t), e), a = vd(t), o = gd(0, i, n), s = _d(0, a, r);
	return new Y(o, s, i, a);
}
function hd(e, t, n, r) {
	var i = ((e || "") + "").split("\n");
	if (i.length === 1) return md(i[0], t, n, r);
	for (var a = new Y(0, 0, 0, 0), o = 0; o < i.length; o++) {
		var s = md(i[o], t, n, r);
		o === 0 ? a.copy(s) : a.union(s);
	}
	return a;
}
function gd(e, t, n, r) {
	return n === "right" ? r ? e += t : e -= t : n === "center" && (r ? e += t / 2 : e -= t / 2), e;
}
function _d(e, t, n, r) {
	return n === "middle" ? r ? e += t / 2 : e -= t / 2 : n === "bottom" && (r ? e += t : e -= t), e;
}
function vd(e) {
	return ud(e).stWideCharWidth;
}
function yd(e, t) {
	return typeof e == "string" ? e.lastIndexOf("%") >= 0 ? parseFloat(e) / 100 * t : parseFloat(e) : e;
}
function bd(e, t, n) {
	var r = t.position || "inside", i = t.distance == null ? 5 : t.distance, a = n.height, o = n.width, s = a / 2, c = n.x, l = n.y, u = "left", d = "top";
	if (r instanceof Array) c += yd(r[0], n.width), l += yd(r[1], n.height), d = u = null;
	else switch (r) {
		case "left":
			c -= i, l += s, u = "right", d = "middle";
			break;
		case "right":
			c += i + o, l += s, d = "middle";
			break;
		case "top":
			c += o / 2, l -= i, u = "center", d = "bottom";
			break;
		case "bottom":
			c += o / 2, l += a + i, u = "center";
			break;
		case "inside":
			c += o / 2, l += s, u = "center", d = "middle";
			break;
		case "insideLeft":
			c += i, l += s, d = "middle";
			break;
		case "insideRight":
			c += o - i, l += s, u = "right", d = "middle";
			break;
		case "insideTop":
			c += o / 2, l += i, u = "center";
			break;
		case "insideBottom":
			c += o / 2, l += a - i, u = "center", d = "bottom";
			break;
		case "insideTopLeft":
			c += i, l += i;
			break;
		case "insideTopRight":
			c += o - i, l += i, u = "right";
			break;
		case "insideBottomLeft":
			c += i, l += a - i, d = "bottom";
			break;
		case "insideBottomRight": c += o - i, l += a - i, u = "right", d = "bottom";
	}
	return e = e || {}, e.x = c, e.y = l, e.align = u, e.verticalAlign = d, e;
}
var xd, Sd, Cd, wd = t((() => {
	ga(), rc(), he(), Sd = 0, Cd = 5;
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/Element.js
function Td(e, t, n, r, i) {
	n = n || {};
	var a = [];
	nf(e, "", e, t, n, r, a, i);
	var o = a.length, s = !1, c = n.done, l = n.aborted, u = function() {
		s = !0, --o <= 0 && (s ? c && c() : l && l());
	}, d = function() {
		--o <= 0 && (s ? c && c() : l && l());
	};
	o || c && c(), a.length > 0 && n.during && a[0].during(function(e, t) {
		n.during(t);
	});
	for (var f = 0; f < a.length; f++) {
		var p = a[f];
		u && p.done(u), d && p.aborted(d), n.force && p.duration(n.duration), p.start(n.easing);
	}
	return a;
}
function Ed(e, t, n) {
	for (var r = 0; r < n; r++) e[r] = t[r];
}
function ef(e, t, n) {
	if (we(t[n])) {
		if (we(e[n]) || (e[n] = []), st(t[n])) {
			var r = t[n].length;
			e[n].length !== r && (e[n] = new t[n].constructor(r), Ed(e[n], t[n], r));
		} else {
			var i = t[n], a = e[n], o = i.length;
			if (function(e) {
				return we(e[0]);
			}(i)) for (var s = i[0].length, c = 0; c < o; c++) a[c] ? Ed(a[c], i[c], s) : a[c] = Array.prototype.slice.call(i[c]);
			else Ed(a, i, o);
			a.length = i.length;
		}
	} else e[n] = t[n];
}
function tf(e, t) {
	var n = e.length;
	if (n !== t.length) return !1;
	for (var r = 0; r < n; r++) if (e[r] !== t[r]) return !1;
	return !0;
}
function nf(e, t, n, r, i, a, o, s) {
	for (var c = tt(r), l = i.duration, u = i.delay, d = i.additive, f = i.setToFinal, p = !U(a), m = e.animators, h = [], g = 0; g < c.length; g++) {
		var _ = c[g], v = r[_];
		if (v != null && n[_] != null && (p || a[_])) {
			if (U(v) && !we(v) && !lt(v)) {
				if (t) {
					s || (n[_] = v, e.updateDuringAnimation(t));
					continue;
				}
				nf(e, _, n[_], v, i, a && a[_], o, s);
			} else h.push(_);
		} else s || (n[_] = v, e.updateDuringAnimation(t), h.push(_));
	}
	var y = h.length;
	if (!d && y) for (var b = 0; b < m.length; b++) {
		var x = m[b];
		if (x.targetName === t && x.stopTracks(h)) {
			var S = xe(m, x);
			m.splice(S, 1);
		}
	}
	if (i.force || (h = Ee(h, function(e) {
		return !function(e, t) {
			return e === t || we(e) && we(t) && tf(e, t);
		}(r[e], n[e]);
	}), y = h.length), y > 0 || i.force && !o.length) {
		var C = void 0, w = void 0, T = void 0;
		if (s) {
			w = {}, f && (C = {});
			for (var b = 0; b < y; b++) {
				var _ = h[b];
				w[_] = n[_], f ? C[_] = r[_] : n[_] = r[_];
			}
		} else if (f) {
			T = {};
			for (var b = 0; b < y; b++) {
				var _ = h[b];
				T[_] = cl(n[_]), ef(n, r, _);
			}
		}
		var x = new Sl(n, !1, !1, d ? Ee(m, function(e) {
			return e.targetName === t;
		}) : null);
		x.targetName = t, i.scope && (x.scope = i.scope), f && C && x.whenWithKeys(0, C, h), T && x.whenWithKeys(0, T, h), x.whenWithKeys(l ?? 500, s ? w : r, h).delay(u || 0), e.addAnimator(x, t), o.push(x);
	}
}
function rf(e, t, n, r) {
	return !(n && n.hoverLayer || r) || af(e) || t && af(t) ? 0 : 1;
}
function af(e) {
	return e.type === "text" || e.type === "tspan";
}
function of(e, t, n) {
	return !t && !e.__inHover && n && n.duration > 0;
}
var sf, cf, lf, uf, df, ff, pf, mf = t((() => {
	ld(), Cl(), ga(), cr(), wd(), q(), wu(), Ec(), po(), sf = "__zr_normal__", cf = cd.concat(["ignore"]), lf = Te(cd, function(e, t) {
		return e[t] = !0, e;
	}, { ignore: !1 }), uf = {}, df = new Y(0, 0, 0, 0), ff = [], pf = function() {
		function e(e) {
			this.id = ge(), this.animators = [], this.currentStates = [], this.states = {}, this._init(e);
		}
		return e.prototype._init = function(e) {
			this.attr(e);
		}, e.prototype.drift = function(e, t, n) {
			switch (this.draggable) {
				case "horizontal":
					t = 0;
					break;
				case "vertical": e = 0;
			}
			var r = this.transform;
			r || (r = this.transform = [
				1,
				0,
				0,
				1,
				0,
				0
			]), r[4] += e, r[5] += t, this.decomposeTransform(), this.markRedraw();
		}, e.prototype.beforeUpdate = function() {}, e.prototype.afterUpdate = function() {}, e.prototype.update = function() {
			this.updateTransform(), this.__dirty && this.updateInnerText();
		}, e.prototype.updateInnerText = function(e) {
			var t = this._textContent;
			if (t && (!t.ignore || e)) {
				this.textConfig || (this.textConfig = {});
				var n = this.textConfig, r = n.local, i = t.innerTransformable, a = void 0, o = void 0, s = !1;
				i.parent = r ? this : null;
				var c = !1;
				i.copyTransform(t);
				var l = n.position != null, u = n.autoOverflowArea, d = void 0;
				if ((u || l) && (d = df, n.layoutRect ? d.copy(n.layoutRect) : d.copy(this.getBoundingRect()), r || d.applyTransform(this.transform)), l) {
					this.calculateTextPosition ? this.calculateTextPosition(uf, n, d) : bd(uf, n, d), i.x = uf.x, i.y = uf.y, a = uf.align, o = uf.verticalAlign;
					var f = n.origin;
					if (f && n.rotation != null) {
						var p = void 0, m = void 0;
						f === "center" ? (p = d.width * .5, m = d.height * .5) : (p = yd(f[0], d.width), m = yd(f[1], d.height)), c = !0, i.originX = -i.x + p + (r ? 0 : d.x), i.originY = -i.y + m + (r ? 0 : d.y);
					}
				}
				n.rotation != null && (i.rotation = n.rotation);
				var h = n.offset;
				h && (i.x += h[0], i.y += h[1], c || (i.originX = -h[0], i.originY = -h[1]));
				var g = this._innerTextDefaultStyle || (this._innerTextDefaultStyle = {});
				if (u) {
					var _ = g.overflowRect = g.overflowRect || new Y(0, 0, 0, 0);
					i.getLocalTransform(ff), bi(ff, ff), Y.copy(_, d), _.applyTransform(ff);
				} else g.overflowRect = null;
				var v = n.inside == null ? typeof n.position == "string" && n.position.indexOf("inside") >= 0 : n.inside, y = void 0, b = void 0, x = void 0;
				v && this.canBeInsideText() ? (y = n.insideFill, b = n.insideStroke, (y == null || y === "auto") && (y = this.getInsideTextFill()), (b == null || b === "auto") && (b = this.getInsideTextStroke(y), x = !0)) : (y = n.outsideFill, b = n.outsideStroke, (y == null || y === "auto") && (y = this.getOutsideFill()), (b == null || b === "auto") && (b = this.getOutsideStroke(y), x = !0)), ((y = y || "#000") !== g.fill || b !== g.stroke || x !== g.autoStroke || a !== g.align || o !== g.verticalAlign) && (s = !0, g.fill = y, g.stroke = b, g.autoStroke = x, g.align = a, g.verticalAlign = o, t.setDefaultTextStyle(g)), t.__dirty |= 1, s && t.dirtyStyle(!0);
			}
		}, e.prototype.canBeInsideText = function() {
			return !0;
		}, e.prototype.getInsideTextFill = function() {
			return "#fff";
		}, e.prototype.getInsideTextStroke = function(e) {
			return "#000";
		}, e.prototype.getOutsideFill = function() {
			return this.__zr && this.__zr.isDarkMode() ? Su : xu;
		}, e.prototype.getOutsideStroke = function(e) {
			var t = this.__zr && this.__zr.getBackgroundColor(), n = typeof t == "string" && pc(t);
			n || (n = [
				255,
				255,
				255,
				1
			]);
			for (var r = n[3], i = this.__zr.isDarkMode(), a = 0; a < 3; a++) n[a] = n[a] * r + (i ? 0 : 255) * (1 - r);
			return n[3] = 1, yc(n, "rgba");
		}, e.prototype.traverse = function(e, t) {}, e.prototype.attrKV = function(e, t) {
			e === "textConfig" ? this.setTextConfig(t) : e === "textContent" ? this.setTextContent(t) : e === "clipPath" ? this.setClipPath(t) : e === "extra" ? (this.extra = this.extra || {}, L(this.extra, t)) : this[e] = t;
		}, e.prototype.hide = function() {
			this.ignore = !0, this.markRedraw();
		}, e.prototype.show = function() {
			this.ignore = !1, this.markRedraw();
		}, e.prototype.attr = function(e, t) {
			if (typeof e == "string") this.attrKV(e, t);
			else if (U(e)) for (var n = tt(e), r = 0; r < n.length; r++) {
				var i = n[r];
				this.attrKV(i, e[i]);
			}
			return this.markRedraw(), this;
		}, e.prototype.saveCurrentToNormalState = function(e) {
			this._innerSaveToNormal(e);
			for (var t = this._normalState, n = 0; n < this.animators.length; n++) {
				var r = this.animators[n], i = r.__fromStateTransition;
				if (!(r.getLoop() || i && i !== "__zr_normal__")) {
					var a = r.targetName, o = a ? t[a] : t;
					r.saveTo(o);
				}
			}
		}, e.prototype._innerSaveToNormal = function(e) {
			var t = this._normalState;
			t || (t = this._normalState = {}), e.textConfig && !t.textConfig && (t.textConfig = this.textConfig), this._savePrimaryToNormal(e, t, cf);
		}, e.prototype._savePrimaryToNormal = function(e, t, n) {
			for (var r = 0; r < n.length; r++) {
				var i = n[r];
				e[i] != null && !(i in t) && (t[i] = this[i]);
			}
		}, e.prototype.hasState = function() {
			return this.currentStates.length > 0;
		}, e.prototype.getState = function(e) {
			return this.states[e];
		}, e.prototype.ensureState = function(e) {
			var t = this.states;
			return t[e] || (t[e] = {}), t[e];
		}, e.prototype.clearStates = function(e) {
			this.useState(sf, !1, e);
		}, e.prototype.useState = function(e, t, n, r) {
			var i = e === sf;
			if (this.hasState() || !i) {
				var a = this.currentStates, o = this.stateTransition;
				if (!(xe(a, e) >= 0 && (t || a.length === 1))) {
					var s;
					if (this.stateProxy && !i && (s = this.stateProxy(e)), s || (s = this.states && this.states[e]), !s && !i) _e("State " + e + " not exists.");
					else {
						i || this.saveCurrentToNormalState(s);
						var c = this._textContent, l = rf(this, c, s, r);
						l && !this.__inHover && (this.__inHover = l), this._applyStateObj(e, s, this._normalState, t, of(this, n, o), o);
						var u = this._textGuide;
						return c && c.useState(e, t, n, !!l), u && u.useState(e, t, n, !!l), i ? (this.currentStates = [], this._normalState = {}) : t ? this.currentStates.push(e) : this.currentStates = [e], this._updateAnimationTargets(), this.markRedraw(), !l && this.__inHover && (this.__inHover = 0, this.__dirty &= -2), s;
					}
				}
			}
		}, e.prototype.useStates = function(e, t, n) {
			if (!e.length) this.clearStates();
			else {
				var r = [], i = this.currentStates, a = e.length, o = a === i.length;
				if (o) {
					for (var s = 0; s < a; s++) if (e[s] !== i[s]) {
						o = !1;
						break;
					}
				}
				if (o) return;
				for (var s = 0; s < a; s++) {
					var c = e[s], l = void 0;
					this.stateProxy && (l = this.stateProxy(c, e)), l || (l = this.states[c]), l && r.push(l);
				}
				var u = r[a - 1], d = this._textContent, f = rf(this, d, u, n);
				f && !this.__inHover && (this.__inHover = f);
				var p = this._mergeStates(r), m = this.stateTransition;
				this.saveCurrentToNormalState(p), this._applyStateObj(e.join(","), p, this._normalState, !1, of(this, t, m), m);
				var h = this._textGuide;
				d && d.useStates(e, t, !!f), h && h.useStates(e, t, !!f), this._updateAnimationTargets(), this.currentStates = e.slice(), this.markRedraw(), !f && this.__inHover && (this.__inHover = 0, this.__dirty &= -2);
			}
		}, e.prototype.isSilent = function() {
			for (var e = this; e;) {
				if (e.silent) return !0;
				var t = e.__hostTarget;
				e = t ? e.ignoreHostSilent ? null : t : e.parent;
			}
			return !1;
		}, e.prototype._updateAnimationTargets = function() {
			for (var e = 0; e < this.animators.length; e++) {
				var t = this.animators[e];
				t.targetName && t.changeTarget(this[t.targetName]);
			}
		}, e.prototype.removeState = function(e) {
			var t = xe(this.currentStates, e);
			if (t >= 0) {
				var n = this.currentStates.slice();
				n.splice(t, 1), this.useStates(n);
			}
		}, e.prototype.replaceState = function(e, t, n) {
			var r = this.currentStates.slice(), i = xe(r, e), a = xe(r, t) >= 0;
			i >= 0 ? a ? r.splice(i, 1) : r[i] = t : n && !a && r.push(t), this.useStates(r);
		}, e.prototype.toggleState = function(e, t) {
			t ? this.useState(e, !0) : this.removeState(e);
		}, e.prototype._mergeStates = function(e) {
			for (var t = {}, n, r = 0; r < e.length; r++) {
				var i = e[r];
				L(t, i), i.textConfig && (n = n || {}, L(n, i.textConfig));
			}
			return n && (t.textConfig = n), t;
		}, e.prototype._applyStateObj = function(e, t, n, r, i, a) {
			if (this.__inHover !== 1) {
				var o = !(t && r);
				t && t.textConfig ? (this.textConfig = L({}, r ? this.textConfig : n.textConfig), L(this.textConfig, t.textConfig)) : o && n.textConfig && (this.textConfig = n.textConfig);
				for (var s = {}, c = !1, l = 0; l < cf.length; l++) {
					var u = cf[l], d = i && lf[u];
					t && t[u] != null ? d ? (c = !0, s[u] = t[u]) : this[u] = t[u] : o && n[u] != null && (d ? (c = !0, s[u] = n[u]) : this[u] = n[u]);
				}
				if (!i) for (var l = 0; l < this.animators.length; l++) {
					var f = this.animators[l], p = f.targetName;
					f.getLoop() || f.__changeFinalValue(p ? (t || n)[p] : t || n);
				}
				c && this._transitionState(e, s, a);
			}
		}, e.prototype._attachComponent = function(e) {
			if ((!e.__zr || e.__hostTarget) && e !== this) {
				var t = this.__zr;
				t && e.addSelfToZr(t), e.__zr = t, e.__hostTarget = this;
			}
		}, e.prototype._detachComponent = function(e) {
			e.__zr && e.removeSelfFromZr(e.__zr), e.__zr = null, e.__hostTarget = null;
		}, e.prototype.getClipPath = function() {
			return this._clipPath;
		}, e.prototype.setClipPath = function(e) {
			this._clipPath && this._clipPath !== e && this.removeClipPath(), this._attachComponent(e), this._clipPath = e, this.markRedraw();
		}, e.prototype.removeClipPath = function() {
			var e = this._clipPath;
			e && (this._detachComponent(e), this._clipPath = null, this.markRedraw());
		}, e.prototype.getTextContent = function() {
			return this._textContent;
		}, e.prototype.setTextContent = function(e) {
			var t = this._textContent;
			t !== e && (t && t !== e && this.removeTextContent(), e.innerTransformable = new od(), this._attachComponent(e), this._textContent = e, this.markRedraw());
		}, e.prototype.setTextConfig = function(e) {
			this.textConfig || (this.textConfig = {}), L(this.textConfig, e), this.markRedraw();
		}, e.prototype.removeTextConfig = function() {
			this.textConfig = null, this.markRedraw();
		}, e.prototype.removeTextContent = function() {
			var e = this._textContent;
			e && (e.innerTransformable = null, this._detachComponent(e), this._textContent = null, this._innerTextDefaultStyle = null, this.markRedraw());
		}, e.prototype.getTextGuideLine = function() {
			return this._textGuide;
		}, e.prototype.setTextGuideLine = function(e) {
			this._textGuide && this._textGuide !== e && this.removeTextGuideLine(), this._attachComponent(e), this._textGuide = e, this.markRedraw();
		}, e.prototype.removeTextGuideLine = function() {
			var e = this._textGuide;
			e && (this._detachComponent(e), this._textGuide = null, this.markRedraw());
		}, e.prototype.markRedraw = function() {
			this.__dirty |= 1;
			var e = this.__zr;
			e && (this.__inHover ? e.refreshHover() : e.refresh()), this.__hostTarget && this.__hostTarget.markRedraw();
		}, e.prototype.dirty = function() {
			this.markRedraw();
		}, e.prototype.addSelfToZr = function(e) {
			if (this.__zr !== e) {
				this.__zr = e;
				var t = this.animators;
				if (t) for (var n = 0; n < t.length; n++) e.animation.addAnimator(t[n]);
				this._clipPath && this._clipPath.addSelfToZr(e), this._textContent && this._textContent.addSelfToZr(e), this._textGuide && this._textGuide.addSelfToZr(e);
			}
		}, e.prototype.removeSelfFromZr = function(e) {
			if (this.__zr) {
				this.__zr = null;
				var t = this.animators;
				if (t) for (var n = 0; n < t.length; n++) e.animation.removeAnimator(t[n]);
				this._clipPath && this._clipPath.removeSelfFromZr(e), this._textContent && this._textContent.removeSelfFromZr(e), this._textGuide && this._textGuide.removeSelfFromZr(e);
			}
		}, e.prototype.animate = function(e, t, n) {
			var r = e ? this[e] : this, i = new Sl(r, t, n);
			return e && (i.targetName = e), this.addAnimator(i, e), i;
		}, e.prototype.addAnimator = function(e, t) {
			var n = this.__zr, r = this;
			e.during(function() {
				r.updateDuringAnimation(t);
			}).done(function() {
				var t = r.animators, n = xe(t, e);
				n >= 0 && t.splice(n, 1);
			}), this.animators.push(e), n && n.animation.addAnimator(e), n && n.wakeUp();
		}, e.prototype.updateDuringAnimation = function(e) {
			this.markRedraw();
		}, e.prototype.stopAnimation = function(e, t) {
			for (var n = this.animators, r = n.length, i = [], a = 0; a < r; a++) {
				var o = n[a];
				!e || e === o.scope ? o.stop(t) : i.push(o);
			}
			return this.animators = i, this;
		}, e.prototype.animateTo = function(e, t, n) {
			Td(this, e, t, n);
		}, e.prototype.animateFrom = function(e, t, n) {
			Td(this, e, t, n, !0);
		}, e.prototype._transitionState = function(e, t, n, r) {
			for (var i = Td(this, t, n, r), a = 0; a < i.length; a++) i[a].__fromStateTransition = e;
		}, e.prototype.getBoundingRect = function() {
			return null;
		}, e.prototype.getPaintRect = function() {
			return null;
		}, e.initDefaultProps = (function() {
			var t = e.prototype;
			t.type = "element", t.name = "", t.ignore = t.silent = t.ignoreHostSilent = t.isGroup = t.draggable = t.dragging = t.ignoreClip = !1, t.__inHover = 0, t.__dirty = 1;
			function n(e, n, r, i) {
				Object.defineProperty(t, e, {
					get: function() {
						if (!this[n]) {
							var e = this[n] = [];
							a(this, e);
						}
						return this[n];
					},
					set: function(e) {
						this[r] = e[0], this[i] = e[1], this[n] = e, a(this, e);
					}
				});
				function a(e, t) {
					Object.defineProperty(t, 0, {
						get: function() {
							return e[r];
						},
						set: function(t) {
							e[r] = t;
						}
					}), Object.defineProperty(t, 1, {
						get: function() {
							return e[i];
						},
						set: function(t) {
							e[i] = t;
						}
					});
				}
			}
			Object.defineProperty && (n("position", "_legacyPos", "x", "y"), n("scale", "_legacyScale", "scaleX", "scaleY"), n("origin", "_legacyOrigin", "originX", "originY"));
		})(), e;
	}(), Ce(pf, sr), Ce(pf, od);
})), hf, gf = t((() => {
	M(), q(), mf(), ga(), hf = function(e) {
		j(t, e);
		function t(t) {
			var n = e.call(this) || this;
			return n.isGroup = !0, n._children = [], n.attr(t), n;
		}
		return t.prototype.childrenRef = function() {
			return this._children;
		}, t.prototype.children = function() {
			return this._children.slice();
		}, t.prototype.childAt = function(e) {
			return this._children[e];
		}, t.prototype.childOfName = function(e) {
			for (var t = this._children, n = 0; n < t.length; n++) if (t[n].name === e) return t[n];
		}, t.prototype.childCount = function() {
			return this._children.length;
		}, t.prototype.add = function(e) {
			return e && e !== this && e.parent !== this && (this._children.push(e), this._doAdd(e)), this;
		}, t.prototype.addBefore = function(e, t) {
			if (e && e !== this && e.parent !== this && t && t.parent === this) {
				var n = this._children, r = n.indexOf(t);
				r >= 0 && (n.splice(r, 0, e), this._doAdd(e));
			}
			return this;
		}, t.prototype.replace = function(e, t) {
			var n = xe(this._children, e);
			return n >= 0 && this.replaceAt(t, n), this;
		}, t.prototype.replaceAt = function(e, t) {
			var n = this._children, r = n[t];
			if (e && e !== this && e.parent !== this && e !== r) {
				n[t] = e, r.parent = null;
				var i = this.__zr;
				i && r.removeSelfFromZr(i), this._doAdd(e);
			}
			return this;
		}, t.prototype._doAdd = function(e) {
			e.parent && e.parent.remove(e), e.parent = this;
			var t = this.__zr;
			t && t !== e.__zr && e.addSelfToZr(t), t && t.refresh();
		}, t.prototype.remove = function(e) {
			var t = this.__zr, n = this._children, r = xe(n, e);
			return r < 0 || (n.splice(r, 1), e.parent = null, t && e.removeSelfFromZr(t), t && t.refresh()), this;
		}, t.prototype.removeAll = function() {
			for (var e = this._children, t = this.__zr, n = 0; n < e.length; n++) {
				var r = e[n];
				t && r.removeSelfFromZr(t), r.parent = null;
			}
			return e.length = 0, this;
		}, t.prototype.eachChild = function(e, t) {
			for (var n = this._children, r = 0; r < n.length; r++) {
				var i = n[r];
				e.call(t, i, r);
			}
			return this;
		}, t.prototype.traverse = function(e, t) {
			for (var n = 0; n < this._children.length; n++) {
				var r = this._children[n], i = e.call(t, r);
				r.isGroup && !i && r.traverse(e, t);
			}
			return this;
		}, t.prototype.addSelfToZr = function(t) {
			e.prototype.addSelfToZr.call(this, t);
			for (var n = 0; n < this._children.length; n++) this._children[n].addSelfToZr(t);
		}, t.prototype.removeSelfFromZr = function(t) {
			e.prototype.removeSelfFromZr.call(this, t);
			for (var n = 0; n < this._children.length; n++) this._children[n].removeSelfFromZr(t);
		}, t.prototype.getBoundingRect = function(e) {
			for (var t = new Y(0, 0, 0, 0), n = e || this._children, r = [], i = null, a = 0; a < n.length; a++) {
				var o = n[a];
				if (!(o.ignore || o.invisible)) {
					var s = o.getBoundingRect(), c = o.getLocalTransform(r);
					c ? (Y.applyTransform(t, s, c), (i = i || t.clone()).union(t)) : (i = i || s.clone()).union(s);
				}
			}
			return i || t;
		}, t;
	}(pf), hf.prototype.type = "group";
}));
function _f(e) {
	if (!e) return !1;
	if (typeof e == "string") return bc(e, 1) < bu;
	if (e.colorStops) {
		for (var t = e.colorStops, n = 0, r = t.length, i = 0; i < r; i++) n += bc(t[i].color, 1);
		return (n /= r) < bu;
	}
	return !1;
}
function vf(e, t) {
	var n = new xf(ge(), e, t);
	return bf[n.id] = n, n;
}
var yf, bf, xf, Sf = t((() => {
	ce(), q(), to(), vo(), El(), _u(), Ec(), wu(), gf(), yf = {}, bf = {}, xf = function() {
		function e(e, t, n) {
			var r = this;
			this._sleepAfterStill = 10, this._stillFrameAccum = 0, this._needsRefresh = !0, this._needsRefreshHover = !1, this._darkMode = !1, n = n || {}, this.dom = t, this.id = e;
			var i = new _o(), a = n.renderer || "canvas";
			yf[a] || (a = tt(yf)[0]), n.useDirtyRect = n.useDirtyRect != null && n.useDirtyRect;
			var o = new yf[a](t, i, n, e), s = n.ssr || o.ssrOnly;
			this.storage = i, this.painter = o;
			var c = !N.node && !N.worker && !s ? new gu(o.getViewportRoot(), o.root) : null, l = n.useCoarsePointer, u = l == null || l === "auto" ? N.touchEventsSupported : !!l, d;
			u && (d = W(n.pointerSize, 44)), this.handler = new eo(i, o, c, o.root, d), this.animation = new Tl({ stage: { update: s ? null : function() {
				return r._flush(!1);
			} } }), s || this.animation.start();
		}
		return e.prototype.add = function(e) {
			!this._disposed && e && (this.storage.addRoot(e), e.addSelfToZr(this), this.refresh());
		}, e.prototype.remove = function(e) {
			!this._disposed && e && (this.storage.delRoot(e), e.removeSelfFromZr(this), this.refresh());
		}, e.prototype.configLayer = function(e, t) {
			this._disposed || (this.painter.configLayer && this.painter.configLayer(e, t), this.refresh());
		}, e.prototype.setBackgroundColor = function(e) {
			this._disposed || (this.painter.setBackgroundColor && this.painter.setBackgroundColor(e), this.refresh(), this._backgroundColor = e, this._darkMode = _f(e));
		}, e.prototype.getBackgroundColor = function() {
			return this._backgroundColor;
		}, e.prototype.setDarkMode = function(e) {
			this._darkMode = e;
		}, e.prototype.isDarkMode = function() {
			return this._darkMode;
		}, e.prototype.refreshImmediately = function(e) {
			this._disposed || this._refresh({
				animUpdate: !e,
				refresh: !0,
				refreshHover: !1
			});
		}, e.prototype._refresh = function(e) {
			e.animUpdate && this.animation.update(!0), this._needsRefresh = this._needsRefreshHover = !1, this.painter.refresh({
				refresh: e.refresh,
				refreshHover: e.refreshHover
			}), this._needsRefresh = this._needsRefreshHover = !1;
		}, e.prototype.refresh = function() {
			this._disposed || (this._needsRefresh = !0, this.animation.start());
		}, e.prototype.flush = function() {
			this._disposed || this._flush(!0);
		}, e.prototype._flush = function(e) {
			var t, n = wl(), r = this._needsRefresh, i = this._needsRefreshHover;
			(r || i) && (t = !0, this._refresh({
				animUpdate: e,
				refresh: r,
				refreshHover: i
			}));
			var a = wl();
			t ? (this._stillFrameAccum = 0, this.trigger("rendered", { elapsedTime: a - n })) : this._sleepAfterStill > 0 && (this._stillFrameAccum++, this._stillFrameAccum > this._sleepAfterStill && this.animation.stop());
		}, e.prototype.setSleepAfterStill = function(e) {
			this._sleepAfterStill = e;
		}, e.prototype.wakeUp = function() {
			this._disposed || (this.animation.start(), this._stillFrameAccum = 0);
		}, e.prototype.refreshHover = function() {
			this._needsRefreshHover = !0;
		}, e.prototype.refreshHoverImmediately = function() {
			this._disposed || this._refresh({
				animUpdate: !1,
				refresh: !1,
				refreshHover: !0
			});
		}, e.prototype.resize = function(e) {
			this._disposed || (e = e || {}, this.painter.resize(e.width, e.height), this.handler.resize());
		}, e.prototype.clearAnimation = function() {
			this._disposed || this.animation.clear();
		}, e.prototype.getWidth = function() {
			if (!this._disposed) return this.painter.getWidth();
		}, e.prototype.getHeight = function() {
			if (!this._disposed) return this.painter.getHeight();
		}, e.prototype.setCursorStyle = function(e) {
			this._disposed || this.handler.setCursorStyle(e);
		}, e.prototype.findHover = function(e, t) {
			if (!this._disposed) return this.handler.findHover(e, t);
		}, e.prototype.on = function(e, t, n) {
			return this._disposed || this.handler.on(e, t, n), this;
		}, e.prototype.off = function(e, t) {
			this._disposed || this.handler.off(e, t);
		}, e.prototype.trigger = function(e, t) {
			this._disposed || this.handler.trigger(e, t);
		}, e.prototype.clear = function() {
			if (!this._disposed) {
				for (var e = this.storage.getRoots(), t = 0; t < e.length; t++) e[t] instanceof hf && e[t].removeSelfFromZr(this);
				this.storage.delAllRoots(), this.painter.clear();
			}
		}, e.prototype.dispose = function() {
			this._disposed || (this.animation.stop(), this.clear(), this.storage.dispose(), this.painter.dispose(), this.handler.dispose(), this.animation = this.storage = this.painter = this.handler = null, this._disposed = !0, function(e) {
				delete bf[e];
			}(this.id));
		}, e;
	}();
}));
function Cf(e, t, n, r) {
	var i = t[0], a = t[1], o = n[0], s = n[1], c = a - i, l = s - o;
	if (c === 0) return l === 0 ? o : (o + s) / 2;
	if (r) {
		if (c > 0) {
			if (e <= i) return o;
			if (e >= a) return s;
		} else if (e >= i) return o;
		else if (e <= a) return s;
	} else {
		if (e === i) return o;
		if (e === a) return s;
	}
	return (e - i) / c * l + o;
}
function wf(e, t, n) {
	switch (e) {
		case "center":
		case "middle":
			e = "50%";
			break;
		case "left":
		case "top":
			e = "0%";
			break;
		case "right":
		case "bottom": e = "100%";
	}
	return Tf(e, t, n);
}
function Tf(e, t, n) {
	return H(e) ? e.replace(/^\s+|\s+$/g, "").match(/%$/) ? parseFloat(e) / 100 * t + (n || 0) : parseFloat(e) : e == null ? NaN : +e;
}
function Ef(e, t, n) {
	return isNaN(t) ? n ? "" + e : +e : (t = vp(yp(0, t), _p), e = (+e).toFixed(t), n ? e : +e);
}
function ep(e) {
	return e.sort(function(e, t) {
		return e - t;
	}), e;
}
function tp(e) {
	if (e = +e, isNaN(e)) return 0;
	if (e > 1e-14) {
		for (var t = 1, n = 0; n < 15; n++, t *= 10) if (xp(e * t) / t === e) return n;
	}
	return function(e) {
		var t = e.toString().toLowerCase(), n = t.indexOf("e"), r = n > 0 ? +t.slice(n + 1) : 0, i = n > 0 ? n : t.length, a = t.indexOf(".");
		return yp(0, (a < 0 ? 0 : i - 1 - a) - r);
	}(e);
}
function np(e, t, n) {
	var r = bp(e[1] - e[0]);
	if (!isFinite(r) || r === 0) return NaN;
	var i = Tp(2 * bp(n || 1) * bp(r)) / Ep, a = Tp(bp(t)) / Ep, o = yp(0, Cp(-i + a));
	return isFinite(o) || (o = NaN), o;
}
function rp(e, t) {
	var n = Te(e, function(e, t) {
		return e + (isNaN(t) ? 0 : t);
	}, 0);
	if (n === 0) return [];
	for (var r = wp(10, t), i = z(e, function(e) {
		return (isNaN(e) ? 0 : e) / n * r * 100;
	}), a = r * 100, o = z(i, function(e) {
		return Sp(e);
	}), s = Te(o, function(e, t) {
		return e + t;
	}, 0), c = z(i, function(e, t) {
		return e - o[t];
	}); s < a;) {
		for (var l = -1e400, u = null, d = 0, f = c.length; d < f; ++d) c[d] > l && (l = c[d], u = d);
		++o[u], c[u] = 0, ++s;
	}
	return z(o, function(e) {
		return e / r;
	});
}
function ip(e, t) {
	var n = yp(tp(e), tp(t)), r = e + t;
	return n > _p ? r : Ef(r, n);
}
function ap(e) {
	var t = em * 2;
	return (e % t + t) % t;
}
function op(e) {
	return e > -gp && e < gp;
}
function sp(e) {
	if (e instanceof Date) return e;
	if (H(e)) {
		var t = im.exec(e);
		if (!t) return /* @__PURE__ */ new Date(NaN);
		if (t[8]) {
			var n = +t[4] || 0;
			return t[8].toUpperCase() !== "Z" && (n -= +t[8].slice(0, 3)), new Date(Date.UTC(+t[1], (t[2] || 1) - 1, +t[3] || 1, n, +(t[5] || 0), +t[6] || 0, t[7] ? +t[7].substring(0, 3) : 0));
		}
		return new Date(+t[1], (t[2] || 1) - 1, +t[3] || 1, +t[4] || 0, +(t[5] || 0), +t[6] || 0, t[7] ? +t[7].substring(0, 3) : 0);
	}
	return e == null ? /* @__PURE__ */ new Date(NaN) : new Date(xp(e));
}
function cp(e) {
	return wp(10, lp(e));
}
function lp(e) {
	if (e === 0) return 0;
	var t = Sp(Tp(e) / Ep);
	return e / wp(10, t) >= 10 && t++, t;
}
function up(e, t) {
	var n = lp(e), r = wp(10, n), i = e / r;
	return e = (t === 2 ? 1 : t ? i < 1.5 ? 1 : i < 2.5 ? 2 : i < 4 ? 3 : i < 7 ? 5 : 10 : i < 1 ? 1 : i < 2 ? 2 : i < 3 ? 3 : i < 5 ? 5 : 10) * r, Ef(e, -n);
}
function dp(e) {
	var t = parseFloat(e);
	return t == e && (t !== 0 || !H(e) || e.indexOf("x") <= 0) ? t : NaN;
}
function fp() {
	return xp(tm() * 9);
}
function pp(e, t) {
	return t === 0 ? e : pp(t, e % t);
}
function mp(e, t) {
	return e == null ? t : t == null ? e : e * t / pp(e, t);
}
function hp(e) {
	return e != null && isFinite(e);
}
var gp, _p, vp, yp, bp, xp, Sp, Cp, wp, Tp, Ep, em, tm, nm, rm, im, X = t((() => {
	q(), gp = 1e-4, _p = 20, vp = Math.min, yp = Math.max, bp = Math.abs, xp = Math.round, Sp = Math.floor, Cp = Math.ceil, wp = Math.pow, Tp = Math.log, Ep = Math.LN10, em = Math.PI, tm = Math.random, nm = wf, rm = wp(2, 53) - 1, im = /^(?:(\d{4})(?:[-\/](\d{1,2})(?:[-\/](\d{1,2})(?:[T ](\d{1,2})(?::(\d{1,2})(?::(\d{1,2})(?:[.,](\d+))?)?)?(Z|[\+\-]\d\d:?\d\d)?)?)?)?)?$/;
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/log.js
function am(e, t, n) {
	if (um) {
		if (n) {
			if (lm[t]) return;
			lm[t] = !0;
		}
		console[e](cm + t);
	}
}
function om(e, t) {
	am("error", e, t);
}
function sm(e) {
	throw Error(e);
}
var cm, lm, um, dm = t((() => {
	cm = "[ECharts] ", lm = {}, um = typeof console < "u" && console.warn && console.log;
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/model.js
function fm(e, t, n) {
	return (t - e) * n + e;
}
function pm(e) {
	return e instanceof Array ? e : e == null ? [] : [e];
}
function mm(e, t, n) {
	if (e) {
		e[t] = e[t] || {}, e.emphasis = e.emphasis || {}, e.emphasis[t] = e.emphasis[t] || {};
		for (var r = 0, i = n.length; r < i; r++) {
			var a = n[r];
			!e.emphasis[t].hasOwnProperty(a) && e[t].hasOwnProperty(a) && (e.emphasis[t][a] = e[t][a]);
		}
	}
}
function hm(e) {
	return U(e) && !B(e) && !(e instanceof Date) ? e.value : e;
}
function gm(e) {
	return U(e) && !(e instanceof Array);
}
function _m(e, t, n) {
	var r = n === "normalMerge", i = n === "replaceMerge", a = n === "replaceAll";
	e = e || [], t = (t || []).slice();
	var o = G();
	R(t, function(e, n) {
		U(e) || (t[n] = null);
	});
	var s = vm(e, o, n);
	return (r || i) && ym(s, e, o, t), r && bm(s, t), r || i ? xm(s, t, i) : a && function(e, t) {
		R(t, function(t) {
			e.push({
				newOption: t,
				brandNew: !0,
				existing: null,
				keyInfo: null
			});
		});
	}(s, t), Sm(s), s;
}
function vm(e, t, n) {
	var r = [];
	if (n === "replaceAll") return r;
	for (var i = 0; i < e.length; i++) {
		var a = e[i];
		a && a.id != null && t.set(a.id, i), r.push({
			existing: n === "replaceMerge" || eh(a) ? null : a,
			newOption: null,
			keyInfo: null,
			brandNew: null
		});
	}
	return r;
}
function ym(e, t, n, r) {
	R(r, function(i, a) {
		if (i && i.id != null) {
			var o = wm(i.id), s = n.get(o);
			if (s != null) {
				var c = e[s];
				ht(!c.newOption, "Duplicated option on id \"" + o + "\"."), c.newOption = i, c.existing = t[s], r[a] = null;
			}
		}
	});
}
function bm(e, t) {
	R(t, function(n, r) {
		if (n && n.name != null) for (var i = 0; i < e.length; i++) {
			var a = e[i].existing;
			if (!e[i].newOption && a && (a.id == null || n.id == null) && !eh(n) && !eh(a) && Cm("name", a, n)) {
				e[i].newOption = n, t[r] = null;
				return;
			}
		}
	});
}
function xm(e, t, n) {
	R(t, function(t) {
		if (t) {
			for (var r, i = 0; (r = e[i]) && (r.newOption || eh(r.existing) || r.existing && t.id != null && !Cm("id", t, r.existing));) i++;
			r ? (r.newOption = t, r.brandNew = n) : e.push({
				newOption: t,
				brandNew: n,
				existing: null,
				keyInfo: null
			}), i++;
		}
	});
}
function Sm(e) {
	var t = G();
	R(e, function(e) {
		var n = e.existing;
		n && t.set(n.id, e);
	}), R(e, function(e) {
		var n = e.newOption;
		ht(!n || n.id == null || !t.get(n.id) || t.get(n.id) === e, "id duplicates: " + (n && n.id)), n && n.id != null && t.set(n.id, e), !e.keyInfo && (e.keyInfo = {});
	}), R(e, function(e, n) {
		var r = e.existing, i = e.newOption, a = e.keyInfo;
		if (U(i)) {
			if (a.name = i.name == null ? r ? r.name : Th + n : wm(i.name), r) a.id = wm(r.id);
			else if (i.id != null) a.id = wm(i.id);
			else {
				var o = 0;
				do
					a.id = "\0" + a.name + "\0" + o++;
				while (t.get(a.id));
			}
			t.set(a.id, e);
		}
	});
}
function Cm(e, t, n) {
	var r = Tm(t[e], null), i = Tm(n[e], null);
	return r != null && i != null && r === i;
}
function wm(e) {
	return Tm(e, "");
}
function Tm(e, t) {
	return e == null ? t : H(e) ? e : at(e) || it(e) ? e + "" : t;
}
function Em(e) {
	var t = e.name;
	return !!(t && t.indexOf(Th));
}
function eh(e) {
	return e && e.id != null && wm(e.id).indexOf(Eh) === 0;
}
function th(e, t, n) {
	R(e, function(e) {
		var r = e.newOption;
		U(r) && (e.keyInfo.mainType = t, e.keyInfo.subType = function(e, t, n, r) {
			return t.type ? t.type : n ? n.subType : r.determineSubType(e, t);
		}(t, r, e.existing, n));
	});
}
function nh(e, t) {
	if (t.dataIndexInside != null) return t.dataIndexInside;
	if (t.dataIndex != null) return B(t.dataIndex) ? z(t.dataIndex, function(t) {
		return e.indexOfRawIndex(t);
	}) : e.indexOfRawIndex(t.dataIndex);
	if (t.name != null) return B(t.name) ? z(t.name, function(t) {
		return e.indexOfName(t);
	}) : e.indexOfName(t.name);
}
function rh() {
	var e = "__ec_inner_" + tg++;
	return function(t) {
		return t[e] || (t[e] = {});
	};
}
function ih(e, t, n) {
	var r = ah(t, n), i = r.mainTypeSpecified, a = r.queryOptionMap, o = r.others, s = n ? n.defaultMainType : null;
	return !i && s && a.set(s, {}), a.each(function(t, r) {
		var i = oh(e, r, t, {
			useDefault: s === r,
			enableAll: n && n.enableAll != null ? n.enableAll : !0,
			enableNone: n && n.enableNone != null ? n.enableNone : !0
		});
		o[r + "Models"] = i.models, o[r + "Model"] = i.models[0];
	}), o;
}
function ah(e, t) {
	var n;
	if (H(e)) {
		var r = {};
		r[e + "Index"] = 0, n = r;
	} else n = e;
	var i = G(), a = {}, o = !1;
	return R(n, function(e, n) {
		if (n === "dataIndex" || n === "dataIndexInside") a[n] = e;
		else {
			var r = n.match(/^(\w+)(Index|Id|Name)$/) || [], s = r[1], c = (r[2] || "").toLowerCase();
			if (!(!s || !c || t && t.includeMainTypes && xe(t.includeMainTypes, s) < 0)) {
				o = o || !!s;
				var l = i.get(s) || i.set(s, {});
				l[c] = e;
			}
		}
	}), {
		mainTypeSpecified: o,
		queryOptionMap: i,
		others: a
	};
}
function oh(e, t, n, r) {
	r = r || ng;
	var i = n.index, a = n.id, o = n.name, s = {
		models: null,
		specified: i != null || a != null || o != null
	};
	if (!s.specified) {
		var c = void 0;
		return s.models = r.useDefault && (c = e.getComponent(t)) ? [c] : [], s;
	}
	if (i === "none" || i === !1) {
		if (r.enableNone) return s.models = [], s;
		i = -1;
	}
	return i === "all" && (i = r.enableAll ? a = o = null : -1), s.models = e.queryComponents({
		mainType: t,
		index: i,
		id: a,
		name: o
	}), s;
}
function sh(e, t, n) {
	var r = {};
	r[t + "Id"] = e[t + "Id"], r[t + "Index"] = e[t + "Index"], r[t + "Name"] = e[t + "Name"];
	var i = {
		mainType: t,
		query: r
	};
	return n && (i.subType = n), i;
}
function ch(e, t, n) {
	e.setAttribute ? e.setAttribute(t, n) : e[t] = n;
}
function lh(e, t, n, r, i) {
	var a = t == null || t === "auto";
	if (r == null) return r;
	if (at(r)) {
		var o = fm(n || 0, r, i);
		return Ef(o, a ? Math.max(tp(n || 0), tp(r)) : t);
	}
	if (H(r)) return i < 1 ? n : r;
	for (var s = [], c = n, l = r, u = Math.max(c ? c.length : 0, l.length), d = 0; d < u; ++d) {
		var f = e.getDimensionInfo(d);
		if (f && f.type === "ordinal") s[d] = (i < 1 && c ? c : l)[d];
		else {
			var p = c && c[d] ? c[d] : 0, m = l[d], o = fm(p, m, i);
			s[d] = Ef(o, a ? Math.max(tp(p), tp(m)) : t);
		}
	}
	return s;
}
function uh() {
	return [1e400, -1e400];
}
function dh(e, t) {
	hh(t) && (t < e[0] && (e[0] = t), t > e[1] && (e[1] = t));
}
function fh(e, t) {
	hh(t) && t < e[0] && (e[0] = t);
}
function ph(e, t) {
	hh(t) && t > e[1] && (e[1] = t);
}
function mh(e, t) {
	gh(t[0], t[1]) && (t[0] < e[0] && (e[0] = t[0]), t[1] > e[1] && (e[1] = t[1]));
}
function hh(e) {
	return e != null && isFinite(e);
}
function gh(e, t) {
	return hh(e) && hh(t) && e <= t;
}
function _h(e) {
	gh(e[0], e[1]) && e[0] > e[1] && (e[0] = e[1]);
}
function vh() {
	var e = "__ec_once_" + ig++;
	return function(t, n) {
		St(t, e) || (t[e] = 1, n());
	};
}
function yh(e, t, n) {
	var r = G(), i = 0;
	R(e, function(a) {
		var o = t(a), s = r.get(o) || 0;
		n && n(a, s), !s && !n && (e[i++] = a), r.set(o, s + 1);
	}), n || (e.length = i);
}
function bh(e) {
	return e.value + "";
}
function xh(e) {
	return e + "";
}
function Sh(e, t) {
	return W(t, !0) ? e.seriesIndex + 2 : 0;
}
function Ch(e, t, n) {
	var r = e.getData().count();
	return {
		progressiveRender: n.progressiveEnabled && t.incrementalPrepareRender && r >= n.threshold,
		large: e.get("large") && r >= e.get("largeThreshold"),
		modDataCount: e.get("progressiveChunkMode") === "mod" ? e.getData().count() : null
	};
}
function wh(e) {
	return { overallReset: e };
}
var Th, Eh, eg, tg, ng, rg, ig, Z = t((() => {
	q(), ce(), X(), Th = "series\0", Eh = "\0_ec_\0", eg = /* @__PURE__ */ "fontStyle.fontWeight.fontSize.fontFamily.rich.tag.color.textBorderColor.textBorderWidth.width.height.lineHeight.align.verticalAlign.baseline.shadowColor.shadowBlur.shadowOffsetX.shadowOffsetY.textShadowColor.textShadowBlur.textShadowOffsetX.textShadowOffsetY.backgroundColor.borderColor.borderWidth.borderRadius.padding".split("."), tg = fp(), ng = {
		useDefault: !0,
		enableAll: !1,
		enableNone: !1
	}, rg = {
		useDefault: !1,
		enableAll: !0,
		enableNone: !0
	}, function() {
		function e() {}
		return e.prototype.reset = function(e, t, n, r) {
			return this._list = e, this._step = r = r || 1, this._idx = t, this._end = n ?? (r > 0 ? e.length : 0), this.item = null, this.key = NaN, this;
		}, e.prototype.next = function() {
			return (this._step > 0 ? this._idx < this._end : this._idx >= this._end) && (this.item = this._list[this._idx], this.key = this._idx += this._step, !0);
		}, e;
	}(), ig = fp();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/clazz.js
function ag(e) {
	var t = {
		main: "",
		sub: ""
	};
	if (e) {
		var n = e.split(dg);
		t.main = n[0] || "", t.sub = n[1] || "";
	}
	return t;
}
function og(e, t) {
	e.$constructor = e, e.extend = function(e) {
		var t = this, n;
		return V(t) && /^class\s/.test(Function.prototype.toString.call(t)) ? n = function(e) {
			j(t, e);
			function t() {
				return e.apply(this, arguments) || this;
			}
			return t;
		}(t) : (n = function() {
			(e.$constructor || t).apply(this, arguments);
		}, Se(n, this)), L(n.prototype, e), n[pg] = !0, n.extend = this.extend, n.superCall = cg, n.superApply = lg, n.superClass = t, n;
	};
}
function sg(e, t) {
	e.extend = t.extend;
}
function cg(e, t) {
	var n = [...arguments].slice(2);
	return this.superClass.prototype[t].apply(e, n);
}
function lg(e, t, n) {
	return this.superClass.prototype[t].apply(e, n);
}
function ug(e) {
	var t = {};
	e.registerClass = function(e) {
		var n = e.type || e.prototype.type;
		if (n) {
			(function(e) {
				ht(/^[a-zA-Z0-9_]+([.][a-zA-Z0-9_]+)?$/.test(e), "componentType \"" + e + "\" illegal");
			})(n), e.prototype.type = n;
			var r = ag(n);
			if (!r.sub) t[r.main] = e;
			else if (r.sub !== fg) {
				var i = function(e) {
					var n = t[e.main];
					return n && n[fg] || (n = t[e.main] = {}, n[fg] = !0), n;
				}(r);
				i[r.sub] = e;
			}
		}
		return e;
	}, e.getClass = function(e, n, r) {
		var i = t[e];
		if (i && i[fg] && (i = n ? i[n] : null), r && !i) throw Error(n ? "Component " + e + "." + (n || "") + " is used but not imported." : e + ".type should be specified.");
		return i;
	}, e.getClassesByMainType = function(e) {
		var n = ag(e), r = [], i = t[n.main];
		return i && i[fg] ? R(i, function(e, t) {
			t !== fg && r.push(e);
		}) : r.push(i), r;
	}, e.hasClass = function(e) {
		return !!t[ag(e).main];
	}, e.getAllClassMainTypes = function() {
		var e = [];
		return R(t, function(t, n) {
			e.push(n);
		}), e;
	}, e.hasSubTypes = function(e) {
		var n = t[ag(e).main];
		return n && n[fg];
	};
}
var dg, fg, pg, mg, hg = t((() => {
	M(), q(), dg = ".", fg = "___EC__COMPONENT__CONTAINER___", pg = "___EC__EXTENDED_CLASS___", mg = Math.round(Math.random() * 10);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/model/mixin/makeStyleMapper.js
function gg(e, t) {
	for (var n = 0; n < e.length; n++) e[n][1] || (e[n][1] = e[n][0]);
	return t = t || !1, function(n, r, i) {
		for (var a = {}, o = 0; o < e.length; o++) {
			var s = e[o][1];
			if (!(r && xe(r, s) >= 0 || i && xe(i, s) < 0)) {
				var c = n.getShallow(s, t);
				c != null && (a[e[o][0]] = c);
			}
		}
		return a;
	};
}
var _g = t((() => {
	q();
})), vg, yg, bg, xg = t((() => {
	_g(), vg = [
		["fill", "color"],
		["shadowBlur"],
		["shadowOffsetX"],
		["shadowOffsetY"],
		["opacity"],
		["shadowColor"]
	], yg = gg(vg), bg = function() {
		function e() {}
		return e.prototype.getAreaStyle = function(e, t) {
			return yg(this, e, t);
		}, e;
	}();
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/helper/image.js
function Sg(e) {
	if (typeof e == "string") {
		var t = Eg.get(e);
		return t && t.image;
	}
	return e;
}
function Cg(e, t, n, r, i) {
	if (!e) return t;
	if (typeof e == "string") {
		if (t && t.__zrImageSrc === e || !n) return t;
		var a = Eg.get(e), o = {
			hostEl: n,
			cb: r,
			cbPayload: i
		};
		return a ? (t = a.image, !Tg(t) && a.pending.push(o)) : (t = me.loadImage(e, wg, wg), t.__zrImageSrc = e, Eg.put(e, t.__cachedImgObj = {
			image: t,
			pending: [o]
		})), t;
	}
	return e;
}
function wg() {
	var e = this.__cachedImgObj;
	this.onload = this.onerror = this.__cachedImgObj = null;
	for (var t = 0; t < e.pending.length; t++) {
		var n = e.pending[t], r = n.cb;
		r && r(this, n.cbPayload), n.hostEl.dirty();
	}
	e.pending.length = 0;
}
function Tg(e) {
	return e && e.width && e.height;
}
var Eg, e_ = t((() => {
	rc(), he(), Eg = new nc(50);
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/helper/parseText.js
function t_(e, t, n, r, i, a) {
	if (!n) e.text = "", e.isTruncated = !1;
	else {
		var o = (t + "").split("\n");
		a = n_(n, r, i, a);
		for (var s = !1, c = {}, l = 0, u = o.length; l < u; l++) r_(c, o[l], a), o[l] = c.textLine, s = s || c.isTruncated;
		e.text = o.join("\n"), e.isTruncated = s;
	}
}
function n_(e, t, n, r) {
	r = r || {};
	var i = L({}, r);
	n = W(n, "..."), i.maxIterations = W(r.maxIterations, 2);
	var a = i.minChar = W(r.minChar, 0), o = i.fontMeasureInfo = ud(t), s = o.asciiCharWidth;
	i.placeholder = W(r.placeholder, "");
	for (var c = e = Math.max(0, e - 1), l = 0; l < a && c >= s; l++) c -= s;
	var u = pd(o, n);
	return u > c && (n = "", u = 0), c = e - u, i.ellipsis = n, i.ellipsisWidth = u, i.contentWidth = c, i.containerWidth = e, i;
}
function r_(e, t, n) {
	var r = n.containerWidth, i = n.contentWidth, a = n.fontMeasureInfo;
	if (!r) e.textLine = "", e.isTruncated = !1;
	else {
		var o = pd(a, t);
		if (o <= r) e.textLine = t, e.isTruncated = !1;
		else {
			for (var s = 0;; s++) {
				if (o <= i || s >= n.maxIterations) {
					t += n.ellipsis;
					break;
				}
				var c = s === 0 ? i_(t, i, a) : o > 0 ? Math.floor(t.length * i / o) : 0;
				t = t.substr(0, c), o = pd(a, t);
			}
			t === "" && (t = n.placeholder), e.textLine = t, e.isTruncated = !0;
		}
	}
}
function i_(e, t, n) {
	for (var r = 0, i = 0, a = e.length; i < a && r < t; i++) r += fd(n, e.charCodeAt(i));
	return i;
}
function a_(e, t, n, r) {
	var i = d_(e), a = t.overflow, o = t.padding, s = o ? o[1] + o[3] : 0, c = o ? o[0] + o[2] : 0, l = t.font, u = a === "truncate", d = vd(l), f = W(t.lineHeight, d), p = t.lineOverflow === "truncate", m = !1, h = t.width;
	h == null && n != null && (h = n - s);
	var g = t.height;
	g == null && r != null && (g = r - c);
	var _ = h != null && (a === "break" || a === "breakAll") ? i ? l_(i, t.font, h, a === "breakAll", 0).lines : [] : i ? i.split("\n") : [], v = _.length * f;
	if (g ?? (g = v), v > g && p) {
		var y = Math.floor(g / f);
		m = m || _.length > y, _ = _.slice(0, y), v = _.length * f;
	}
	if (i && u && h != null) for (var b = n_(h, l, t.ellipsis, {
		minChar: t.truncateMinChar,
		placeholder: t.placeholder
	}), x = {}, S = 0; S < _.length; S++) r_(x, _[S], b), _[S] = x.textLine, m = m || x.isTruncated;
	for (var C = g, w = 0, T = ud(l), S = 0; S < _.length; S++) w = Math.max(pd(T, _[S]), w);
	h ?? (h = w);
	var E = h;
	return C += c, E += s, {
		lines: _,
		height: g,
		outerWidth: E,
		outerHeight: C,
		lineHeight: f,
		calculatedLineHeight: d,
		contentWidth: w,
		contentHeight: v,
		width: h,
		isTruncated: m
	};
}
function o_(e, t, n, r, i) {
	var a = new __(), o = d_(e);
	if (!o) return a;
	var s = t.padding, c = s ? s[1] + s[3] : 0, l = s ? s[0] + s[2] : 0, u = t.width;
	u == null && n != null && (u = n - c);
	var d = t.height;
	d == null && r != null && (d = r - l);
	for (var f = t.overflow, p = (f === "break" || f === "breakAll") && u != null ? {
		width: u,
		accumWidth: 0,
		breakAll: f === "breakAll"
	} : null, m = m_.lastIndex = 0, h; (h = m_.exec(o)) != null;) {
		var g = h.index;
		g > m && s_(a, o.substring(m, g), t, p), s_(a, h[2], t, p, h[1]), m = m_.lastIndex;
	}
	m < o.length && s_(a, o.substring(m, o.length), t, p);
	var _ = [], v = 0, y = 0, b = f === "truncate", x = t.lineOverflow === "truncate", S = {};
	function C(e, t, n) {
		e.width = t, e.lineHeight = n, v += n, y = Math.max(y, t);
	}
	e: for (var w = 0; w < a.lines.length; w++) {
		for (var T = a.lines[w], E = 0, D = 0, O = 0; O < T.tokens.length; O++) {
			var k = T.tokens[O], A = k.styleName && t.rich[k.styleName] || {}, ee = k.textPadding = A.padding, te = ee ? ee[1] + ee[3] : 0, ne = k.font = A.font || t.font;
			k.contentHeight = vd(ne);
			var re = W(A.height, k.contentHeight);
			if (k.innerHeight = re, ee && (re += ee[0] + ee[2]), k.height = re, k.lineHeight = ft(A.lineHeight, t.lineHeight, re), k.align = A && A.align || i, k.verticalAlign = A && A.verticalAlign || "middle", x && d != null && v + k.lineHeight > d) {
				var ie = a.lines.length;
				O > 0 ? (T.tokens = T.tokens.slice(0, O), C(T, D, E), a.lines = a.lines.slice(0, w + 1)) : a.lines = a.lines.slice(0, w), a.isTruncated = a.isTruncated || a.lines.length < ie;
				break e;
			}
			var j = A.width, ae = j == null || j === "auto";
			if (typeof j == "string" && j.charAt(j.length - 1) === "%") k.percentWidth = j, _.push(k), k.contentWidth = pd(ud(ne), k.text);
			else {
				if (ae) {
					var M = A.backgroundColor, oe = M && M.image;
					oe && (oe = Sg(oe), Tg(oe) && (k.width = Math.max(k.width, oe.width * re / oe.height)));
				}
				var se = b && u != null ? u - D : null;
				se != null && se < k.width ? !ae || se < te ? (k.text = "", k.width = k.contentWidth = 0) : (t_(S, k.text, se - te, ne, t.ellipsis, { minChar: t.truncateMinChar }), k.text = S.text, a.isTruncated = a.isTruncated || S.isTruncated, k.width = k.contentWidth = pd(ud(ne), k.text)) : k.contentWidth = pd(ud(ne), k.text);
			}
			k.width += te, D += k.width, A && (E = Math.max(E, k.lineHeight));
		}
		C(T, D, E);
	}
	a.outerWidth = a.width = W(u, y), a.outerHeight = a.height = W(d, v), a.contentHeight = v, a.contentWidth = y, a.outerWidth += c, a.outerHeight += l;
	for (var w = 0; w < _.length; w++) {
		var k = _[w], N = k.percentWidth;
		k.width = parseInt(N, 10) / 100 * a.width;
	}
	return a;
}
function s_(e, t, n, r, i) {
	var a = t === "", o = i && n.rich[i] || {}, s = e.lines, c = o.font || n.font, l = !1, u, d;
	if (r) {
		var f = o.padding, p = f ? f[1] + f[3] : 0;
		if (o.width != null && o.width !== "auto") {
			var m = yd(o.width, r.width) + p;
			s.length > 0 && m + r.accumWidth > r.width && (u = t.split("\n"), l = !0), r.accumWidth = m;
		} else {
			var h = l_(t, c, r.width, r.breakAll, r.accumWidth);
			r.accumWidth = h.accumWidth + p, d = h.linesWidths, u = h.lines;
		}
	}
	u || (u = t.split("\n"));
	for (var g = ud(c), _ = 0; _ < u.length; _++) {
		var v = u[_], y = new h_();
		if (y.styleName = i, y.text = v, y.isLineHolder = !v && !a, y.width = typeof o.width == "number" ? o.width : d ? d[_] : pd(g, v), !_ && !l) {
			var b = (s[s.length - 1] || (s[0] = new g_())).tokens, x = b.length;
			x === 1 && b[0].isLineHolder ? b[0] = y : (v || !x || a) && b.push(y);
		} else s.push(new g_([y]));
	}
}
function c_(e) {
	return !function(e) {
		var t = e.charCodeAt(0);
		return t >= 32 && t <= 591 || t >= 880 && t <= 4351 || t >= 4608 && t <= 5119 || t >= 7680 && t <= 8303;
	}(e) || !!v_[e];
}
function l_(e, t, n, r, i) {
	for (var a = [], o = [], s = "", c = "", l = 0, u = 0, d = ud(t), f = 0; f < e.length; f++) {
		var p = e.charAt(f);
		if (p === "\n") c && (s += c, u += l), a.push(s), o.push(u), c = s = "", u = l = 0;
		else {
			var m = fd(d, p.charCodeAt(0)), h = !r && !c_(p);
			(a.length ? u + m > n : i + u + m > n) ? u ? (s || c) && (h ? (s || (s = c, c = "", u = l = 0), a.push(s), o.push(u - l), c += p, l += m, s = "", u = l) : (c && (s += c, c = "", l = 0), a.push(s), o.push(u), s = p, u = m)) : h ? (a.push(c), o.push(l), c = p, l = m) : (a.push(p), o.push(m)) : (u += m, h ? (c += p, l += m) : (c && (s += c, c = "", l = 0), s += p));
		}
	}
	return c && (s += c), s && (a.push(s), o.push(u)), a.length === 1 && (u += i), {
		accumWidth: u,
		lines: a,
		linesWidths: o
	};
}
function u_(e, t, n, r, i, a) {
	if (e.baseX = n, e.baseY = r, e.outerWidth = e.outerHeight = null, t) {
		var o = t.width * 2, s = t.height * 2;
		Y.set(y_, gd(n, o, i), _d(r, s, a), o, s), Y.intersect(t, y_, null, b_);
		var c = b_.outIntersectRect;
		e.outerWidth = c.width, e.outerHeight = c.height, e.baseX = gd(c.x, c.width, i, !0), e.baseY = _d(c.y, c.height, a, !0);
	}
}
function d_(e) {
	return e == null ? e = "" : e += "";
}
function f_(e, t, n, r) {
	var i = new Y(gd(e.x || 0, t, e.textAlign), _d(e.y || 0, n, e.textBaseline), t, n), a = r ?? (p_(e) ? e.lineWidth : 0);
	return a > 0 && (i.x -= a / 2, i.y -= a / 2, i.width += a, i.height += a), i;
}
function p_(e) {
	var t = e.stroke;
	return t != null && t !== "none" && e.lineWidth > 0;
}
var m_, h_, g_, __, v_, y_, b_, x_ = t((() => {
	e_(), q(), wd(), ga(), m_ = /\{([a-zA-Z0-9_]+)\|([^}]*)\}/g, h_ = function() {}, g_ = function(e) {
		this.tokens = [], e && (this.tokens = e);
	}, __ = function() {
		this.width = 0, this.height = 0, this.contentWidth = 0, this.contentHeight = 0, this.outerWidth = 0, this.outerHeight = 0, this.lines = [], this.isTruncated = !1;
	}, v_ = Te(",&?/;] ".split(""), function(e, t) {
		return e[t] = !0, e;
	}, {}), y_ = new Y(0, 0, 0, 0), b_ = {
		outIntersectRect: {},
		clamp: !0
	};
})), S_, C_, w_, T_, E_, e1, t1, n1, r1 = t((() => {
	M(), mf(), ga(), q(), po(), S_ = "__zr_style_" + Math.round(Math.random() * 10), C_ = {
		shadowBlur: 0,
		shadowOffsetX: 0,
		shadowOffsetY: 0,
		shadowColor: "#000",
		opacity: 1,
		blend: "source-over"
	}, w_ = { style: {
		shadowBlur: !0,
		shadowOffsetX: !0,
		shadowOffsetY: !0,
		shadowColor: !0,
		opacity: !0
	} }, C_[S_] = !0, T_ = [
		"z",
		"z2",
		"invisible"
	], E_ = ["invisible"], e1 = function(e) {
		j(t, e);
		function t(t) {
			return e.call(this, t) || this;
		}
		return t.prototype._init = function(t) {
			for (var n = tt(t), r = 0; r < n.length; r++) {
				var i = n[r];
				i === "style" ? this.useStyle(t[i]) : e.prototype.attrKV.call(this, i, t[i]);
			}
			this.style || this.useStyle({});
		}, t.prototype.beforeBrush = function(e) {}, t.prototype.afterBrush = function() {}, t.prototype.innerBeforeBrush = function() {}, t.prototype.innerAfterBrush = function() {}, t.prototype.shouldBePainted = function(e, t, n, r) {
			var i = this.transform;
			if (this.ignore || this.invisible || this.style.opacity === 0 || this.culling && function(e, t, n) {
				return t1.copy(e.getBoundingRect()), e.transform && t1.applyTransform(e.transform), n1.width = t, n1.height = n, !t1.intersect(n1);
			}(this, e, t) || i && !i[0] && !i[3]) return !1;
			if (n && this.__clipPaths && this.__clipPaths.length) {
				for (var a = 0; a < this.__clipPaths.length; ++a) if (this.__clipPaths[a].isZeroArea()) return !1;
			}
			if (r && this.parent) for (var o = this.parent; o;) {
				if (o.ignore) return !1;
				o = o.parent;
			}
			return !0;
		}, t.prototype.contain = function(e, t) {
			return this.rectContain(e, t);
		}, t.prototype.traverse = function(e, t) {
			e.call(t, this);
		}, t.prototype.rectContain = function(e, t) {
			var n = this.transformCoordToLocal(e, t);
			return this.getBoundingRect().contain(n[0], n[1]);
		}, t.prototype.getPaintRect = function() {
			var e = this._paintRect;
			if (!this._paintRect || this.__dirty) {
				var t = this.transform, n = this.getBoundingRect(), r = this.style, i = r.shadowBlur || 0, a = r.shadowOffsetX || 0, o = r.shadowOffsetY || 0;
				e = this._paintRect || (this._paintRect = new Y(0, 0, 0, 0)), t ? Y.applyTransform(e, n, t) : e.copy(n), (i || a || o) && (e.width += i * 2 + Math.abs(a), e.height += i * 2 + Math.abs(o), e.x = Math.min(e.x, e.x + a - i), e.y = Math.min(e.y, e.y + o - i));
				var s = this.dirtyRectTolerance;
				e.isZero() || (e.x = Math.floor(e.x - s), e.y = Math.floor(e.y - s), e.width = Math.ceil(e.width + 1 + s * 2), e.height = Math.ceil(e.height + 1 + s * 2));
			}
			return e;
		}, t.prototype.setPrevPaintRect = function(e) {
			e ? (this._prevPaintRect = this._prevPaintRect || new Y(0, 0, 0, 0), this._prevPaintRect.copy(e)) : this._prevPaintRect = null;
		}, t.prototype.getPrevPaintRect = function() {
			return this._prevPaintRect;
		}, t.prototype.animateStyle = function(e) {
			return this.animate("style", e);
		}, t.prototype.updateDuringAnimation = function(e) {
			e === "style" ? this.dirtyStyle() : this.markRedraw();
		}, t.prototype.attrKV = function(t, n) {
			t === "style" ? this.style ? this.setStyle(n) : this.useStyle(n) : e.prototype.attrKV.call(this, t, n);
		}, t.prototype.setStyle = function(e, t) {
			return typeof e == "string" ? this.style[e] = t : L(this.style, e), this.dirtyStyle(), this;
		}, t.prototype.dirtyStyle = function(e) {
			e || this.markRedraw(), this.__dirty |= 2, this._rect && (this._rect = null);
		}, t.prototype.dirty = function() {
			this.dirtyStyle();
		}, t.prototype.styleChanged = function() {
			return !!(this.__dirty & 2);
		}, t.prototype.styleUpdated = function() {
			this.__dirty &= -3;
		}, t.prototype.createStyle = function(e) {
			return bt(C_, e);
		}, t.prototype.useStyle = function(e) {
			e[S_] || (e = this.createStyle(e)), this.style = e, this.dirtyStyle();
		}, t.prototype._useHoverStyle = function(e) {
			this.__hoverStyle = e;
		}, t.prototype.isStyleObject = function(e) {
			return e[S_];
		}, t.prototype._innerSaveToNormal = function(t) {
			e.prototype._innerSaveToNormal.call(this, t);
			var n = this._normalState;
			t.style && !n.style && (n.style = this._mergeStyle(this.createStyle(), this.style)), this._savePrimaryToNormal(t, n, T_);
		}, t.prototype._applyStateObj = function(t, n, r, i, a, o) {
			e.prototype._applyStateObj.call(this, t, n, r, i, a, o);
			var s = !(n && i), c = this.__inHover === 1, l;
			if (n && n.style ? a ? i ? l = n.style : (l = this._mergeStyle(this.createStyle(), r.style), this._mergeStyle(l, n.style)) : (l = this._mergeStyle(this.createStyle(), i ? this.style : r.style), this._mergeStyle(l, n.style)) : s && (l = r.style), l) {
				if (a) {
					var u = this.style;
					if (this.style = this.createStyle(s ? {} : u), s) for (var d = tt(u), f = 0; f < d.length; f++) {
						var p = d[f];
						p in l && (l[p] = l[p], this.style[p] = u[p]);
					}
					for (var m = tt(l), f = 0; f < m.length; f++) {
						var p = m[f];
						this.style[p] = this.style[p];
					}
					this._transitionState(t, { style: l }, o, this.getAnimationStyleProps());
				} else c ? this._useHoverStyle(l) : this.useStyle(l);
			}
			if (!c) for (var h = this.__inHover ? E_ : T_, f = 0; f < h.length; f++) {
				var p = h[f];
				n && n[p] != null ? this[p] = n[p] : s && r[p] != null && (this[p] = r[p]);
			}
		}, t.prototype._mergeStates = function(t) {
			for (var n = e.prototype._mergeStates.call(this, t), r, i = 0; i < t.length; i++) {
				var a = t[i];
				a.style && (r = r || {}, this._mergeStyle(r, a.style));
			}
			return r && (n.style = r), n;
		}, t.prototype._mergeStyle = function(e, t) {
			return L(e, t), e;
		}, t.prototype.getAnimationStyleProps = function() {
			return w_;
		}, t.initDefaultProps = (function() {
			var e = t.prototype;
			e.type = "displayable", e.invisible = !1, e.z = 0, e.z2 = 0, e.zlevel = 0, e.culling = !1, e.cursor = "pointer", e.rectHover = !1, e.incremental = 0, e._rect = null, e.dirtyRectTolerance = 0, e.__dirty = 3;
		})(), t;
	}(pf), t1 = new Y(0, 0, 0, 0), n1 = new Y(0, 0, 0, 0);
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/core/bbox.js
function i1(e, t, n, r, i, a) {
	i[0] = c1(e, n), i[1] = c1(t, r), a[0] = l1(e, n), a[1] = l1(t, r);
}
function a1(e, t, n, r, i, a, o, s, c, l) {
	var u = ts, d = To, f = u(e, n, i, o, g1);
	c[0] = 1e400, c[1] = 1e400, l[0] = -1e400, l[1] = -1e400;
	for (var p = 0; p < f; p++) {
		var m = d(e, n, i, o, g1[p]);
		c[0] = c1(m, c[0]), l[0] = l1(m, l[0]);
	}
	f = u(t, r, a, s, _1);
	for (var p = 0; p < f; p++) {
		var h = d(t, r, a, s, _1[p]);
		c[1] = c1(h, c[1]), l[1] = l1(h, l[1]);
	}
	c[0] = c1(e, c[0]), l[0] = l1(e, l[0]), c[0] = c1(o, c[0]), l[0] = l1(o, l[0]), c[1] = c1(t, c[1]), l[1] = l1(t, l[1]), c[1] = c1(s, c[1]), l[1] = l1(s, l[1]);
}
function o1(e, t, n, r, i, a, o, s) {
	var c = cs, l = as, u = l1(c1(c(e, n, i), 1), 0), d = l1(c1(c(t, r, a), 1), 0), f = l(e, n, i, u), p = l(t, r, a, d);
	o[0] = c1(e, i, f), o[1] = c1(t, a, p), s[0] = l1(e, i, f), s[1] = l1(t, a, p);
}
function s1(e, t, n, r, i, a, o, s, c) {
	var l = En, u = er, d = Math.abs(i - a);
	if (d % f1 < 1e-4 && d > 1e-4) s[0] = e - n, s[1] = t - r, c[0] = e + n, c[1] = t + r;
	else {
		if (p1[0] = d1(i) * n + e, p1[1] = u1(i) * r + t, m1[0] = d1(a) * n + e, m1[1] = u1(a) * r + t, l(s, p1, m1), u(c, p1, m1), (i %= f1) < 0 && (i += f1), (a %= f1) < 0 && (a += f1), i > a && !o ? a += f1 : i < a && o && (i += f1), o) {
			var f = a;
			a = i, i = f;
		}
		for (var p = 0; p < a; p += Math.PI / 2) p > i && (h1[0] = d1(p) * n + e, h1[1] = u1(p) * r + t, l(s, h1, s), u(c, h1, c));
	}
}
var c1, l1, u1, d1, f1, p1, m1, h1, g1, _1, v1 = t((() => {
	rr(), xs(), c1 = Math.min, l1 = Math.max, u1 = Math.sin, d1 = Math.cos, f1 = Math.PI * 2, p1 = gn(), m1 = gn(), h1 = gn(), g1 = [], _1 = [];
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/core/PathProxy.js
function y1(e) {
	return Math.round(e / o0 * 1e8) / 1e8 % 2 * o0;
}
function b1(e, t) {
	var n = y1(e[0]);
	n < 0 && (n += s0);
	var r = n - e[0], i = e[1];
	i += r, !t && i - n >= s0 ? i = n + s0 : t && n - i >= s0 ? i = n - s0 : !t && n > i ? i = n + (s0 - y1(n - i)) : t && n < i && (i = n - (s0 - y1(i - n))), e[0] = n, e[1] = i;
}
var x1, S1, C1, w1, T1, E1, e0, t0, n0, r0, i0, a0, o0, s0, c0, l0, u0, d0 = t((() => {
	rr(), ga(), wu(), v1(), xs(), x1 = {
		M: 1,
		L: 2,
		C: 3,
		Q: 4,
		A: 5,
		Z: 6,
		R: 7
	}, S1 = [], C1 = [], w1 = [], T1 = [], E1 = [], e0 = [], t0 = Math.min, n0 = Math.max, r0 = Math.cos, i0 = Math.sin, a0 = Math.abs, o0 = Math.PI, s0 = o0 * 2, c0 = typeof Float32Array < "u", l0 = [], u0 = function() {
		function e(e) {
			this.dpr = 1, this._xi = 0, this._yi = 0, this._x0 = 0, this._y0 = 0, this._len = 0, e && (this._saveData = !1), this._saveData && (this.data = []);
		}
		return e.prototype.increaseVersion = function() {
			this._version++;
		}, e.prototype.getVersion = function() {
			return this._version;
		}, e.prototype.setScale = function(e, t, n) {
			(n = n || 0) > 0 && (this._ux = a0(n / yu / e) || 0, this._uy = a0(n / yu / t) || 0);
		}, e.prototype.setDPR = function(e) {
			this.dpr = e;
		}, e.prototype.setContext = function(e) {
			this._ctx = e;
		}, e.prototype.getContext = function() {
			return this._ctx;
		}, e.prototype.beginPath = function() {
			return this._ctx && this._ctx.beginPath(), this.reset(), this;
		}, e.prototype.reset = function() {
			this._saveData && (this._len = 0), this._pathSegLen && (this._pathSegLen = null, this._pathLen = 0), this._version++;
		}, e.prototype.moveTo = function(e, t) {
			return this._drawPendingPt(), this.addData(x1.M, e, t), this._ctx && this._ctx.moveTo(e, t), this._x0 = e, this._y0 = t, this._xi = e, this._yi = t, this;
		}, e.prototype.lineTo = function(e, t) {
			var n = a0(e - this._xi), r = a0(t - this._yi), i = n > this._ux || r > this._uy;
			if (this.addData(x1.L, e, t), this._ctx && i && this._ctx.lineTo(e, t), i) this._xi = e, this._yi = t, this._pendingPtDist = 0;
			else {
				var a = n * n + r * r;
				a > this._pendingPtDist && (this._pendingPtX = e, this._pendingPtY = t, this._pendingPtDist = a);
			}
			return this;
		}, e.prototype.bezierCurveTo = function(e, t, n, r, i, a) {
			return this._drawPendingPt(), this.addData(x1.C, e, t, n, r, i, a), this._ctx && this._ctx.bezierCurveTo(e, t, n, r, i, a), this._xi = i, this._yi = a, this;
		}, e.prototype.quadraticCurveTo = function(e, t, n, r) {
			return this._drawPendingPt(), this.addData(x1.Q, e, t, n, r), this._ctx && this._ctx.quadraticCurveTo(e, t, n, r), this._xi = n, this._yi = r, this;
		}, e.prototype.arc = function(e, t, n, r, i, a) {
			this._drawPendingPt(), l0[0] = r, l0[1] = i, b1(l0, a), r = l0[0], i = l0[1];
			var o = i - r;
			return this.addData(x1.A, e, t, n, n, r, o, 0, +!a), this._ctx && this._ctx.arc(e, t, n, r, i, a), this._xi = r0(i) * n + e, this._yi = i0(i) * n + t, this;
		}, e.prototype.arcTo = function(e, t, n, r, i) {
			return this._drawPendingPt(), this._ctx && this._ctx.arcTo(e, t, n, r, i), this;
		}, e.prototype.rect = function(e, t, n, r) {
			return this._drawPendingPt(), this._ctx && this._ctx.rect(e, t, n, r), this.addData(x1.R, e, t, n, r), this;
		}, e.prototype.closePath = function() {
			this._drawPendingPt(), this.addData(x1.Z);
			var e = this._ctx, t = this._x0, n = this._y0;
			return e && e.closePath(), this._xi = t, this._yi = n, this;
		}, e.prototype.fill = function(e) {
			e && e.fill(), this.toStatic();
		}, e.prototype.stroke = function(e) {
			e && e.stroke(), this.toStatic();
		}, e.prototype.len = function() {
			return this._len;
		}, e.prototype.setData = function(e) {
			if (this._saveData) {
				var t = e.length;
				!(this.data && this.data.length === t) && c0 && (this.data = new Float32Array(t));
				for (var n = 0; n < t; n++) this.data[n] = e[n];
				this._len = t;
			}
		}, e.prototype.appendPath = function(e) {
			if (this._saveData) {
				e instanceof Array || (e = [e]);
				for (var t = e.length, n = 0, r = this._len, i = 0; i < t; i++) n += e[i].len();
				var a = this.data;
				if (c0 && (a instanceof Float32Array || !a) && (this.data = new Float32Array(r + n), r > 0 && a)) for (var o = 0; o < r; o++) this.data[o] = a[o];
				for (var i = 0; i < t; i++) for (var s = e[i].data, o = 0; o < s.length; o++) this.data[r++] = s[o];
				this._len = r;
			}
		}, e.prototype.addData = function(e, t, n, r, i, a, o, s, c) {
			if (this._saveData) {
				var l = this.data;
				this._len + arguments.length > l.length && (this._expandData(), l = this.data);
				for (var u = 0; u < arguments.length; u++) l[this._len++] = arguments[u];
			}
		}, e.prototype._drawPendingPt = function() {
			this._pendingPtDist > 0 && (this._ctx && this._ctx.lineTo(this._pendingPtX, this._pendingPtY), this._pendingPtDist = 0);
		}, e.prototype._expandData = function() {
			if (!(this.data instanceof Array)) {
				for (var e = [], t = 0; t < this._len; t++) e[t] = this.data[t];
				this.data = e;
			}
		}, e.prototype.toStatic = function() {
			if (this._saveData) {
				this._drawPendingPt();
				var e = this.data;
				e instanceof Array && (e.length = this._len, c0 && this._len > 11 && (this.data = new Float32Array(e)));
			}
		}, e.prototype.getBoundingRect = function() {
			w1[0] = w1[1] = E1[0] = E1[1] = Number.MAX_VALUE, T1[0] = T1[1] = e0[0] = e0[1] = -Number.MAX_VALUE;
			for (var e = this.data, t = 0, n = 0, r = 0, i = 0, a = 0; a < this._len;) {
				var o = e[a++], s = a === 1;
				switch (s && (t = e[a], n = e[a + 1], r = t, i = n), o) {
					case x1.M:
						t = r = e[a++], n = i = e[a++], E1[0] = r, E1[1] = i, e0[0] = r, e0[1] = i;
						break;
					case x1.L:
						i1(t, n, e[a], e[a + 1], E1, e0), t = e[a++], n = e[a++];
						break;
					case x1.C:
						a1(t, n, e[a++], e[a++], e[a++], e[a++], e[a], e[a + 1], E1, e0), t = e[a++], n = e[a++];
						break;
					case x1.Q:
						o1(t, n, e[a++], e[a++], e[a], e[a + 1], E1, e0), t = e[a++], n = e[a++];
						break;
					case x1.A:
						var c = e[a++], l = e[a++], u = e[a++], d = e[a++], f = e[a++], p = e[a++] + f;
						a += 1;
						var m = !e[a++];
						s && (r = r0(f) * u + c, i = i0(f) * d + l), s1(c, l, u, d, f, p, m, E1, e0), t = r0(p) * u + c, n = i0(p) * d + l;
						break;
					case x1.R:
						r = t = e[a++], i = n = e[a++];
						var h = e[a++], g = e[a++];
						i1(r, i, r + h, i + g, E1, e0);
						break;
					case x1.Z: t = r, n = i;
				}
				En(w1, w1, E1), er(T1, T1, e0);
			}
			return a === 0 && (w1[0] = w1[1] = T1[0] = T1[1] = 0), new Y(w1[0], w1[1], T1[0] - w1[0], T1[1] - w1[1]);
		}, e.prototype._calculateLength = function() {
			var e = this.data, t = this._len, n = this._ux, r = this._uy, i = 0, a = 0, o = 0, s = 0;
			this._pathSegLen || (this._pathSegLen = []);
			for (var c = this._pathSegLen, l = 0, u = 0, d = 0; d < t;) {
				var f = e[d++], p = d === 1;
				p && (i = e[d], a = e[d + 1], o = i, s = a);
				var m = -1;
				switch (f) {
					case x1.M:
						i = o = e[d++], a = s = e[d++];
						break;
					case x1.L:
						var h = e[d++], g = e[d++], _ = h - i, v = g - a;
						(a0(_) > n || a0(v) > r || d === t - 1) && (m = Math.sqrt(_ * _ + v * v), i = h, a = g);
						break;
					case x1.C:
						var y = e[d++], b = e[d++], h = e[d++], g = e[d++], x = e[d++], S = e[d++];
						m = is(i, a, y, b, h, g, x, S, 10), i = x, a = S;
						break;
					case x1.Q:
						var y = e[d++], b = e[d++], h = e[d++], g = e[d++];
						m = ds(i, a, y, b, h, g, 10), i = h, a = g;
						break;
					case x1.A:
						var C = e[d++], w = e[d++], T = e[d++], E = e[d++], D = e[d++], O = e[d++], k = O + D;
						d += 1, p && (o = r0(D) * T + C, s = i0(D) * E + w), m = n0(T, E) * t0(s0, Math.abs(O)), i = r0(k) * T + C, a = i0(k) * E + w;
						break;
					case x1.R:
						o = i = e[d++], s = a = e[d++];
						var A = e[d++], ee = e[d++];
						m = A * 2 + ee * 2;
						break;
					case x1.Z:
						var _ = o - i, v = s - a;
						m = Math.sqrt(_ * _ + v * v), i = o, a = s;
				}
				m >= 0 && (c[u++] = m, l += m);
			}
			return this._pathLen = l, l;
		}, e.prototype.rebuildPath = function(e, t) {
			var n = this.data, r = this._ux, i = this._uy, a = this._len, o, s, c, l, u, d, f = t < 1, p, m, h = 0, g = 0, _, v = 0, y, b;
			if (!(f && (this._pathSegLen || this._calculateLength(), p = this._pathSegLen, m = this._pathLen, !(_ = t * m)))) e: for (var x = 0; x < a;) {
				var S = n[x++], C = x === 1;
				switch (C && (c = n[x], l = n[x + 1], o = c, s = l), S !== x1.L && v > 0 && (e.lineTo(y, b), v = 0), S) {
					case x1.M:
						o = c = n[x++], s = l = n[x++], e.moveTo(c, l);
						break;
					case x1.L:
						u = n[x++], d = n[x++];
						var w = a0(u - c), T = a0(d - l);
						if (w > r || T > i) {
							if (f) {
								var E = p[g++];
								if (h + E > _) {
									var D = (_ - h) / E;
									e.lineTo(c * (1 - D) + u * D, l * (1 - D) + d * D);
									break e;
								}
								h += E;
							}
							e.lineTo(u, d), c = u, l = d, v = 0;
						} else {
							var O = w * w + T * T;
							O > v && (y = u, b = d, v = O);
						}
						break;
					case x1.C:
						var k = n[x++], A = n[x++], ee = n[x++], te = n[x++], ne = n[x++], re = n[x++];
						if (f) {
							var E = p[g++];
							if (h + E > _) {
								var D = (_ - h) / E;
								ns(c, k, ee, ne, D, S1), ns(l, A, te, re, D, C1), e.bezierCurveTo(S1[1], C1[1], S1[2], C1[2], S1[3], C1[3]);
								break e;
							}
							h += E;
						}
						e.bezierCurveTo(k, A, ee, te, ne, re), c = ne, l = re;
						break;
					case x1.Q:
						var k = n[x++], A = n[x++], ee = n[x++], te = n[x++];
						if (f) {
							var E = p[g++];
							if (h + E > _) {
								var D = (_ - h) / E;
								ls(c, k, ee, D, S1), ls(l, A, te, D, C1), e.quadraticCurveTo(S1[1], C1[1], S1[2], C1[2]);
								break e;
							}
							h += E;
						}
						e.quadraticCurveTo(k, A, ee, te), c = ee, l = te;
						break;
					case x1.A:
						var ie = n[x++], j = n[x++], ae = n[x++], M = n[x++], oe = n[x++], se = n[x++], N = n[x++], ce = !n[x++], le = ae > M ? ae : M, P = a0(ae - M) > .001, ue = oe + se, F = !1;
						if (f) {
							var E = p[g++];
							h + E > _ && (ue = oe + se * (_ - h) / E, F = !0), h += E;
						}
						if (P && e.ellipse ? e.ellipse(ie, j, ae, M, N, oe, ue, ce) : e.arc(ie, j, le, oe, ue, ce), F) break e;
						C && (o = r0(oe) * ae + ie, s = i0(oe) * M + j), c = r0(ue) * ae + ie, l = i0(ue) * M + j;
						break;
					case x1.R:
						o = c = n[x], s = l = n[x + 1], u = n[x++], d = n[x++];
						var de = n[x++], fe = n[x++];
						if (f) {
							var E = p[g++];
							if (h + E > _) {
								var pe = _ - h;
								e.moveTo(u, d), e.lineTo(u + t0(pe, de), d), (pe -= de) > 0 && e.lineTo(u + de, d + t0(pe, fe)), (pe -= fe) > 0 && e.lineTo(u + n0(de - pe, 0), d + fe), (pe -= de) > 0 && e.lineTo(u, d + n0(fe - pe, 0));
								break e;
							}
							h += E;
						}
						e.rect(u, d, de, fe);
						break;
					case x1.Z:
						if (f) {
							var E = p[g++];
							if (h + E > _) {
								var D = (_ - h) / E;
								e.lineTo(c * (1 - D) + o * D, l * (1 - D) + s * D);
								break e;
							}
							h += E;
						}
						e.closePath(), c = o, l = s;
				}
			}
		}, e.prototype.clone = function() {
			var t = new e(), n = this.data;
			return t.data = n.slice ? n.slice() : Array.prototype.slice.call(n), t._len = this._len, t;
		}, e.prototype.canSave = function() {
			return !!this._saveData;
		}, e.CMD = x1, e.initDefaultProps = (function() {
			var t = e.prototype;
			t._saveData = !0, t._ux = 0, t._uy = 0, t._pendingPtDist = 0, t._version = 0;
		})(), e;
	}();
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/contain/line.js
function f0(e, t, n, r, i, a, o) {
	if (i === 0) return !1;
	var s = i, c = 0, l = e;
	if (o > t + s && o > r + s || o < t - s && o < r - s || a > e + s && a > n + s || a < e - s && a < n - s) return !1;
	if (e !== n) c = (t - r) / (e - n), l = (e * r - n * t) / (e - n);
	else return Math.abs(a - e) <= s / 2;
	var u = c * a - o + l;
	return u * u / (c * c + 1) <= s / 2 * s / 2;
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/contain/cubic.js
function p0(e, t, n, r, i, a, o, s, c, l, u) {
	if (c === 0) return !1;
	var d = c;
	return u > t + d && u > r + d && u > a + d && u > s + d || u < t - d && u < r - d && u < a - d && u < s - d || l > e + d && l > n + d && l > i + d && l > o + d || l < e - d && l < n - d && l < i - d && l < o - d ? !1 : rs(e, t, n, r, i, a, o, s, l, u, null) <= d / 2;
}
var m0 = t((() => {
	xs();
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/contain/quadratic.js
function h0(e, t, n, r, i, a, o, s, c) {
	if (o === 0) return !1;
	var l = o;
	return c > t + l && c > r + l && c > a + l || c < t - l && c < r - l && c < a - l || s > e + l && s > n + l && s > i + l || s < e - l && s < n - l && s < i - l ? !1 : us(e, t, n, r, i, a, s, c, null) <= l / 2;
}
var g0 = t((() => {
	xs();
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/contain/util.js
function _0(e) {
	return (e %= v0) < 0 && (e += v0), e;
}
var v0, y0 = t((() => {
	v0 = Math.PI * 2;
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/contain/arc.js
function b0(e, t, n, r, i, a, o, s, c) {
	if (o === 0) return !1;
	var l = o;
	s -= e, c -= t;
	var u = Math.sqrt(s * s + c * c);
	if (u - l > n || u + l < n) return !1;
	if (Math.abs(r - i) % x0 < 1e-4) return !0;
	if (a) {
		var d = r;
		r = _0(i), i = _0(d);
	} else r = _0(r), i = _0(i);
	r > i && (i += x0);
	var f = Math.atan2(c, s);
	return f < 0 && (f += x0), f >= r && f <= i || f + x0 >= r && f + x0 <= i;
}
var x0, S0 = t((() => {
	y0(), x0 = Math.PI * 2;
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/contain/windingLine.js
function C0(e, t, n, r, i, a) {
	if (a > t && a > r || a < t && a < r || r === t) return 0;
	var o = (a - t) / (r - t), s = r < t ? 1 : -1;
	(o === 1 || o === 0) && (s = r < t ? .5 : -.5);
	var c = o * (n - e) + e;
	return c === i ? 1e400 : c > i ? s : 0;
}
function w0() {
	var e = ov[0];
	ov[0] = ov[1], ov[1] = e;
}
function T0(e, t, n, r, i, a, o, s, c, l) {
	if (l > t && l > r && l > a && l > s || l < t && l < r && l < a && l < s) return 0;
	var u = es(t, r, a, s, l, av);
	if (u === 0) return 0;
	for (var d = 0, f = -1, p = void 0, m = void 0, h = 0; h < u; h++) {
		var g = av[h], _ = g === 0 || g === 1 ? .5 : 1;
		To(e, n, i, o, g) < c || (f < 0 && (f = ts(t, r, a, s, ov), ov[1] < ov[0] && f > 1 && w0(), p = To(t, r, a, s, ov[0]), f > 1 && (m = To(t, r, a, s, ov[1]))), f === 2 ? g < ov[0] ? d += p < t ? _ : -_ : g < ov[1] ? d += m < p ? _ : -_ : d += s < m ? _ : -_ : g < ov[0] ? d += p < t ? _ : -_ : d += s < p ? _ : -_);
	}
	return d;
}
function E0(e, t, n, r, i, a, o, s) {
	if (s > t && s > r && s > a || s < t && s < r && s < a) return 0;
	var c = ss(t, r, a, s, av);
	if (c === 0) return 0;
	var l = cs(t, r, a);
	if (l >= 0 && l <= 1) {
		for (var u = 0, d = as(t, r, a, l), f = 0; f < c; f++) {
			var p = av[f] === 0 || av[f] === 1 ? .5 : 1, m = as(e, n, i, av[f]);
			m < o || (av[f] < l ? u += d < t ? p : -p : u += a < d ? p : -p);
		}
		return u;
	}
	var p = av[0] === 0 || av[0] === 1 ? .5 : 1, m = as(e, n, i, av[0]);
	return m < o ? 0 : a < t ? p : -p;
}
function ev(e, t, n, r, i, a, o, s) {
	if ((s -= t) > n || s < -n) return 0;
	var c = Math.sqrt(n * n - s * s);
	av[0] = -c, av[1] = c;
	var l = Math.abs(r - i);
	if (l < 1e-4) return 0;
	if (l >= rv - 1e-4) {
		r = 0, i = rv;
		var u = a ? 1 : -1;
		return o >= av[0] + e && o <= av[1] + e ? u : 0;
	}
	if (r > i) {
		var d = r;
		r = i, i = d;
	}
	r < 0 && (r += rv, i += rv);
	for (var f = 0, p = 0; p < 2; p++) {
		var m = av[p];
		if (m + e > o) {
			var h = Math.atan2(s, m), u = a ? 1 : -1;
			h < 0 && (h = rv + h), (h >= r && h <= i || h + rv >= r && h + rv <= i) && (h > Math.PI / 2 && h < Math.PI * 1.5 && (u = -u), f += u);
		}
	}
	return f;
}
function tv(e, t, n, r, i) {
	for (var a = e.data, o = e.len(), s = 0, c = 0, l = 0, u = 0, d = 0, f, p, m = 0; m < o;) {
		var h = a[m++], g = m === 1;
		switch (h === nv.M && m > 1 && (n || (s += C0(c, l, u, d, r, i))), g && (c = a[m], l = a[m + 1], u = c, d = l), h) {
			case nv.M:
				u = a[m++], d = a[m++], c = u, l = d;
				break;
			case nv.L:
				if (n) {
					if (f0(c, l, a[m], a[m + 1], t, r, i)) return !0;
				} else s += C0(c, l, a[m], a[m + 1], r, i) || 0;
				c = a[m++], l = a[m++];
				break;
			case nv.C:
				if (n) {
					if (p0(c, l, a[m++], a[m++], a[m++], a[m++], a[m], a[m + 1], t, r, i)) return !0;
				} else s += T0(c, l, a[m++], a[m++], a[m++], a[m++], a[m], a[m + 1], r, i) || 0;
				c = a[m++], l = a[m++];
				break;
			case nv.Q:
				if (n) {
					if (h0(c, l, a[m++], a[m++], a[m], a[m + 1], t, r, i)) return !0;
				} else s += E0(c, l, a[m++], a[m++], a[m], a[m + 1], r, i) || 0;
				c = a[m++], l = a[m++];
				break;
			case nv.A:
				var _ = a[m++], v = a[m++], y = a[m++], b = a[m++], x = a[m++], S = a[m++];
				m += 1;
				var C = !!(1 - a[m++]);
				f = Math.cos(x) * y + _, p = Math.sin(x) * b + v, g ? (u = f, d = p) : s += C0(c, l, f, p, r, i);
				var w = (r - _) * b / y + _;
				if (n) {
					if (b0(_, v, b, x, x + S, C, t, w, i)) return !0;
				} else s += ev(_, v, b, x, x + S, C, w, i);
				c = Math.cos(x + S) * y + _, l = Math.sin(x + S) * b + v;
				break;
			case nv.R:
				u = c = a[m++], d = l = a[m++];
				var T = a[m++], E = a[m++];
				if (f = u + T, p = d + E, n) {
					if (f0(u, d, f, d, t, r, i) || f0(f, d, f, p, t, r, i) || f0(f, p, u, p, t, r, i) || f0(u, p, u, d, t, r, i)) return !0;
				} else s += C0(f, d, f, p, r, i), s += C0(u, p, u, d, r, i);
				break;
			case nv.Z:
				if (n) {
					if (f0(c, l, u, d, t, r, i)) return !0;
				} else s += C0(c, l, u, d, r, i);
				c = u, l = d;
		}
	}
	return !n && !function(e, t) {
		return Math.abs(e - t) < iv;
	}(l, d) && (s += C0(c, l, u, d, r, i) || 0), s !== 0;
}
var nv, rv, iv, av, ov, sv = t((() => {
	d0(), m0(), g0(), S0(), xs(), nv = u0.CMD, rv = Math.PI * 2, iv = 1e-4, av = [
		-1,
		-1,
		-1
	], ov = [-1, -1];
})), cv, lv, uv, dv, fv = t((() => {
	M(), r1(), mf(), d0(), sv(), q(), Ec(), wu(), po(), ld(), cv = be({
		fill: "#000",
		stroke: null,
		strokePercent: 1,
		fillOpacity: 1,
		strokeOpacity: 1,
		lineDashOffset: 0,
		lineWidth: 1,
		lineCap: "butt",
		miterLimit: 10,
		strokeNoScale: !1,
		strokeFirst: !1
	}, C_), lv = { style: be({
		fill: !0,
		stroke: !0,
		strokePercent: !0,
		fillOpacity: !0,
		strokeOpacity: !0,
		lineDashOffset: !0,
		lineWidth: !0,
		miterLimit: !0
	}, w_.style) }, uv = cd.concat([
		"invisible",
		"culling",
		"z",
		"z2",
		"zlevel",
		"parent"
	]), dv = function(e) {
		j(t, e);
		function t(t) {
			return e.call(this, t) || this;
		}
		return t.prototype.update = function() {
			var n = this;
			e.prototype.update.call(this);
			var r = this.style;
			if (r.decal) {
				var i = this._decalEl = this._decalEl || new t();
				i.buildPath === t.prototype.buildPath && (i.buildPath = function(e) {
					n.buildPath(e, n.shape);
				}), i.silent = !0;
				var a = i.style;
				for (var o in r) a[o] !== r[o] && (a[o] = r[o]);
				a.fill = r.fill ? r.decal : null, a.decal = null, a.shadowColor = null, r.strokeFirst && (a.stroke = null);
				for (var s = 0; s < uv.length; ++s) i[uv[s]] = this[uv[s]];
				i.__dirty |= 1;
			} else this._decalEl && (this._decalEl = null);
		}, t.prototype.getDecalElement = function() {
			return this._decalEl;
		}, t.prototype._init = function(t) {
			var n = tt(t);
			this.shape = this.getDefaultShape();
			var r = this.getDefaultStyle();
			r && this.useStyle(r);
			for (var i = 0; i < n.length; i++) {
				var a = n[i], o = t[a];
				a === "style" ? this.style ? L(this.style, o) : this.useStyle(o) : a === "shape" ? L(this.shape, o) : e.prototype.attrKV.call(this, a, o);
			}
			this.style || this.useStyle({});
		}, t.prototype.getDefaultStyle = function() {
			return null;
		}, t.prototype.getDefaultShape = function() {
			return {};
		}, t.prototype.canBeInsideText = function() {
			return this.hasFill();
		}, t.prototype.getInsideTextFill = function() {
			var e = this.style.fill;
			if (e !== "none") {
				if (H(e)) {
					var t = bc(e, 0);
					return t > .5 ? xu : t > .2 ? Cu : Su;
				}
				if (e) return Su;
			}
			return xu;
		}, t.prototype.getInsideTextStroke = function(e) {
			var t = this.style.fill;
			if (H(t)) {
				var n = this.__zr;
				if (!!(n && n.isDarkMode()) == bc(e, 0) < .4) return t;
			}
		}, t.prototype.buildPath = function(e, t, n) {}, t.prototype.pathUpdated = function() {
			this.__dirty &= -5;
		}, t.prototype.getUpdatedPathProxy = function(e) {
			return !this.path && this.createPathProxy(), this.path.beginPath(), this.buildPath(this.path, this.shape, e), this.path;
		}, t.prototype.createPathProxy = function() {
			this.path = new u0(!1);
		}, t.prototype.hasStroke = function() {
			var e = this.style, t = e.stroke;
			return !(t == null || t === "none" || !(e.lineWidth > 0));
		}, t.prototype.hasFill = function() {
			var e = this.style.fill;
			return e != null && e !== "none";
		}, t.prototype.getBoundingRect = function() {
			var e = this._rect, t = this.style, n = !e;
			if (n) {
				var r = !1;
				this.path || (r = !0, this.createPathProxy());
				var i = this.path;
				(r || this.__dirty & 4) && (i.beginPath(), this.buildPath(i, this.shape, !1), this.pathUpdated()), e = i.getBoundingRect();
			}
			if (this._rect = e, this.hasStroke() && this.path && this.path.len() > 0) {
				var a = this._rectStroke || (this._rectStroke = e.clone());
				if (this.__dirty || n) {
					a.copy(e);
					var o = t.strokeNoScale ? this.getLineScale() : 1, s = t.lineWidth;
					if (!this.hasFill()) {
						var c = this.strokeContainThreshold;
						s = Math.max(s, c ?? 4);
					}
					o > 1e-10 && (a.width += s / o, a.height += s / o, a.x -= s / o / 2, a.y -= s / o / 2);
				}
				return a;
			}
			return e;
		}, t.prototype.contain = function(e, t) {
			var n = this.transformCoordToLocal(e, t), r = this.getBoundingRect(), i = this.style;
			if (e = n[0], t = n[1], r.contain(e, t)) {
				var a = this.path;
				if (this.hasStroke()) {
					var o = i.lineWidth, s = i.strokeNoScale ? this.getLineScale() : 1;
					if (s > 1e-10 && (this.hasFill() || (o = Math.max(o, this.strokeContainThreshold)), function(e, t, n, r) {
						return tv(e, t, !0, n, r);
					}(a, o / s, e, t))) return !0;
				}
				if (this.hasFill()) return function(e, t, n) {
					return tv(e, 0, !1, t, n);
				}(a, e, t);
			}
			return !1;
		}, t.prototype.dirtyShape = function() {
			this.__dirty |= 4, this._rect && (this._rect = null), this._decalEl && this._decalEl.dirtyShape(), this.markRedraw();
		}, t.prototype.dirty = function() {
			this.dirtyStyle(), this.dirtyShape();
		}, t.prototype.animateShape = function(e) {
			return this.animate("shape", e);
		}, t.prototype.updateDuringAnimation = function(e) {
			e === "style" ? this.dirtyStyle() : e === "shape" ? this.dirtyShape() : this.markRedraw();
		}, t.prototype.attrKV = function(t, n) {
			t === "shape" ? this.setShape(n) : e.prototype.attrKV.call(this, t, n);
		}, t.prototype.setShape = function(e, t) {
			var n = this.shape;
			return n || (n = this.shape = {}), typeof e == "string" ? n[e] = t : L(n, e), this.dirtyShape(), this;
		}, t.prototype.shapeChanged = function() {
			return !!(this.__dirty & 4);
		}, t.prototype.createStyle = function(e) {
			return bt(cv, e);
		}, t.prototype._innerSaveToNormal = function(t) {
			e.prototype._innerSaveToNormal.call(this, t);
			var n = this._normalState;
			t.shape && !n.shape && (n.shape = L({}, this.shape));
		}, t.prototype._applyStateObj = function(t, n, r, i, a, o) {
			if (e.prototype._applyStateObj.call(this, t, n, r, i, a, o), this.__inHover !== 1) {
				var s = !(n && i), c;
				if (n && n.shape ? a ? i ? c = n.shape : (c = L({}, r.shape), L(c, n.shape)) : (c = L({}, i ? this.shape : r.shape), L(c, n.shape)) : s && (c = r.shape), c) {
					if (a) {
						this.shape = L({}, this.shape);
						for (var l = {}, u = tt(c), d = 0; d < u.length; d++) {
							var f = u[d];
							typeof c[f] == "object" ? this.shape[f] = c[f] : l[f] = c[f];
						}
						this._transitionState(t, { shape: l }, o);
					} else this.shape = c, this.dirtyShape();
				}
			}
		}, t.prototype._mergeStates = function(t) {
			for (var n = e.prototype._mergeStates.call(this, t), r, i = 0; i < t.length; i++) {
				var a = t[i];
				a.shape && (r = r || {}, this._mergeStyle(r, a.shape));
			}
			return r && (n.shape = r), n;
		}, t.prototype.getAnimationStyleProps = function() {
			return lv;
		}, t.prototype.isZeroArea = function() {
			return !1;
		}, t.extend = function(e) {
			var n = function(t) {
				j(n, t);
				function n(n) {
					var r = t.call(this, n) || this;
					return e.init && e.init.call(r, n), r;
				}
				return n.prototype.getDefaultStyle = function() {
					return I(e.style);
				}, n.prototype.getDefaultShape = function() {
					return I(e.shape);
				}, n;
			}(t);
			for (var r in e) typeof e[r] == "function" && (n.prototype[r] = e[r]);
			return n;
		}, t.initDefaultProps = (function() {
			var e = t.prototype;
			e.type = "path", e.strokeContainThreshold = 5, e.segmentIgnoreThreshold = 0, e.subPixelOptimize = !1, e.autoBatch = !1, e.__dirty = 7;
		})(), t;
	}(e1);
})), pv, mv, hv = t((() => {
	M(), r1(), fv(), q(), he(), x_(), pv = be({
		strokeFirst: !0,
		font: ue,
		x: 0,
		y: 0,
		textAlign: "left",
		textBaseline: "top",
		miterLimit: 2
	}, cv), mv = function(e) {
		j(t, e);
		function t() {
			return e !== null && e.apply(this, arguments) || this;
		}
		return t.prototype.hasStroke = function() {
			return p_(this.style);
		}, t.prototype.hasFill = function() {
			var e = this.style.fill;
			return e != null && e !== "none";
		}, t.prototype.createStyle = function(e) {
			return bt(pv, e);
		}, t.prototype.setBoundingRect = function(e) {
			this._rect = e;
		}, t.prototype.getBoundingRect = function() {
			return this._rect || (this._rect = function(e) {
				var t = d_(e.text), n = e.font;
				return f_(e, pd(ud(n), t), vd(n), null);
			}(this.style)), this._rect;
		}, t.initDefaultProps = (function() {
			var e = t.prototype;
			e.dirtyRectTolerance = 10;
		})(), t;
	}(e1), mv.prototype.type = "tspan";
})), gv, _v, vv, yv = t((() => {
	M(), r1(), ga(), q(), gv = be({
		x: 0,
		y: 0
	}, C_), _v = { style: be({
		x: !0,
		y: !0,
		width: !0,
		height: !0,
		sx: !0,
		sy: !0,
		sWidth: !0,
		sHeight: !0
	}, w_.style) }, vv = function(e) {
		j(t, e);
		function t() {
			return e !== null && e.apply(this, arguments) || this;
		}
		return t.prototype.createStyle = function(e) {
			return bt(gv, e);
		}, t.prototype._getSize = function(e) {
			var t, n = this.style, r = n[e];
			if (r != null) return r;
			var i = (t = n.image) && typeof t != "string" && t.width && t.height ? n.image : this.__image;
			if (!i) return 0;
			var a = e === "width" ? "height" : "width", o = n[a];
			return o == null ? i[e] : i[e] / i[a] * o;
		}, t.prototype.getWidth = function() {
			return this._getSize("width");
		}, t.prototype.getHeight = function() {
			return this._getSize("height");
		}, t.prototype.getAnimationStyleProps = function() {
			return _v;
		}, t.prototype.getBoundingRect = function() {
			var e = this.style;
			return this._rect || (this._rect = new Y(e.x || 0, e.y || 0, this.getWidth(), this.getHeight())), this._rect;
		}, t;
	}(e1), vv.prototype.type = "image";
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/helper/roundRect.js
function bv(e, t) {
	var n = t.x, r = t.y, i = t.width, a = t.height, o = t.r, s, c, l, u;
	i < 0 && (n += i, i = -i), a < 0 && (r += a, a = -a), typeof o == "number" ? s = c = l = u = o : o instanceof Array ? o.length === 1 ? s = c = l = u = o[0] : o.length === 2 ? (s = l = o[0], c = u = o[1]) : o.length === 3 ? (s = o[0], c = u = o[1], l = o[2]) : (s = o[0], c = o[1], l = o[2], u = o[3]) : s = c = l = u = 0;
	var d;
	s + c > i && (d = s + c, s *= i / d, c *= i / d), l + u > i && (d = l + u, l *= i / d, u *= i / d), c + l > a && (d = c + l, c *= a / d, l *= a / d), s + u > a && (d = s + u, s *= a / d, u *= a / d), e.moveTo(n + s, r), e.lineTo(n + i - c, r), c !== 0 && e.arc(n + i - c, r + c, c, -Math.PI / 2, 0), e.lineTo(n + i, r + a - l), l !== 0 && e.arc(n + i - l, r + a - l, l, 0, Math.PI / 2), e.lineTo(n + u, r + a), u !== 0 && e.arc(n + u, r + a - u, u, Math.PI / 2, Math.PI), e.lineTo(n, r + s), s !== 0 && e.arc(n + s, r + s, s, Math.PI, Math.PI * 1.5), e.closePath();
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/helper/subPixelOptimize.js
function xv(e, t, n) {
	if (t) {
		var r = t.x1, i = t.x2, a = t.y1, o = t.y2;
		e.x1 = r, e.x2 = i, e.y1 = a, e.y2 = o;
		var s = n && n.lineWidth;
		return s && (wv(r * 2) === wv(i * 2) && (e.x1 = e.x2 = Cv(r, s, !0)), wv(a * 2) === wv(o * 2) && (e.y1 = e.y2 = Cv(a, s, !0))), e;
	}
}
function Sv(e, t, n) {
	if (t) {
		var r = t.x, i = t.y, a = t.width, o = t.height;
		e.x = r, e.y = i, e.width = a, e.height = o;
		var s = n && n.lineWidth;
		return s && (e.x = Cv(r, s, !0), e.y = Cv(i, s, !0), e.width = Math.max(Cv(r + a, s, !1) - e.x, a === 0 ? 0 : 1), e.height = Math.max(Cv(i + o, s, !1) - e.y, o === 0 ? 0 : 1)), e;
	}
}
function Cv(e, t, n) {
	if (!t) return e;
	var r = wv(e * 2);
	return (r + wv(t)) % 2 == 0 ? r / 2 : (r + (n ? 1 : -1)) / 2;
}
var wv, Tv = t((() => {
	wv = Math.round;
})), Ev, ey, ty, ny = t((() => {
	M(), fv(), Tv(), Ev = function() {
		this.x = 0, this.y = 0, this.width = 0, this.height = 0;
	}, ey = {}, ty = function(e) {
		j(t, e);
		function t(t) {
			return e.call(this, t) || this;
		}
		return t.prototype.getDefaultShape = function() {
			return new Ev();
		}, t.prototype.buildPath = function(e, t) {
			var n, r, i, a;
			if (this.subPixelOptimize) {
				var o = Sv(ey, t, this.style);
				n = o.x, r = o.y, i = o.width, a = o.height, o.r = t.r, t = o;
			} else n = t.x, r = t.y, i = t.width, a = t.height;
			t.r ? bv(e, t) : e.rect(n, r, i, a);
		}, t.prototype.isZeroArea = function() {
			return !this.shape.width || !this.shape.height;
		}, t;
	}(dv), ty.prototype.type = "rect";
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/Text.js
function ry(e) {
	return typeof e == "string" && (e.indexOf("px") !== -1 || e.indexOf("rem") !== -1 || e.indexOf("em") !== -1) ? e : isNaN(+e) ? "12px" : e + "px";
}
function iy(e, t) {
	for (var n = 0; n < vy.length; n++) {
		var r = vy[n], i = t[r];
		i != null && (e[r] = i);
	}
}
function ay(e) {
	if (e) {
		e.font = hy.makeFont(e);
		var t = e.align;
		t === "middle" && (t = "center"), e.align = t == null || gy[t] ? t : "left";
		var n = e.verticalAlign;
		n === "center" && (n = "middle"), e.verticalAlign = n == null || _y[n] ? n : "top", e.padding && (e.padding = mt(e.padding));
	}
}
function oy(e, t) {
	return e == null || t <= 0 || e === "transparent" || e === "none" ? null : e.image || e.colorStops ? "#000" : e;
}
function sy(e) {
	return e == null || e === "none" ? null : e.image || e.colorStops ? "#000" : e;
}
function cy(e, t, n) {
	return t === "right" ? e - n[1] : t === "center" ? e + n[3] / 2 - n[1] / 2 : e + n[3];
}
function ly(e) {
	var t = e.text;
	return t != null && (t += ""), t;
}
function uy(e) {
	return !!(e.backgroundColor || e.lineHeight || e.borderWidth && e.borderColor);
}
var dy, fy, py, my, hy, gy, _y, vy, yy = t((() => {
	M(), x_(), hv(), q(), wd(), yv(), ny(), ga(), r1(), he(), dy = { fill: "#000" }, fy = 2, py = {}, my = { style: be({
		fill: !0,
		stroke: !0,
		fillOpacity: !0,
		strokeOpacity: !0,
		lineWidth: !0,
		fontSize: !0,
		lineHeight: !0,
		width: !0,
		height: !0,
		textShadowColor: !0,
		textShadowBlur: !0,
		textShadowOffsetX: !0,
		textShadowOffsetY: !0,
		backgroundColor: !0,
		padding: !0,
		borderColor: !0,
		borderWidth: !0,
		borderRadius: !0
	}, w_.style) }, hy = function(e) {
		j(t, e);
		function t(t) {
			var n = e.call(this) || this;
			return n.type = "text", n._children = [], n._defaultStyle = dy, n.attr(t), n;
		}
		return t.prototype.childrenRef = function() {
			return this._children;
		}, t.prototype.update = function() {
			e.prototype.update.call(this), this.styleChanged() && this._updateSubTexts();
			for (var t = 0; t < this._children.length; t++) {
				var n = this._children[t];
				n.zlevel = this.zlevel, n.z = this.z, n.z2 = this.z2, n.culling = this.culling, n.cursor = this.cursor, n.invisible = this.invisible;
			}
		}, t.prototype.updateTransform = function() {
			var t = this.innerTransformable;
			t ? (t.updateTransform(), t.transform && (this.transform = t.transform)) : e.prototype.updateTransform.call(this);
		}, t.prototype.getLocalTransform = function(t) {
			var n = this.innerTransformable;
			return n ? n.getLocalTransform(t) : e.prototype.getLocalTransform.call(this, t);
		}, t.prototype.getComputedTransform = function() {
			return this.__hostTarget && (this.__hostTarget.getComputedTransform(), this.__hostTarget.updateInnerText(!0)), e.prototype.getComputedTransform.call(this);
		}, t.prototype._updateSubTexts = function() {
			var e;
			this._childCursor = 0, e = this.style, ay(e), R(e.rich, ay), this.style.rich ? this._updateRichTexts() : this._updatePlainTexts(), this._children.length = this._childCursor, this.styleUpdated();
		}, t.prototype.addSelfToZr = function(t) {
			e.prototype.addSelfToZr.call(this, t);
			for (var n = 0; n < this._children.length; n++) this._children[n].__zr = t;
		}, t.prototype.removeSelfFromZr = function(t) {
			e.prototype.removeSelfFromZr.call(this, t);
			for (var n = 0; n < this._children.length; n++) this._children[n].__zr = null;
		}, t.prototype.getBoundingRect = function() {
			if (this.styleChanged() && this._updateSubTexts(), !this._rect) {
				for (var e = new Y(0, 0, 0, 0), t = this._children, n = [], r = null, i = 0; i < t.length; i++) {
					var a = t[i], o = a.getBoundingRect(), s = a.getLocalTransform(n);
					s ? (e.copy(o), e.applyTransform(s), (r = r || e.clone()).union(e)) : (r = r || o.clone()).union(o);
				}
				this._rect = r || e;
			}
			return this._rect;
		}, t.prototype.setDefaultTextStyle = function(e) {
			this._defaultStyle = e || dy;
		}, t.prototype.setTextContent = function(e) {}, t.prototype._mergeStyle = function(e, t) {
			if (!t) return e;
			var n = t.rich, r = e.rich || n && {};
			return L(e, t), n && r ? (this._mergeRich(r, n), e.rich = r) : r && (e.rich = r), e;
		}, t.prototype._mergeRich = function(e, t) {
			for (var n = tt(t), r = 0; r < n.length; r++) {
				var i = n[r];
				e[i] = e[i] || {}, L(e[i], t[i]);
			}
		}, t.prototype.getAnimationStyleProps = function() {
			return my;
		}, t.prototype._getOrCreateChild = function(e) {
			var t = this._children[this._childCursor];
			return t && t instanceof e || (t = new e()), this._children[this._childCursor++] = t, t.__zr = this.__zr, t.parent = this, t;
		}, t.prototype._updatePlainTexts = function() {
			var e = this.style, t = e.font || "12px sans-serif", n = e.padding, r = this._defaultStyle, i = e.x || 0, a = e.y || 0, o = e.align || r.align || "left", s = e.verticalAlign || r.verticalAlign || "top";
			u_(py, r.overflowRect, i, a, o, s), i = py.baseX, a = py.baseY;
			var c = a_(ly(e), e, py.outerWidth, py.outerHeight), l = uy(e), u = !!e.backgroundColor, d = c.outerHeight, f = c.outerWidth, p = c.lines, m = c.lineHeight;
			this.isTruncated = !!c.isTruncated;
			var h = i, g = _d(a, c.contentHeight, s);
			if (l || n) {
				var _ = gd(i, f, o), v = _d(a, d, s);
				l && this._renderBackground(e, e, _, v, f, d);
			}
			g += m / 2, n && (h = cy(i, o, n), s === "top" ? g += n[0] : s === "bottom" && (g -= n[2]));
			for (var y = 0, b = !1, x = !1, S = sy("fill" in e ? e.fill : (x = !0, r.fill)), C = oy("stroke" in e ? e.stroke : !u && (!r.autoStroke || x) ? (y = fy, b = !0, r.stroke) : null), w = e.textShadowBlur > 0, T = 0; T < p.length; T++) {
				var E = this._getOrCreateChild(mv), D = E.createStyle();
				E.useStyle(D), D.text = p[T], D.x = h, D.y = g, o && (D.textAlign = o), D.textBaseline = "middle", D.opacity = e.opacity, D.strokeFirst = !0, w && (D.shadowBlur = e.textShadowBlur || 0, D.shadowColor = e.textShadowColor || "transparent", D.shadowOffsetX = e.textShadowOffsetX || 0, D.shadowOffsetY = e.textShadowOffsetY || 0), D.stroke = C, D.fill = S, C && (D.lineWidth = e.lineWidth || y, D.lineDash = e.lineDash, D.lineDashOffset = e.lineDashOffset || 0), D.font = t, iy(D, e), g += m, E.setBoundingRect(f_(D, c.contentWidth, c.calculatedLineHeight, b ? 0 : null));
			}
		}, t.prototype._updateRichTexts = function() {
			var e = this.style, t = this._defaultStyle, n = e.align || t.align, r = e.verticalAlign || t.verticalAlign, i = e.x || 0, a = e.y || 0;
			u_(py, t.overflowRect, i, a, n, r), i = py.baseX, a = py.baseY;
			var o = o_(ly(e), e, py.outerWidth, py.outerHeight, n), s = o.width, c = o.outerWidth, l = o.outerHeight, u = e.padding;
			this.isTruncated = !!o.isTruncated;
			var d = gd(i, c, n), f = _d(a, l, r), p = d, m = f;
			u && (p += u[3], m += u[0]);
			var h = p + s;
			uy(e) && this._renderBackground(e, e, d, f, c, l);
			for (var g = !!e.backgroundColor, _ = 0; _ < o.lines.length; _++) {
				for (var v = o.lines[_], y = v.tokens, b = y.length, x = v.lineHeight, S = v.width, C = 0, w = p, T = h, E = b - 1, D = void 0; C < b && (!(D = y[C]).align || D.align === "left");) this._placeToken(D, e, x, m, w, "left", g), S -= D.width, w += D.width, C++;
				for (; E >= 0 && (D = y[E]).align === "right";) this._placeToken(D, e, x, m, T, "right", g), S -= D.width, T -= D.width, E--;
				for (w += (s - (w - p) - (h - T) - S) / 2; C <= E;) D = y[C], this._placeToken(D, e, x, m, w + D.width / 2, "center", g), w += D.width, C++;
				m += x;
			}
		}, t.prototype._placeToken = function(e, t, n, r, i, a, o) {
			var s = t.rich[e.styleName] || {};
			s.text = e.text;
			var c = e.verticalAlign, l = r + n / 2;
			c === "top" ? l = r + e.height / 2 : c === "bottom" && (l = r + n - e.height / 2), !e.isLineHolder && uy(s) && this._renderBackground(s, t, a === "right" ? i - e.width : a === "center" ? i - e.width / 2 : i, l - e.height / 2, e.width, e.height);
			var u = !!s.backgroundColor, d = e.textPadding;
			d && (i = cy(i, a, d), l -= e.height / 2 - d[0] - e.innerHeight / 2);
			var f = this._getOrCreateChild(mv), p = f.createStyle();
			f.useStyle(p);
			var m = this._defaultStyle, h = !1, g = 0, _ = !1, v = sy("fill" in s ? s.fill : "fill" in t ? t.fill : (h = !0, m.fill)), y = oy("stroke" in s ? s.stroke : "stroke" in t ? t.stroke : !u && !o && (!m.autoStroke || h) ? (g = fy, _ = !0, m.stroke) : null), b = s.textShadowBlur > 0 || t.textShadowBlur > 0;
			p.text = e.text, p.x = i, p.y = l, b && (p.shadowBlur = s.textShadowBlur || t.textShadowBlur || 0, p.shadowColor = s.textShadowColor || t.textShadowColor || "transparent", p.shadowOffsetX = s.textShadowOffsetX || t.textShadowOffsetX || 0, p.shadowOffsetY = s.textShadowOffsetY || t.textShadowOffsetY || 0), p.textAlign = a, p.textBaseline = "middle", p.font = e.font || "12px sans-serif", p.opacity = ft(s.opacity, t.opacity, 1), iy(p, s), y && (p.lineWidth = ft(s.lineWidth, t.lineWidth, g), p.lineDash = W(s.lineDash, t.lineDash), p.lineDashOffset = t.lineDashOffset || 0, p.stroke = y), v && (p.fill = v), f.setBoundingRect(f_(p, e.contentWidth, e.contentHeight, _ ? 0 : null));
		}, t.prototype._renderBackground = function(e, t, n, r, i, a) {
			var o = e.backgroundColor, s = e.borderWidth, c = e.borderColor, l = o && o.image, u = o && !l, d = e.borderRadius, f = this, p, m;
			if (u || e.lineHeight || s && c) {
				(p = this._getOrCreateChild(ty)).useStyle(p.createStyle()), p.style.fill = null;
				var h = p.shape;
				h.x = n, h.y = r, h.width = i, h.height = a, h.r = d, p.dirtyShape();
			}
			if (u) {
				var g = p.style;
				g.fill = o || null, g.fillOpacity = W(e.fillOpacity, 1);
			} else if (l) {
				m = this._getOrCreateChild(vv), m.onload = function() {
					f.dirtyStyle();
				};
				var _ = m.style;
				_.image = o.image, _.x = n, _.y = r, _.width = i, _.height = a;
			}
			if (s && c) {
				var g = p.style;
				g.lineWidth = s, g.stroke = c, g.strokeOpacity = W(e.strokeOpacity, 1), g.lineDash = e.borderDash, g.lineDashOffset = e.borderDashOffset || 0, p.strokeContainThreshold = 0, p.hasFill() && p.hasStroke() && (g.strokeFirst = !0, g.lineWidth *= 2);
			}
			var v = (p || m).style;
			v.shadowBlur = e.shadowBlur || 0, v.shadowColor = e.shadowColor || "transparent", v.shadowOffsetX = e.shadowOffsetX || 0, v.shadowOffsetY = e.shadowOffsetY || 0, v.opacity = ft(e.opacity, t.opacity, 1);
		}, t.makeFont = function(e) {
			var t = "";
			return (e.fontSize != null || e.fontFamily || e.fontWeight) && (t = [
				e.fontStyle,
				e.fontWeight,
				ry(e.fontSize),
				e.fontFamily || "sans-serif"
			].join(" ")), t && gt(t) || e.textFont || e.font;
		}, t;
	}(e1), gy = {
		left: !0,
		right: 1,
		center: 1
	}, _y = {
		top: 1,
		bottom: 1,
		middle: 1
	}, vy = [
		"fontStyle",
		"fontWeight",
		"fontSize",
		"fontFamily"
	];
})), by, xy, Sy = t((() => {
	Z(), by = rh(), xy = function(e, t, n, r) {
		if (r) {
			var i = by(r);
			i.dataIndex = n, i.dataType = t, i.seriesIndex = e, i.ssrType = "chart", r.type === "group" && r.traverse(function(r) {
				var i = by(r);
				i.seriesIndex = e, i.dataIndex = n, i.dataType = t, i.ssrType = "chart";
			});
		}
	};
})), Cy, wy, Ty, Ey, e2, t2, n2, r2, i2 = t((() => {
	q(), Cy = G([
		"tooltip",
		"label",
		"itemName",
		"itemId",
		"itemGroupId",
		"itemChildGroupId",
		"seriesName"
	]), wy = "original", Ty = "arrayRows", Ey = "objectRows", e2 = "keyedColumns", t2 = "typedArray", n2 = "unknown", r2 = "column";
})), a2, o2, s2 = t((() => {
	q(), i2(), a2 = [
		"getDom",
		"getZr",
		"getWidth",
		"getHeight",
		"getDevicePixelRatio",
		"dispatchAction",
		"isSSR",
		"isDisposed",
		"on",
		"off",
		"getDataURL",
		"getConnectedDataURL",
		"getOption",
		"getId",
		"updateLabelLayout"
	], o2 = function(e) {
		R(a2, function(t) {
			this[t] = K(e[t], e);
		}, this);
	};
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/states.js
function c2(e) {
	return e != null && e !== "none";
}
function l2(e, t, n) {
	e.onHoverStateChange && (e.hoverState || 0) !== n && e.onHoverStateChange(t), e.hoverState = n;
}
function u2(e) {
	l2(e, "emphasis", 2);
}
function d2(e) {
	e.hoverState === 2 && l2(e, "normal", 0);
}
function f2(e) {
	l2(e, "blur", 1);
}
function p2(e) {
	e.hoverState === 1 && l2(e, "normal", 0);
}
function m2(e) {
	e.selected = !0;
}
function h2(e) {
	e.selected = !1;
}
function g2(e, t, n) {
	t(e, n);
}
function _2(e, t, n) {
	g2(e, t, n), e.isGroup && e.traverse(function(e) {
		g2(e, t, n);
	});
}
function v2(e, t) {
	switch (t) {
		case "emphasis":
			e.hoverState = 2;
			break;
		case "normal":
			e.hoverState = 0;
			break;
		case "blur":
			e.hoverState = 1;
			break;
		case "select": e.selected = !0;
	}
}
function y2(e, t, n, r) {
	for (var i = e.style, a = {}, o = 0; o < t.length; o++) {
		var s = t[o];
		a[s] = i[s] ?? (r && r[s]);
	}
	for (var o = 0; o < e.animators.length; o++) {
		var c = e.animators[o];
		c.__fromStateTransition && c.__fromStateTransition.indexOf(n) < 0 && c.targetName === "style" && c.saveTo(a, t);
	}
	return a;
}
function b2(e, t, n, r) {
	var i = n && xe(n, "select") >= 0, a = !1;
	if (e instanceof dv) {
		var o = e3(e), s = i && o.selectFill || o.normalFill, c = i && o.selectStroke || o.normalStroke;
		if (c2(s) || c2(c)) {
			r = r || {};
			var l = r.style || {};
			l.fill === "inherit" ? (a = !0, r = L({}, r), l = L({}, l), l.fill = s) : !c2(l.fill) && c2(s) ? (a = !0, r = L({}, r), l = L({}, l), l.fill = xc(s)) : !c2(l.stroke) && c2(c) && (a || (r = L({}, r), l = L({}, l)), l.stroke = xc(c)), r.style = l;
		}
	}
	if (r && r.z2 == null) {
		a || (r = L({}, r));
		var u = e.z2EmphasisLift;
		r.z2 = e.z2 + (u ?? 10);
	}
	return r;
}
function x2(e, t, n) {
	if (n && n.z2 == null) {
		n = L({}, n);
		var r = e.z2SelectLift;
		n.z2 = e.z2 + (r ?? 9);
	}
	return n;
}
function S2(e, t, n) {
	var r = xe(e.currentStates, t) >= 0, i = e.style.opacity, a = r ? null : y2(e, ["opacity"], t, { opacity: 1 });
	n = n || {};
	var o = n.style || {};
	return o.opacity ?? (n = L({}, n), o = L({ opacity: r ? i : a.opacity * .1 }, o), n.style = o), n;
}
function C2(e, t) {
	var n = this.states[e];
	if (this.style) {
		if (e === "emphasis") return b2(this, e, t, n);
		if (e === "blur") return S2(this, e, n);
		if (e === "select") return x2(this, e, n);
	}
	return n;
}
function w2(e) {
	e.stateProxy = C2;
	var t = e.getTextContent(), n = e.getTextGuideLine();
	t && (t.stateProxy = C2), n && (n.stateProxy = C2);
}
function T2(e, t) {
	!o4(e, t) && !e.__highByOuter && _2(e, u2);
}
function E2(e, t) {
	!o4(e, t) && !e.__highByOuter && _2(e, d2);
}
function e4(e, t) {
	e.__highByOuter |= 1 << (t || 0), _2(e, u2);
}
function t4(e, t) {
	!(e.__highByOuter &= ~(1 << (t || 0))) && _2(e, d2);
}
function n4(e) {
	_2(e, f2);
}
function r4(e) {
	_2(e, p2);
}
function i4(e) {
	_2(e, m2);
}
function a4(e) {
	_2(e, h2);
}
function o4(e, t) {
	return e.__highDownSilentOnTouch && t.zrByTouch;
}
function s4(e) {
	var t = e.getModel(), n = [], r = [];
	t.eachComponent(function(t, i) {
		var a = t3(i), o = function(e, t) {
			return t.mainType === "series" ? e.getViewOfSeriesModel(t) : e.getViewOfComponentModel(t);
		}(e, i), s = t === "series";
		!s && r.push(o), a.isBlured && (o.group.traverse(function(e) {
			p2(e);
		}), s && n.push(i)), a.isBlured = !1;
	}), R(r, function(e) {
		e && e.toggleBlurSeries && e.toggleBlurSeries(n, !1, t);
	});
}
function c4(e, t, n, r) {
	var i = r.getModel();
	n = n || "coordinateSystem";
	function a(e, t) {
		for (var n = 0; n < t.length; n++) {
			var r = e.getItemGraphicEl(t[n]);
			r && r4(r);
		}
	}
	if (e != null && t && t !== "none") {
		var o = i.getSeriesByIndex(e), s = o.coordinateSystem;
		s && s.master && (s = s.master);
		var c = [];
		i.eachSeries(function(e) {
			var i = o === e, l = e.coordinateSystem;
			if (l && l.master && (l = l.master), !(n === "series" && !i || n === "coordinateSystem" && !(l && s ? l === s : i) || t === "series" && i)) {
				if (r.getViewOfSeriesModel(e).group.traverse(function(e) {
					e.__highByOuter && i && t === "self" || f2(e);
				}), we(t)) a(e.getData(), t);
				else if (U(t)) for (var u = tt(t), d = 0; d < u.length; d++) a(e.getData(u[d]), t[u[d]]);
				c.push(e), t3(e).isBlured = !0;
			}
		}), i.eachComponent(function(e, t) {
			if (e !== "series") {
				var n = r.getViewOfComponentModel(t);
				n && n.toggleBlurSeries && n.toggleBlurSeries(c, !0, i);
			}
		});
	}
}
function l4(e, t, n) {
	if (e != null && t != null) {
		var r = n.getModel().getComponent(e, t);
		if (r) {
			t3(r).isBlured = !0;
			var i = n.getViewOfComponentModel(r);
			i && i.focusBlurEnabled && i.group.traverse(function(e) {
				f2(e);
			});
		}
	}
}
function u4(e, t, n) {
	var r = e.seriesIndex, i = e.getData(t.dataType);
	if (i) {
		var a = nh(i, t);
		a = (B(a) ? a[0] : a) || 0;
		var o = i.getItemGraphicEl(a);
		if (!o) for (var s = i.count(), c = 0; !o && c < s;) o = i.getItemGraphicEl(c++);
		if (o) {
			var l = by(o);
			c4(r, l.focus, l.blurScope, n);
		} else {
			var u = e.get(["emphasis", "focus"]), d = e.get(["emphasis", "blurScope"]);
			u != null && c4(r, u, d, n);
		}
	}
}
function d4(e, t, n, r) {
	var i = {
		focusSelf: !1,
		dispatchers: null
	};
	if (e == null || e === "series" || t == null || n == null) return i;
	var a = r.getModel().getComponent(e, t);
	if (!a) return i;
	var o = r.getViewOfComponentModel(a);
	if (!o || !o.findHighDownDispatchers) return i;
	for (var s = o.findHighDownDispatchers(n), c, l = 0; l < s.length; l++) if (by(s[l]).focus === "self") {
		c = !0;
		break;
	}
	return {
		focusSelf: c,
		dispatchers: s
	};
}
function f4(e, t, n) {
	var r = by(e), i = d4(r.componentMainType, r.componentIndex, r.componentHighDownName, n), a = i.dispatchers, o = i.focusSelf;
	a ? (o && l4(r.componentMainType, r.componentIndex, n), R(a, function(e) {
		return T2(e, t);
	})) : (c4(r.seriesIndex, r.focus, r.blurScope, n), r.focus === "self" && l4(r.componentMainType, r.componentIndex, n), T2(e, t));
}
function p4(e, t, n) {
	s4(n);
	var r = by(e), i = d4(r.componentMainType, r.componentIndex, r.componentHighDownName, n).dispatchers;
	i ? R(i, function(e) {
		return E2(e, t);
	}) : E2(e, t);
}
function m4(e, t, n) {
	if (S4(t)) {
		var r = t.dataType, i = nh(e.getData(r), t);
		B(i) || (i = [i]), e[t.type === "toggleSelect" ? "toggleSelect" : t.type === "select" ? "select" : "unselect"](i, r);
	}
}
function h4(e) {
	R(e.getAllData(), function(t) {
		var n = t.data, r = t.type;
		n.eachItemGraphicEl(function(t, n) {
			e.isSelected(n, r) ? i4(t) : a4(t);
		});
	});
}
function g4(e) {
	var t = [];
	return e.eachSeries(function(e) {
		R(e.getAllData(), function(n) {
			n.data;
			var r = n.type, i = e.getSelectedDataIndices();
			if (i.length > 0) {
				var a = {
					dataIndex: i,
					seriesIndex: e.seriesIndex
				};
				r != null && (a.dataType = r), t.push(a);
			}
		});
	}), t;
}
function _4(e, t, n) {
	b4(e, !0), _2(e, w2), function(e, t, n) {
		var r = by(e);
		t == null ? r.focus && (r.focus = null) : (r.focus = t, r.blurScope = n);
	}(e, t, n);
}
function v4(e, t, n, r) {
	r ? function(e) {
		b4(e, !1);
	}(e) : _4(e, t, n);
}
function y4(e, t, n, r) {
	n = n || "itemStyle";
	for (var i = 0; i < u3.length; i++) {
		var a = u3[i], o = t.getModel([a, n]), s = e.ensureState(a);
		s.style = r ? r(o) : o[d3[n]]();
	}
}
function b4(e, t) {
	var n = t === !1, r = e;
	e.highDownSilentOnTouch && (r.__highDownSilentOnTouch = e.highDownSilentOnTouch), (!n || r.__highDownDispatcher) && (r.__highByOuter = r.__highByOuter || 0, r.__highDownDispatcher = !n);
}
function x4(e) {
	return !!(e && e.__highDownDispatcher);
}
function S4(e) {
	var t = e.type;
	return t === "select" || t === "unselect" || t === "toggleSelect";
}
function C4(e) {
	var t = e.type;
	return t === "highlight" || t === "downplay";
}
function w4(e) {
	var t = e3(e);
	t.normalFill = e.style.fill, t.normalStroke = e.style.stroke;
	var n = e.states.select || {};
	t.selectFill = n.style && n.style.fill || null, t.selectStroke = n.style && n.style.stroke || null;
}
var T4, E4, e3, t3, n3, r3, i3, a3, o3, s3, c3, l3, u3, d3, f3 = t((() => {
	q(), Sy(), Ec(), Z(), fv(), s2(), T4 = 1, E4 = {}, e3 = rh(), t3 = rh(), n3 = [
		"emphasis",
		"blur",
		"select"
	], r3 = [
		"normal",
		"emphasis",
		"blur",
		"select"
	], i3 = "highlight", a3 = "downplay", o3 = "select", s3 = "unselect", c3 = "toggleSelect", l3 = "selectchanged", u3 = [
		"emphasis",
		"blur",
		"select"
	], d3 = {
		itemStyle: "getItemStyle",
		lineStyle: "getLineStyle",
		areaStyle: "getAreaStyle"
	};
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/tool/transformPath.js
function p3(e, t) {
	if (t) {
		var n = e.data, r = e.len(), i, a, o, s, c, l, u = m3.M, d = m3.C, f = m3.L, p = m3.R, m = m3.A, h = m3.Q;
		for (s = o = 0; o < r;) {
			switch (i = n[o++], s = o, a = 0, i) {
				case u:
				case f:
					a = 1;
					break;
				case d:
					a = 3;
					break;
				case h:
					a = 2;
					break;
				case m:
					var g = t[4], _ = t[5], v = g3(t[0] * t[0] + t[1] * t[1]), y = g3(t[2] * t[2] + t[3] * t[3]), b = _3(-t[1] / y, t[0] / v);
					n[o] *= v, n[o++] += g, n[o] *= y, n[o++] += _, n[o++] *= v, n[o++] *= y, n[o++] += b, n[o++] += b, s = o += 2;
					break;
				case p: l[0] = n[o++], l[1] = n[o++], Tn(l, l, t), n[s++] = l[0], n[s++] = l[1], l[0] += n[o++], l[1] += n[o++], Tn(l, l, t), n[s++] = l[0], n[s++] = l[1];
			}
			for (c = 0; c < a; c++) {
				var x = h3[c];
				x[0] = n[o++], x[1] = n[o++], Tn(x, x, t), n[s++] = x[0], n[s++] = x[1];
			}
		}
		e.increaseVersion();
	}
}
var m3, h3, g3, _3, v3 = t((() => {
	d0(), rr(), m3 = u0.CMD, h3 = [
		[],
		[],
		[]
	], g3 = Math.sqrt, _3 = Math.atan2;
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/tool/path.js
function y3(e) {
	return Math.sqrt(e[0] * e[0] + e[1] * e[1]);
}
function b3(e, t) {
	return (e[0] * t[0] + e[1] * t[1]) / (y3(e) * y3(t));
}
function x3(e, t) {
	return (e[0] * t[1] < e[1] * t[0] ? -1 : 1) * Math.acos(b3(e, t));
}
function S3(e, t, n, r, i, a, o, s, c, l, u) {
	var d = i6 / 180 * c, f = r6(d) * (e - n) / 2 + n6(d) * (t - r) / 2, p = -1 * n6(d) * (e - n) / 2 + r6(d) * (t - r) / 2, m = f * f / (o * o) + p * p / (s * s);
	m > 1 && (o *= t6(m), s *= t6(m));
	var h = (i === a ? -1 : 1) * t6((o * o * (s * s) - o * o * (p * p) - s * s * (f * f)) / (o * o * (p * p) + s * s * (f * f))) || 0, g = h * o * p / s, _ = h * -s * f / o, v = (e + n) / 2 + r6(d) * g - n6(d) * _, y = (t + r) / 2 + n6(d) * g + r6(d) * _, b = x3([1, 0], [(f - g) / o, (p - _) / s]), x = [(f - g) / o, (p - _) / s], S = [(-1 * f - g) / o, (-1 * p - _) / s], C = x3(x, S);
	if (b3(x, S) <= -1 && (C = i6), b3(x, S) >= 1 && (C = 0), C < 0) {
		var w = Math.round(C / i6 * 1e6) / 1e6;
		C = i6 * 2 + w % 2 * i6;
	}
	u.addData(l, v, y, o, s, b, C, d, a);
}
function C3(e) {
	var t = new u0();
	if (!e) return t;
	var n = 0, r = 0, i = n, a = r, o, s = u0.CMD, c = e.match(a6);
	if (!c) return t;
	for (var l = 0; l < c.length; l++) {
		for (var u = c[l], d = u.charAt(0), f = void 0, p = u.match(o6) || [], m = p.length, h = 0; h < m; h++) p[h] = parseFloat(p[h]);
		for (var g = 0; g < m;) {
			var _ = void 0, v = void 0, y = void 0, b = void 0, x = void 0, S = void 0, C = void 0, w = n, T = r, E = void 0, D = void 0;
			switch (d) {
				case "l":
					n += p[g++], r += p[g++], f = s.L, t.addData(f, n, r);
					break;
				case "L":
					n = p[g++], r = p[g++], f = s.L, t.addData(f, n, r);
					break;
				case "m":
					n += p[g++], r += p[g++], f = s.M, t.addData(f, n, r), i = n, a = r, d = "l";
					break;
				case "M":
					n = p[g++], r = p[g++], f = s.M, t.addData(f, n, r), i = n, a = r, d = "L";
					break;
				case "h":
					n += p[g++], f = s.L, t.addData(f, n, r);
					break;
				case "H":
					n = p[g++], f = s.L, t.addData(f, n, r);
					break;
				case "v":
					r += p[g++], f = s.L, t.addData(f, n, r);
					break;
				case "V":
					r = p[g++], f = s.L, t.addData(f, n, r);
					break;
				case "C":
					f = s.C, t.addData(f, p[g++], p[g++], p[g++], p[g++], p[g++], p[g++]), n = p[g - 2], r = p[g - 1];
					break;
				case "c":
					f = s.C, t.addData(f, p[g++] + n, p[g++] + r, p[g++] + n, p[g++] + r, p[g++] + n, p[g++] + r), n += p[g - 2], r += p[g - 1];
					break;
				case "S":
					_ = n, v = r, E = t.len(), D = t.data, o === s.C && (_ += n - D[E - 4], v += r - D[E - 3]), f = s.C, w = p[g++], T = p[g++], n = p[g++], r = p[g++], t.addData(f, _, v, w, T, n, r);
					break;
				case "s":
					_ = n, v = r, E = t.len(), D = t.data, o === s.C && (_ += n - D[E - 4], v += r - D[E - 3]), f = s.C, w = n + p[g++], T = r + p[g++], n += p[g++], r += p[g++], t.addData(f, _, v, w, T, n, r);
					break;
				case "Q":
					w = p[g++], T = p[g++], n = p[g++], r = p[g++], f = s.Q, t.addData(f, w, T, n, r);
					break;
				case "q":
					w = p[g++] + n, T = p[g++] + r, n += p[g++], r += p[g++], f = s.Q, t.addData(f, w, T, n, r);
					break;
				case "T":
					_ = n, v = r, E = t.len(), D = t.data, o === s.Q && (_ += n - D[E - 4], v += r - D[E - 3]), n = p[g++], r = p[g++], f = s.Q, t.addData(f, _, v, n, r);
					break;
				case "t":
					_ = n, v = r, E = t.len(), D = t.data, o === s.Q && (_ += n - D[E - 4], v += r - D[E - 3]), n += p[g++], r += p[g++], f = s.Q, t.addData(f, _, v, n, r);
					break;
				case "A":
					y = p[g++], b = p[g++], x = p[g++], S = p[g++], C = p[g++], w = n, T = r, n = p[g++], r = p[g++], f = s.A, S3(w, T, n, r, S, C, y, b, x, f, t);
					break;
				case "a": y = p[g++], b = p[g++], x = p[g++], S = p[g++], C = p[g++], w = n, T = r, n += p[g++], r += p[g++], f = s.A, S3(w, T, n, r, S, C, y, b, x, f, t);
			}
		}
		(d === "z" || d === "Z") && (f = s.Z, t.addData(f), n = i, r = a), o = f;
	}
	return t.toStatic(), t;
}
function w3(e) {
	return e.setData != null;
}
function T3(e, t) {
	var n = C3(e), r = L({}, t);
	return r.buildPath = function(e) {
		var t = w3(e);
		if (t && e.canSave()) {
			e.appendPath(n);
			var r = e.getContext();
			r && e.rebuildPath(r, 1);
		} else {
			var r = t ? e.getContext() : e;
			r && n.rebuildPath(r, 1);
		}
	}, r.applyTransform = function(e) {
		p3(n, e), this.dirtyShape();
	}, r;
}
function E3(e, t) {
	var n = T3(e, t);
	return function(e) {
		j(t, e);
		function t(t) {
			var r = e.call(this, t) || this;
			return r.applyTransform = n.applyTransform, r.buildPath = n.buildPath, r;
		}
		return t;
	}(s6);
}
function e6(e, t) {
	for (var n = [], r = e.length, i = 0; i < r; i++) {
		var a = e[i];
		n.push(a.getUpdatedPathProxy(!0));
	}
	var o = new dv(t);
	return o.createPathProxy(), o.buildPath = function(e) {
		if (w3(e)) {
			e.appendPath(n);
			var t = e.getContext();
			t && e.rebuildPath(t, 1);
		}
	}, o;
}
var t6, n6, r6, i6, a6, o6, s6, c6 = t((() => {
	M(), fv(), d0(), v3(), q(), t6 = Math.sqrt, n6 = Math.sin, r6 = Math.cos, i6 = Math.PI, a6 = /([mlvhzcqtsa])([^mlvhzcqtsa]*)/gi, o6 = /-?([0-9]*\.)?[0-9]+([eE]-?[0-9]+)?/g, s6 = function(e) {
		j(t, e);
		function t() {
			return e !== null && e.apply(this, arguments) || this;
		}
		return t.prototype.applyTransform = function(e) {}, t;
	}(dv);
})), l6, u6, d6 = t((() => {
	M(), fv(), l6 = function() {
		this.cx = 0, this.cy = 0, this.r = 0;
	}, u6 = function(e) {
		j(t, e);
		function t(t) {
			return e.call(this, t) || this;
		}
		return t.prototype.getDefaultShape = function() {
			return new l6();
		}, t.prototype.buildPath = function(e, t) {
			e.moveTo(t.cx + t.r, t.cy), e.arc(t.cx, t.cy, t.r, 0, Math.PI * 2);
		}, t;
	}(dv), u6.prototype.type = "circle";
})), f6, p6, m6 = t((() => {
	M(), fv(), f6 = function() {
		this.cx = 0, this.cy = 0, this.rx = 0, this.ry = 0;
	}, p6 = function(e) {
		j(t, e);
		function t(t) {
			return e.call(this, t) || this;
		}
		return t.prototype.getDefaultShape = function() {
			return new f6();
		}, t.prototype.buildPath = function(e, t) {
			var n = .5522848, r = t.cx, i = t.cy, a = t.rx, o = t.ry, s = a * n, c = o * n;
			e.moveTo(r - a, i), e.bezierCurveTo(r - a, i - c, r - s, i - o, r, i - o), e.bezierCurveTo(r + s, i - o, r + a, i - c, r + a, i), e.bezierCurveTo(r + a, i + c, r + s, i + o, r, i + o), e.bezierCurveTo(r - s, i + o, r - a, i + c, r - a, i), e.closePath();
		}, t;
	}(dv), p6.prototype.type = "ellipse";
}));
function h6(e, t, n, r, i, a, o) {
	var s = e - n, c = t - r, l = (o ? a : -a) / T6(s * s + c * c), u = l * c, d = -l * s, f = e + u, p = t + d, m = n + u, h = r + d, g = (f + m) / 2, _ = (p + h) / 2, v = m - f, y = h - p, b = v * v + y * y, x = i - a, S = f * h - m * p, C = (y < 0 ? -1 : 1) * T6(E6(0, x * x * b - S * S)), w = (S * y - v * C) / b, T = (-S * v - y * C) / b, E = (S * y + v * C) / b, D = (-S * v + y * C) / b, O = w - g, k = T - _, A = E - g, ee = D - _;
	return O * O + k * k > A * A + ee * ee && (w = E, T = D), {
		cx: w,
		cy: T,
		x0: -u,
		y0: -d,
		x1: w * (i / x - 1),
		y1: T * (i / x - 1)
	};
}
function g6(e) {
	var t;
	if (B(e)) {
		var n = e.length;
		if (!n) return e;
		t = n === 1 ? [
			e[0],
			e[0],
			0,
			0
		] : n === 2 ? [
			e[0],
			e[0],
			e[1],
			e[1]
		] : n === 3 ? e.concat(e[2]) : e;
	} else t = [
		e,
		e,
		e,
		e
	];
	return t;
}
function _6(e, t) {
	var n, r = E6(t.r, 0), i = E6(t.r0 || 0, 0), a = r > 0;
	if (a || i > 0) {
		if (a || (r = i, i = 0), i > r) {
			var o = r;
			r = i, i = o;
		}
		var s = t.startAngle, c = t.endAngle;
		if (!(isNaN(s) || isNaN(c))) {
			var l = t.cx, u = t.cy, d = !!t.clockwise, f = w6(c - s), p = f > y6 && f % y6;
			if (p > tb && (f = p), !(r > tb)) e.moveTo(l, u);
			else if (f > y6 - tb) e.moveTo(l + r * x6(s), u + r * b6(s)), e.arc(l, u, r, s, c, !d), i > tb && (e.moveTo(l + i * x6(c), u + i * b6(c)), e.arc(l, u, i, c, s, d));
			else {
				var m = void 0, h = void 0, g = void 0, _ = void 0, v = void 0, y = void 0, b = void 0, x = void 0, S = void 0, C = void 0, w = void 0, T = void 0, E = void 0, D = void 0, O = void 0, k = void 0, A = r * x6(s), ee = r * b6(s), te = i * x6(c), ne = i * b6(c), re = f > tb;
				if (re) {
					var ie = t.cornerRadius;
					ie && (n = g6(ie), m = n[0], h = n[1], g = n[2], _ = n[3]);
					var j = w6(r - i) / 2;
					if (v = eb(j, g), y = eb(j, _), b = eb(j, m), x = eb(j, h), w = S = E6(v, y), T = C = E6(b, x), (S > tb || C > tb) && (E = r * x6(c), D = r * b6(c), O = i * x6(s), k = i * b6(s), f < v6)) {
						var ae = function(e, t, n, r, i, a, o, s) {
							var c = n - e, l = r - t, u = o - i, d = s - a, f = d * c - u * l;
							if (!(f * f < tb)) return f = (u * (t - a) - d * (e - i)) / f, [e + f * c, t + f * l];
						}(A, ee, O, k, E, D, te, ne);
						if (ae) {
							var M = A - ae[0], oe = ee - ae[1], se = E - ae[0], N = D - ae[1], ce = 1 / b6(S6((M * se + oe * N) / (T6(M * M + oe * oe) * T6(se * se + N * N))) / 2), le = T6(ae[0] * ae[0] + ae[1] * ae[1]);
							w = eb(S, (r - le) / (ce + 1)), T = eb(C, (i - le) / (ce - 1));
						}
					}
				}
				if (!re) e.moveTo(l + A, u + ee);
				else if (w > tb) {
					var P = eb(g, w), ue = eb(_, w), F = h6(O, k, A, ee, r, P, d), de = h6(E, D, te, ne, r, ue, d);
					e.moveTo(l + F.cx + F.x0, u + F.cy + F.y0), w < S && P === ue ? e.arc(l + F.cx, u + F.cy, w, C6(F.y0, F.x0), C6(de.y0, de.x0), !d) : (P > 0 && e.arc(l + F.cx, u + F.cy, P, C6(F.y0, F.x0), C6(F.y1, F.x1), !d), e.arc(l, u, r, C6(F.cy + F.y1, F.cx + F.x1), C6(de.cy + de.y1, de.cx + de.x1), !d), ue > 0 && e.arc(l + de.cx, u + de.cy, ue, C6(de.y1, de.x1), C6(de.y0, de.x0), !d));
				} else e.moveTo(l + A, u + ee), e.arc(l, u, r, s, c, !d);
				if (!(i > tb) || !re) e.lineTo(l + te, u + ne);
				else if (T > tb) {
					var P = eb(m, T), ue = eb(h, T), F = h6(te, ne, E, D, i, -ue, d), de = h6(A, ee, O, k, i, -P, d);
					e.lineTo(l + F.cx + F.x0, u + F.cy + F.y0), T < C && P === ue ? e.arc(l + F.cx, u + F.cy, T, C6(F.y0, F.x0), C6(de.y0, de.x0), !d) : (ue > 0 && e.arc(l + F.cx, u + F.cy, ue, C6(F.y0, F.x0), C6(F.y1, F.x1), !d), e.arc(l, u, i, C6(F.cy + F.y1, F.cx + F.x1), C6(de.cy + de.y1, de.cx + de.x1), d), P > 0 && e.arc(l + de.cx, u + de.cy, P, C6(de.y1, de.x1), C6(de.y0, de.x0), !d));
				} else e.lineTo(l + te, u + ne), e.arc(l, u, i, c, s, d);
			}
			e.closePath();
		}
	}
}
var v6, y6, b6, x6, S6, C6, w6, T6, E6, eb, tb, nb = t((() => {
	q(), v6 = Math.PI, y6 = v6 * 2, b6 = Math.sin, x6 = Math.cos, S6 = Math.acos, C6 = Math.atan2, w6 = Math.abs, T6 = Math.sqrt, E6 = Math.max, eb = Math.min, tb = 1e-4;
})), rb, ib, ab = t((() => {
	M(), fv(), nb(), rb = function() {
		this.cx = 0, this.cy = 0, this.r0 = 0, this.r = 0, this.startAngle = 0, this.endAngle = Math.PI * 2, this.clockwise = !0, this.cornerRadius = 0;
	}, ib = function(e) {
		j(t, e);
		function t(t) {
			return e.call(this, t) || this;
		}
		return t.prototype.getDefaultShape = function() {
			return new rb();
		}, t.prototype.buildPath = function(e, t) {
			_6(e, t);
		}, t.prototype.isZeroArea = function() {
			return this.shape.startAngle === this.shape.endAngle || this.shape.r === this.shape.r0;
		}, t;
	}(dv), ib.prototype.type = "sector";
})), ob, sb, cb = t((() => {
	M(), fv(), ob = function() {
		this.cx = 0, this.cy = 0, this.r = 0, this.r0 = 0;
	}, sb = function(e) {
		j(t, e);
		function t(t) {
			return e.call(this, t) || this;
		}
		return t.prototype.getDefaultShape = function() {
			return new ob();
		}, t.prototype.buildPath = function(e, t) {
			var n = t.cx, r = t.cy, i = Math.PI * 2;
			e.moveTo(n + t.r, r), e.arc(n, r, t.r, 0, i, !1), e.moveTo(n + t.r0, r), e.arc(n, r, t.r0, 0, i, !0);
		}, t;
	}(dv), sb.prototype.type = "ring";
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/helper/smoothBezier.js
function lb(e, t, n, r) {
	var i = [], a = [], o = [], s = [], c, l, u, d;
	if (r) {
		u = [1e400, 1e400], d = [-1e400, -1e400];
		for (var f = 0, p = e.length; f < p; f++) En(u, u, e[f]), er(d, d, e[f]);
		En(u, u, r[0]), er(d, d, r[1]);
	}
	for (var f = 0, p = e.length; f < p; f++) {
		var m = e[f];
		if (n) c = e[f ? f - 1 : p - 1], l = e[(f + 1) % p];
		else if (f === 0 || f === p - 1) {
			i.push(_n(e[f]));
			continue;
		} else c = e[f - 1], l = e[f + 1];
		bn(a, l, c), xn(a, a, t);
		var h = Sn(m, c), g = Sn(m, l), _ = h + g;
		_ !== 0 && (h /= _, g /= _), xn(o, a, -h), xn(s, a, g);
		var v = yn([], m, o), y = yn([], m, s);
		r && (er(v, v, u), En(v, v, d), er(y, y, u), En(y, y, d)), i.push(v), i.push(y);
	}
	return n && i.push(i.shift()), i;
}
var ub = t((() => {
	rr();
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/helper/poly.js
function db(e, t, n) {
	var r = t.smooth, i = t.points;
	if (i && i.length >= 2) {
		if (r) {
			var a = lb(i, r, n, t.smoothConstraint);
			e.moveTo(i[0][0], i[0][1]);
			for (var o = i.length, s = 0; s < (n ? o : o - 1); s++) {
				var c = a[s * 2], l = a[s * 2 + 1], u = i[(s + 1) % o];
				e.bezierCurveTo(c[0], c[1], l[0], l[1], u[0], u[1]);
			}
		} else {
			e.moveTo(i[0][0], i[0][1]);
			for (var s = 1, d = i.length; s < d; s++) e.lineTo(i[s][0], i[s][1]);
		}
		n && e.closePath();
	}
}
var fb = t((() => {
	ub();
})), pb, mb, hb = t((() => {
	M(), fv(), fb(), pb = function() {
		this.points = null, this.smooth = 0, this.smoothConstraint = null;
	}, mb = function(e) {
		j(t, e);
		function t(t) {
			return e.call(this, t) || this;
		}
		return t.prototype.getDefaultShape = function() {
			return new pb();
		}, t.prototype.buildPath = function(e, t) {
			db(e, t, !0);
		}, t;
	}(dv), mb.prototype.type = "polygon";
})), gb, _b, vb = t((() => {
	M(), fv(), fb(), gb = function() {
		this.points = null, this.percent = 1, this.smooth = 0, this.smoothConstraint = null;
	}, _b = function(e) {
		j(t, e);
		function t(t) {
			return e.call(this, t) || this;
		}
		return t.prototype.getDefaultStyle = function() {
			return {
				stroke: "#000",
				fill: null
			};
		}, t.prototype.getDefaultShape = function() {
			return new gb();
		}, t.prototype.buildPath = function(e, t) {
			db(e, t, !1);
		}, t;
	}(dv), _b.prototype.type = "polyline";
})), yb, bb, xb, Sb = t((() => {
	M(), fv(), Tv(), yb = {}, bb = function() {
		this.x1 = 0, this.y1 = 0, this.x2 = 0, this.y2 = 0, this.percent = 1;
	}, xb = function(e) {
		j(t, e);
		function t(t) {
			return e.call(this, t) || this;
		}
		return t.prototype.getDefaultStyle = function() {
			return {
				stroke: "#000",
				fill: null
			};
		}, t.prototype.getDefaultShape = function() {
			return new bb();
		}, t.prototype.buildPath = function(e, t) {
			var n, r, i, a;
			if (this.subPixelOptimize) {
				var o = xv(yb, t, this.style);
				n = o.x1, r = o.y1, i = o.x2, a = o.y2;
			} else n = t.x1, r = t.y1, i = t.x2, a = t.y2;
			var s = t.percent;
			s !== 0 && (e.moveTo(n, r), s < 1 && (i = n * (1 - s) + i * s, a = r * (1 - s) + a * s), e.lineTo(i, a));
		}, t.prototype.pointAt = function(e) {
			var t = this.shape;
			return [t.x1 * (1 - e) + t.x2 * e, t.y1 * (1 - e) + t.y2 * e];
		}, t;
	}(dv), xb.prototype.type = "line";
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/shape/BezierCurve.js
function Cb(e, t, n) {
	var r = e.cpx2, i = e.cpy2;
	return r != null || i != null ? [(n ? Eo : To)(e.x1, e.cpx1, e.cpx2, e.x2, t), (n ? Eo : To)(e.y1, e.cpy1, e.cpy2, e.y2, t)] : [(n ? os : as)(e.x1, e.cpx1, e.x2, t), (n ? os : as)(e.y1, e.cpy1, e.y2, t)];
}
var wb, Tb, Eb, e8 = t((() => {
	M(), fv(), rr(), xs(), wb = [], Tb = function() {
		this.x1 = 0, this.y1 = 0, this.x2 = 0, this.y2 = 0, this.cpx1 = 0, this.cpy1 = 0, this.percent = 1;
	}, Eb = function(e) {
		j(t, e);
		function t(t) {
			return e.call(this, t) || this;
		}
		return t.prototype.getDefaultStyle = function() {
			return {
				stroke: "#000",
				fill: null
			};
		}, t.prototype.getDefaultShape = function() {
			return new Tb();
		}, t.prototype.buildPath = function(e, t) {
			var n = t.x1, r = t.y1, i = t.x2, a = t.y2, o = t.cpx1, s = t.cpy1, c = t.cpx2, l = t.cpy2, u = t.percent;
			u !== 0 && (e.moveTo(n, r), c == null || l == null ? (u < 1 && (ls(n, o, i, u, wb), o = wb[1], i = wb[2], ls(r, s, a, u, wb), s = wb[1], a = wb[2]), e.quadraticCurveTo(o, s, i, a)) : (u < 1 && (ns(n, o, c, i, u, wb), o = wb[1], c = wb[2], i = wb[3], ns(r, s, l, a, u, wb), s = wb[1], l = wb[2], a = wb[3]), e.bezierCurveTo(o, s, c, l, i, a)));
		}, t.prototype.pointAt = function(e) {
			return Cb(this.shape, e, !1);
		}, t.prototype.tangentAt = function(e) {
			var t = Cb(this.shape, e, !0);
			return function(e, t) {
				var n = Math.sqrt(t[0] * t[0] + t[1] * t[1]);
				return n === 0 ? (e[0] = 0, e[1] = 0) : (e[0] = t[0] / n, e[1] = t[1] / n), e;
			}(t, t);
		}, t;
	}(dv), Eb.prototype.type = "bezier-curve";
})), t8, n8, r8 = t((() => {
	M(), fv(), t8 = function() {
		this.cx = 0, this.cy = 0, this.r = 0, this.startAngle = 0, this.endAngle = Math.PI * 2, this.clockwise = !0;
	}, n8 = function(e) {
		j(t, e);
		function t(t) {
			return e.call(this, t) || this;
		}
		return t.prototype.getDefaultStyle = function() {
			return {
				stroke: "#000",
				fill: null
			};
		}, t.prototype.getDefaultShape = function() {
			return new t8();
		}, t.prototype.buildPath = function(e, t) {
			var n = t.cx, r = t.cy, i = Math.max(t.r, 0), a = t.startAngle, o = t.endAngle, s = t.clockwise, c = Math.cos(a), l = Math.sin(a);
			e.moveTo(c * i + n, l * i + r), e.arc(n, r, i, a, o, !s);
		}, t;
	}(dv), n8.prototype.type = "arc";
})), i8, a8 = t((() => {
	M(), fv(), i8 = function(e) {
		j(t, e);
		function t() {
			var t = e !== null && e.apply(this, arguments) || this;
			return t.type = "compound", t;
		}
		return t.prototype._updatePathDirty = function() {
			for (var e = this.shape.paths, t = this.shapeChanged(), n = 0; n < e.length; n++) t = t || e[n].shapeChanged();
			t && this.dirtyShape();
		}, t.prototype.beforeBrush = function() {
			this._updatePathDirty();
			for (var e = this.shape.paths || [], t = this.getGlobalScale(), n = 0; n < e.length; n++) e[n].path || e[n].createPathProxy(), e[n].path.setScale(t[0], t[1], e[n].segmentIgnoreThreshold);
		}, t.prototype.buildPath = function(e, t) {
			for (var n = t.paths || [], r = 0; r < n.length; r++) n[r].buildPath(e, n[r].shape, !0);
		}, t.prototype.afterBrush = function() {
			for (var e = this.shape.paths || [], t = 0; t < e.length; t++) e[t].pathUpdated();
		}, t.prototype.getBoundingRect = function() {
			return this._updatePathDirty.call(this), dv.prototype.getBoundingRect.call(this);
		}, t;
	}(dv);
})), o8, s8 = t((() => {
	o8 = function() {
		function e(e) {
			this.colorStops = e || [];
		}
		return e.prototype.addColorStop = function(e, t) {
			this.colorStops.push({
				offset: e,
				color: t
			});
		}, e;
	}();
})), c8, l8 = t((() => {
	M(), s8(), c8 = function(e) {
		j(t, e);
		function t(t, n, r, i, a, o) {
			var s = e.call(this, a) || this;
			return s.x = t ?? 0, s.y = n ?? 0, s.x2 = r ?? 1, s.y2 = i ?? 0, s.type = "linear", s.global = o || !1, s;
		}
		return t;
	}(o8);
})), u8, d8 = t((() => {
	M(), s8(), u8 = function(e) {
		j(t, e);
		function t(t, n, r, i, a) {
			var o = e.call(this, i) || this;
			return o.x = t ?? .5, o.y = n ?? .5, o.r = r ?? .5, o.type = "radial", o.global = a || !1, o;
		}
		return t;
	}(o8);
})), f8, p8, m8, h8, g8, _8, v8, y8, b8, x8 = t((() => {
	xi(), ga(), f8 = Math.min, p8 = Math.max, m8 = Math.abs, h8 = [0, 0], g8 = [0, 0], _8 = Ci(), v8 = _8.minTv, y8 = _8.maxTv, b8 = function() {
		function e(e, t) {
			this._corners = [], this._axes = [], this._origin = [0, 0];
			for (var n = 0; n < 4; n++) this._corners[n] = new J();
			for (var n = 0; n < 2; n++) this._axes[n] = new J();
			e && this.fromBoundingRect(e, t);
		}
		return e.prototype.fromBoundingRect = function(e, t) {
			var n = this._corners, r = this._axes, i = e.x, a = e.y, o = i + e.width, s = a + e.height;
			if (n[0].set(i, a), n[1].set(o, a), n[2].set(o, s), n[3].set(i, s), t) for (var c = 0; c < 4; c++) n[c].transform(t);
			J.sub(r[0], n[1], n[0]), J.sub(r[1], n[3], n[0]), r[0].normalize(), r[1].normalize();
			for (var c = 0; c < 2; c++) this._origin[c] = r[c].dot(n[0]);
		}, e.prototype.intersect = function(e, t, n) {
			var r = !0, i = !t;
			return t && J.set(t, 0, 0), _8.reset(n, !i), !this._intersectCheckOneSide(this, e, i, 1) && (r = !1, i) || !this._intersectCheckOneSide(e, this, i, -1) && (r = !1, i) || !i && !_8.negativeSize && J.copy(t, r ? _8.useDir ? _8.dirMinTv : v8 : y8), r;
		}, e.prototype._intersectCheckOneSide = function(e, t, n, r) {
			for (var i = !0, a = 0; a < 2; a++) {
				var o = e._axes[a];
				if (e._getProjMinMaxOnAxis(a, e._corners, h8), e._getProjMinMaxOnAxis(a, t._corners, g8), _8.negativeSize || h8[1] < g8[0] || h8[0] > g8[1]) {
					if (i = !1, _8.negativeSize || n) return i;
					var s = m8(g8[0] - h8[1]), c = m8(h8[0] - g8[1]);
					f8(s, c) > y8.len() && (s < c ? J.scale(y8, o, -s * r) : J.scale(y8, o, c * r));
				} else if (!n) {
					var s = m8(g8[0] - h8[1]), c = m8(h8[0] - g8[1]);
					(_8.useDir || f8(s, c) < v8.len()) && ((s < c || !_8.bidirectional) && (J.scale(v8, o, s * r), _8.useDir && _8.calcDirMTV()), s >= c || !_8.bidirectional) && (J.scale(v8, o, -c * r), _8.useDir && _8.calcDirMTV());
				}
			}
			return i;
		}, e.prototype._getProjMinMaxOnAxis = function(e, t, n) {
			for (var r = this._axes[e], i = this._origin, a = t[0].dot(r) + i[e], o = a, s = a, c = 1; c < t.length; c++) {
				var l = t[c].dot(r) + i[e];
				o = f8(l, o), s = p8(l, s);
			}
			n[0] = o + _8.touchThreshold, n[1] = s - _8.touchThreshold, _8.negativeSize = n[1] < n[0];
		}, e;
	}();
})), S8 = t((() => {})), C8, w8, T8 = t((() => {
	M(), r1(), ga(), S8(), C8 = [], w8 = function(e) {
		j(t, e);
		function t() {
			var t = e !== null && e.apply(this, arguments) || this;
			return t.notClear = !0, t.incremental = 1, t._displayables = [], t._temporaryDisplayables = [], t._cursor = 0, t;
		}
		return t.prototype.traverse = function(e, t) {
			e.call(t, this);
		}, t.prototype.useStyle = function() {
			this.style = {};
		}, t.prototype._useHoverStyle = function() {
			this.__hoverStyle = null;
		}, t.prototype.getCursor = function() {
			return this._cursor;
		}, t.prototype.innerAfterBrush = function() {
			this._cursor = this._displayables.length;
		}, t.prototype.clearDisplaybles = function() {
			this._displayables = [], this._temporaryDisplayables = [], this._cursor = 0, this.markRedraw(), this.notClear = !1;
		}, t.prototype.clearTemporalDisplayables = function() {
			this._temporaryDisplayables = [];
		}, t.prototype.addDisplayable = function(e, t) {
			t ? this._temporaryDisplayables.push(e) : this._displayables.push(e), this.markRedraw();
		}, t.prototype.addDisplayables = function(e, t) {
			t = t || !1;
			for (var n = 0; n < e.length; n++) this.addDisplayable(e[n], t);
		}, t.prototype.getDisplayables = function() {
			return this._displayables;
		}, t.prototype.getTemporalDisplayables = function() {
			return this._temporaryDisplayables;
		}, t.prototype.eachPendingDisplayable = function(e) {
			for (var t = this._cursor; t < this._displayables.length; t++) e && e(this._displayables[t]);
			for (var t = 0; t < this._temporaryDisplayables.length; t++) e && e(this._temporaryDisplayables[t]);
		}, t.prototype.update = function() {
			this.updateTransform();
			for (var e = this._cursor; e < this._displayables.length; e++) {
				var t = this._displayables[e];
				t.parent = this, t.update(), t.parent = null;
			}
			for (var e = 0; e < this._temporaryDisplayables.length; e++) {
				var t = this._temporaryDisplayables[e];
				t.parent = this, t.update(), t.parent = null;
			}
		}, t.prototype.getBoundingRect = function() {
			if (!this._rect) {
				for (var e = new Y(1e400, 1e400, -1e400, -1e400), t = 0; t < this._displayables.length; t++) {
					var n = this._displayables[t], r = n.getBoundingRect().clone();
					n.needLocalTransform() && r.applyTransform(n.getLocalTransform(C8)), e.union(r);
				}
				this._rect = e;
			}
			return this._rect;
		}, t.prototype.contain = function(e, t) {
			var n = this.transformCoordToLocal(e, t);
			if (this.getBoundingRect().contain(n[0], n[1])) {
				for (var r = 0; r < this._displayables.length; r++) if (this._displayables[r].contain(e, t)) return !0;
			}
			return !1;
		}, t;
	}(e1);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/animation/basicTransition.js
function E8(e, t, n, r, i) {
	var a;
	if (t && t.ecModel) {
		var o = t.ecModel.getUpdatePayload();
		a = o && o.animation;
	}
	var s = t && t.isAnimationEnabled(), c = e === "update";
	if (s) {
		var l = void 0, u = void 0, d = void 0;
		return r ? (l = W(r.duration, 200), u = W(r.easing, "cubicOut"), d = 0) : (l = t.getShallow(c ? "animationDurationUpdate" : "animationDuration"), u = t.getShallow(c ? "animationEasingUpdate" : "animationEasing"), d = t.getShallow(c ? "animationDelayUpdate" : "animationDelay")), a && (a.duration != null && (l = a.duration), a.easing != null && (u = a.easing), a.delay != null && (d = a.delay)), V(d) && (d = d(n, i)), V(l) && (l = l(n)), {
			duration: l || 0,
			delay: d,
			easing: u
		};
	}
	return null;
}
function ex(e, t, n, r, i, a, o) {
	var s = !1, c;
	V(i) ? (o = a, a = i, i = null) : U(i) && (a = i.cb, o = i.during, s = i.isFrom, c = i.removeOpt, i = i.dataIndex);
	var l = e === "leave";
	l || t.stopAnimation("leave");
	var u = E8(e, r, i, l ? c || {} : null, r && r.getAnimationDelayParams ? r.getAnimationDelayParams(t, i) : null);
	if (u && u.duration > 0) {
		var d = u.duration, f = u.delay, p = u.easing, m = {
			duration: d,
			delay: f || 0,
			easing: p,
			done: a,
			force: !!a || !!o,
			setToFinal: !l,
			scope: e,
			during: o
		};
		s ? t.animateFrom(n, m) : t.animateTo(n, m);
	} else t.stopAnimation(), !s && t.attr(n), o && o(1), a && a();
}
function tx(e, t, n, r, i, a) {
	ex("update", e, t, n, r, i, a);
}
function nx(e, t, n, r, i, a) {
	ex("enter", e, t, n, r, i, a);
}
function rx(e) {
	if (!e.__zr) return !0;
	for (var t = 0; t < e.animators.length; t++) if (e.animators[t].scope === "leave") return !0;
	return !1;
}
function ix(e, t, n, r, i, a) {
	rx(e) || ex("leave", e, t, n, r, i, a);
}
function ax(e, t, n, r) {
	e.removeTextContent(), e.removeTextGuideLine(), ix(e, { style: { opacity: 0 } }, t, n, r);
}
function ox(e, t, n) {
	function r() {
		e.parent && e.parent.remove(e);
	}
	e.isGroup ? e.traverse(function(e) {
		e.isGroup || ax(e, t, n, r);
	}) : ax(e, t, n, r);
}
function sx(e) {
	cx(e).oldStyle = e.style;
}
var cx, lx = t((() => {
	q(), Z(), cx = rh();
})), ux = /* @__PURE__ */ n({
	Arc: () => n8,
	BezierCurve: () => Eb,
	BoundingRect: () => Y,
	Circle: () => u6,
	CompoundPath: () => i8,
	Ellipse: () => p6,
	Group: () => hf,
	HOVER_LAYER_FOR_INCREMENTAL: () => 2,
	HOVER_LAYER_FROM_THRESHOLD: () => 1,
	HOVER_LAYER_NO: () => 0,
	Image: () => vv,
	IncrementalDisplayable: () => w8,
	Line: () => xb,
	LinearGradient: () => c8,
	OrientedBoundingRect: () => b8,
	Path: () => dv,
	Point: () => J,
	Polygon: () => mb,
	Polyline: () => _b,
	RadialGradient: () => u8,
	Rect: () => ty,
	Ring: () => sb,
	Sector: () => ib,
	Text: () => hy,
	WH: () => C5,
	XY: () => S5,
	applyTransform: () => Sx,
	calcZ2Range: () => h5,
	clipPointsByRect: () => e5,
	clipRectByRect: () => t5,
	createIcon: () => n5,
	decomposeTransform: () => y5,
	ensureCopyRect: () => f5,
	ensureCopyTransform: () => p5,
	expandOrShrinkRect: () => o5,
	extendPath: () => fx,
	extendShape: () => dx,
	getCurrentCanvasPainter: () => b5,
	getShapeClass: () => mx,
	getTransform: () => xx,
	groupTransition: () => Ex,
	initProps: () => nx,
	isBoundingRectAxisAligned: () => d5,
	isElementRemoved: () => rx,
	lineLineIntersect: () => i5,
	linePolygonIntersect: () => r5,
	makeImage: () => gx,
	makePath: () => hx,
	mergePath: () => T5,
	payloadDisableAnimation: () => v5,
	registerShape: () => px,
	removeElement: () => ix,
	removeElementWithFadeOut: () => ox,
	resizePath: () => vx,
	retrieveZInfo: () => m5,
	setTooltipConfig: () => c5,
	subPixelOptimize: () => E5,
	subPixelOptimizeLine: () => yx,
	subPixelOptimizeRect: () => bx,
	transformDirection: () => Cx,
	traverseElements: () => u5,
	traverseUpdateZ: () => g5,
	updateProps: () => tx
});
function dx(e) {
	return dv.extend(e);
}
function fx(e, t) {
	return w5(e, t);
}
function px(e, t) {
	x5[e] = t;
}
function mx(e) {
	if (x5.hasOwnProperty(e)) return x5[e];
}
function hx(e, t, n, r) {
	var i = function(e, t) {
		return new s6(T3(e, t));
	}(e, t);
	return n && (r === "center" && (n = _x(n, i.getBoundingRect())), vx(i, n)), i;
}
function gx(e, t, n) {
	var r = new vv({
		style: {
			image: e,
			x: t.x,
			y: t.y,
			width: t.width,
			height: t.height
		},
		onload: function(e) {
			if (n === "center") {
				var i = {
					width: e.width,
					height: e.height
				};
				r.setStyle(_x(t, i));
			}
		}
	});
	return r;
}
function _x(e, t) {
	var n = t.width / t.height, r = e.height * n, i;
	r <= e.width ? i = e.height : (r = e.width, i = r / n);
	var a = e.x + e.width / 2, o = e.y + e.height / 2;
	return {
		x: a - r / 2,
		y: o - i / 2,
		width: r,
		height: i
	};
}
function vx(e, t) {
	if (e.applyTransform) {
		var n = e.getBoundingRect().calculateTransform(t);
		e.applyTransform(n);
	}
}
function yx(e, t) {
	return xv(e, e, { lineWidth: t }), e;
}
function bx(e, t) {
	return Sv(e, e, t), e;
}
function xx(e, t) {
	for (var n = mi([]); e && e !== t;) gi(n, e.getLocalTransform(), n), e = e.parent;
	return n;
}
function Sx(e, t, n) {
	return t && !we(t) && (t = od.getLocalTransform(t)), n && (t = bi([], t)), Tn([], e, t);
}
function Cx(e, t, n) {
	var r = t[4] === 0 || t[5] === 0 || t[0] === 0 ? 1 : bp(2 * t[4] / t[0]), i = t[4] === 0 || t[5] === 0 || t[2] === 0 ? 1 : bp(2 * t[4] / t[2]), a = [e === "left" ? -r : e === "right" ? r : 0, e === "top" ? -i : e === "bottom" ? i : 0];
	return a = Sx(a, t, n), bp(a[0]) > bp(a[1]) ? a[0] > 0 ? "right" : "left" : a[1] > 0 ? "bottom" : "top";
}
function Tx(e) {
	return !e.isGroup;
}
function Ex(e, t, n) {
	if (!e || !t) return;
	function r(e) {
		var t = {
			x: e.x,
			y: e.y,
			rotation: e.rotation
		};
		return e.shape != null && (t.shape = I(e.shape)), t;
	}
	var i = function(e) {
		var t = {};
		return e.traverse(function(e) {
			Tx(e) && e.anid && (t[e.anid] = e);
		}), t;
	}(e);
	t.traverse(function(e) {
		if (Tx(e) && e.anid) {
			var t = i[e.anid];
			if (t) {
				var a = r(e);
				e.attr(r(t)), tx(e, a, n, by(e).dataIndex);
			}
		}
	});
}
function e5(e, t) {
	return z(e, function(e) {
		var n = e[0];
		n = yp(n, t.x), n = vp(n, t.x + t.width);
		var r = e[1];
		return r = yp(r, t.y), r = vp(r, t.y + t.height), [n, r];
	});
}
function t5(e, t) {
	var n = yp(e.x, t.x), r = vp(e.x + e.width, t.x + t.width), i = yp(e.y, t.y), a = vp(e.y + e.height, t.y + t.height);
	if (r >= n && a >= i) return {
		x: n,
		y: i,
		width: r - n,
		height: a - i
	};
}
function n5(e, t, n) {
	var r = L({ rectHover: !0 }, t), i = r.style = { strokeNoScale: !0 };
	if (n = n || {
		x: -1,
		y: -1,
		width: 2,
		height: 2
	}, e) return e.indexOf("image://") === 0 ? (i.image = e.slice(8), be(i, n), new vv(r)) : hx(e.replace("path://", ""), r, n, "center");
}
function r5(e, t, n, r, i) {
	for (var a = 0, o = i[i.length - 1]; a < i.length; a++) {
		var s = i[a];
		if (i5(e, t, n, r, s[0], s[1], o[0], o[1])) return !0;
		o = s;
	}
}
function i5(e, t, n, r, i, a, o, s) {
	var c = n - e, l = r - t, u = o - i, d = s - a, f = a5(u, d, c, l);
	if (f <= 1e-6 && f >= -1e-6) return !1;
	var p = e - i, m = t - a, h = a5(p, m, c, l) / f;
	if (h < 0 || h > 1) return !1;
	var g = a5(p, m, u, d) / f;
	return !(g < 0 || g > 1);
}
function a5(e, t, n, r) {
	return e * r - n * t;
}
function o5(e, t, n, r, i) {
	return t == null || (at(t) ? e7[0] = e7[1] = e7[2] = e7[3] = t : (e7[0] = t[0], e7[1] = t[1], e7[2] = t[2], e7[3] = t[3]), r && (e7[0] = yp(0, e7[0]), e7[1] = yp(0, e7[1]), e7[2] = yp(0, e7[2]), e7[3] = yp(0, e7[3])), n && (e7[0] = -e7[0], e7[1] = -e7[1], e7[2] = -e7[2], e7[3] = -e7[3]), s5(e, e7, "x", "width", 3, 1, i && i[0] || 0), s5(e, e7, "y", "height", 0, 2, i && i[1] || 0)), e;
}
function s5(e, t, n, r, i, a, o) {
	var s = t[a] + t[i], c = e[r];
	e[r] += s, o = yp(0, vp(o, c)), e[r] < o ? (e[r] = o, e[n] += t[i] >= 0 ? -t[i] : t[a] >= 0 ? c + t[a] : bp(s) > 1e-8 ? (c - o) * t[i] / s : 0) : e[n] -= t[i];
}
function c5(e) {
	var t = e.itemTooltipOption, n = e.componentModel, r = e.itemName, i = H(t) ? { formatter: t } : t, a = n.mainType, o = n.componentIndex, s = {
		componentType: a,
		name: r,
		$vars: ["name"]
	};
	s[a + "Index"] = o;
	var c = e.formatterParamsExtra;
	c && R(tt(c), function(e) {
		St(s, e) || (s[e] = c[e], s.$vars.push(e));
	});
	var l = by(e.el);
	l.componentMainType = a, l.componentIndex = o, l.tooltipConfig = {
		name: r,
		option: be({
			content: r,
			encodeHTMLContent: !0,
			formatterParams: s
		}, i)
	};
}
function l5(e, t) {
	var n;
	e.isGroup && (n = t(e)), n || e.traverse(t);
}
function u5(e, t) {
	if (e) {
		if (B(e)) for (var n = 0; n < e.length; n++) l5(e[n], t);
		else l5(e, t);
	}
}
function d5(e) {
	return !e || bp(e[1]) < t7 && bp(e[2]) < t7 || bp(e[0]) < t7 && bp(e[3]) < t7;
}
function f5(e, t) {
	return e ? Y.copy(e, t) : t.clone();
}
function p5(e, t) {
	return t ? hi(e || pi(), t) : void 0;
}
function m5(e) {
	return {
		z: e.get("z") || 0,
		zlevel: e.get("zlevel") || 0
	};
}
function h5(e) {
	var t = -1e400, n = 1e400;
	l5(e, function(e) {
		r(e), r(e.getTextContent()), r(e.getTextGuideLine());
	});
	function r(e) {
		if (e && !e.isGroup) {
			var t = e.currentStates;
			if (t.length) for (var n = 0; n < t.length; n++) i(e.states[t[n]]);
			i(e);
		}
	}
	function i(e) {
		if (e) {
			var r = e.z2;
			r > t && (t = r), r < n && (n = r);
		}
	}
	return n > t && (n = t = 0), {
		min: n,
		max: t
	};
}
function g5(e, t, n) {
	_5(e, t, n, -1e400);
}
function _5(e, t, n, r) {
	if (e.ignoreModelZ) return r;
	var i = e.getTextContent(), a = e.getTextGuideLine();
	if (e.isGroup) for (var o = e.childrenRef(), s = 0; s < o.length; s++) r = yp(_5(o[s], t, n, r), r);
	else e.z = t, e.zlevel = n, r = yp(e.z2 || 0, r);
	if (i && (i.z = t, i.zlevel = n, isFinite(r) && (i.z2 = r + 2)), a) {
		var c = e.textGuideLineConfig;
		a.z = t, a.zlevel = n, isFinite(r) && (a.z2 = r + (c && c.showAbove ? 1 : -1));
	}
	return r;
}
function v5(e) {
	return e.animation = { duration: 0 }, e;
}
function y5(e, t) {
	return t ? hi(n7.transform, t) : mi(n7.transform), n7.decomposeTransform(), Eu(e, n7), e;
}
function b5(e) {
	var t = e.getZr().painter;
	return t.getType() === "canvas" ? t : null;
}
var x5, S5, C5, w5, T5, E5, e7, t7, n7, r7 = t((() => {
	c6(), rr(), fv(), ld(), yv(), gf(), yy(), d6(), m6(), ab(), cb(), hb(), vb(), ny(), Sb(), e8(), r8(), a8(), l8(), d8(), ga(), x8(), xi(), T8(), Tv(), q(), Sy(), lx(), X(), x5 = {}, S5 = ["x", "y"], C5 = ["width", "height"], w5 = E3, T5 = e6, E5 = Cv, e7 = [
		0,
		0,
		0,
		0
	], t7 = 1e-5, n7 = new od(), n7.transform = pi(), px("circle", u6), px("ellipse", p6), px("sector", ib), px("ring", sb), px("polygon", mb), px("polyline", _b), px("rect", ty), px("line", xb), px("bezierCurve", Eb), px("arc", n8);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/label/labelStyle.js
function i7(e, t) {
	for (var n = 0; n < n3.length; n++) {
		var r = n3[n], i = t[r], a = e.ensureState(r);
		a.style = a.style || {}, a.style.text = i;
	}
	var o = e.currentStates.slice();
	e.clearStates(!0), e.setStyle({ text: t.normal }), e.useStates(o, !0);
}
function a7(e, t, n) {
	var r = e.labelFetcher, i = e.labelDataIndex, a = e.labelDimIndex, o = t.normal, s;
	r && (s = r.getFormattedLabel(i, "normal", null, a, o && o.get("formatter"), n == null ? null : { interpolatedValue: n })), s ?? (s = V(e.defaultText) ? e.defaultText(i, e, n) : e.defaultText);
	for (var c = { normal: s }, l = 0; l < n3.length; l++) {
		var u = n3[l], d = t[u];
		c[u] = W(r ? r.getFormattedLabel(i, u, null, a, d && d.get("formatter")) : null, s);
	}
	return c;
}
function o7(e, t, n, r) {
	n = n || h7;
	for (var i = e instanceof hy, a = !1, o = 0; o < r3.length; o++) {
		var s = t[r3[o]];
		if (s && s.getShallow("show")) {
			a = !0;
			break;
		}
	}
	var c = i ? e : e.getTextContent();
	if (a) {
		i || (c || (c = new hy(), e.setTextContent(c)), e.stateProxy && (c.stateProxy = e.stateProxy));
		var l = a7(n, t), u = t.normal, d = !!u.getShallow("show"), f = c7(u, r && r.normal, n, !1, !i);
		f.text = l.normal, i || e.setTextConfig(l7(u, n, !1));
		for (var o = 0; o < n3.length; o++) {
			var p = n3[o], s = t[p];
			if (s) {
				var m = c.ensureState(p), h = !!W(s.getShallow("show"), d);
				if (h !== d && (m.ignore = !h), m.style = c7(s, r && r[p], n, !0, !i), m.style.text = l[p], !i) {
					var g = e.ensureState(p);
					g.textConfig = l7(s, n, !0);
				}
			}
		}
		c.silent = !!u.getShallow("silent"), c.style.x != null && (f.x = c.style.x), c.style.y != null && (f.y = c.style.y), c.ignore = !d, c.useStyle(f), c.dirty(), n.enableTextSetter && (y7(c).setLabelText = function(e) {
			var r = a7(n, t, e);
			i7(c, r);
		});
	} else c && (c.ignore = !0);
	e.dirty();
}
function s7(e, t) {
	t = t || "label";
	for (var n = { normal: e.getModel(t) }, r = 0; r < n3.length; r++) {
		var i = n3[r];
		n[i] = e.getModel([i, t]);
	}
	return n;
}
function c7(e, t, n, r, i) {
	var a = {};
	return u7(a, e, n, r, i), t && L(a, t), a;
}
function l7(e, t, n) {
	t = t || {};
	var r = {}, i, a = e.getShallow("rotate"), o = W(e.getShallow("distance"), n ? null : 5), s = e.getShallow("offset");
	return (i = e.getShallow("position") || (n ? null : "inside")) === "outside" && (i = t.defaultOutsidePosition || "top"), i != null && (r.position = i), s != null && (r.offset = s), a != null && (a *= Math.PI / 180, r.rotation = a), o != null && (r.distance = o), r.outsideFill = e.get("color") === "inherit" ? t.inheritColor || null : "auto", t.autoOverflowArea != null && (r.autoOverflowArea = t.autoOverflowArea), t.layoutRect != null && (r.layoutRect = t.layoutRect), r;
}
function u7(e, t, n, r, i) {
	n = n || h7;
	var a = t.ecModel, o = a && a.option.textStyle, s = d7(t), c;
	if (s) {
		c = {};
		var l = "richInheritPlainLabel", u = W(t.get(l), a ? a.get(l) : void 0);
		for (var d in s) if (s.hasOwnProperty(d)) {
			var f = t.getModel(["rich", d]);
			f7(c[d] = {}, f, o, t, u, n, r, i, !1, !0);
		}
	}
	c && (e.rich = c);
	var p = t.get("overflow");
	p && (e.overflow = p);
	var m = t.get("lineOverflow");
	m && (e.lineOverflow = m);
	var h = e, g = t.get("minMargin");
	if (g != null) g = at(g) ? g / 2 : 0, h.margin = [
		g,
		g,
		g,
		g
	], h.__marginType = b7.minMargin;
	else {
		var _ = t.get("textMargin");
		_ != null && (h.margin = mt(_), h.__marginType = b7.textMargin);
	}
	f7(e, t, o, null, null, n, r, i, !0, !1);
}
function d7(e) {
	for (var t; e && e !== e.ecModel;) {
		var n = (e.option || h7).rich;
		if (n) {
			t = t || {};
			for (var r = tt(n), i = 0; i < r.length; i++) {
				var a = r[i];
				t[a] = 1;
			}
		}
		e = e.parentModel;
	}
	return t;
}
function f7(e, t, n, r, i, a, o, s, c, l) {
	n = !o && n || h7;
	var u = a && a.inheritColor, d = t.getShallow("color"), f = t.getShallow("textBorderColor"), p = W(t.getShallow("opacity"), n.opacity);
	(d === "inherit" || d === "auto") && (d = u || null), (f === "inherit" || f === "auto") && (f = u || null), s || (d = d || n.color, f = f || n.textBorderColor), d != null && (e.fill = d), f != null && (e.stroke = f);
	var m = W(t.getShallow("textBorderWidth"), n.textBorderWidth);
	m != null && (e.lineWidth = m);
	var h = W(t.getShallow("textBorderType"), n.textBorderType);
	h != null && (e.lineDash = h);
	var g = W(t.getShallow("textBorderDashOffset"), n.textBorderDashOffset);
	g != null && (e.lineDashOffset = g), !o && p == null && !l && (p = a && a.defaultOpacity), p != null && (e.opacity = p), !o && !s && e.fill == null && a.inheritColor && (e.fill = a.inheritColor);
	for (var _ = 0; _ < g7.length; _++) {
		var v = g7[_], y = i !== !1 && r ? ft(t.getShallow(v), r.getShallow(v), n[v]) : W(t.getShallow(v), n[v]);
		y != null && (e[v] = y);
	}
	for (var _ = 0; _ < _7.length; _++) {
		var v = _7[_], y = t.getShallow(v);
		y != null && (e[v] = y);
	}
	if (e.verticalAlign == null) {
		var b = t.getShallow("baseline");
		b != null && (e.verticalAlign = b);
	}
	if (!c || !a.disableBox) {
		for (var _ = 0; _ < v7.length; _++) {
			var v = v7[_], y = t.getShallow(v);
			y != null && (e[v] = y);
		}
		var x = t.getShallow("borderType");
		x != null && (e.borderDash = x), (e.backgroundColor === "auto" || e.backgroundColor === "inherit") && u && (e.backgroundColor = u), (e.borderColor === "auto" || e.borderColor === "inherit") && u && (e.borderColor = u);
	}
}
function p7(e, t) {
	var n = t && t.getModel("textStyle");
	return gt([
		e.fontStyle || n && n.getShallow("fontStyle") || "",
		e.fontWeight || n && n.getShallow("fontWeight") || "",
		(e.fontSize || n && n.getShallow("fontSize") || 12) + "px",
		e.fontFamily || n && n.getShallow("fontFamily") || "sans-serif"
	].join(" "));
}
function m7(e, t, n, r) {
	if (e) {
		var i = y7(e);
		i.prevValue = i.value, i.value = n;
		var a = t.normal;
		i.valueAnimation = a.get("valueAnimation"), i.valueAnimation && (i.precision = a.get("precision"), i.defaultInterpolatedText = r, i.statesModels = t);
	}
}
var h7, g7, _7, v7, y7, b7, x7 = t((() => {
	yy(), q(), f3(), Z(), h7 = {}, g7 = [
		"fontStyle",
		"fontWeight",
		"fontSize",
		"fontFamily",
		"textShadowColor",
		"textShadowBlur",
		"textShadowOffsetX",
		"textShadowOffsetY"
	], _7 = [
		"align",
		"lineHeight",
		"width",
		"height",
		"tag",
		"verticalAlign",
		"ellipsis"
	], v7 = [
		"padding",
		"borderWidth",
		"borderRadius",
		"borderDashOffset",
		"backgroundColor",
		"borderColor",
		"shadowColor",
		"shadowBlur",
		"shadowOffsetX",
		"shadowOffsetY"
	], y7 = rh(), b7 = {
		minMargin: 1,
		textMargin: 2
	};
})), S7, C7, w7, T7, E7 = t((() => {
	x7(), yy(), S7 = ["textStyle", "color"], C7 = [
		"fontStyle",
		"fontWeight",
		"fontSize",
		"fontFamily",
		"padding",
		"lineHeight",
		"rich",
		"width",
		"height",
		"overflow"
	], w7 = new hy(), T7 = function() {
		function e() {}
		return e.prototype.getTextColor = function(e) {
			var t = this.ecModel;
			return this.getShallow("color") || (!e && t ? t.get(S7) : null);
		}, e.prototype.getFont = function() {
			return p7({
				fontStyle: this.getShallow("fontStyle"),
				fontWeight: this.getShallow("fontWeight"),
				fontSize: this.getShallow("fontSize"),
				fontFamily: this.getShallow("fontFamily")
			}, this.ecModel);
		}, e.prototype.getTextRect = function(e) {
			for (var t = {
				text: e,
				verticalAlign: this.getShallow("verticalAlign") || this.getShallow("baseline")
			}, n = 0; n < C7.length; n++) t[C7[n]] = this.getShallow(C7[n]);
			return w7.useStyle(t), w7.update(), w7.getBoundingRect();
		}, e;
	}();
})), e9, t9, n9, r9 = t((() => {
	_g(), e9 = [
		["lineWidth", "width"],
		["stroke", "color"],
		["opacity"],
		["shadowBlur"],
		["shadowOffsetX"],
		["shadowOffsetY"],
		["shadowColor"],
		["lineDash", "type"],
		["lineDashOffset", "dashOffset"],
		["lineCap", "cap"],
		["lineJoin", "join"],
		["miterLimit"]
	], t9 = gg(e9), n9 = function() {
		function e() {}
		return e.prototype.getLineStyle = function(e) {
			return t9(this, e);
		}, e;
	}();
})), i9, a9, o9, s9 = t((() => {
	_g(), i9 = [
		["fill", "color"],
		["stroke", "borderColor"],
		["lineWidth", "borderWidth"],
		["opacity"],
		["shadowBlur"],
		["shadowOffsetX"],
		["shadowOffsetY"],
		["shadowColor"],
		["lineDash", "borderType"],
		["lineDashOffset", "borderDashOffset"],
		["lineCap", "borderCap"],
		["lineJoin", "borderJoin"],
		["miterLimit", "borderMiterLimit"]
	], a9 = gg(i9), o9 = function() {
		function e() {}
		return e.prototype.getItemStyle = function(e, t) {
			return a9(this, e, t);
		}, e;
	}();
})), c9, l9 = t((() => {
	ce(), hg(), xg(), E7(), r9(), s9(), q(), c9 = function() {
		function e(e, t, n) {
			this.parentModel = t, this.ecModel = n, this.option = e;
		}
		return e.prototype.init = function(e, t, n) {}, e.prototype.mergeOption = function(e, t) {
			ve(this.option, e, !0);
		}, e.prototype.get = function(e, t) {
			return e == null ? this.option : this._doGet(this.parsePath(e), !t && this.parentModel);
		}, e.prototype.getShallow = function(e, t) {
			var n = this.option, r = n == null ? n : n[e];
			if (r == null && !t) {
				var i = this.parentModel;
				i && (r = i.getShallow(e));
			}
			return r;
		}, e.prototype.getModel = function(t, n) {
			var r = t != null, i = r ? this.parsePath(t) : null, a = r ? this._doGet(i) : this.option;
			return n = n || this.parentModel && this.parentModel.getModel(this.resolveParentPath(i)), new e(a, n, this.ecModel);
		}, e.prototype.isEmpty = function() {
			return this.option == null;
		}, e.prototype.restoreData = function() {}, e.prototype.clone = function() {
			return new this.constructor(I(this.option));
		}, e.prototype.parsePath = function(e) {
			return typeof e == "string" ? e.split(".") : e;
		}, e.prototype.resolveParentPath = function(e) {
			return e;
		}, e.prototype.isAnimationEnabled = function() {
			if (!N.node && this.option) {
				if (this.option.animation != null) return !!this.option.animation;
				if (this.parentModel) return this.parentModel.isAnimationEnabled();
			}
		}, e.prototype._doGet = function(e, t) {
			var n = this.option;
			if (!e) return n;
			for (var r = 0; r < e.length && !(e[r] && (n = n && typeof n == "object" ? n[e[r]] : null) == null); r++);
			return n == null && t && (n = t._doGet(this.resolveParentPath(e), t.parentModel)), n;
		}, e;
	}(), og(c9), function(e) {
		var t = ["__\0is_clz", mg++].join("_");
		e.prototype[t] = !0, e.isInstance = function(e) {
			return !!(e && e[t]);
		};
	}(c9), Ce(c9, n9), Ce(c9, o9), Ce(c9, bg), Ce(c9, T7);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/component.js
function u9(e) {
	return [e || "", m9++].join("_");
}
function d9(e) {
	var t = {};
	e.registerSubTypeDefaulter = function(e, n) {
		var r = ag(e);
		t[r.main] = n;
	}, e.determineSubType = function(n, r) {
		var i = r.type;
		if (!i) {
			var a = ag(n).main;
			e.hasSubTypes(n) && t[a] && (i = t[a](r));
		}
		return i;
	};
}
function f9(e, t) {
	e.topologicalTravel = function(e, t, r, i) {
		if (!e.length) return;
		var a = n(t), o = a.graph, s = a.noEntryList, c = {};
		for (R(e, function(e) {
			c[e] = !0;
		}); s.length;) {
			var l = s.pop(), u = o[l], d = !!c[l];
			d && (r.call(i, l, u.originalDeps.slice()), delete c[l]), R(u.successor, d ? p : f);
		}
		R(c, function() {
			throw Error("");
		});
		function f(e) {
			o[e].entryCount--, o[e].entryCount === 0 && s.push(e);
		}
		function p(e) {
			c[e] = !0, f(e);
		}
	};
	function n(e) {
		var n = {}, i = [];
		return R(e, function(a) {
			var o = r(n, a), s = function(e, t) {
				var n = [];
				return R(e, function(e) {
					xe(t, e) >= 0 && n.push(e);
				}), n;
			}(o.originalDeps = t(a), e);
			o.entryCount = s.length, o.entryCount === 0 && i.push(a), R(s, function(e) {
				xe(o.predecessor, e) < 0 && o.predecessor.push(e);
				var t = r(n, e);
				xe(t.successor, e) < 0 && t.successor.push(a);
			});
		}), {
			graph: n,
			noEntryList: i
		};
	}
	function r(e, t) {
		return e[t] || (e[t] = {
			predecessor: [],
			successor: []
		}), e[t];
	}
}
function p9(e, t) {
	return ve(ve({}, e, !0), t, !0);
}
var m9, h9 = t((() => {
	q(), hg(), m9 = Math.round(Math.random() * 10);
})), g9, _9 = t((() => {
	g9 = {
		time: {
			month: [
				"January",
				"February",
				"March",
				"April",
				"May",
				"June",
				"July",
				"August",
				"September",
				"October",
				"November",
				"December"
			],
			monthAbbr: [
				"Jan",
				"Feb",
				"Mar",
				"Apr",
				"May",
				"Jun",
				"Jul",
				"Aug",
				"Sep",
				"Oct",
				"Nov",
				"Dec"
			],
			dayOfWeek: [
				"Sunday",
				"Monday",
				"Tuesday",
				"Wednesday",
				"Thursday",
				"Friday",
				"Saturday"
			],
			dayOfWeekAbbr: [
				"Sun",
				"Mon",
				"Tue",
				"Wed",
				"Thu",
				"Fri",
				"Sat"
			]
		},
		legend: { selector: {
			all: "All",
			inverse: "Inv"
		} },
		toolbox: {
			brush: { title: {
				rect: "Box Select",
				polygon: "Lasso Select",
				lineX: "Horizontally Select",
				lineY: "Vertically Select",
				keep: "Keep Selections",
				clear: "Clear Selections"
			} },
			dataView: {
				title: "Data View",
				lang: [
					"Data View",
					"Close",
					"Refresh"
				]
			},
			dataZoom: { title: {
				zoom: "Zoom",
				back: "Zoom Reset"
			} },
			magicType: { title: {
				line: "Switch to Line Chart",
				bar: "Switch to Bar Chart",
				stack: "Stack",
				tiled: "Tile"
			} },
			restore: { title: "Restore" },
			saveAsImage: {
				title: "Save as Image",
				lang: ["Right Click to Save Image"]
			}
		},
		series: { typeNames: {
			pie: "Pie chart",
			bar: "Bar chart",
			line: "Line chart",
			scatter: "Scatter plot",
			effectScatter: "Ripple scatter plot",
			radar: "Radar chart",
			tree: "Tree",
			treemap: "Treemap",
			boxplot: "Boxplot",
			candlestick: "Candlestick",
			k: "K line chart",
			heatmap: "Heat map",
			map: "Map",
			parallel: "Parallel coordinate map",
			lines: "Line graph",
			graph: "Relationship graph",
			sankey: "Sankey diagram",
			funnel: "Funnel chart",
			gauge: "Gauge",
			pictorialBar: "Pictorial bar",
			themeRiver: "Theme River Map",
			sunburst: "Sunburst",
			custom: "Custom chart",
			chart: "Chart"
		} },
		aria: {
			general: {
				withTitle: "This is a chart about \"{title}\"",
				withoutTitle: "This is a chart"
			},
			series: {
				single: {
					prefix: "",
					withName: " with type {seriesType} named {seriesName}.",
					withoutName: " with type {seriesType}."
				},
				multiple: {
					prefix: ". It consists of {seriesCount} series count.",
					withName: " The {seriesId} series is a {seriesType} representing {seriesName}.",
					withoutName: " The {seriesId} series is a {seriesType}.",
					separator: {
						middle: "",
						end: ""
					}
				}
			},
			data: {
				allData: "The data is as follows: ",
				partialData: "The first {displayCnt} items are: ",
				withName: "the data for {name} is {value}",
				withoutName: "{value}",
				separator: {
					middle: ", ",
					end: ". "
				}
			}
		}
	};
})), v9, y9 = t((() => {
	v9 = {
		time: {
			month: [
				"一月",
				"二月",
				"三月",
				"四月",
				"五月",
				"六月",
				"七月",
				"八月",
				"九月",
				"十月",
				"十一月",
				"十二月"
			],
			monthAbbr: [
				"1月",
				"2月",
				"3月",
				"4月",
				"5月",
				"6月",
				"7月",
				"8月",
				"9月",
				"10月",
				"11月",
				"12月"
			],
			dayOfWeek: [
				"星期日",
				"星期一",
				"星期二",
				"星期三",
				"星期四",
				"星期五",
				"星期六"
			],
			dayOfWeekAbbr: [
				"日",
				"一",
				"二",
				"三",
				"四",
				"五",
				"六"
			]
		},
		legend: { selector: {
			all: "全选",
			inverse: "反选"
		} },
		toolbox: {
			brush: { title: {
				rect: "矩形选择",
				polygon: "圈选",
				lineX: "横向选择",
				lineY: "纵向选择",
				keep: "保持选择",
				clear: "清除选择"
			} },
			dataView: {
				title: "数据视图",
				lang: [
					"数据视图",
					"关闭",
					"刷新"
				]
			},
			dataZoom: { title: {
				zoom: "区域缩放",
				back: "区域缩放还原"
			} },
			magicType: { title: {
				line: "切换为折线图",
				bar: "切换为柱状图",
				stack: "切换为堆叠",
				tiled: "切换为平铺"
			} },
			restore: { title: "还原" },
			saveAsImage: {
				title: "保存为图片",
				lang: ["右键另存为图片"]
			}
		},
		series: { typeNames: {
			pie: "饼图",
			bar: "柱状图",
			line: "折线图",
			scatter: "散点图",
			effectScatter: "涟漪散点图",
			radar: "雷达图",
			tree: "树图",
			treemap: "矩形树图",
			boxplot: "箱型图",
			candlestick: "K线图",
			k: "K线图",
			heatmap: "热力图",
			map: "地图",
			parallel: "平行坐标图",
			lines: "线图",
			graph: "关系图",
			sankey: "桑基图",
			funnel: "漏斗图",
			gauge: "仪表盘图",
			pictorialBar: "象形柱图",
			themeRiver: "主题河流图",
			sunburst: "旭日图",
			custom: "自定义图表",
			chart: "图表"
		} },
		aria: {
			general: {
				withTitle: "这是一个关于“{title}”的图表。",
				withoutTitle: "这是一个图表，"
			},
			series: {
				single: {
					prefix: "",
					withName: "图表类型是{seriesType}，表示{seriesName}。",
					withoutName: "图表类型是{seriesType}。"
				},
				multiple: {
					prefix: "它由{seriesCount}个图表系列组成。",
					withName: "第{seriesId}个系列是一个表示{seriesName}的{seriesType}，",
					withoutName: "第{seriesId}个系列是一个{seriesType}，",
					separator: {
						middle: "；",
						end: "。"
					}
				}
			},
			data: {
				allData: "其数据是——",
				partialData: "其中，前{displayCnt}项是——",
				withName: "{name}的数据是{value}",
				withoutName: "{value}",
				separator: {
					middle: "，",
					end: ""
				}
			}
		}
	};
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/core/locale.js
function b9(e, t) {
	e = e.toUpperCase(), E9[e] = new c9(t), T9[e] = t;
}
function x9(e) {
	if (H(e)) {
		var t = T9[e.toUpperCase()] || {};
		return e === S9 || e === C9 ? I(t) : ve(I(t), I(T9[w9]), !1);
	}
	return ve(I(e), I(T9[w9]), !1);
}
var S9, C9, w9, T9, E9, eS, tS = t((() => {
	l9(), ce(), _9(), y9(), q(), S9 = "ZH", w9 = C9 = "EN", T9 = {}, E9 = {}, eS = N.domSupported && (document.documentElement.lang || navigator.language || navigator.browserLanguage || w9).toUpperCase().indexOf(S9) > -1 ? S9 : w9, b9(C9, g9), b9(S9, v9);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/scale/break.js
function nS() {
	return oS;
}
function rS(e, t) {
	var n = nS(), r = t.breakOption, i = t.breakParsed;
	return !i && n && (i = n.parseAxisBreakOption(r, e)), i;
}
function iS(e) {
	var t = e.brk;
	return t ? t.breaks : [];
}
function aS(e) {
	var t = e.brk;
	return t ? t.hasBreaks() : !1;
}
var oS, sS = t((() => {
	oS = null;
}));
function cS(e) {
	e = e || {};
	var t = {}, n = !0;
	return R(mC, function(t) {
		n && (n = e[t] == null);
	}), R(mC, function(r, i) {
		var a = e[r];
		t[r] = {};
		for (var o = null, s = i; s >= 0; s--) {
			var c = mC[s], l = U(a) && !B(a) ? a[c] : a, u = void 0;
			B(l) ? (u = l.slice(), o = u[0] || "") : H(l) ? (o = l, u = [o]) : (o == null ? o = uC[r] : lC[c].test(o) || (o = t[c][c][0] + " " + o), u = [o], n && (u[1] = "{primary|" + o + "}")), t[r][c] = u;
		}
	}), t;
}
function lS(e, t) {
	return e += "", "0000".substr(0, t - e.length) + e;
}
function uS(e) {
	switch (e) {
		case "half-year":
		case "quarter": return "month";
		case "week":
		case "half-week": return "day";
		case "half-day":
		case "quarter-day": return "hour";
		default: return e;
	}
}
function dS(e) {
	return e === uS(e);
}
function fS(e) {
	switch (e) {
		case "year":
		case "month": return "day";
		case "millisecond": return "millisecond";
		default: return "second";
	}
}
function pS(e, t, n, r) {
	var i = sp(e), a = i[_S(n)](), o = i[vS(n)]() + 1, s = Math.floor((o - 1) / 3) + 1, c = i[yS(n)](), l = i["get" + (n ? "UTC" : "") + "Day"](), u = i[bS(n)](), d = (u - 1) % 12 + 1, f = i[xS(n)](), p = i[SS(n)](), m = i[CS(n)](), h = u >= 12 ? "pm" : "am", g = h.toUpperCase(), _ = (r instanceof c9 ? r : function(e) {
		return E9[e];
	}(r || eS) || E9[w9]).getModel("time"), v = _.get("month"), y = _.get("monthAbbr"), b = _.get("dayOfWeek"), x = _.get("dayOfWeekAbbr");
	return (t || "").replace(/{a}/g, h + "").replace(/{A}/g, g + "").replace(/{yyyy}/g, a + "").replace(/{yy}/g, lS(a % 100 + "", 2)).replace(/{Q}/g, s + "").replace(/{MMMM}/g, v[o - 1]).replace(/{MMM}/g, y[o - 1]).replace(/{MM}/g, lS(o, 2)).replace(/{M}/g, o + "").replace(/{dd}/g, lS(c, 2)).replace(/{d}/g, c + "").replace(/{eeee}/g, b[l]).replace(/{ee}/g, x[l]).replace(/{e}/g, l + "").replace(/{HH}/g, lS(u, 2)).replace(/{H}/g, u + "").replace(/{hh}/g, lS(d + "", 2)).replace(/{h}/g, d + "").replace(/{mm}/g, lS(f, 2)).replace(/{m}/g, f + "").replace(/{ss}/g, lS(p, 2)).replace(/{s}/g, p + "").replace(/{SSS}/g, lS(m, 3)).replace(/{S}/g, m + "");
}
function mS(e, t, n, r, i) {
	var a = null;
	if (H(n)) a = n;
	else if (V(n)) {
		var o = {
			time: e.time,
			level: e.time ? e.time.level : 0
		}, s = nS();
		s && s.makeAxisLabelFormatterParamBreak(o, e.break), a = n(e.value, t, o);
	} else {
		var c = e.time;
		if (c) {
			var l = n[c.lowerTimeUnit][c.upperTimeUnit];
			a = l[Math.min(c.level, l.length - 1)] || "";
		} else {
			var u = hS(e.value, i);
			a = n[u][u][0];
		}
	}
	return pS(new Date(e.value), a, i, r);
}
function hS(e, t) {
	var n = sp(e), r = n[vS(t)]() + 1, i = n[yS(t)](), a = n[bS(t)](), o = n[xS(t)](), s = n[SS(t)](), c = n[CS(t)]() === 0, l = c && s === 0, u = l && o === 0, d = u && a === 0, f = d && i === 1;
	return f && r === 1 ? "year" : f ? "month" : d ? "day" : u ? "hour" : l ? "minute" : c ? "second" : "millisecond";
}
function gS(e, t, n) {
	switch (t) {
		case "year": e[TS(n)](0);
		case "month": e[ES(n)](1);
		case "day": e[eC(n)](0);
		case "hour": e[tC(n)](0);
		case "minute": e[nC(n)](0);
		case "second": e[rC(n)](0);
	}
	return e;
}
function _S(e) {
	return e ? "getUTCFullYear" : "getFullYear";
}
function vS(e) {
	return e ? "getUTCMonth" : "getMonth";
}
function yS(e) {
	return e ? "getUTCDate" : "getDate";
}
function bS(e) {
	return e ? "getUTCHours" : "getHours";
}
function xS(e) {
	return e ? "getUTCMinutes" : "getMinutes";
}
function SS(e) {
	return e ? "getUTCSeconds" : "getSeconds";
}
function CS(e) {
	return e ? "getUTCMilliseconds" : "getMilliseconds";
}
function wS(e) {
	return e ? "setUTCFullYear" : "setFullYear";
}
function TS(e) {
	return e ? "setUTCMonth" : "setMonth";
}
function ES(e) {
	return e ? "setUTCDate" : "setDate";
}
function eC(e) {
	return e ? "setUTCHours" : "setHours";
}
function tC(e) {
	return e ? "setUTCMinutes" : "setMinutes";
}
function nC(e) {
	return e ? "setUTCSeconds" : "setSeconds";
}
function rC(e) {
	return e ? "setUTCMilliseconds" : "setMilliseconds";
}
var iC, aC, oC, sC, cC, lC, uC, dC, fC, pC, mC, hC, gC = t((() => {
	q(), X(), tS(), l9(), sS(), iC = 1e3, aC = iC * 60, oC = aC * 60, sC = oC * 24, cC = sC * 365, lC = {
		year: /({yyyy}|{yy})/,
		month: /({MMMM}|{MMM}|{MM}|{M})/,
		day: /({dd}|{d})/,
		hour: /({HH}|{H}|{hh}|{h})/,
		minute: /({mm}|{m})/,
		second: /({ss}|{s})/,
		millisecond: /({SSS}|{S})/
	}, uC = {
		year: "{yyyy}",
		month: "{MMM}",
		day: "{d}",
		hour: "{HH}:{mm}",
		minute: "{HH}:{mm}",
		second: "{HH}:{mm}:{ss}",
		millisecond: "{HH}:{mm}:{ss} {SSS}"
	}, dC = "{yyyy}-{MM}-{dd} {HH}:{mm}:{ss} {SSS}", fC = "{yyyy}-{MM}-{dd}", pC = {
		year: "{yyyy}",
		month: "{yyyy}-{MM}",
		day: fC,
		hour: fC + " " + uC.hour,
		minute: fC + " " + uC.minute,
		second: fC + " " + uC.second,
		millisecond: dC
	}, mC = [
		"year",
		"month",
		"day",
		"hour",
		"minute",
		"second",
		"millisecond"
	], hC = [
		"year",
		"half-year",
		"quarter",
		"month",
		"week",
		"half-week",
		"day",
		"half-day",
		"quarter-day",
		"hour",
		"minute",
		"second",
		"millisecond"
	];
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/format.js
function _C(e) {
	if (!function(e) {
		return !isNaN(dp(e));
	}(e)) return H(e) ? e : "-";
	var t = (e + "").split(".");
	return t[0].replace(/(\d{1,3})(?=(?:\d{3})+(?!\d))/g, "$1,") + (t.length > 1 ? "." + t[1] : "");
}
function vC(e, t) {
	return e = (e || "").toLowerCase().replace(/-(.)/g, function(e, t) {
		return t.toUpperCase();
	}), t && e && (e = e.charAt(0).toUpperCase() + e.slice(1)), e;
}
function yC(e, t, n) {
	function r(e) {
		return e && gt(e) ? e : "-";
	}
	function i(e) {
		return hp(e);
	}
	var a = t === "time", o = e instanceof Date;
	if (a || o) {
		var s = a ? sp(e) : e;
		if (!isNaN(+s)) return pS(s, "{yyyy}-{MM}-{dd} {HH}:{mm}:{ss}", n);
		if (o) return "-";
	}
	if (t === "ordinal") return it(e) ? r(e) : at(e) && i(e) ? e + "" : "-";
	var c = dp(e);
	return i(c) ? _C(c) : it(e) ? r(e) : typeof e == "boolean" ? e + "" : "-";
}
function bC(e, t, n) {
	B(t) || (t = [t]);
	var r = t.length;
	if (!r) return "";
	for (var i = t[0].$vars || [], a = 0; a < i.length; a++) {
		var o = TC[a];
		e = e.replace(EC(o), EC(o, 0));
	}
	for (var s = 0; s < r; s++) for (var c = 0; c < i.length; c++) {
		var l = t[s][i[c]];
		e = e.replace(EC(TC[c], s), n ? vr(l) : l);
	}
	return e;
}
function xC(e, t) {
	var n = H(e) ? {
		color: e,
		extraCssText: t
	} : e || {}, r = n.color, i = n.type;
	t = n.extraCssText;
	var a = n.renderMode || "html";
	return r ? a === "html" ? i === "subItem" ? "<span style=\"display:inline-block;vertical-align:middle;margin-right:8px;margin-left:3px;border-radius:4px;width:4px;height:4px;background-color:" + vr(r) + ";" + (t || "") + "\"></span>" : "<span style=\"display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:" + vr(r) + ";" + (t || "") + "\"></span>" : {
		renderMode: a,
		content: "{" + (n.markerId || "markerX") + "|}  ",
		style: i === "subItem" ? {
			width: 4,
			height: 4,
			borderRadius: 2,
			backgroundColor: r
		} : {
			width: 10,
			height: 10,
			borderRadius: 5,
			backgroundColor: r
		}
	} : "";
}
function SC(e, t) {
	return t = t || "transparent", H(e) ? e : U(e) && e.colorStops && (e.colorStops[0] || {}).color || t;
}
function CC(e, t) {
	if (t === "_blank" || t === "blank") {
		var n = window.open();
		n.opener = null, n.location.href = e;
	} else window.open(e, t);
}
var wC, TC, EC, ew = t((() => {
	q(), Cr(), X(), gC(), x_(), r7(), wC = mt, TC = [
		"a",
		"b",
		"c",
		"d",
		"e",
		"f",
		"g"
	], EC = function(e, t) {
		return "{" + e + (t ?? "") + "}";
	};
}));
function tw(e) {
	var t = e.getShallow("coord", !0), n = 1;
	if (t == null) {
		var r = sw.get(e.type);
		r && r.getCoord2 && (n = 2, t = r.getCoord2(e));
	}
	return {
		coord: t,
		from: n
	};
}
function nw(e, t) {
	var n = e.getShallow("coordinateSystem"), r = e.getShallow("coordinateSystemUsage", !0), i = 0;
	if (n) {
		var a = e.mainType === "series";
		r ?? (r = a ? "data" : "box"), r === "data" ? (i = 1, a || (i = 0)) : r === "box" && (i = 2, !a && !function(e) {
			return !!iw[e];
		}(n) && (i = 0));
	}
	return {
		coordSysType: n,
		kind: i
	};
}
function rw(e) {
	var t = e.targetModel, n = e.coordSysType, r = e.coordSysProvider, i = e.isDefaultDataCoordSys;
	e.allowNotFound;
	var a = nw(t, !0), o = a.kind, s = a.coordSysType;
	if (i && o !== 1 && (o = 1, s = n), o === 0 || s !== n) return 0;
	var c = r(n, t);
	return c ? (o === 1 ? t.coordinateSystem = c : t.boxCoordinateSystem = c, o) : 0;
}
var iw, aw, ow, sw, cw = t((() => {
	q(), iw = {}, aw = {}, ow = function() {
		function e() {
			this._normalMasterList = [], this._nonSeriesBoxMasterList = [];
		}
		return e.prototype.create = function(e, t) {
			this._nonSeriesBoxMasterList = n(iw, !0), this._normalMasterList = n(aw, !1);
			function n(n, r) {
				var i = [];
				return R(n, function(n, r) {
					var a = n.create(e, t);
					i = i.concat(a || []);
				}), i;
			}
		}, e.prototype.update = function(e, t) {
			R(this._normalMasterList, function(n) {
				n.update && n.update(e, t);
			});
		}, e.prototype.getCoordinateSystems = function() {
			return this._normalMasterList.concat(this._nonSeriesBoxMasterList);
		}, e.register = function(e, t) {
			e === "matrix" || e === "calendar" ? iw[e] = t : aw[e] = t;
		}, e.get = function(e) {
			return aw[e] || iw[e];
		}, e;
	}(), sw = G();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/layout.js
function lw(e, t, n, r, i) {
	var a = 0, o = 0;
	r ?? (r = 1e400), i ?? (i = 1e400);
	var s = 0;
	t.eachChild(function(c, l) {
		var u = c.getBoundingRect(), d = t.childAt(l + 1), f = d && d.getBoundingRect(), p, m;
		if (e === "horizontal") {
			var h = u.width + (f ? -f.x + u.x : 0);
			(p = a + h) > r || c.newline ? (a = 0, p = h, o += s + n, s = u.height) : s = Math.max(s, u.height);
		} else {
			var g = u.height + (f ? -f.y + u.y : 0);
			(m = o + g) > i || c.newline ? (a += s + n, o = 0, m = g, s = u.width) : s = Math.max(s, u.width);
		}
		c.newline || (c.x = a, c.y = o, c.markRedraw(), e === "horizontal" ? a = p + n : o = m + n);
	});
}
function uw(e, t) {
	var n = pw(e, t, { enableLayoutOnlyByCenter: !0 }), r = e.getBoxLayoutParams(), i, a;
	if (n.type === xw.point) a = n.refPoint, i = fw(r, {
		width: t.getWidth(),
		height: t.getHeight()
	});
	else {
		var o = e.get("center"), s = B(o) ? o : [o, o];
		i = fw(r, n.refContainer), a = n.boxCoordFrom === 2 ? n.refPoint : [nm(s[0], i.width) + i.x, nm(s[1], i.height) + i.y];
	}
	return {
		viewRect: i,
		center: a
	};
}
function dw(e, t) {
	var n = uw(e, t), r = n.viewRect, i = n.center, a = e.get("radius");
	B(a) || (a = [0, a]);
	var o = nm(r.width, t.getWidth()), s = nm(r.height, t.getHeight()), c = Math.min(o, s), l = nm(a[0], c / 2), u = nm(a[1], c / 2);
	return {
		cx: i[0],
		cy: i[1],
		r0: l,
		r: u,
		viewRect: r
	};
}
function fw(e, t, n) {
	n = wC(n || 0);
	var r = t.width, i = t.height, a = nm(e.left, r), o = nm(e.top, i), s = nm(e.right, r), c = nm(e.bottom, i), l = nm(e.width, r), u = nm(e.height, i), d = n[2] + n[0], f = n[1] + n[3], p = e.aspect;
	switch (isNaN(l) && (l = r - s - f - a), isNaN(u) && (u = i - c - d - o), p != null && (isNaN(l) && isNaN(u) && (p > r / i ? l = r * .8 : u = i * .8), isNaN(l) && (l = p * u), isNaN(u) && (u = l / p)), isNaN(a) && (a = r - s - l - f), isNaN(o) && (o = i - c - u - d), e.left || e.right) {
		case "center":
			a = r / 2 - l / 2 - n[3];
			break;
		case "right": a = r - l - f;
	}
	switch (e.top || e.bottom) {
		case "middle":
		case "center":
			o = i / 2 - u / 2 - n[0];
			break;
		case "bottom": o = i - u - d;
	}
	a = a || 0, o = o || 0, isNaN(l) && (l = r - f - a - (s || 0)), isNaN(u) && (u = i - d - o - (c || 0));
	var m = new Y((t.x || 0) + a + n[3], (t.y || 0) + o + n[0], l, u);
	return m.margin = n, m;
}
function pw(e, t, n) {
	var r, i, a, o = e.boxCoordinateSystem, s;
	if (o) {
		var c = tw(e), l = c.coord, u = c.from;
		if (o.dataToLayout) {
			a = xw.rect, s = u;
			var d = o.dataToLayout(l);
			r = d.contentRect || d.rect;
		} else n && n.enableLayoutOnlyByCenter && o.dataToPoint && (a = xw.point, s = u, i = o.dataToPoint(l));
	}
	return a ?? (a = xw.rect), a === xw.rect && (r || (r = {
		x: 0,
		y: 0,
		width: t.getWidth(),
		height: t.getHeight()
	}), i = [r.x + r.width / 2, r.y + r.height / 2]), {
		type: a,
		refContainer: r,
		refPoint: i,
		boxCoordFrom: s
	};
}
function mw(e) {
	var t = e.layoutMode || e.constructor.layoutMode;
	return U(t) ? t : t ? { type: t } : null;
}
function hw(e, t, n) {
	var r = n && n.ignoreSize;
	!B(r) && (r = [r, r]);
	var i = o(yw[0], 0), a = o(yw[1], 1);
	c(yw[0], e, i), c(yw[1], e, a);
	function o(n, i) {
		var a = {}, o = 0, c = {}, l = 0;
		if (_w(n, function(t) {
			c[t] = e[t];
		}), _w(n, function(e) {
			St(t, e) && (a[e] = c[e] = t[e]), s(a, e) && o++, s(c, e) && l++;
		}), r[i]) return s(t, n[1]) ? c[n[2]] = null : s(t, n[2]) && (c[n[1]] = null), c;
		if (l === 2 || !o) return c;
		if (o >= 2) return a;
		for (var u = 0; u < n.length; u++) {
			var d = n[u];
			if (!St(a, d) && St(e, d)) {
				a[d] = e[d];
				break;
			}
		}
		return a;
	}
	function s(e, t) {
		return e[t] != null && e[t] !== "auto";
	}
	function c(e, t, n) {
		_w(e, function(e) {
			t[e] = n[e];
		});
	}
}
function gw(e) {
	return function(e, t) {
		return t && e && _w(vw, function(n) {
			St(t, n) && (e[n] = t[n]);
		}), e;
	}({}, e);
}
var _w, vw, yw, bw, xw, Sw = t((() => {
	q(), ga(), X(), ew(), cw(), _w = R, vw = [
		"left",
		"right",
		"top",
		"bottom",
		"width",
		"height"
	], yw = [[
		"width",
		"left",
		"right"
	], [
		"height",
		"top",
		"bottom"
	]], bw = lw, rt(lw, "vertical"), rt(lw, "horizontal"), xw = {
		rect: 1,
		point: 2
	};
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/model/Component.js
function Cw(e) {
	var t = [];
	return R(Tw.getClassesByMainType(e), function(e) {
		t = t.concat(e.dependencies || e.prototype.dependencies || []);
	}), t = z(t, function(e) {
		return ag(e).main;
	}), e !== "dataset" && xe(t, "dataset") <= 0 && t.unshift("dataset"), t;
}
var ww, Tw, Ew = t((() => {
	M(), q(), l9(), h9(), hg(), Z(), Sw(), ww = rh(), Tw = function(e) {
		j(t, e);
		function t(t, n, r) {
			var i = e.call(this, t, n, r) || this;
			return i.uid = u9("ec_cpt_model"), i;
		}
		return t.prototype.init = function(e, t, n) {
			this.mergeDefaultAndTheme(e, n);
		}, t.prototype.mergeDefaultAndTheme = function(e, t) {
			var n = mw(this), r = n ? gw(e) : {};
			ve(e, t.getTheme().get(this.mainType)), ve(e, this.getDefaultOption()), n && hw(e, r, n);
		}, t.prototype.mergeOption = function(e, t) {
			ve(this.option, e, !0);
			var n = mw(this);
			n && hw(this.option, e, n);
		}, t.prototype.optionUpdated = function(e, t) {}, t.prototype.getDefaultOption = function() {
			var e = this.constructor;
			if (!(e && e[pg])) return e.defaultOption;
			var t = ww(this);
			if (!t.defaultOption) {
				for (var n = [], r = e; r;) {
					var i = r.prototype.defaultOption;
					i && n.push(i), r = r.superClass;
				}
				for (var a = {}, o = n.length - 1; o >= 0; o--) a = ve(a, n[o], !0);
				t.defaultOption = a;
			}
			return t.defaultOption;
		}, t.prototype.getReferringComponents = function(e, t) {
			var n = e + "Index", r = e + "Id";
			return oh(this.ecModel, e, {
				index: this.get(n, !0),
				id: this.get(r, !0)
			}, t);
		}, t.prototype.getBoxLayoutParams = function() {
			return function(e, t) {
				return {
					left: e.getShallow("left", t),
					top: e.getShallow("top", t),
					right: e.getShallow("right", t),
					bottom: e.getShallow("bottom", t),
					width: e.getShallow("width", t),
					height: e.getShallow("height", t)
				};
			}(this, !1);
		}, t.prototype.getZLevelKey = function() {
			return "";
		}, t.prototype.setZLevel = function(e) {
			this.option.zlevel = e;
		}, t.protoInitialize = function() {
			var e = t.prototype;
			e.type = "component", e.id = "", e.name = "", e.mainType = "", e.subType = "", e.componentIndex = 0;
		}(), t;
	}(c9), sg(Tw, c9), ug(Tw), d9(Tw), f9(Tw, Cw);
})), Q, eT, tT, nT, rT = t((() => {
	for (tT in q(), Ec(), Q = {
		color: {},
		darkColor: {},
		size: {}
	}, eT = Q.color = {
		theme: [
			"#5070dd",
			"#b6d634",
			"#505372",
			"#ff994d",
			"#0ca8df",
			"#ffd10a",
			"#fb628b",
			"#785db0",
			"#3fbe95"
		],
		neutral00: "#fff",
		neutral05: "#f4f7fd",
		neutral10: "#e8ebf0",
		neutral15: "#dbdee4",
		neutral20: "#cfd2d7",
		neutral25: "#c3c5cb",
		neutral30: "#b7b9be",
		neutral35: "#aaacb2",
		neutral40: "#9ea0a5",
		neutral45: "#929399",
		neutral50: "#86878c",
		neutral55: "#797b7f",
		neutral60: "#6d6e73",
		neutral65: "#616266",
		neutral70: "#54555a",
		neutral75: "#48494d",
		neutral80: "#3c3c41",
		neutral85: "#303034",
		neutral90: "#232328",
		neutral95: "#17171b",
		neutral99: "#000",
		accent05: "#eff1f9",
		accent10: "#e0e4f2",
		accent15: "#d0d6ec",
		accent20: "#c0c9e6",
		accent25: "#b1bbdf",
		accent30: "#a1aed9",
		accent35: "#91a0d3",
		accent40: "#8292cc",
		accent45: "#7285c6",
		accent50: "#6578ba",
		accent55: "#5c6da9",
		accent60: "#536298",
		accent65: "#4a5787",
		accent70: "#404c76",
		accent75: "#374165",
		accent80: "#2e3654",
		accent85: "#252b43",
		accent90: "#1b2032",
		accent95: "#121521",
		transparent: "rgba(0,0,0,0)",
		highlight: "rgba(255,231,130,0.8)"
	}, L(eT, {
		primary: eT.neutral80,
		secondary: eT.neutral70,
		tertiary: eT.neutral60,
		quaternary: eT.neutral50,
		disabled: eT.neutral20,
		border: eT.neutral30,
		borderTint: eT.neutral20,
		borderShade: eT.neutral40,
		background: eT.neutral05,
		backgroundTint: "rgba(234,237,245,0.5)",
		backgroundTransparent: "rgba(255,255,255,0)",
		backgroundShade: eT.neutral10,
		shadow: "rgba(0,0,0,0.2)",
		shadowTint: "rgba(129,130,136,0.2)",
		axisLine: eT.neutral70,
		axisLineTint: eT.neutral40,
		axisTick: eT.neutral70,
		axisTickMinor: eT.neutral60,
		axisLabel: eT.neutral70,
		axisSplitLine: eT.neutral15,
		axisMinorSplitLine: eT.neutral05
	}), eT) eT.hasOwnProperty(tT) && (nT = eT[tT], tT === "theme" ? Q.darkColor.theme = eT.theme.slice() : tT === "highlight" ? Q.darkColor.highlight = "rgba(255,231,130,0.4)" : tT.indexOf("accent") === 0 ? Q.darkColor[tT] = vc(nT, null, function(e) {
		return e * .5;
	}, function(e) {
		return Math.min(1, 1.3 - e);
	}) : Q.darkColor[tT] = vc(nT, null, function(e) {
		return e * .9;
	}, function(e) {
		return 1 - e ** 1.5;
	}));
	Q.size = {
		xxs: 2,
		xs: 5,
		s: 10,
		m: 15,
		l: 20,
		xl: 30,
		xxl: 40,
		xxxl: 50
	};
})), iT, aT, oT, sT, cT, lT = t((() => {
	Ec(), rT(), iT = "", typeof navigator < "u" && (iT = navigator.platform || ""), aT = "rgba(0, 0, 0, 0.2)", oT = Q.color.theme[0], sT = vc(oT, null, null, .9), cT = {
		darkMode: "auto",
		colorBy: "series",
		color: Q.color.theme,
		gradientColor: [sT, oT],
		aria: { decal: { decals: [
			{
				color: aT,
				dashArrayX: [1, 0],
				dashArrayY: [2, 5],
				symbolSize: 1,
				rotation: Math.PI / 6
			},
			{
				color: aT,
				symbol: "circle",
				dashArrayX: [[8, 8], [
					0,
					8,
					8,
					0
				]],
				dashArrayY: [6, 0],
				symbolSize: .8
			},
			{
				color: aT,
				dashArrayX: [1, 0],
				dashArrayY: [4, 3],
				rotation: -Math.PI / 4
			},
			{
				color: aT,
				dashArrayX: [[6, 6], [
					0,
					6,
					6,
					0
				]],
				dashArrayY: [6, 0]
			},
			{
				color: aT,
				dashArrayX: [[1, 0], [1, 6]],
				dashArrayY: [
					1,
					0,
					6,
					0
				],
				rotation: Math.PI / 4
			},
			{
				color: aT,
				symbol: "triangle",
				dashArrayX: [[9, 9], [
					0,
					9,
					9,
					0
				]],
				dashArrayY: [7, 2],
				symbolSize: .75
			}
		] } },
		textStyle: {
			fontFamily: iT.match(/^Win/) ? "Microsoft YaHei" : "sans-serif",
			fontSize: 12,
			fontStyle: "normal",
			fontWeight: "normal"
		},
		blendMode: null,
		stateAnimation: {
			duration: 300,
			easing: "cubicOut"
		},
		animation: "auto",
		animationDuration: 1e3,
		animationDurationUpdate: 500,
		animationEasing: "cubicInOut",
		animationEasingUpdate: "cubicInOut",
		animationThreshold: 2e3,
		progressiveThreshold: 3e3,
		progressive: 400,
		hoverLayerThreshold: 3e3,
		useUTC: !1
	};
}));
function uT(e, t, n) {
	var r = {}, i = fT(t);
	if (!i || !e) return r;
	var a = [], o = [], s = _T(t.ecModel).datasetMap, c = i.uid + "_" + n.seriesLayoutBy, l, u;
	e = e.slice(), R(e, function(t, n) {
		var i = U(t) ? t : e[n] = { name: t };
		i.type === "ordinal" && l == null && (l = n, u = p(i)), r[i.name] = [];
	});
	var d = s.get(c) || s.set(c, {
		categoryWayDim: u,
		valueWayDim: 0
	});
	R(e, function(e, t) {
		var n = e.name, i = p(e);
		if (l == null) {
			var s = d.valueWayDim;
			f(r[n], s, i), f(o, s, i), d.valueWayDim += i;
		} else if (l === t) f(r[n], 0, i), f(a, 0, i);
		else {
			var s = d.categoryWayDim;
			f(r[n], s, i), f(o, s, i), d.categoryWayDim += i;
		}
	});
	function f(e, t, n) {
		for (var r = 0; r < n; r++) e.push(t + r);
	}
	function p(e) {
		var t = e.dimsDef;
		return t ? t.length : 1;
	}
	return a.length && (r.itemName = a), o.length && (r.seriesName = o), r;
}
function dT(e, t, n) {
	var r = {};
	if (!fT(e)) return r;
	var i = t.sourceFormat, a = t.dimensionsDefine, o;
	(i === "objectRows" || i === "keyedColumns") && R(a, function(e, t) {
		(U(e) ? e.name : e) === "name" && (o = t);
	});
	var s = function() {
		for (var e = {}, r = {}, s = [], c = 0, l = Math.min(5, n); c < l; c++) {
			var u = hT(t.data, i, t.seriesLayoutBy, a, t.startIndex, c);
			s.push(u);
			var d = u === gT.Not;
			if (d && e.v == null && c !== o && (e.v = c), (e.n == null || e.n === e.v || !d && s[e.n] === gT.Not) && (e.n = c), f(e) && s[e.n] !== gT.Not) return e;
			d || (u === gT.Might && r.v == null && c !== o && (r.v = c), (r.n == null || r.n === r.v) && (r.n = c));
		}
		function f(e) {
			return e.v != null && e.n != null;
		}
		return f(e) ? e : f(r) ? r : null;
	}();
	if (s) {
		r.value = [s.v];
		var c = o ?? s.n;
		r.itemName = [c], r.seriesName = [c];
	}
	return r;
}
function fT(e) {
	if (!e.get("data", !0)) return oh(e.ecModel, "dataset", {
		index: e.get("datasetIndex", !0),
		id: e.get("datasetId", !0)
	}, ng).models[0];
}
function pT(e) {
	return !e.get("transform", !0) && !e.get("fromTransformResult", !0) ? [] : oh(e.ecModel, "dataset", {
		index: e.get("fromDatasetIndex", !0),
		id: e.get("fromDatasetId", !0)
	}, ng).models;
}
function mT(e, t) {
	return hT(e.data, e.sourceFormat, e.seriesLayoutBy, e.dimensionsDefine, e.startIndex, t);
}
function hT(e, t, n, r, i, a) {
	var o;
	if (st(e)) return gT.Not;
	var s, c;
	if (r) {
		var l = r[a];
		U(l) ? (s = l.name, c = l.type) : H(l) && (s = l);
	}
	if (c != null) return c === "ordinal" ? gT.Must : gT.Not;
	if (t === "arrayRows") {
		var u = e;
		if (n === "row") {
			for (var d = u[a], f = 0; f < (d || []).length && f < 5; f++) if ((o = y(d[i + f])) != null) return o;
		} else for (var f = 0; f < u.length && f < 5; f++) {
			var p = u[i + f];
			if (p && (o = y(p[a])) != null) return o;
		}
	} else if (t === "objectRows") {
		var m = e;
		if (!s) return gT.Not;
		for (var f = 0; f < m.length && f < 5; f++) {
			var h = m[f];
			if (h && (o = y(h[s])) != null) return o;
		}
	} else if (t === "keyedColumns") {
		var g = e;
		if (!s) return gT.Not;
		var d = g[s];
		if (!d || st(d)) return gT.Not;
		for (var f = 0; f < d.length && f < 5; f++) if ((o = y(d[f])) != null) return o;
	} else if (t === "original") for (var _ = e, f = 0; f < _.length && f < 5; f++) {
		var h = _[f], v = hm(h);
		if (!B(v)) return gT.Not;
		if ((o = y(v[a])) != null) return o;
	}
	function y(e) {
		var t = H(e);
		if (e != null && isFinite(Number(e)) && e !== "") return t ? gT.Might : gT.Not;
		if (t && e !== "-") return gT.Must;
	}
	return gT.Not;
}
var gT, _T, vT = t((() => {
	Z(), q(), i2(), gT = {
		Must: 1,
		Might: 2,
		Not: 3
	}, _T = rh();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/model/internalComponentCreator.js
function yT(e, t, n) {
	var r = bT.get(t);
	if (!r) return n;
	var i = r(e);
	return i ? n.concat(i) : n;
}
var bT, xT = t((() => {
	q(), bT = G();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/model/mixin/palette.js
function ST(e, t, n, r) {
	return wT(e, ET, pm(e.get([
		"aria",
		"decal",
		"decals"
	])), null, t, n, r);
}
function CT(e, t) {
	for (var n = e.length, r = 0; r < n; r++) if (e[r].length > t) return e[r];
	return e[n - 1];
}
function wT(e, t, n, r, i, a, o) {
	a = a || e;
	var s = t(a), c = s.paletteIdx || 0, l = s.paletteNameMap = s.paletteNameMap || {};
	if (l.hasOwnProperty(i)) return l[i];
	var u = o == null || !r ? n : CT(r, o);
	if ((u = u || n) && u.length) {
		var d = u[c];
		return i && (l[i] = d), s.paletteIdx = (c + 1) % u.length, d;
	}
}
var TT, ET, eE, tE = t((() => {
	Z(), TT = rh(), ET = rh(), eE = function() {
		function e() {}
		return e.prototype.getColorFromPalette = function(e, t, n) {
			var r = pm(this.get("color", !0)), i = this.get("colorLayer", !0);
			return wT(this, TT, r, i, e, t, n);
		}, e.prototype.clearColorPalette = function() {
			{
				let e = this, t = TT;
				t(e).paletteIdx = 0, t(e).paletteNameMap = {};
			}
		}, e;
	}();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/model/Global.js
function nE(e, t) {
	if (t) {
		var n = t.seriesIndex, r = t.seriesId, i = t.seriesName;
		return n != null && e.componentIndex !== n || r != null && e.id !== r || i != null && e.name !== i;
	}
}
function rE(e, t) {
	var n = e.color && !e.colorLayer;
	R(t, function(t, r) {
		r === "colorLayer" && n || r === "color" && e.color || Tw.hasClass(r) || (typeof t == "object" ? e[r] = e[r] ? ve(e[r], t, !1) : I(t) : e[r] ?? (e[r] = t));
	});
}
function iE(e, t, n) {
	if (B(t)) {
		var r = G();
		return R(t, function(e) {
			e != null && Tm(e, null) != null && r.set(e, !0);
		}), Ee(n, function(t) {
			return t && r.get(t[e]);
		});
	}
	var i = Tm(t, null);
	return Ee(n, function(t) {
		return t && i != null && t[e] === i;
	});
}
function aE(e, t) {
	return t.hasOwnProperty("subType") ? Ee(e, function(e) {
		return e && e.subType === t.subType;
	}) : e;
}
function oE(e) {
	var t = G();
	return e && R(pm(e.replaceMerge), function(e) {
		t.set(e, !0);
	}), { replaceMergeMainTypeMap: t };
}
var sE, cE, lE, uE, dE, fE, pE = t((() => {
	M(), q(), Z(), l9(), Ew(), lT(), vT(), xT(), tE(), uE = "\0_ec_inner", dE = 1, fE = function(e) {
		j(t, e);
		function t() {
			return e !== null && e.apply(this, arguments) || this;
		}
		return t.prototype.init = function(e, t, n, r, i, a) {
			r = r || {}, this.option = null, this._theme = new c9(r), this._locale = new c9(i), this._optionManager = a;
		}, t.prototype.setOption = function(e, t, n) {
			var r = oE(t);
			this._optionManager.setOption(e, n, r), this._resetOption(null, r);
		}, t.prototype.resetOption = function(e, t) {
			return this._resetOption(e, oE(t));
		}, t.prototype._resetOption = function(e, t) {
			var n = !1, r = this._optionManager;
			if (!e || e === "recreate") {
				var i = r.mountOption(e === "recreate");
				!this.option || e === "recreate" ? lE(this, i) : (this.restoreData(), this._mergeOption(i, t)), n = !0;
			}
			if ((e === "timeline" || e === "media") && this.restoreData(), !e || e === "recreate" || e === "timeline") {
				var a = r.getTimelineOption(this);
				a && (n = !0, this._mergeOption(a, t));
			}
			if (!e || e === "recreate" || e === "media") {
				var o = r.getMediaOption(this);
				o.length && R(o, function(e) {
					n = !0, this._mergeOption(e, t);
				}, this);
			}
			return n;
		}, t.prototype.mergeOption = function(e) {
			this._mergeOption(e, null);
		}, t.prototype._mergeOption = function(e, t) {
			var n = this.option, r = this._componentsMap, i = this._componentsCount, a = [], o = G(), s = t && t.replaceMergeMainTypeMap;
			(function(e) {
				_T(e).datasetMap = G();
			})(this), R(e, function(e, t) {
				e != null && (Tw.hasClass(t) ? t && (a.push(t), o.set(t, !0)) : n[t] = n[t] == null ? I(e) : ve(n[t], e, !0));
			}), s && s.each(function(e, t) {
				Tw.hasClass(t) && !o.get(t) && (a.push(t), o.set(t, !0));
			}), Tw.topologicalTravel(a, Tw.getAllClassMainTypes(), function(t) {
				var a = yT(this, t, pm(e[t])), o = r.get(t), c = _m(o, a, o ? s && s.get(t) ? "replaceMerge" : "normalMerge" : "replaceAll");
				th(c, t, Tw), n[t] = null, r.set(t, null), i.set(t, 0);
				var l = [], u = [], d = 0, f;
				R(c, function(e, n) {
					var r = e.existing, i = e.newOption;
					if (!i) r && (r.mergeOption({}, this), r.optionUpdated({}, !1));
					else {
						var a = t === "series", o = Tw.getClass(t, e.keyInfo.subType, !a);
						if (!o) return;
						if (t === "tooltip") {
							if (f) return;
							f = !0;
						}
						if (r && r.constructor === o) r.name = e.keyInfo.name, r.mergeOption(i, this), r.optionUpdated(i, !1);
						else {
							var s = L({ componentIndex: n }, e.keyInfo);
							r = new o(i, this, this, s), L(r, s), e.brandNew && (r.__requireNewView = !0), r.init(i, this, this), r.optionUpdated(null, !0);
						}
					}
					r ? (l.push(r.option), u.push(r), d++) : (l.push(void 0), u.push(void 0));
				}, this), n[t] = l, r.set(t, u), i.set(t, d), t === "series" && sE(this);
			}, this), this._seriesIndices || sE(this);
		}, t.prototype.getOption = function() {
			var e = I(this.option);
			return R(e, function(t, n) {
				if (Tw.hasClass(n)) {
					for (var r = pm(t), i = r.length, a = !1, o = i - 1; o >= 0; o--) r[o] && !eh(r[o]) ? a = !0 : (r[o] = null, !a && i--);
					r.length = i, e[n] = r;
				}
			}), delete e[uE], e;
		}, t.prototype.setTheme = function(e) {
			this._theme = new c9(e), this._resetOption("recreate", null);
		}, t.prototype.getTheme = function() {
			return this._theme;
		}, t.prototype.getLocaleModel = function() {
			return this._locale;
		}, t.prototype.setUpdatePayload = function(e) {
			this._payload = e;
		}, t.prototype.getUpdatePayload = function() {
			return this._payload;
		}, t.prototype.getComponent = function(e, t) {
			var n = this._componentsMap.get(e);
			if (n) {
				var r = n[t || 0];
				if (r) return r;
				if (t == null) {
					for (var i = 0; i < n.length; i++) if (n[i]) return n[i];
				}
			}
		}, t.prototype.queryComponents = function(e) {
			var t = e.mainType;
			if (!t) return [];
			var n = e.index, r = e.id, i = e.name, a = this._componentsMap.get(t);
			if (!a || !a.length) return [];
			var o;
			return n == null ? o = r == null ? i == null ? Ee(a, function(e) {
				return !!e;
			}) : iE("name", i, a) : iE("id", r, a) : (o = [], R(pm(n), function(e) {
				a[e] && o.push(a[e]);
			})), aE(o, e);
		}, t.prototype.findComponents = function(e) {
			var t, n = e.query, r = e.mainType, i = function(e) {
				var t = r + "Index", n = r + "Id", i = r + "Name";
				return e && (e[t] != null || e[n] != null || e[i] != null) ? {
					mainType: r,
					index: e[t],
					id: e[n],
					name: e[i]
				} : null;
			}(n);
			return t = aE(i ? this.queryComponents(i) : Ee(this._componentsMap.get(r), function(e) {
				return !!e;
			}), e), e.filter ? Ee(t, e.filter) : t;
		}, t.prototype.eachComponent = function(e, t, n) {
			var r = this._componentsMap;
			if (V(e)) {
				var i = t, a = e;
				r.each(function(e, t) {
					for (var n = 0; e && n < e.length; n++) {
						var r = e[n];
						r && a.call(i, t, r, r.componentIndex);
					}
				});
			} else for (var o = H(e) ? r.get(e) : U(e) ? this.findComponents(e) : null, s = 0; o && s < o.length; s++) {
				var c = o[s];
				c && t.call(n, c, c.componentIndex);
			}
		}, t.prototype.getSeriesByName = function(e) {
			var t = Tm(e, null);
			return Ee(this._componentsMap.get("series"), function(e) {
				return !!e && t != null && e.name === t;
			});
		}, t.prototype.getSeriesByIndex = function(e) {
			return this._componentsMap.get("series")[e];
		}, t.prototype.getSeriesByType = function(e) {
			return Ee(this._componentsMap.get("series"), function(t) {
				return !!t && t.subType === e;
			});
		}, t.prototype.getSeries = function() {
			return Ee(this._componentsMap.get("series"), function(e) {
				return !!e;
			});
		}, t.prototype.getSeriesCount = function() {
			return this._componentsCount.get("series");
		}, t.prototype.eachSeries = function(e, t) {
			cE(this), R(this._seriesIndices, function(n) {
				var r = this._componentsMap.get("series")[n];
				e.call(t, r, n);
			}, this);
		}, t.prototype.eachRawSeries = function(e, t) {
			R(this._componentsMap.get("series"), function(n) {
				n && e.call(t, n, n.componentIndex);
			});
		}, t.prototype.eachSeriesByType = function(e, t, n) {
			cE(this), R(this._seriesIndices, function(r) {
				var i = this._componentsMap.get("series")[r];
				i.subType === e && t.call(n, i, r);
			}, this);
		}, t.prototype.eachRawSeriesByType = function(e, t, n) {
			return R(this.getSeriesByType(e), t, n);
		}, t.prototype.isSeriesFiltered = function(e) {
			return cE(this), this._seriesIndicesMap.get(e.componentIndex) == null;
		}, t.prototype.getCurrentSeriesIndices = function() {
			return (this._seriesIndices || []).slice();
		}, t.prototype.filterSeries = function(e, t) {
			cE(this);
			var n = [];
			R(this._seriesIndices, function(r) {
				var i = this._componentsMap.get("series")[r];
				e.call(t, i, r) && n.push(r);
			}, this), this._seriesIndices = n, this._seriesIndicesMap = G(n);
		}, t.prototype.restoreData = function(e) {
			sE(this);
			var t = this._componentsMap, n = [];
			t.each(function(e, t) {
				Tw.hasClass(t) && n.push(t);
			}), Tw.topologicalTravel(n, Tw.getAllClassMainTypes(), function(n) {
				R(t.get(n), function(t) {
					t && (n !== "series" || !nE(t, e)) && t.restoreData();
				});
			});
		}, t.internalField = (sE = function(e) {
			var t = e._seriesIndices = [];
			R(e._componentsMap.get("series"), function(e) {
				e && t.push(e.componentIndex);
			}), e._seriesIndicesMap = G(t);
		}, cE = function(e) {}, lE = function(e, t) {
			e.option = {}, e.option[uE] = dE, e._componentsMap = G({ series: [] }), e._componentsCount = G();
			var n = t.aria;
			U(n) && n.enabled == null && (n.enabled = !0), rE(t, e._theme.option), ve(t, cT, !1), e._mergeOption(t, null);
		}, void 0), t;
	}(c9), Ce(fE, eE);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/model/OptionManager.js
function mE(e, t, n) {
	var r = [], i, a, o = e.baseOption, s = e.timeline, c = e.options, l = e.media, u = !!e.media, d = !!(c || s || o && o.timeline);
	o ? (a = o).timeline || (a.timeline = s) : ((d || u) && (e.options = e.media = null), a = e), u && B(l) && R(l, function(e) {
		e && e.option && (e.query ? r.push(e) : i || (i = e));
	}), f(a), R(c, function(e) {
		return f(e);
	}), R(r, function(e) {
		return f(e.option);
	});
	function f(e) {
		R(t, function(t) {
			t(e, n);
		});
	}
	return {
		baseOption: a,
		timelineOptions: c || [],
		mediaDefault: i,
		mediaList: r
	};
}
function hE(e, t, n) {
	var r = {
		width: t,
		height: n,
		aspectratio: t / n
	}, i = !0;
	return R(e, function(e, t) {
		var n = t.match(gE);
		if (n && n[1] && n[2]) {
			var a = n[1];
			(function(e, t, n) {
				return n === "min" ? e >= t : n === "max" ? e <= t : e === t;
			})(r[n[2].toLowerCase()], e, a) || (i = !1);
		}
	}), i;
}
var gE, _E, vE = t((() => {
	Z(), q(), gE = /^(min|max)?(.+)$/, _E = function() {
		function e(e) {
			this._timelineOptions = [], this._mediaList = [], this._currentMediaIndices = [], this._api = e;
		}
		return e.prototype.setOption = function(e, t, n) {
			e && (R(pm(e.series), function(e) {
				e && e.data && st(e.data) && _t(e.data);
			}), R(pm(e.dataset), function(e) {
				e && e.source && st(e.source) && _t(e.source);
			})), e = I(e);
			var r = this._optionBackup, i = mE(e, t, !r);
			this._newBaseOption = i.baseOption, r ? (i.timelineOptions.length && (r.timelineOptions = i.timelineOptions), i.mediaList.length && (r.mediaList = i.mediaList), i.mediaDefault && (r.mediaDefault = i.mediaDefault)) : this._optionBackup = i;
		}, e.prototype.mountOption = function(e) {
			var t = this._optionBackup;
			return this._timelineOptions = t.timelineOptions, this._mediaList = t.mediaList, this._mediaDefault = t.mediaDefault, this._currentMediaIndices = [], I(e ? t.baseOption : this._newBaseOption);
		}, e.prototype.getTimelineOption = function(e) {
			var t, n = this._timelineOptions;
			if (n.length) {
				var r = e.getComponent("timeline");
				r && (t = I(n[r.getCurrentIndex()]));
			}
			return t;
		}, e.prototype.getMediaOption = function(e) {
			var t = this._api.getWidth(), n = this._api.getHeight(), r = this._mediaList, i = this._mediaDefault, a = [], o = [];
			if (!r.length && !i) return o;
			for (var s = 0, c = r.length; s < c; s++) hE(r[s].query, t, n) && a.push(s);
			return !a.length && i && (a = [-1]), a.length && !function(e, t) {
				return e.join(",") === t.join(",");
			}(a, this._currentMediaIndices) && (o = z(a, function(e) {
				return I(e === -1 ? i.option : r[e].option);
			})), this._currentMediaIndices = a, o;
		}, e;
	}();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/preprocessor/helper/compatStyle.js
function yE(e) {
	var t = e && e.itemStyle;
	if (t) for (var n = 0, r = rD.length; n < r; n++) {
		var i = rD[n], a = t.normal, o = t.emphasis;
		a && a[i] && (e[i] = e[i] || {}, e[i].normal ? ve(e[i].normal, a[i]) : e[i].normal = a[i], a[i] = null), o && o[i] && (e[i] = e[i] || {}, e[i].emphasis ? ve(e[i].emphasis, o[i]) : e[i].emphasis = o[i], o[i] = null);
	}
}
function bE(e, t, n) {
	if (e && e[t] && (e[t].normal || e[t].emphasis)) {
		var r = e[t].normal, i = e[t].emphasis;
		r && (n ? (e[t].normal = e[t].emphasis = null, be(e[t], r)) : e[t] = r), i && (e.emphasis = e.emphasis || {}, e.emphasis[t] = i, i.focus && (e.emphasis.focus = i.focus), i.blurScope && (e.emphasis.blurScope = i.blurScope));
	}
}
function xE(e) {
	bE(e, "itemStyle"), bE(e, "lineStyle"), bE(e, "areaStyle"), bE(e, "label"), bE(e, "labelLine"), bE(e, "upperLabel"), bE(e, "edgeLabel");
}
function SE(e, t) {
	var n = nD(e) && e[t], r = nD(n) && n.textStyle;
	if (r) for (var i = 0, a = eg.length; i < a; i++) {
		var o = eg[i];
		r.hasOwnProperty(o) && (n[o] = r[o]);
	}
}
function CE(e) {
	e && (xE(e), SE(e, "label"), e.emphasis && SE(e.emphasis, "label"));
}
function wE(e) {
	if (nD(e)) {
		yE(e), xE(e), SE(e, "label"), SE(e, "upperLabel"), SE(e, "edgeLabel"), e.emphasis && (SE(e.emphasis, "label"), SE(e.emphasis, "upperLabel"), SE(e.emphasis, "edgeLabel"));
		var t = e.markPoint;
		t && (yE(t), CE(t));
		var n = e.markLine;
		n && (yE(n), CE(n));
		var r = e.markArea;
		r && CE(r);
		var i = e.data;
		if (e.type === "graph") {
			i = i || e.nodes;
			var a = e.links || e.edges;
			if (a && !st(a)) for (var o = 0; o < a.length; o++) CE(a[o]);
			R(e.categories, function(e) {
				xE(e);
			});
		}
		if (i && !st(i)) for (var o = 0; o < i.length; o++) CE(i[o]);
		if ((t = e.markPoint) && t.data) for (var s = t.data, o = 0; o < s.length; o++) CE(s[o]);
		if ((n = e.markLine) && n.data) for (var c = n.data, o = 0; o < c.length; o++) B(c[o]) ? (CE(c[o][0]), CE(c[o][1])) : CE(c[o]);
		e.type === "gauge" ? (SE(e, "axisLabel"), SE(e, "title"), SE(e, "detail")) : e.type === "treemap" ? (bE(e.breadcrumb, "itemStyle"), R(e.levels, function(e) {
			xE(e);
		})) : e.type === "tree" && xE(e.leaves);
	}
}
function TE(e) {
	return B(e) ? e : e ? [e] : [];
}
function EE(e) {
	return (B(e) ? e[0] : e) || {};
}
function eD(e, t) {
	tD(TE(e.series), function(e) {
		nD(e) && wE(e);
	});
	var n = [
		"xAxis",
		"yAxis",
		"radiusAxis",
		"angleAxis",
		"singleAxis",
		"parallelAxis",
		"radar"
	];
	t && n.push("valueAxis", "categoryAxis", "logAxis", "timeAxis"), tD(n, function(t) {
		tD(TE(e[t]), function(e) {
			e && (SE(e, "axisLabel"), SE(e.axisPointer, "label"));
		});
	}), tD(TE(e.parallel), function(e) {
		var t = e && e.parallelAxisDefault;
		SE(t, "axisLabel"), SE(t && t.axisPointer, "label");
	}), tD(TE(e.calendar), function(e) {
		bE(e, "itemStyle"), SE(e, "dayLabel"), SE(e, "monthLabel"), SE(e, "yearLabel");
	}), tD(TE(e.radar), function(e) {
		SE(e, "name"), e.name && e.axisName == null && (e.axisName = e.name, delete e.name), e.nameGap != null && e.axisNameGap == null && (e.axisNameGap = e.nameGap, delete e.nameGap);
	}), tD(TE(e.geo), function(e) {
		nD(e) && (CE(e), tD(TE(e.regions), function(e) {
			CE(e);
		}));
	}), tD(TE(e.timeline), function(e) {
		CE(e), bE(e, "label"), bE(e, "itemStyle"), bE(e, "controlStyle", !0);
		var t = e.data;
		B(t) && R(t, function(e) {
			U(e) && (bE(e, "label"), bE(e, "itemStyle"));
		});
	}), tD(TE(e.toolbox), function(e) {
		bE(e, "iconStyle"), tD(e.feature, function(e) {
			bE(e, "iconStyle");
		});
	}), SE(EE(e.axisPointer), "label"), SE(EE(e.tooltip).axisPointer, "label");
}
var tD, nD, rD, iD = t((() => {
	q(), Z(), tD = R, nD = U, rD = [
		"areaStyle",
		"lineStyle",
		"nodeStyle",
		"linkStyle",
		"chordStyle",
		"label",
		"labelLine"
	];
}));
function aD(e) {
	e && R(dD, function(t) {
		t[0] in e && !(t[1] in e) && (e[t[1]] = e[t[0]]);
	});
}
function oD(e) {
	var t = e && e.itemStyle;
	if (t) for (var n = 0; n < pD.length; n++) {
		var r = pD[n][1], i = pD[n][0];
		t[r] != null && (t[i] = t[r]);
	}
}
function sD(e) {
	e && e.alignTo === "edge" && e.margin != null && e.edgeDistance == null && (e.edgeDistance = e.margin);
}
function cD(e) {
	e && e.downplay && !e.blur && (e.blur = e.downplay);
}
function lD(e, t) {
	if (e) for (var n = 0; n < e.length; n++) t(e[n]), e[n] && lD(e[n].children, t);
}
function uD(e, t) {
	eD(e, t), e.series = pm(e.series), R(e.series, function(e) {
		if (U(e)) {
			var t = e.type;
			if (t === "line") e.clipOverflow != null && (e.clip = e.clipOverflow);
			else if (t === "pie" || t === "gauge") {
				e.clockWise != null && (e.clockwise = e.clockWise), sD(e.label);
				var n = e.data;
				if (n && !st(n)) for (var r = 0; r < n.length; r++) sD(n[r]);
				e.hoverOffset != null && (e.emphasis = e.emphasis || {}, e.emphasis.scaleSize = null) && (e.emphasis.scaleSize = e.hoverOffset);
			} else if (t === "gauge") {
				var i = function(e, t) {
					for (var n = t.split(","), r = e, i = 0; i < n.length && (r = r && r[n[i]]) != null; i++);
					return r;
				}(e, "pointer.color");
				i != null && function(e, t, n, r) {
					for (var i = t.split(","), a = e, o, s = 0; s < i.length - 1; s++) o = i[s], a[o] ?? (a[o] = {}), a = a[o];
					a[i[s]] ?? (a[i[s]] = n);
				}(e, "itemStyle.color", i);
			} else if (t === "bar") {
				oD(e), oD(e.backgroundStyle), oD(e.emphasis);
				var n = e.data;
				if (n && !st(n)) for (var r = 0; r < n.length; r++) typeof n[r] == "object" && (oD(n[r]), oD(n[r] && n[r].emphasis));
			} else if (t === "sunburst") {
				var a = e.highlightPolicy;
				a && (e.emphasis = e.emphasis || {}, e.emphasis.focus || (e.emphasis.focus = a)), cD(e), lD(e.data, cD);
			} else t === "graph" || t === "sankey" ? function(e) {
				e && e.focusNodeAdjacency != null && (e.emphasis = e.emphasis || {}, e.emphasis.focus ?? (e.emphasis.focus = "adjacency"));
			}(e) : t === "map" && (e.mapType && !e.map && (e.map = e.mapType), e.mapLocation && be(e, e.mapLocation));
			e.hoverAnimation != null && (e.emphasis = e.emphasis || {}, e.emphasis && e.emphasis.scale == null && (e.emphasis.scale = e.hoverAnimation)), aD(e);
		}
	}), e.dataRange && (e.visualMap = e.dataRange), R(fD, function(t) {
		var n = e[t];
		n && (B(n) || (n = [n]), R(n, function(e) {
			aD(e);
		}));
	});
}
var dD, fD, pD, mD = t((() => {
	q(), iD(), Z(), dD = [
		["x", "left"],
		["y", "top"],
		["x2", "right"],
		["y2", "bottom"]
	], fD = [
		"grid",
		"geo",
		"parallel",
		"legend",
		"toolbox",
		"title",
		"visualMap",
		"dataZoom",
		"timeline"
	], pD = [
		["borderRadius", "barBorderRadius"],
		["borderColor", "barBorderColor"],
		["borderWidth", "barBorderWidth"]
	];
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/processor/dataStack.js
function hD(e) {
	var t = G();
	e.eachSeries(function(e) {
		var n = e.get("stack");
		if (n) {
			var r = t.get(n) || t.set(n, []), i = e.getData(), a = {
				stackResultDimension: i.getCalculationInfo("stackResultDimension"),
				stackedOverDimension: i.getCalculationInfo("stackedOverDimension"),
				stackedDimension: i.getCalculationInfo("stackedDimension"),
				stackedByDimension: i.getCalculationInfo("stackedByDimension"),
				isStackedByIndex: i.getCalculationInfo("isStackedByIndex"),
				data: i,
				seriesModel: e
			};
			if (!a.stackedDimension || !(a.isStackedByIndex || a.stackedByDimension)) return;
			r.push(a);
		}
	}), t.each(function(e) {
		e.length !== 0 && ((e[0].seriesModel.get("stackOrder") || "seriesAsc") === "seriesDesc" && e.reverse(), R(e, function(t, n) {
			t.data.setCalculationInfo("stackedOnSeries", n > 0 ? e[n - 1].seriesModel : null);
		}), gD(e));
	});
}
function gD(e) {
	R(e, function(t, n) {
		var r = [], i = [NaN, NaN], a = [t.stackResultDimension, t.stackedOverDimension], o = t.data, s = t.isStackedByIndex, c = t.seriesModel.get("stackStrategy") || "samesign";
		o.modify(a, function(a, l, u) {
			var d = o.get(t.stackedDimension, u);
			if (isNaN(d)) return i;
			var f, p;
			s ? p = o.getRawIndex(u) : f = o.get(t.stackedByDimension, u);
			for (var m = NaN, h = n - 1; h >= 0; h--) {
				var g = e[h];
				if (s || (p = g.data.rawIndexOf(g.stackedByDimension, f)), p >= 0) {
					var _ = g.data.getByRawIndex(g.stackResultDimension, p);
					if (c === "all" || c === "positive" && _ > 0 || c === "negative" && _ < 0 || c === "samesign" && d >= 0 && _ > 0 || c === "samesign" && d <= 0 && _ < 0) {
						d = ip(d, _), m = _;
						break;
					}
				}
			}
			return r[0] = d, r[1] = m, r;
		});
	});
}
var _D, vD = t((() => {
	q(), X(), Z(), _D = wh(hD);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/Source.js
function yD(e) {
	return e instanceof tO;
}
function bD(e, t, n) {
	n = n || SD(e);
	var r = t.seriesLayoutBy, i = CD(e, n, r, t.sourceHeader, t.dimensions);
	return new tO({
		data: e,
		sourceFormat: n,
		seriesLayoutBy: r,
		dimensionsDefine: i.dimensionsDefine,
		startIndex: i.startIndex,
		dimensionsDetectedCount: i.dimensionsDetectedCount,
		metaRawOption: I(t)
	});
}
function xD(e) {
	return new tO({
		data: e,
		sourceFormat: st(e) ? t2 : wy
	});
}
function SD(e) {
	var t = n2;
	if (st(e)) t = t2;
	else if (B(e)) {
		e.length === 0 && (t = Ty);
		for (var n = 0, r = e.length; n < r; n++) {
			var i = e[n];
			if (i != null) {
				if (B(i) || st(i)) {
					t = Ty;
					break;
				}
				if (U(i)) {
					t = Ey;
					break;
				}
			}
		}
	} else if (U(e)) {
		for (var a in e) if (St(e, a) && we(e[a])) {
			t = e2;
			break;
		}
	}
	return t;
}
function CD(e, t, n, r, i) {
	var a, o;
	if (!e) return {
		dimensionsDefine: TD(i),
		startIndex: o,
		dimensionsDetectedCount: a
	};
	if (t === "arrayRows") {
		var s = e;
		r === "auto" || r == null ? ED(function(e) {
			e != null && e !== "-" && (H(e) ? o ?? (o = 1) : o = 0);
		}, n, s, 10) : o = at(r) ? r : +!!r, !i && o === 1 && (i = [], ED(function(e, t) {
			i[t] = e == null ? "" : e + "";
		}, n, s, 1e400)), a = i ? i.length : n === "row" ? s.length : s[0] ? s[0].length : null;
	} else if (t === "objectRows") i || (i = wD(e));
	else if (t === "keyedColumns") i || (i = [], R(e, function(e, t) {
		i.push(t);
	}));
	else if (t === "original") {
		var c = hm(e[0]);
		a = B(c) && c.length || 1;
	}
	return {
		startIndex: o,
		dimensionsDefine: TD(i),
		dimensionsDetectedCount: a
	};
}
function wD(e) {
	for (var t = 0, n; t < e.length && !(n = e[t++]););
	if (n) return tt(n);
}
function TD(e) {
	if (e) {
		var t = G();
		return z(e, function(e, n) {
			e = U(e) ? e : { name: e };
			var r = {
				name: e.name,
				displayName: e.displayName,
				type: e.type
			};
			if (r.name == null) return r;
			r.name += "", r.displayName ?? (r.displayName = r.name);
			var i = t.get(r.name);
			return i ? r.name += "-" + i.count++ : t.set(r.name, { count: 1 }), r;
		});
	}
}
function ED(e, t, n, r) {
	if (t === "row") for (var i = 0; i < n.length && i < r; i++) e(n[i] ? n[i][0] : null, i);
	else for (var a = n[0] || [], i = 0; i < a.length && i < r; i++) e(a[i], i);
}
function eO(e) {
	var t = e.sourceFormat;
	return t === "objectRows" || t === "keyedColumns";
}
var tO, nO = t((() => {
	q(), i2(), Z(), vT(), tO = function(e) {
		this.data = e.data || (e.sourceFormat === "keyedColumns" ? {} : []), this.sourceFormat = e.sourceFormat || "unknown", this.seriesLayoutBy = e.seriesLayoutBy || "column", this.startIndex = e.startIndex || 0, this.dimensionsDetectedCount = e.dimensionsDetectedCount, this.metaRawOption = e.metaRawOption;
		var t = this.dimensionsDefine = e.dimensionsDefine;
		if (t) for (var n = 0; n < t.length; n++) {
			var r = t[n];
			r.type == null && mT(this, n) === gT.Must && (r.type = "ordinal");
		}
	};
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/helper/dataProvider.js
function rO(e, t) {
	return _O[oO(e, t)];
}
function iO(e, t) {
	return yO[oO(e, t)];
}
function aO(e) {
	return xO[e];
}
function oO(e, t) {
	return e === "arrayRows" ? e + "_" + t : e;
}
function sO(e, t, n) {
	if (e) {
		var r = e.getRawDataItem(t);
		if (r != null) {
			var i = e.getStore(), a = i.getSource().sourceFormat;
			if (n != null) {
				var o = e.getDimensionIndex(n), s = i.getDimensionProperty(o);
				return aO(a)(r, o, s);
			}
			var c = r;
			return a === "original" && (c = hm(r)), c;
		}
	}
}
var cO, lO, uO, dO, fO, pO, mO, hO, gO, _O, vO, yO, bO, xO, SO = t((() => {
	q(), Z(), nO(), i2(), dm(), mO = function() {
		function e(e, t) {
			var n = yD(e) ? e : xD(e);
			this._source = n;
			var r = this._data = n.data, i = n.sourceFormat;
			n.seriesLayoutBy, i === "typedArray" && (this._offset = 0, this._dimSize = t, this._data = r), pO(this, r, n);
		}
		return e.prototype.getSource = function() {
			return this._source;
		}, e.prototype.count = function() {
			return 0;
		}, e.prototype.getItem = function(e, t) {}, e.prototype.appendData = function(e) {}, e.prototype.clean = function() {}, e.protoInitialize = function() {
			var t = e.prototype;
			t.pure = !1, t.persistent = !0;
		}(), e.internalField = function() {
			var e;
			pO = function(e, i, a) {
				var o = a.sourceFormat, s = a.seriesLayoutBy, c = a.startIndex, l = a.dimensionsDefine;
				if (L(e, fO[oO(o, s)]), o === "typedArray") e.getItem = t, e.count = r, e.fillStorage = n;
				else {
					var u = rO(o, s);
					e.getItem = K(u, null, i, c, l);
					var d = iO(o, s);
					e.count = K(d, null, i, c, l);
				}
			};
			var t = function(e, t) {
				e -= this._offset, t = t || [];
				for (var n = this._data, r = this._dimSize, i = r * e, a = 0; a < r; a++) t[a] = n[i + a];
				return t;
			}, n = function(e, t, n, r) {
				for (var i = this._data, a = this._dimSize, o = 0; o < a; o++) {
					for (var s = r[o], c = s[0] == null ? 1e400 : s[0], l = s[1] == null ? -1e400 : s[1], u = t - e, d = n[o], f = 0; f < u; f++) {
						var p = i[f * a + o];
						d[e + f] = p, p < c && (c = p), p > l && (l = p);
					}
					s[0] = c, s[1] = l;
				}
			}, r = function() {
				return this._data ? this._data.length / this._dimSize : 0;
			};
			fO = (e = {}, e[Ty + "_" + r2] = {
				pure: !0,
				appendData: i
			}, e[Ty + "_row"] = {
				pure: !0,
				appendData: function() {
					throw Error("Do not support appendData when set seriesLayoutBy: \"row\".");
				}
			}, e[Ey] = {
				pure: !0,
				appendData: i
			}, e[e2] = {
				pure: !0,
				appendData: function(e) {
					var t = this._data;
					R(e, function(e, n) {
						for (var r = t[n] || (t[n] = []), i = 0; i < (e || []).length; i++) r.push(e[i]);
					});
				}
			}, e[wy] = { appendData: i }, e[t2] = {
				persistent: !1,
				pure: !0,
				appendData: function(e) {
					this._data = e;
				},
				clean: function() {
					this._offset += this.count(), this._data = null;
				}
			}, e);
			function i(e) {
				for (var t = 0; t < e.length; t++) this._data.push(e[t]);
			}
		}(), e;
	}(), hO = function(e) {
		B(e) || om("series.data or dataset.source must be an array.");
	}, cO = {}, cO[Ty + "_" + r2] = hO, cO[Ty + "_row"] = hO, cO[Ey] = hO, cO[e2] = function(e, t) {
		for (var n = 0; n < t.length; n++) t[n].name ?? om("dimension name must not be null/undefined.");
	}, cO[wy] = hO, gO = function(e, t, n, r) {
		return e[r];
	}, _O = (lO = {}, lO[Ty + "_" + r2] = function(e, t, n, r) {
		return e[r + t];
	}, lO[Ty + "_row"] = function(e, t, n, r, i) {
		r += t;
		for (var a = i || [], o = e, s = 0; s < o.length; s++) {
			var c = o[s];
			a[s] = c ? c[r] : null;
		}
		return a;
	}, lO[Ey] = gO, lO[e2] = function(e, t, n, r, i) {
		for (var a = i || [], o = 0; o < n.length; o++) {
			var s = n[o].name, c = s == null ? null : e[s];
			a[o] = c ? c[r] : null;
		}
		return a;
	}, lO[wy] = gO, lO), vO = function(e, t, n) {
		return e.length;
	}, yO = (uO = {}, uO[Ty + "_" + r2] = function(e, t, n) {
		return Math.max(0, e.length - t);
	}, uO[Ty + "_row"] = function(e, t, n) {
		var r = e[0];
		return r ? Math.max(0, r.length - t) : 0;
	}, uO[Ey] = vO, uO[e2] = function(e, t, n) {
		var r = n[0].name, i = r == null ? null : e[r];
		return i ? i.length : 0;
	}, uO[wy] = vO, uO), bO = function(e, t, n) {
		return e[t];
	}, xO = (dO = {}, dO[Ty] = bO, dO[Ey] = function(e, t, n) {
		return e[n];
	}, dO[e2] = bO, dO[wy] = function(e, t, n) {
		var r = hm(e);
		return r instanceof Array ? r[t] : r;
	}, dO[t2] = bO, dO);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/model/mixin/dataFormat.js
function CO(e) {
	var t, n;
	return U(e) ? e.type && (n = e) : t = e, {
		text: t,
		frag: n
	};
}
var wO, TO, EO = t((() => {
	q(), SO(), ew(), wO = /\{@(.+?)\}/g, TO = function() {
		function e() {}
		return e.prototype.getDataParams = function(e, t) {
			var n = this.getData(t), r = this.getRawValue(e, t), i = n.getRawIndex(e), a = n.getName(e), o = n.getRawDataItem(e), s = n.getItemVisual(e, "style"), c = s && s[n.getItemVisual(e, "drawType") || "fill"], l = s && s.stroke, u = this.mainType, d = u === "series", f = n.userOutput && n.userOutput.get();
			return {
				componentType: u,
				componentSubType: this.subType,
				componentIndex: this.componentIndex,
				seriesType: d ? this.subType : null,
				seriesIndex: this.seriesIndex,
				seriesId: d ? this.id : null,
				seriesName: d ? this.name : null,
				name: a,
				dataIndex: i,
				data: o,
				dataType: t,
				value: r,
				color: c,
				borderColor: l,
				dimensionNames: f ? f.fullDimensions : null,
				encode: f ? f.encode : null,
				$vars: [
					"seriesName",
					"name",
					"value"
				]
			};
		}, e.prototype.getFormattedLabel = function(e, t, n, r, i, a) {
			t = t || "normal";
			var o = this.getData(n), s = this.getDataParams(e, n);
			if (a && (s.value = a.interpolatedValue), r != null && B(s.value) && (s.value = s.value[r]), i || (i = o.getItemModel(e).get(t === "normal" ? ["label", "formatter"] : [
				t,
				"label",
				"formatter"
			])), V(i)) return s.status = t, s.dimensionIndex = r, i(s);
			if (H(i)) return bC(i, s).replace(wO, function(t, n) {
				var r = n.length, i = n;
				i.charAt(0) === "[" && i.charAt(r - 1) === "]" && (i = +i.slice(1, r - 1));
				var s = sO(o, e, i);
				if (a && B(a.interpolatedValue)) {
					var c = o.getDimensionIndex(i);
					c >= 0 && (s = a.interpolatedValue[c]);
				}
				return s == null ? "" : s + "";
			});
		}, e.prototype.getRawValue = function(e, t) {
			return sO(this.getData(t), e);
		}, e.prototype.formatTooltip = function(e, t, n) {}, e;
	}();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/core/task.js
function ek(e) {
	return new tk(e);
}
var tk, nk, rk = t((() => {
	q(), tk = function() {
		function e(e) {
			e = e || {}, this._reset = e.reset, this._plan = e.plan, this._count = e.count, this._onDirty = e.onDirty, this._dirty = !0;
		}
		return e.prototype.perform = function(e) {
			var t = this._upstream, n = e && e.skip;
			if (this._dirty && t) {
				var r = this.context;
				r.data = r.outputData = t.context.outputData;
			}
			this.__pipeline && (this.__pipeline.currentTask = this);
			var i;
			this._plan && !n && (i = this._plan(this.context));
			var a = l(this._modBy), o = this._modDataCount || 0, s = l(e && e.modBy), c = e && e.modDataCount || 0;
			(a !== s || o !== c) && (i = "reset");
			function l(e) {
				return !(e >= 1) && (e = 1), e;
			}
			var u;
			(this._dirty || i === "reset") && (this._dirty = !1, u = this._doReset(n)), this._modBy = s, this._modDataCount = c;
			var d = e && e.step;
			if (this._dueEnd = t ? t._outputDueEnd : this._count ? this._count(this.context) : 1e400, this._progress) {
				var f = this._dueIndex, p = Math.min(d == null ? 1e400 : this._dueIndex + d, this._dueEnd);
				if (!n && (u || f < p)) {
					var m = this._progress;
					if (B(m)) for (var h = 0; h < m.length; h++) this._doProgress(m[h], f, p, s, c);
					else this._doProgress(m, f, p, s, c);
				}
				this._dueIndex = p;
				var g = this._settedOutputEnd == null ? p : this._settedOutputEnd;
				this._outputDueEnd = g;
			} else this._dueIndex = this._outputDueEnd = this._settedOutputEnd == null ? this._dueEnd : this._settedOutputEnd;
			return this.unfinished();
		}, e.prototype.dirty = function() {
			this._dirty = !0, this._onDirty && this._onDirty(this.context);
		}, e.prototype._doProgress = function(e, t, n, r, i) {
			nk.reset(t, n, r, i), this._callingProgress = e, this._callingProgress({
				start: t,
				end: n,
				count: n - t,
				next: nk.next
			}, this.context);
		}, e.prototype._doReset = function(e) {
			this._dueIndex = this._outputDueEnd = this._dueEnd = 0, this._settedOutputEnd = null;
			var t, n;
			!e && this._reset && ((t = this._reset(this.context)) && t.progress && (n = t.forceFirstProgress, t = t.progress), B(t) && !t.length && (t = null)), this._progress = t, this._modBy = this._modDataCount = null;
			var r = this._downstream;
			return r && r.dirty(), n;
		}, e.prototype.unfinished = function() {
			return this._progress && this._dueIndex < this._dueEnd;
		}, e.prototype.pipe = function(e) {
			(this._downstream !== e || this._dirty) && (this._downstream = e, e._upstream = this, e.dirty());
		}, e.prototype.dispose = function() {
			this._disposed || (this._upstream && (this._upstream._downstream = null), this._downstream && (this._downstream._upstream = null), this._dirty = !1, this._disposed = !0);
		}, e.prototype.getUpstream = function() {
			return this._upstream;
		}, e.prototype.getDownstream = function() {
			return this._downstream;
		}, e.prototype.setOutputEnd = function(e) {
			this._outputDueEnd = this._settedOutputEnd = e;
		}, e;
	}(), nk = function() {
		var e, t, n, r, i, a = { reset: function(c, l, u, d) {
			t = c, e = l, n = u, r = d, i = Math.ceil(r / n), a.next = n > 1 && r > 0 ? s : o;
		} };
		return a;
		function o() {
			return t < e ? t++ : null;
		}
		function s() {
			var a = t % i * n + Math.ceil(t / i), o = t >= e ? null : a < r ? a : t;
			return t++, o;
		}
	}();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/helper/dataValueHelper.js
function ik(e, t) {
	var n = t && t.type;
	return n === "ordinal" ? e : (n === "time" && !at(e) && e != null && e !== "-" && (e = +sp(e)), e == null || e === "" ? NaN : Number(e));
}
function ak(e) {
	var t = "", n = -1e400, r = -1e400, i = 1e400, a = 1e400;
	return e && (e.g != null && (t += "G" + e.g, n = e.g), e.ge != null && (t += "GE" + e.ge, r = e.ge), e.l != null && (t += "L" + e.l, i = e.l), e.le != null && (t += "LE" + e.le, a = e.le)), {
		key: t,
		g: n,
		ge: r,
		l: i,
		le: a
	};
}
function ok(e, t) {
	return t > e.g && t >= e.ge && t < e.l && t <= e.le;
}
var sk, ck, lk = t((() => {
	X(), q(), dm(), G({
		number: function(e) {
			return parseFloat(e);
		},
		time: function(e) {
			return +sp(e);
		},
		trim: function(e) {
			return H(e) ? gt(e) : e;
		}
	}), sk = {
		lt: function(e, t) {
			return e < t;
		},
		lte: function(e, t) {
			return e <= t;
		},
		gt: function(e, t) {
			return e > t;
		},
		gte: function(e, t) {
			return e >= t;
		}
	}, function() {
		function e(e, t) {
			at(t) || sm(""), this._opFn = sk[e], this._rvalFloat = dp(t);
		}
		return e.prototype.evaluate = function(e) {
			return at(e) ? this._opFn(e, this._rvalFloat) : this._opFn(dp(e), this._rvalFloat);
		}, e;
	}(), ck = function() {
		function e(e, t) {
			var n = e === "desc";
			this._resultLT = n ? 1 : -1, t ?? (t = n ? "min" : "max"), this._incomparable = t === "min" ? -1e400 : 1e400;
		}
		return e.prototype.evaluate = function(e, t) {
			var n = at(e) ? e : dp(e), r = at(t) ? t : dp(t), i = isNaN(n), a = isNaN(r);
			if (i && (n = this._incomparable), a && (r = this._incomparable), i && a) {
				var o = H(e), s = H(t);
				o && (n = s ? e : 0), s && (r = o ? t : 0);
			}
			return n < r ? this._resultLT : n > r ? -this._resultLT : 0;
		}, e;
	}(), function() {
		function e(e, t) {
			this._rval = t, this._isEQ = e, this._rvalTypeof = typeof t, this._rvalFloat = dp(t);
		}
		return e.prototype.evaluate = function(e) {
			var t = e === this._rval;
			if (!t) {
				var n = typeof e;
				n !== this._rvalTypeof && (n === "number" || this._rvalTypeof === "number") && (t = dp(e) === this._rvalFloat);
			}
			return this._isEQ ? t : !t;
		}, e;
	}();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/helper/transform.js
function uk(e, t) {
	var n = new yk(), r = e.data, i = n.sourceFormat = e.sourceFormat, a = e.startIndex;
	e.seriesLayoutBy !== "column" && sm("");
	var o = [], s = {}, c = e.dimensionsDefine;
	if (c) R(c, function(e, t) {
		var n = e.name, r = {
			index: t,
			name: n,
			displayName: e.displayName
		};
		o.push(r), n != null && (St(s, n) && sm(""), s[n] = r);
	});
	else for (var l = 0; l < e.dimensionsDetectedCount; l++) o.push({ index: l });
	var u = rO(i, r2);
	t.__isBuiltIn && (n.getRawDataItem = function(e) {
		return u(r, a, o, e);
	}, n.getRawData = K(dk, null, e)), n.cloneRawData = K(fk, null, e);
	var d = iO(i, r2);
	n.count = K(d, null, r, a, o);
	var f = aO(i);
	n.retrieveValue = function(e, t) {
		return p(u(r, a, o, e), t);
	};
	var p = n.retrieveValueFromItem = function(e, t) {
		if (e != null) {
			var n = o[t];
			if (n) return f(e, t, n.name);
		}
	};
	return n.getDimensionInfo = K(pk, null, o, s), n.cloneAllDimensionInfo = K(mk, null, o), n;
}
function dk(e) {
	return vk(e.sourceFormat) || sm(""), e.data;
}
function fk(e) {
	var t = e.sourceFormat, n = e.data;
	if (vk(t) || sm(""), t === "arrayRows") {
		for (var r = [], i = 0, a = n.length; i < a; i++) r.push(n[i].slice());
		return r;
	}
	if (t === "objectRows") {
		for (var r = [], i = 0, a = n.length; i < a; i++) r.push(L({}, n[i]));
		return r;
	}
}
function pk(e, t, n) {
	if (n != null) {
		if (at(n) || !isNaN(n) && !St(t, n)) return e[n];
		if (St(t, n)) return t[n];
	}
}
function mk(e) {
	return I(e);
}
function hk(e) {
	e = I(e);
	var t = e.type;
	t || sm("");
	var n = t.split(":");
	n.length !== 2 && sm("");
	var r = !1;
	n[0] === "echarts" && (t = n[1], r = !0), e.__isBuiltIn = r, bk.set(t, e);
}
function gk(e, t, n) {
	var r = pm(e), i = r.length;
	i || sm("");
	for (var a = 0, o = i; a < o; a++) t = _k(r[a], t, n, i === 1 ? null : a), a !== o - 1 && (t.length = Math.max(t.length, 1));
	return t;
}
function _k(e, t, n, r) {
	t.length || sm(""), U(e) || sm("");
	var i = e.type, a = bk.get(i);
	a || sm("");
	var o = z(t, function(e) {
		return uk(e, a);
	});
	return z(pm(a.transform({
		upstream: o[0],
		upstreamList: o,
		config: I(e.config)
	})), function(e, n) {
		U(e) || sm(""), e.data || sm(""), vk(SD(e.data)) || sm("");
		var r, i = t[0];
		if (i && n === 0 && !e.dimensions) {
			var a = i.startIndex;
			a && (e.data = i.data.slice(0, a).concat(e.data)), r = {
				seriesLayoutBy: r2,
				sourceHeader: a,
				dimensions: i.metaRawOption.dimensions
			};
		} else r = {
			seriesLayoutBy: r2,
			sourceHeader: 0,
			dimensions: e.dimensions
		};
		return bD(e.data, r, null);
	});
}
function vk(e) {
	return e === "arrayRows" || e === "objectRows";
}
var yk, bk, xk = t((() => {
	i2(), Z(), q(), SO(), lk(), dm(), nO(), yk = function() {
		function e() {}
		return e.prototype.getRawData = function() {
			throw Error("not supported");
		}, e.prototype.getRawDataItem = function(e) {
			throw Error("not supported");
		}, e.prototype.cloneRawData = function() {}, e.prototype.getDimensionInfo = function(e) {}, e.prototype.cloneAllDimensionInfo = function() {}, e.prototype.count = function() {}, e.prototype.retrieveValue = function(e, t) {}, e.prototype.retrieveValueFromItem = function(e, t) {}, e.prototype.convertValue = function(e, t) {
			return ik(e, t);
		}, e;
	}(), bk = G();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/DataStore.js
function Sk(e) {
	return e > 65535 ? Tk : Ek;
}
function Ck(e) {
	var t = e.constructor;
	return t === Array ? e.slice() : new t(e);
}
function wk(e, t, n, r, i) {
	var a = nA[n || "float"];
	if (i) {
		var o = e[t], s = o && o.length;
		if (s !== r) {
			for (var c = new a(r), l = 0; l < s; l++) c[l] = o[l];
			e[t] = c;
		}
	} else e[t] = new a(r);
}
var Tk, Ek, eA, tA, nA, rA, iA, aA = t((() => {
	q(), i2(), lk(), nO(), Z(), X(), Tk = typeof Uint32Array > "u" ? Array : Uint32Array, Ek = typeof Uint16Array > "u" ? Array : Uint16Array, eA = typeof Int32Array > "u" ? Array : Int32Array, tA = typeof Float64Array > "u" ? Array : Float64Array, nA = {
		float: tA,
		int: eA,
		ordinal: Array,
		number: Array,
		time: tA
	}, iA = function() {
		function e() {
			this._chunks = [], this._rawExtent = [], this._extent = [], this._count = 0, this._rawCount = 0, this._calcDimNameToIdx = G();
		}
		return e.prototype.initData = function(e, t, n) {
			this._provider = e, this._chunks = [], this._indices = null, this.getRawIndex = this._getRawIdxIdentity;
			var r = e.getSource(), i = this.defaultDimValueGetter = rA[r.sourceFormat];
			this._dimValueGetter = n || i, this._rawExtent = [], eO(r), this._dimensions = z(t, function(e) {
				return {
					type: e.type,
					property: e.property
				};
			}), this._initDataFromProvider(0, e.count());
		}, e.prototype.getProvider = function() {
			return this._provider;
		}, e.prototype.getSource = function() {
			return this._provider.getSource();
		}, e.prototype.ensureCalculationDimension = function(e, t) {
			var n = this._calcDimNameToIdx, r = this._dimensions, i = n.get(e);
			if (i != null) {
				if (r[i].type === t) return i;
			} else i = r.length;
			return r[i] = { type: t }, n.set(e, i), this._chunks[i] = new nA[t || "float"](this._rawCount), this._rawExtent[i] = uh(), i;
		}, e.prototype.collectOrdinalMeta = function(e, t) {
			var n = this._chunks[e], r = this._dimensions[e], i = this._rawExtent, a = r.ordinalOffset || 0, o = n.length;
			a === 0 && (i[e] = uh());
			for (var s = i[e], c = a; c < o; c++) {
				var l = n[c] = t.parseAndCollect(n[c]);
				isNaN(l) || (s[0] = Math.min(l, s[0]), s[1] = Math.max(l, s[1]));
			}
			r.ordinalMeta = t, r.ordinalOffset = o, r.type = "ordinal";
		}, e.prototype.getOrdinalMeta = function(e) {
			return this._dimensions[e].ordinalMeta;
		}, e.prototype.getDimensionProperty = function(e) {
			var t = this._dimensions[e];
			return t && t.property;
		}, e.prototype.appendData = function(e) {
			var t = this._provider, n = this.count();
			t.appendData(e);
			var r = t.count();
			return t.persistent || (r += n), n < r && this._initDataFromProvider(n, r, !0), [n, r];
		}, e.prototype.appendValues = function(e, t) {
			for (var n = this._chunks, r = this._dimensions, i = r.length, a = this._rawExtent, o = this.count(), s = o + Math.max(e.length, t || 0), c = 0; c < i; c++) {
				var l = r[c];
				wk(n, c, l.type, s, !0);
			}
			for (var u = [], d = o; d < s; d++) for (var f = d - o, p = 0; p < i; p++) {
				var l = r[p], m = rA.arrayRows.call(this, e[f] || u, l.property, f, p);
				n[p][d] = m;
				var h = a[p];
				m < h[0] && (h[0] = m), m > h[1] && (h[1] = m);
			}
			return this._rawCount = this._count = s, {
				start: o,
				end: s
			};
		}, e.prototype._initDataFromProvider = function(e, t, n) {
			for (var r = this._provider, i = this._chunks, a = this._dimensions, o = a.length, s = this._rawExtent, c = z(a, function(e) {
				return e.property;
			}), l = 0; l < o; l++) {
				var u = a[l];
				s[l] || (s[l] = uh()), wk(i, l, u.type, t, n);
			}
			if (r.fillStorage) r.fillStorage(e, t, i, s);
			else for (var d = [], f = e; f < t; f++) {
				d = r.getItem(f, d);
				for (var p = 0; p < o; p++) {
					var m = i[p], h = this._dimValueGetter(d, c[p], f, p);
					m[f] = h;
					var g = s[p];
					h < g[0] && (g[0] = h), h > g[1] && (g[1] = h);
				}
			}
			!r.persistent && r.clean && r.clean(), this._rawCount = this._count = t, this._extent = [];
		}, e.prototype.count = function() {
			return this._count;
		}, e.prototype.get = function(e, t) {
			if (!(t >= 0 && t < this._count)) return NaN;
			var n = this._chunks[e];
			return n ? n[this.getRawIndex(t)] : NaN;
		}, e.prototype.getValues = function(e, t) {
			var n = [], r = [];
			if (t == null) {
				t = e, e = [];
				for (var i = 0; i < this._dimensions.length; i++) r.push(i);
			} else r = e;
			for (var i = 0, a = r.length; i < a; i++) n.push(this.get(r[i], t));
			return n;
		}, e.prototype.getByRawIndex = function(e, t) {
			if (!(t >= 0 && t < this._rawCount)) return NaN;
			var n = this._chunks[e];
			return n ? n[t] : NaN;
		}, e.prototype.getSum = function(e) {
			var t = this._chunks[e], n = 0;
			if (t) for (var r = 0, i = this.count(); r < i; r++) {
				var a = this.get(e, r);
				isNaN(a) || (n += a);
			}
			return n;
		}, e.prototype.getMedian = function(e) {
			var t = [];
			this.each([e], function(e) {
				isNaN(e) || t.push(e);
			}), ep(t);
			var n = this.count();
			return n === 0 ? 0 : n % 2 == 1 ? t[(n - 1) / 2] : (t[n / 2] + t[n / 2 - 1]) / 2;
		}, e.prototype.indexOfRawIndex = function(e) {
			if (e >= this._rawCount || e < 0) return -1;
			if (!this._indices) return e;
			var t = this._indices, n = t[e];
			if (n != null && n < this._count && n === e) return e;
			for (var r = 0, i = this._count - 1; r <= i;) {
				var a = (r + i) / 2 | 0;
				if (t[a] < e) r = a + 1;
				else if (t[a] > e) i = a - 1;
				else return a;
			}
			return -1;
		}, e.prototype.getIndices = function() {
			var e, t = this._indices;
			if (t) {
				var n = t.constructor, r = this._count;
				if (n === Array) {
					e = new n(r);
					for (var i = 0; i < r; i++) e[i] = t[i];
				} else e = new n(t.buffer, 0, r);
			} else {
				var n = Sk(this._rawCount);
				e = new n(this.count());
				for (var i = 0; i < e.length; i++) e[i] = i;
			}
			return e;
		}, e.prototype.filter = function(e, t) {
			if (!this._count) return this;
			for (var n = this.clone(), r = n.count(), i = new (Sk(n._rawCount))(r), a = [], o = e.length, s = 0, c = e[0], l = n._chunks, u = 0; u < r; u++) {
				var d = void 0, f = n.getRawIndex(u);
				if (o === 0) d = t(u);
				else if (o === 1) d = t(l[c][f], u);
				else {
					for (var p = 0; p < o; p++) a[p] = l[e[p]][f];
					a[p] = u, d = t.apply(null, a);
				}
				d && (i[s++] = f);
			}
			return s < r && (n._indices = i), n._count = s, n._extent = [], n._updateGetRawIdx(), n;
		}, e.prototype.selectRange = function(e) {
			var t = this.clone(), n = t._count;
			if (!n) return this;
			var r = tt(e), i = r.length;
			if (!i) return this;
			var a = t.count(), o = new (Sk(t._rawCount))(a), s = 0, c = r[0], l = e[c][0], u = e[c][1], d = t._chunks, f = !1;
			if (!t._indices) {
				var p = 0;
				if (i === 1) {
					for (var m = d[r[0]], h = 0; h < n; h++) {
						var g = m[h];
						(g >= l && g <= u || isNaN(g)) && (o[s++] = p), p++;
					}
					f = !0;
				} else if (i === 2) {
					for (var m = d[r[0]], _ = d[r[1]], v = e[r[1]][0], y = e[r[1]][1], h = 0; h < n; h++) {
						var g = m[h], b = _[h];
						(g >= l && g <= u || isNaN(g)) && (b >= v && b <= y || isNaN(b)) && (o[s++] = p), p++;
					}
					f = !0;
				}
			}
			if (!f) {
				if (i === 1) for (var h = 0; h < a; h++) {
					var x = t.getRawIndex(h), g = d[r[0]][x];
					(g >= l && g <= u || isNaN(g)) && (o[s++] = x);
				}
				else for (var h = 0; h < a; h++) {
					for (var S = !0, x = t.getRawIndex(h), C = 0; C < i; C++) {
						var w = r[C], g = d[w][x];
						(g < e[w][0] || g > e[w][1]) && (S = !1);
					}
					S && (o[s++] = t.getRawIndex(h));
				}
			}
			return s < a && (t._indices = o), t._count = s, t._extent = [], t._updateGetRawIdx(), t;
		}, e.prototype.map = function(e, t) {
			var n = this.clone(e);
			return this._updateDims(n, e, t), n;
		}, e.prototype.modify = function(e, t) {
			this._updateDims(this, e, t);
		}, e.prototype._updateDims = function(e, t, n) {
			for (var r = e._chunks, i = [], a = t.length, o = e.count(), s = [], c = e._rawExtent, l = 0; l < t.length; l++) c[t[l]] = uh();
			for (var u = 0; u < o; u++) {
				for (var d = e.getRawIndex(u), f = 0; f < a; f++) s[f] = r[t[f]][d];
				s[a] = u;
				var p = n && n.apply(null, s);
				if (p != null) {
					typeof p != "object" && (i[0] = p, p = i);
					for (var l = 0; l < p.length; l++) {
						var m = t[l], h = p[l], g = c[m], _ = r[m];
						_ && (_[d] = h), h < g[0] && (g[0] = h), h > g[1] && (g[1] = h);
					}
				}
			}
		}, e.prototype.lttbDownSample = function(e, t) {
			var n = this.clone([e], !0), r = n._chunks[e], i = this.count(), a = 0, o = Math.floor(1 / t), s = this.getRawIndex(0), c, l, u, d = new (Sk(this._rawCount))(Math.min((Math.ceil(i / o) + 2) * 2, i));
			d[a++] = s;
			for (var f = 1; f < i - 1; f += o) {
				for (var p = Math.min(f + o, i - 1), m = Math.min(f + o * 2, i), h = (m + p) / 2, g = 0, _ = p; _ < m; _++) {
					var v = this.getRawIndex(_), y = r[v];
					isNaN(y) || (g += y);
				}
				g /= m - p;
				var b = f, x = Math.min(f + o, i), S = f - 1, C = r[s];
				c = -1, u = b;
				for (var w = -1, T = 0, _ = b; _ < x; _++) {
					var v = this.getRawIndex(_), y = r[v];
					isNaN(y) ? (T++, w < 0 && (w = v)) : (l = Math.abs((S - h) * (y - C) - (S - _) * (g - C))) > c && (c = l, u = v);
				}
				T > 0 && T < x - b && (d[a++] = Math.min(w, u), u = Math.max(w, u)), d[a++] = u, s = u;
			}
			return d[a++] = this.getRawIndex(i - 1), n._count = a, n._indices = d, n.getRawIndex = this._getRawIdx, n;
		}, e.prototype.minmaxDownSample = function(e, t) {
			for (var n = this.clone([e], !0), r = n._chunks, i = Math.floor(1 / t), a = r[e], o = this.count(), s = new (Sk(this._rawCount))(Math.ceil(o / i) * 2), c = 0, l = 0; l < o; l += i) {
				var u = l, d = a[this.getRawIndex(u)], f = l, p = a[this.getRawIndex(f)], m = i;
				l + i > o && (m = o - l);
				for (var h = 0; h < m; h++) {
					var g = a[this.getRawIndex(l + h)];
					g < d && (d = g, u = l + h), g > p && (p = g, f = l + h);
				}
				var _ = this.getRawIndex(u), v = this.getRawIndex(f);
				u < f ? (s[c++] = _, s[c++] = v) : (s[c++] = v, s[c++] = _);
			}
			return n._count = c, n._indices = s, n._updateGetRawIdx(), n;
		}, e.prototype.downSample = function(e, t, n, r) {
			for (var i = this.clone([e], !0), a = i._chunks, o = [], s = Math.floor(1 / t), c = a[e], l = this.count(), u = i._rawExtent[e] = uh(), d = new (Sk(this._rawCount))(Math.ceil(l / s)), f = 0, p = 0; p < l; p += s) {
				s > l - p && (s = l - p, o.length = s);
				for (var m = 0; m < s; m++) {
					var h = this.getRawIndex(p + m);
					o[m] = c[h];
				}
				var g = n(o), _ = this.getRawIndex(Math.min(p + r(o, g) || 0, l - 1));
				c[_] = g, g < u[0] && (u[0] = g), g > u[1] && (u[1] = g), d[f++] = _;
			}
			return i._count = f, i._indices = d, i._updateGetRawIdx(), i;
		}, e.prototype.each = function(e, t) {
			if (this._count) for (var n = e.length, r = this._chunks, i = 0, a = this.count(); i < a; i++) {
				var o = this.getRawIndex(i);
				switch (n) {
					case 0:
						t(i);
						break;
					case 1:
						t(r[e[0]][o], i);
						break;
					case 2:
						t(r[e[0]][o], r[e[1]][o], i);
						break;
					default:
						for (var s = 0, c = []; s < n; s++) c[s] = r[e[s]][o];
						c[s] = i, t.apply(null, c);
				}
			}
		}, e.prototype.getDataExtent = function(e, t) {
			var n = this._chunks[e], r = uh();
			if (!n) return r;
			var i = this.count();
			if (!this._indices && !t) return this._rawExtent[e].slice();
			var a = this._extent, o = a[e] || (a[e] = {}), s = ak(t), c = s.key, l = o[c];
			if (l) return l.slice();
			for (var u = r[0], d = r[1], f = 0; f < i; f++) {
				var p = n[this.getRawIndex(f)];
				(!t || ok(s, p)) && (p < u && (u = p), p > d && (d = p));
			}
			return o[c] = [u, d];
		}, e.prototype.getRawDataItem = function(e) {
			var t = this.getRawIndex(e);
			if (this._provider.persistent) return this._provider.getItem(t);
			for (var n = [], r = this._chunks, i = 0; i < r.length; i++) n.push(r[i][t]);
			return n;
		}, e.prototype.clone = function(t, n) {
			var r = new e(), i = this._chunks, a = t && Te(t, function(e, t) {
				return e[t] = !0, e;
			}, {});
			if (a) for (var o = 0; o < i.length; o++) r._chunks[o] = a[o] ? Ck(i[o]) : i[o];
			else r._chunks = i;
			return this._copyCommonProps(r), n || (r._indices = this._cloneIndices()), r._updateGetRawIdx(), r;
		}, e.prototype._copyCommonProps = function(e) {
			e._count = this._count, e._rawCount = this._rawCount, e._provider = this._provider, e._dimensions = this._dimensions, e._extent = I(this._extent), e._rawExtent = I(this._rawExtent);
		}, e.prototype._cloneIndices = function() {
			if (this._indices) {
				var e = this._indices.constructor, t = void 0;
				if (e === Array) {
					var n = this._indices.length;
					t = new e(n);
					for (var r = 0; r < n; r++) t[r] = this._indices[r];
				} else t = new e(this._indices);
				return t;
			}
			return null;
		}, e.prototype._getRawIdxIdentity = function(e) {
			return e;
		}, e.prototype._getRawIdx = function(e) {
			return e < this._count && e >= 0 ? this._indices[e] : -1;
		}, e.prototype._updateGetRawIdx = function() {
			this.getRawIndex = this._indices ? this._getRawIdx : this._getRawIdxIdentity;
		}, e.internalField = function() {
			function e(e, t, n, r) {
				return ik(e[r], this._dimensions[r]);
			}
			rA = {
				arrayRows: e,
				objectRows: function(e, t, n, r) {
					return ik(e[t], this._dimensions[r]);
				},
				keyedColumns: e,
				original: function(e, t, n, r) {
					var i = e && (e.value == null ? e : e.value);
					return ik(i instanceof Array ? i[r] : i, this._dimensions[r]);
				},
				typedArray: function(e, t, n, r) {
					return e[r];
				}
			};
		}(), e;
	}();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/helper/sourceManager.js
function oA(e) {
	e.option.transform && _t(e.option.transform);
}
function sA(e) {
	return e.mainType === "series";
}
function cA(e) {
	throw Error(e);
}
var lA, uA = t((() => {
	q(), nO(), i2(), vT(), xk(), aA(), SO(), lA = function() {
		function e(e) {
			this._sourceList = [], this._storeList = [], this._upstreamSignList = [], this._versionSignBase = 0, this._dirty = !0, this._sourceHost = e;
		}
		return e.prototype.dirty = function() {
			this._setLocalSource([], []), this._storeList = [], this._dirty = !0;
		}, e.prototype._setLocalSource = function(e, t) {
			this._sourceList = e, this._upstreamSignList = t, this._versionSignBase++, this._versionSignBase > 9e10 && (this._versionSignBase = 0);
		}, e.prototype._getVersionSign = function() {
			return this._sourceHost.uid + "_" + this._versionSignBase;
		}, e.prototype.prepareSource = function() {
			this._isDirty() && (this._createSource(), this._dirty = !1);
		}, e.prototype._createSource = function() {
			this._setLocalSource([], []);
			var e = this._sourceHost, t = this._getUpstreamSourceManagers(), n = !!t.length, r, i;
			if (sA(e)) {
				var a = e, o = void 0, s = void 0, c = void 0;
				if (n) {
					var l = t[0];
					l.prepareSource(), c = l.getSource(), o = c.data, s = c.sourceFormat, i = [l._getVersionSign()];
				} else o = a.get("data", !0), s = st(o) ? t2 : wy, i = [];
				var u = this._getSourceMetaRawOption() || {}, d = c && c.metaRawOption || {}, f = W(u.seriesLayoutBy, d.seriesLayoutBy) || null, p = W(u.sourceHeader, d.sourceHeader), m = W(u.dimensions, d.dimensions);
				r = f !== d.seriesLayoutBy || !!p != !!d.sourceHeader || m ? [bD(o, {
					seriesLayoutBy: f,
					sourceHeader: p,
					dimensions: m
				}, s)] : [];
			} else {
				var h = e;
				if (n) {
					var g = this._applyTransform(t);
					r = g.sourceList, i = g.upstreamSignList;
				} else r = [bD(h.get("source", !0), this._getSourceMetaRawOption(), null)], i = [];
			}
			this._setLocalSource(r, i);
		}, e.prototype._applyTransform = function(e) {
			var t, n = this._sourceHost, r = n.get("transform", !0), i = n.get("fromTransformResult", !0);
			i != null && e.length !== 1 && cA("");
			var a, o = [], s = [];
			return R(e, function(e) {
				e.prepareSource();
				var t = e.getSource(i || 0);
				i != null && !t && cA(""), o.push(t), s.push(e._getVersionSign());
			}), r ? a = gk(r, o, { datasetIndex: n.componentIndex }) : i != null && (a = [(t = o[0], new tO({
				data: t.data,
				sourceFormat: t.sourceFormat,
				seriesLayoutBy: t.seriesLayoutBy,
				dimensionsDefine: I(t.dimensionsDefine),
				startIndex: t.startIndex,
				dimensionsDetectedCount: t.dimensionsDetectedCount
			}))]), {
				sourceList: a,
				upstreamSignList: s
			};
		}, e.prototype._isDirty = function() {
			if (this._dirty) return !0;
			for (var e = this._getUpstreamSourceManagers(), t = 0; t < e.length; t++) {
				var n = e[t];
				if (n._isDirty() || this._upstreamSignList[t] !== n._getVersionSign()) return !0;
			}
		}, e.prototype.getSource = function(e) {
			e = e || 0;
			var t = this._sourceList[e];
			if (!t) {
				var n = this._getUpstreamSourceManagers();
				return n[0] && n[0].getSource(e);
			}
			return t;
		}, e.prototype.getSharedDataStore = function(e) {
			var t = e.makeStoreSchema();
			return this._innerGetDataStore(t.dimensions, e.source, t.hash);
		}, e.prototype._innerGetDataStore = function(e, t, n) {
			var r = this._storeList, i = r[0];
			i || (i = r[0] = {});
			var a = i[n];
			if (!a) {
				var o = this._getUpstreamSourceManagers()[0];
				sA(this._sourceHost) && o ? a = o._innerGetDataStore(e, t, n) : (a = new iA()).initData(new mO(t, e.length), e), i[n] = a;
			}
			return a;
		}, e.prototype._getUpstreamSourceManagers = function() {
			var e = this._sourceHost;
			if (sA(e)) {
				var t = fT(e);
				return t ? [t.getSourceManager()] : [];
			}
			return z(pT(e), function(e) {
				return e.getSourceManager();
			});
		}, e.prototype._getSourceMetaRawOption = function() {
			var e = this._sourceHost, t, n, r;
			if (sA(e)) t = e.get("seriesLayoutBy", !0), n = e.get("sourceHeader", !0), r = e.get("dimensions", !0);
			else if (!this._getUpstreamSourceManagers().length) {
				var i = e;
				t = i.get("seriesLayoutBy", !0), n = i.get("sourceHeader", !0), r = i.get("dimensions", !0);
			}
			return {
				seriesLayoutBy: t,
				sourceHeader: n,
				dimensions: r
			};
		}, e;
	}();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/tooltip/tooltipMarkup.js
function dA(e) {
	var t = e.lineHeight;
	return t == null ? CA : "line-height:" + vr(t + "") + "px";
}
function fA(e, t) {
	var n = e.color || Q.color.tertiary, r = e.fontSize || 12, i = e.fontWeight || "400", a = e.color || Q.color.secondary, o = e.fontSize || 14, s = e.fontWeight || "900";
	return t === "html" ? {
		nameStyle: "font-size:" + vr(r + "") + "px;color:" + vr(n) + ";font-weight:" + vr(i + ""),
		valueStyle: "font-size:" + vr(o + "") + "px;color:" + vr(a) + ";font-weight:" + vr(s + "")
	} : {
		nameStyle: {
			fontSize: r,
			fill: n,
			fontWeight: i
		},
		valueStyle: {
			fontSize: o,
			fill: a,
			fontWeight: s
		}
	};
}
function pA(e, t) {
	return t.type = e, t;
}
function mA(e) {
	return e.type === "section";
}
function hA(e) {
	return mA(e) ? _A : vA;
}
function gA(e) {
	if (mA(e)) {
		var t = 0, n = e.blocks.length, r = n > 1 || n > 0 && !e.noHeader;
		return R(e.blocks, function(e) {
			var n = gA(e);
			n >= t && (t = n + +(r && (!n || mA(e) && !e.noHeader)));
		}), t;
	}
	return 0;
}
function _A(e, t, n, r) {
	var i, a = t.noHeader, o = (i = gA(t), {
		html: wA[i],
		richText: TA[i]
	}), s = [], c = t.blocks || [];
	ht(!c || B(c)), c = c || [];
	var l = e.orderMode;
	if (t.sortBlocks && l) {
		c = c.slice();
		var u = {
			valueAsc: "asc",
			valueDesc: "desc"
		};
		if (St(u, l)) {
			var d = new ck(u[l], null);
			c.sort(function(e, t) {
				return d.evaluate(e.sortParam, t.sortParam);
			});
		} else l === "seriesDesc" && c.reverse();
	}
	R(c, function(n, i) {
		var a = t.valueFormatter, c = hA(n)(a ? L(L({}, e), { valueFormatter: a }) : e, n, i > 0 ? o.html : 0, r);
		c != null && s.push(c);
	});
	var f = e.renderMode === "richText" ? s.join(o.richText) : bA(r, s.join(""), a ? n : o.html);
	if (a) return f;
	var p = yC(t.header, "ordinal", e.useUTC), m = fA(r, e.renderMode).nameStyle, h = dA(r);
	return e.renderMode === "richText" ? xA(e, p, m) + o.richText + f : bA(r, "<div style=\"" + m + ";" + h + ";\">" + vr(p) + "</div>" + f, n);
}
function vA(e, t, n, r) {
	var i = e.renderMode, a = t.noName, o = t.noValue, s = !t.markerType, c = t.name, l = e.useUTC, u = t.valueFormatter || e.valueFormatter || function(e) {
		return e = B(e) ? e : [e], z(e, function(e, t) {
			return yC(e, B(p) ? p[t] : p, l);
		});
	};
	if (!(a && o)) {
		var d = s ? "" : e.markupStyleCreator.makeTooltipMarker(t.markerType, t.markerColor || Q.color.secondary, i), f = a ? "" : yC(c, "ordinal", l), p = t.valueType, m = o ? [] : u(t.value, t.rawDataIndex), h = !s || !a, g = !s && a, _ = fA(r, i), v = _.nameStyle, y = _.valueStyle;
		return i === "richText" ? (s ? "" : d) + (a ? "" : xA(e, f, v)) + (o ? "" : function(e, t, n, r, i) {
			var a = [i], o = r ? 10 : 20;
			return n && a.push({
				padding: [
					0,
					0,
					0,
					o
				],
				align: "right"
			}), e.markupStyleCreator.wrapRichTextStyle(B(t) ? t.join("  ") : t, a);
		}(e, m, h, g, y)) : bA(r, (s ? "" : d) + (a ? "" : function(e, t, n) {
			var r = t ? "margin-left:2px" : "";
			return "<span style=\"" + n + ";" + r + "\">" + vr(e) + "</span>";
		}(f, !s, v)) + (o ? "" : function(e, t, n, r) {
			var i = t ? "float:right;margin-left:" + (n ? "10px" : "20px") : "";
			return e = B(e) ? e : [e], "<span style=\"" + i + ";" + r + "\">" + z(e, function(e) {
				return vr(e);
			}).join("&nbsp;&nbsp;") + "</span>";
		}(m, h, g, y)), n);
	}
}
function yA(e, t, n, r, i, a) {
	if (e) return hA(e)({
		useUTC: i,
		renderMode: n,
		orderMode: r,
		markupStyleCreator: t,
		valueFormatter: e.valueFormatter
	}, e, 0, a);
}
function bA(e, t, n) {
	var r = "margin: " + n + "px 0 0", i = dA(e);
	return "<div style=\"" + r + ";" + i + ";\">" + t + "<div style=\"clear:both\"></div></div>";
}
function xA(e, t, n) {
	return e.markupStyleCreator.wrapRichTextStyle(t, n);
}
function SA(e, t) {
	return e.get("padding") ?? (t === "richText" ? [8, 10] : 10);
}
var CA, wA, TA, EA, ej = t((() => {
	ew(), q(), lk(), X(), rT(), CA = "line-height:1", wA = [
		0,
		10,
		20,
		30
	], TA = [
		"",
		"\n",
		"\n\n",
		"\n\n\n"
	], EA = function() {
		function e() {
			this.richTextStyles = {}, this._nextStyleNameId = fp();
		}
		return e.prototype._generateStyleName = function() {
			return "__EC_aUTo_" + this._nextStyleNameId++;
		}, e.prototype.makeTooltipMarker = function(e, t, n) {
			var r = n === "richText" ? this._generateStyleName() : null, i = xC({
				color: t,
				type: e,
				renderMode: n,
				markerId: r
			});
			return H(i) ? i : (this.richTextStyles[r] = i.style, i.content);
		}, e.prototype.wrapRichTextStyle = function(e, t) {
			var n = {};
			B(t) ? R(t, function(e) {
				return L(n, e);
			}) : L(n, t);
			var r = this._generateStyleName();
			return this.richTextStyles[r] = n, "{" + r + "|" + e + "}";
		}, e;
	}();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/tooltip/seriesFormatTooltip.js
function tj(e) {
	var t = e.series, n = e.dataIndex, r = e.multipleSeries, i = t.getData(), a = i.mapDimensionsAll("defaultedTooltip"), o = a.length, s = t.getRawValue(n), c = B(s), l = function(e, t) {
		return SC(e.getData().getItemVisual(t, "style")[e.visualDrawType]);
	}(t, n), u, d, f, p;
	if (o > 1 || c && !o) {
		var m = nj(s, t, n, a, l);
		u = m.inlineValues, d = m.inlineValueTypes, f = m.blocks, p = m.inlineValues[0];
	} else if (o) {
		var h = i.getDimensionInfo(a[0]);
		p = u = sO(i, n, a[0]), d = h.type;
	} else p = u = c ? s[0] : s;
	var g = Em(t), _ = g && t.name || "", v = i.getName(n), y = r ? _ : v;
	return pA("section", {
		header: _,
		noHeader: r || !g,
		sortParam: p,
		blocks: [pA("nameValue", {
			markerType: "item",
			markerColor: l,
			name: y,
			noName: !gt(y),
			value: u,
			valueType: d,
			rawDataIndex: i.getRawIndex(n)
		})].concat(f || [])
	});
}
function nj(e, t, n, r, i) {
	var a = t.getData(), o = Te(e, function(e, t, n) {
		var r = a.getDimensionInfo(n);
		return e = e || r && r.tooltip !== !1 && r.displayName != null;
	}, !1), s = [], c = [], l = [];
	r.length ? R(r, function(e) {
		u(sO(a, n, e), e);
	}) : R(e, u);
	function u(e, t) {
		var n = a.getDimensionInfo(t);
		n && n.otherDims.tooltip !== !1 && (o ? l.push(pA("nameValue", {
			markerType: "subItem",
			markerColor: i,
			name: n.displayName,
			value: e,
			valueType: n.type
		})) : (s.push(e), c.push(n.type)));
	}
	return {
		inlineValues: s,
		inlineValueTypes: c,
		blocks: l
	};
}
var rj = t((() => {
	q(), ej(), SO(), Z();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/model/Series.js
function ij(e, t) {
	return e.getName(t) || e.getId(t);
}
function aj(e) {
	var t = e.name;
	Em(e) || (e.name = oj(e) || t);
}
function oj(e) {
	var t = e.getRawData(), n = t.mapDimensionsAll("seriesName"), r = [];
	return R(n, function(e) {
		var n = t.getDimensionInfo(e);
		n.displayName && r.push(n.displayName);
	}), r.join(" ");
}
function sj(e) {
	return e.model.getRawData().count();
}
function cj(e) {
	var t = e.model;
	return t.setData(t.getRawData().cloneShallow()), lj;
}
function lj(e, t) {
	t.outputData && e.end > t.outputData.count() && t.model.getRawData().cloneShallow(t.outputData);
}
function uj(e, t) {
	R(yt(e.CHANGABLE_METHODS, e.DOWNSAMPLE_METHODS), function(n) {
		e.wrapMethod(n, rt(dj, t));
	});
}
function dj(e, t) {
	var n = fj(e);
	return n && n.setOutputEnd((t || this).count()), t;
}
function fj(e) {
	var t = (e.ecModel || {}).scheduler, n = t && t.getPipeline(e.uid);
	if (n) {
		var r = n.currentTask;
		if (r) {
			var i = r.agentStubMap;
			i && (r = i.get(e.uid));
		}
		return r;
	}
}
var pj, mj, hj = t((() => {
	M(), q(), ce(), Z(), Ew(), tE(), EO(), Sw(), rk(), hg(), uA(), rj(), pj = rh(), mj = function(e) {
		j(t, e);
		function t() {
			var t = e !== null && e.apply(this, arguments) || this;
			return t._selectedDataIndicesMap = {}, t;
		}
		return t.prototype.init = function(e, t, n) {
			this.seriesIndex = this.componentIndex, this.dataTask = ek({
				count: sj,
				reset: cj
			}), this.dataTask.context = { model: this }, this.mergeDefaultAndTheme(e, n), (pj(this).sourceManager = new lA(this)).prepareSource();
			var r = this.getInitialData(e, n);
			uj(r, this), this.dataTask.context.data = r, pj(this).dataBeforeProcessed = r, aj(this), this._initSelectedMapFromData(r);
		}, t.prototype.mergeDefaultAndTheme = function(e, t) {
			var n = mw(this), r = n ? gw(e) : {}, i = this.subType;
			Tw.hasClass(i) && (i += "Series"), ve(e, t.getTheme().get(this.subType)), ve(e, this.getDefaultOption()), mm(e, "label", ["show"]), this.fillDataTextStyle(e.data), n && hw(e, r, n);
		}, t.prototype.mergeOption = function(e, t) {
			e = ve(this.option, e, !0), this.fillDataTextStyle(e.data);
			var n = mw(this);
			n && hw(this.option, e, n);
			var r = pj(this).sourceManager;
			r.dirty(), r.prepareSource();
			var i = this.getInitialData(e, t);
			uj(i, this), this.dataTask.dirty(), this.dataTask.context.data = i, pj(this).dataBeforeProcessed = i, aj(this), this._initSelectedMapFromData(i);
		}, t.prototype.fillDataTextStyle = function(e) {
			if (e && !st(e)) for (var t = ["show"], n = 0; n < e.length; n++) e[n] && e[n].label && mm(e[n], "label", t);
		}, t.prototype.getInitialData = function(e, t) {}, t.prototype.appendData = function(e) {
			this.getRawData().appendData(e.data);
		}, t.prototype.getData = function(e) {
			var t = fj(this);
			if (t) {
				var n = t.context.data;
				return e == null || !n.getLinkedData ? n : n.getLinkedData(e);
			}
			return pj(this).data;
		}, t.prototype.getAllData = function() {
			var e = this.getData();
			return e && e.getLinkedDataAll ? e.getLinkedDataAll() : [{ data: e }];
		}, t.prototype.setData = function(e) {
			var t = fj(this);
			if (t) {
				var n = t.context;
				n.outputData = e, t !== this.dataTask && (n.data = e);
			}
			pj(this).data = e;
		}, t.prototype.getEncode = function() {
			var e = this.get("encode", !0);
			if (e) return G(e);
		}, t.prototype.getSourceManager = function() {
			return pj(this).sourceManager;
		}, t.prototype.getSource = function() {
			return this.getSourceManager().getSource();
		}, t.prototype.getRawData = function() {
			return pj(this).dataBeforeProcessed;
		}, t.prototype.getColorBy = function() {
			return this.get("colorBy") || "series";
		}, t.prototype.isColorBySeries = function() {
			return this.getColorBy() === "series";
		}, t.prototype.getBaseAxis = function() {
			var e = this.coordinateSystem;
			return e && e.getBaseAxis && e.getBaseAxis();
		}, t.prototype.indicesOfNearest = function(e, t, n, r) {
			var i = this.getData(), a = this.coordinateSystem, o = a && a.getAxis(e);
			if (!a || !o) return [];
			var s = o.dataToCoord(n);
			r ?? (r = 1e400);
			for (var c = [], l = 1e400, u = -1, d = 0, f = i.getDimensionIndex(t), p = i.getStore(), m = 0, h = p.count(); m < h; m++) {
				var g = p.get(f, m), _ = s - o.dataToCoord(g), v = Math.abs(_);
				v <= r && ((v < l || v === l && _ >= 0 && u < 0) && (l = v, u = _, d = 0), _ === u && (c[d++] = m));
			}
			return c.length = d, c;
		}, t.prototype.formatTooltip = function(e, t, n) {
			return tj({
				series: this,
				dataIndex: e,
				multipleSeries: t
			});
		}, t.prototype.isAnimationEnabled = function() {
			var e = this.ecModel;
			if (N.node && !(e && e.ssr)) return !1;
			var t = this.getShallow("animation");
			return t && this.getData().count() > this.getShallow("animationThreshold") && (t = !1), !!t;
		}, t.prototype.restoreData = function() {
			this.dataTask.dirty();
		}, t.prototype.getColorFromPalette = function(e, t, n) {
			var r = this.ecModel, i = eE.prototype.getColorFromPalette.call(this, e, t, n);
			return i || (i = r.getColorFromPalette(e, t, n)), i;
		}, t.prototype.coordDimToDataDim = function(e) {
			return this.getRawData().mapDimensionsAll(e);
		}, t.prototype.getProgressive = function() {
			return this.get("progressive");
		}, t.prototype.getProgressiveThreshold = function() {
			return this.get("progressiveThreshold");
		}, t.prototype.select = function(e, t) {
			this._innerSelect(this.getData(t), e);
		}, t.prototype.unselect = function(e, t) {
			var n = this.option.selectedMap;
			if (n) {
				var r = this.option.selectedMode, i = this.getData(t);
				if (r === "series" || n === "all") this.option.selectedMap = {}, this._selectedDataIndicesMap = {};
				else for (var a = 0; a < e.length; a++) {
					var o = ij(i, e[a]);
					n[o] = !1, this._selectedDataIndicesMap[o] = -1;
				}
			}
		}, t.prototype.toggleSelect = function(e, t) {
			for (var n = [], r = 0; r < e.length; r++) n[0] = e[r], this.isSelected(e[r], t) ? this.unselect(n, t) : this.select(n, t);
		}, t.prototype.getSelectedDataIndices = function() {
			if (this.option.selectedMap === "all") return [].slice.call(this.getData().getIndices());
			for (var e = this._selectedDataIndicesMap, t = tt(e), n = [], r = 0; r < t.length; r++) {
				var i = e[t[r]];
				i >= 0 && n.push(i);
			}
			return n;
		}, t.prototype.isSelected = function(e, t) {
			var n = this.option.selectedMap;
			if (!n) return !1;
			var r = this.getData(t);
			return (n === "all" || n[ij(r, e)]) && !r.getItemModel(e).get(["select", "disabled"]);
		}, t.prototype.isUniversalTransitionEnabled = function() {
			if (this.__universalTransitionEnabled) return !0;
			var e = this.option.universalTransition;
			return e ? e === !0 || e && e.enabled : !1;
		}, t.prototype._innerSelect = function(e, t) {
			var n, r, i = this.option, a = i.selectedMode, o = t.length;
			if (a && o) {
				if (a === "series") i.selectedMap = "all";
				else if (a === "multiple") {
					U(i.selectedMap) || (i.selectedMap = {});
					for (var s = i.selectedMap, c = 0; c < o; c++) {
						var l = t[c], u = ij(e, l);
						s[u] = !0, this._selectedDataIndicesMap[u] = e.getRawIndex(l);
					}
				} else if (a === "single" || a === !0) {
					var d = t[o - 1], u = ij(e, d);
					i.selectedMap = (n = {}, n[u] = !0, n), this._selectedDataIndicesMap = (r = {}, r[u] = e.getRawIndex(d), r);
				}
			}
		}, t.prototype._initSelectedMapFromData = function(e) {
			if (!this.option.selectedMap) {
				var t = [];
				e.hasItemOption && e.each(function(n) {
					var r = e.getRawDataItem(n);
					r && r.selected && t.push(n);
				}), t.length > 0 && this._innerSelect(e, t);
			}
		}, t.registerClass = function(e) {
			return Tw.registerClass(e);
		}, t.protoInitialize = function() {
			var e = t.prototype;
			e.type = "series.__base__", e.seriesIndex = 0, e.ignoreStyleOnData = !1, e.hasSymbolVisual = !1, e.defaultSymbol = "circle", e.visualStyleAccessPath = "itemStyle", e.visualDrawType = "fill";
		}(), t;
	}(Tw), Ce(mj, TO), Ce(mj, eE), sg(mj, Tw);
})), gj, _j = t((() => {
	gf(), h9(), hg(), gj = function() {
		function e() {
			this.group = new hf(), this.uid = u9("viewComponent");
		}
		return e.prototype.init = function(e, t) {}, e.prototype.render = function(e, t, n, r) {}, e.prototype.dispose = function(e, t) {}, e.prototype.updateView = function(e, t, n, r) {}, e.prototype.updateLayout = function(e, t, n, r) {}, e.prototype.updateVisual = function(e, t, n, r) {}, e.prototype.toggleBlurSeries = function(e, t, n) {}, e.prototype.eachRendered = function(e) {
			var t = this.group;
			t && t.traverse(e);
		}, e;
	}(), og(gj), ug(gj);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/helper/createRenderPlanner.js
function vj() {
	var e = rh();
	return function(t) {
		var n = e(t), r = t.pipelineContext, i = !!n.large, a = !!n.progressiveRender, o = n.large = !!(r && r.large), s = n.progressiveRender = !!(r && r.progressiveRender);
		return (i !== o || a !== s) && "reset";
	};
}
var yj = t((() => {
	Z();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/view/Chart.js
function bj(e, t, n) {
	e && x4(e) && (t === "emphasis" ? e4 : t4)(e, n);
}
function xj(e, t, n) {
	var r = nh(e, t), i = t && t.highlightKey != null ? function(e) {
		var t = E4[e];
		return t == null && T4 <= 32 && (t = E4[e] = T4++), t;
	}(t.highlightKey) : null;
	r == null ? e.eachItemGraphicEl(function(e) {
		bj(e, n, i);
	}) : R(pm(r), function(t) {
		bj(e.getItemGraphicEl(t), n, i);
	});
}
function Sj(e) {
	return Tj(e.model);
}
function Cj(e) {
	var t = e.model, n = e.ecModel, r = e.api, i = e.payload, a = t.pipelineContext.progressiveRender, o = e.view, s = i && wj(i).updateMethod, c = a ? "incrementalPrepareRender" : s && o[s] ? s : "render";
	return c !== "render" && o[c](t, n, r, i), eM[c];
}
var wj, Tj, Ej, eM, tM = t((() => {
	q(), gf(), h9(), hg(), Z(), f3(), rk(), yj(), r7(), wj = rh(), Tj = vj(), Ej = function() {
		function e() {
			this.group = new hf(), this.uid = u9("viewChart"), this.renderTask = ek({
				plan: Sj,
				reset: Cj
			}), this.renderTask.context = { view: this };
		}
		return e.prototype.init = function(e, t) {}, e.prototype.render = function(e, t, n, r) {}, e.prototype.highlight = function(e, t, n, r) {
			var i = e.getData(r && r.dataType);
			i && xj(i, r, "emphasis");
		}, e.prototype.downplay = function(e, t, n, r) {
			var i = e.getData(r && r.dataType);
			i && xj(i, r, "normal");
		}, e.prototype.remove = function(e, t) {
			this.group.removeAll();
		}, e.prototype.dispose = function(e, t) {}, e.prototype.updateView = function(e, t, n, r) {
			this.render(e, t, n, r);
		}, e.prototype.updateVisual = function(e, t, n, r) {
			this.render(e, t, n, r);
		}, e.prototype.eachRendered = function(e) {
			u5(this.group, e);
		}, e.markUpdateMethod = function(e, t) {
			wj(e).updateMethod = t;
		}, e.protoInitialize = function() {
			var t = e.prototype;
			t.type = "chart";
		}(), e;
	}(), og(Ej, ["dispose"]), ug(Ej), eM = {
		incrementalPrepareRender: { progress: function(e, t) {
			t.view.incrementalRender(e, t.model, t.ecModel, t.api, t.payload);
		} },
		render: {
			forceFirstProgress: !0,
			progress: function(e, t) {
				t.view.render(t.model, t.ecModel, t.api, t.payload);
			}
		}
	};
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/throttle.js
function nM(e, t, n) {
	var r, i = 0, a = 0, o = null, s, c, l, u;
	t = t || 0;
	function d() {
		a = (/* @__PURE__ */ new Date()).getTime(), o = null, e.apply(c, l || []);
	}
	var f = function() {
		var e = [...arguments];
		r = (/* @__PURE__ */ new Date()).getTime(), c = this, l = e;
		var f = u || t, p = u || n;
		u = null, s = r - (p ? i : a) - f, clearTimeout(o), p ? o = setTimeout(d, f) : s >= 0 ? d() : o = setTimeout(d, -s), i = r;
	};
	return f.clear = function() {
		o && (clearTimeout(o), o = null);
	}, f.debounceNextCall = function(e) {
		u = e;
	}, f;
}
function rM(e, t, n, r) {
	var i = e[t];
	if (i) {
		var a = i[aM] || i, o = i[sM];
		if (i[oM] !== n || o !== r) {
			if (n == null || !r) return e[t] = a;
			i = e[t] = nM(a, n, r === "debounce"), i[aM] = a, i[sM] = r, i[oM] = n;
		}
		return i;
	}
}
function iM(e, t) {
	var n = e[t];
	n && n[aM] && (n.clear && n.clear(), e[t] = n[aM]);
}
var aM, oM, sM, cM = t((() => {
	aM = "\0__throttleOriginMethod", oM = "\0__throttleRate", sM = "\0__throttleType";
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/visual/style.js
function lM(e, t) {
	return e.visualStyleMapper || fM[t] || (console.warn("Unknown style type '" + t + "'."), fM.itemStyle);
}
function uM(e, t) {
	return e.visualDrawType || pM[t] || (console.warn("Unknown style type '" + t + "'."), "fill");
}
var dM, fM, pM, mM, hM, gM, _M, vM = t((() => {
	q(), _g(), s9(), r9(), l9(), Z(), dM = rh(), fM = {
		itemStyle: gg(i9, !0),
		lineStyle: gg(e9, !0)
	}, pM = {
		lineStyle: "stroke",
		itemStyle: "fill"
	}, mM = {
		createOnAllSeries: !0,
		performRawSeries: !0,
		reset: function(e, t) {
			var n = e.getData(), r = e.visualStyleAccessPath || "itemStyle", i = e.getModel(r), a = lM(e, r)(i), o = i.getShallow("decal");
			o && (n.setVisual("decal", o), o.dirty = !0);
			var s = uM(e, r), c = a[s], l = V(c) ? c : null, u = a.fill === "auto" || a.stroke === "auto";
			if (!a[s] || l || u) {
				var d = e.getColorFromPalette(e.name, null, t.getSeriesCount());
				a[s] || (a[s] = d, n.setVisual("colorFromPalette", !0)), a.fill = a.fill === "auto" || V(a.fill) ? d : a.fill, a.stroke = a.stroke === "auto" || V(a.stroke) ? d : a.stroke;
			}
			if (n.setVisual("style", a), n.setVisual("drawType", s), !t.isSeriesFiltered(e) && l) return n.setVisual("colorFromPalette", !1), { dataEach: function(t, n) {
				var r = e.getDataParams(n), i = L({}, a);
				i[s] = l(r), t.setItemVisual(n, "style", i);
			} };
		}
	}, hM = new c9(), gM = {
		createOnAllSeries: !0,
		reset: function(e, t) {
			if (!e.ignoreStyleOnData) {
				var n = e.getData(), r = e.visualStyleAccessPath || "itemStyle", i = lM(e, r), a = n.getVisual("drawType");
				return { dataEach: n.hasItemOption ? function(e, t) {
					var n = e.getRawDataItem(t);
					if (n && n[r]) {
						hM.option = n[r];
						var o = i(hM);
						L(e.ensureUniqueItemVisual(t, "style"), o), hM.option.decal && (e.setItemVisual(t, "decal", hM.option.decal), hM.option.decal.dirty = !0), a in o && e.setItemVisual(t, "colorFromPalette", !1);
					}
				} : null };
			}
		}
	}, _M = {
		performRawSeries: !0,
		overallReset: function(e) {
			var t = G();
			e.eachSeries(function(e) {
				if (!e.isColorBySeries()) {
					var n = e.type + "-" + e.getColorBy();
					dM(e).scope = t.get(n) || t.set(n, {});
				}
			}), e.eachSeries(function(e) {
				if (!e.isColorBySeries()) {
					var t = e.getRawData(), n = {}, r = e.getData(), i = dM(e).scope, a = uM(e, e.visualStyleAccessPath || "itemStyle");
					r.each(function(e) {
						var t = r.getRawIndex(e);
						n[t] = e;
					}), t.each(function(o) {
						var s = n[o];
						if (r.getItemVisual(s, "colorFromPalette")) {
							var c = r.ensureUniqueItemVisual(s, "style"), l = t.getName(o) || o + "", u = t.count();
							c[a] = e.getColorFromPalette(l, i, u);
						}
					});
				}
			});
		}
	};
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/loading/default.js
function yM(e, t) {
	t = t || {}, be(t, {
		text: "loading",
		textColor: Q.color.primary,
		fontSize: 12,
		fontWeight: "normal",
		fontStyle: "normal",
		fontFamily: "sans-serif",
		maskColor: "rgba(255,255,255,0.8)",
		showSpinner: !0,
		color: Q.color.theme[0],
		spinnerRadius: 10,
		lineWidth: 5,
		zlevel: 0
	});
	var n = new hf(), r = new ty({
		style: { fill: t.maskColor },
		zlevel: t.zlevel,
		z: 1e4
	});
	n.add(r);
	var i = new hy({
		style: {
			text: t.text,
			fill: t.textColor,
			fontSize: t.fontSize,
			fontWeight: t.fontWeight,
			fontStyle: t.fontStyle,
			fontFamily: t.fontFamily
		},
		zlevel: t.zlevel,
		z: 10001
	}), a = new ty({
		style: { fill: "none" },
		textContent: i,
		textConfig: {
			position: "right",
			distance: 10
		},
		zlevel: t.zlevel,
		z: 10001
	});
	n.add(a);
	var o;
	return t.showSpinner && ((o = new n8({
		shape: {
			startAngle: -bM / 2,
			endAngle: -bM / 2 + .1,
			r: t.spinnerRadius
		},
		style: {
			stroke: t.color,
			lineCap: "round",
			lineWidth: t.lineWidth
		},
		zlevel: t.zlevel,
		z: 10001
	})).animateShape(!0).when(1e3, { endAngle: bM * 3 / 2 }).start("circularInOut"), o.animateShape(!0).when(1e3, { startAngle: bM * 3 / 2 }).delay(300).start("circularInOut"), n.add(o)), n.resize = function() {
		var n = i.getBoundingRect().width, s = t.showSpinner ? t.spinnerRadius : 0, c = (e.getWidth() - s * 2 - (t.showSpinner && n ? 10 : 0) - n) / 2 - (t.showSpinner && n ? 0 : 5 + n / 2) + (t.showSpinner ? 0 : n / 2) + (n ? 0 : s), l = e.getHeight() / 2;
		t.showSpinner && o.setShape({
			cx: c,
			cy: l
		}), a.setShape({
			x: c - s,
			y: l - s,
			width: s * 2,
			height: s * 2
		}), r.setShape({
			x: 0,
			y: 0,
			width: e.getWidth(),
			height: e.getHeight()
		});
	}, n.resize(), n;
}
var bM, xM = t((() => {
	q(), r7(), rT(), bM = Math.PI;
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/core/Scheduler.js
function SM(e) {
	e.overallReset(e.ecModel, e.api, e.payload);
}
function CM(e) {
	return e.dirtyOnOverallProgress && wM;
}
function wM() {
	this.agent.dirty(), this.getDownstream().dirty();
}
function TM() {
	this.agent && this.agent.dirty();
}
function EM(e) {
	return e.plan ? e.plan(e.model, e.ecModel, e.api, e.payload) : null;
}
function eN(e) {
	e.useClearVisual && e.data.clearAllVisual();
	var t = e.resetDefines = pm(e.reset(e.model, e.ecModel, e.api, e.payload));
	return t.length > 1 ? z(t, function(e, t) {
		return tN(t);
	}) : oN;
}
function tN(e) {
	return function(t, n) {
		var r = n.data, i = n.resetDefines[e];
		if (i && i.dataEach) for (var a = t.start; a < t.end; a++) i.dataEach(r, a);
		else i && i.progress && i.progress(t, r);
	};
}
function nN(e) {
	return e.data.count();
}
function rN(e) {
	lN = null;
	try {
		e(sN, cN);
	} catch {}
	return lN;
}
function iN(e, t) {
	for (var n in t.prototype) e[n] = Ct;
}
var aN, oN, sN, cN, lN, uN = t((() => {
	q(), rk(), h9(), pE(), s2(), Z(), aN = function() {
		function e(e, t, n, r) {
			this._stageTaskMap = G(), this.ecInstance = e, this.api = t, n = this._dataProcessorHandlers = n.slice(), r = this._visualHandlers = r.slice(), this._allHandlers = n.concat(r);
		}
		return e.prototype.restoreData = function(e, t) {
			e.restoreData(t), this._stageTaskMap.each(function(e) {
				var t = e.overallTask;
				t && t.dirty();
			});
		}, e.prototype.getPerformArgs = function(e, t) {
			if (e.__pipeline) {
				var n = this._pipelineMap.get(e.__pipeline.id), r = n.context, i = !t && n.progressiveEnabled && (!r || r.progressiveRender) && e.__idxInPipeline > n.blockIndex ? n.step : null, a = r && r.modDataCount;
				return {
					step: i,
					modBy: a == null ? null : Math.ceil(a / i),
					modDataCount: a
				};
			}
		}, e.prototype.getPipeline = function(e) {
			return this._pipelineMap.get(e);
		}, e.prototype.updateStreamModes = function(e, t) {
			var n = this._pipelineMap.get(e.uid);
			e.pipelineContext = n.context = e.__preparePipelineContext ? e.__preparePipelineContext(t, n) : Ch(e, t, n);
		}, e.prototype.restorePipelines = function(e, t) {
			var n = this, r = n._pipelineMap = G();
			t.eachSeries(function(t) {
				var i = e.painter.type === "canvas" && t.getProgressive(), a = t.uid;
				r.set(a, {
					id: a,
					head: null,
					tail: null,
					threshold: t.getProgressiveThreshold(),
					progressiveEnabled: i && !(t.preventIncremental && t.preventIncremental()),
					blockIndex: -1,
					step: Math.round(i || 700),
					count: 0
				}), n._pipe(t, t.dataTask);
			});
		}, e.prototype.prepareStageTasks = function() {
			var e = this._stageTaskMap, t = this.api.getModel(), n = this.api;
			R(this._allHandlers, function(r) {
				var i = e.get(r.uid) || e.set(r.uid, {});
				ht(!(r.reset && r.overallReset), ""), r.reset && this._createSeriesStageTask(r, i, t, n), r.overallReset && this._createOverallStageTask(r, i, t, n);
			}, this);
		}, e.prototype.prepareView = function(e, t, n, r) {
			var i = e.renderTask, a = i.context;
			a.model = t, a.ecModel = n, a.api = r, i.__block = !e.incrementalPrepareRender, this._pipe(t, i);
		}, e.prototype.performDataProcessorTasks = function(e, t) {
			this._performStageTasks(this._dataProcessorHandlers, e, t, { block: !0 });
		}, e.prototype.performVisualTasks = function(e, t, n) {
			this._performStageTasks(this._visualHandlers, e, t, n);
		}, e.prototype._performStageTasks = function(e, t, n, r) {
			r = r || {};
			var i = !1, a = this;
			R(e, function(e, s) {
				if (!(r.visualType && r.visualType !== e.visualType)) {
					var c = a._stageTaskMap.get(e.uid), l = c.seriesTaskMap, u = c.overallTask;
					if (u) {
						var d, f = u.agentStubMap;
						f.each(function(e) {
							o(r, e) && (e.dirty(), d = !0);
						}), d && u.dirty(), a.updatePayload(u, n);
						var p = a.getPerformArgs(u, r.block);
						f.each(function(e) {
							e.perform(p);
						}), u.perform(p) && (i = !0);
					} else l && l.each(function(s, c) {
						o(r, s) && s.dirty();
						var l = a.getPerformArgs(s, r.block);
						l.skip = !e.performRawSeries && t.isSeriesFiltered(s.context.model), a.updatePayload(s, n), s.perform(l) && (i = !0);
					});
				}
			});
			function o(e, t) {
				return e.setDirty && (!e.dirtyMap || e.dirtyMap.get(t.__pipeline.id));
			}
			this.unfinished = i || this.unfinished;
		}, e.prototype.performSeriesTasks = function(e) {
			var t;
			e.eachSeries(function(e) {
				t = e.dataTask.perform() || t;
			}), this.unfinished = t || this.unfinished;
		}, e.prototype.plan = function() {
			this._pipelineMap.each(function(e) {
				var t = e.tail;
				do {
					if (t.__block) {
						e.blockIndex = t.__idxInPipeline;
						break;
					}
					t = t.getUpstream();
				} while (t);
			});
		}, e.prototype.updatePayload = function(e, t) {
			t !== "remain" && (e.context.payload = t);
		}, e.prototype._createSeriesStageTask = function(e, t, n, r) {
			var i = this, a = t.seriesTaskMap, o = t.seriesTaskMap = G(), s = e.seriesType, c = e.getTargetSeries;
			e.createOnAllSeries ? n.eachRawSeries(l) : s ? n.eachRawSeriesByType(s, l) : c && c(n, r).each(l);
			function l(t) {
				var s = t.uid, c = o.set(s, a && a.get(s) || ek({
					plan: EM,
					reset: eN,
					count: nN
				}));
				c.context = {
					model: t,
					ecModel: n,
					api: r,
					useClearVisual: e.isVisual && !e.isLayout,
					plan: e.plan,
					reset: e.reset,
					scheduler: i
				}, i._pipe(t, c);
			}
		}, e.prototype._createOverallStageTask = function(e, t, n, r) {
			var i = this, a = t.overallTask = t.overallTask || ek({ reset: SM });
			a.context = {
				ecModel: n,
				api: r,
				overallReset: e.overallReset,
				scheduler: i
			};
			var o = a.agentStubMap, s = a.agentStubMap = G(), c = e.seriesType, l = e.getTargetSeries, u = e.dirtyOnOverallProgress, d = !1;
			ht(!e.createOnAllSeries, ""), c ? n.eachRawSeriesByType(c, f) : l ? l(n, r).each(f) : R(n.getSeries(), f);
			function f(e) {
				var t = e.uid, n = s.set(t, o && o.get(t) || (d = !0, ek({
					reset: CM,
					onDirty: TM
				})));
				n.context = {
					model: e,
					dirtyOnOverallProgress: u
				}, n.agent = a, n.__block = u, i._pipe(e, n);
			}
			d && a.dirty();
		}, e.prototype._pipe = function(e, t) {
			var n = e.uid, r = this._pipelineMap.get(n);
			!r.head && (r.head = t), r.tail && r.tail.pipe(t), r.tail = t, t.__idxInPipeline = r.count++, t.__pipeline = r;
		}, e.wrapStageHandler = function(e, t) {
			return V(e) && (e = {
				overallReset: e,
				seriesType: rN(e)
			}), e.uid = u9("stageHandler"), t && (e.visualType = t), e;
		}, e;
	}(), oN = tN(0), sN = {}, cN = {}, iN(sN, fE), iN(cN, o2), sN.eachSeriesByType = sN.eachRawSeriesByType = function(e) {
		lN = e;
	}, sN.eachComponent = function(e) {
		e.mainType === "series" && e.subType && (lN = e.subType);
	};
})), $, dN, fN, pN, mN, hN = t((() => {
	rT(), $ = Q.darkColor, dN = $.background, fN = function() {
		return {
			axisLine: { lineStyle: { color: $.axisLine } },
			splitLine: { lineStyle: { color: $.axisSplitLine } },
			splitArea: { areaStyle: { color: [$.backgroundTint, $.backgroundTransparent] } },
			minorSplitLine: { lineStyle: { color: $.axisMinorSplitLine } },
			axisLabel: { color: $.axisLabel },
			axisName: {}
		};
	}, pN = {
		label: { color: $.secondary },
		itemStyle: { borderColor: $.borderTint },
		dividerLineStyle: { color: $.border }
	}, mN = {
		darkMode: !0,
		color: $.theme,
		backgroundColor: dN,
		axisPointer: {
			lineStyle: { color: $.border },
			crossStyle: { color: $.borderShade },
			label: { color: $.tertiary }
		},
		legend: {
			textStyle: { color: $.secondary },
			pageTextStyle: { color: $.tertiary }
		},
		textStyle: { color: $.secondary },
		title: {
			textStyle: { color: $.primary },
			subtextStyle: { color: $.quaternary }
		},
		toolbox: {
			iconStyle: { borderColor: $.accent50 },
			feature: { dataView: {
				backgroundColor: dN,
				textColor: $.primary,
				textareaColor: $.background,
				textareaBorderColor: $.border,
				buttonColor: $.accent50,
				buttonTextColor: $.neutral00
			} }
		},
		tooltip: {
			backgroundColor: $.neutral20,
			defaultBorderColor: $.border,
			textStyle: { color: $.tertiary }
		},
		dataZoom: {
			borderColor: $.accent10,
			textStyle: { color: $.tertiary },
			brushStyle: { color: $.backgroundTint },
			handleStyle: {
				color: $.neutral00,
				borderColor: $.accent20
			},
			moveHandleStyle: { color: $.accent40 },
			emphasis: { handleStyle: { borderColor: $.accent50 } },
			dataBackground: {
				lineStyle: { color: $.accent30 },
				areaStyle: { color: $.accent20 }
			},
			selectedDataBackground: {
				lineStyle: { color: $.accent50 },
				areaStyle: { color: $.accent30 }
			}
		},
		visualMap: {
			textStyle: { color: $.secondary },
			handleStyle: { borderColor: $.neutral30 }
		},
		timeline: {
			lineStyle: { color: $.accent10 },
			label: { color: $.tertiary },
			controlStyle: {
				color: $.accent30,
				borderColor: $.accent30
			}
		},
		calendar: {
			itemStyle: {
				color: $.neutral00,
				borderColor: $.neutral20
			},
			dayLabel: { color: $.tertiary },
			monthLabel: { color: $.secondary },
			yearLabel: { color: $.secondary }
		},
		matrix: {
			x: pN,
			y: pN,
			backgroundColor: { borderColor: $.axisLine },
			body: { itemStyle: { borderColor: $.borderTint } }
		},
		timeAxis: fN(),
		logAxis: fN(),
		valueAxis: fN(),
		categoryAxis: fN(),
		line: { symbol: "circle" },
		graph: { color: $.theme },
		gauge: {
			title: { color: $.secondary },
			axisLine: { lineStyle: { color: [[1, $.neutral05]] } },
			axisLabel: { color: $.axisLabel },
			detail: { color: $.primary }
		},
		candlestick: { itemStyle: {
			color: "#f64e56",
			color0: "#54ea92",
			borderColor: "#f64e56",
			borderColor0: "#54ea92"
		} },
		funnel: { itemStyle: { borderColor: $.background } },
		radar: function() {
			var e = fN();
			return e.axisName = { color: $.axisLabel }, e.axisLine.lineStyle.color = $.neutral20, e;
		}(),
		treemap: { breadcrumb: {
			itemStyle: {
				color: $.neutral20,
				textStyle: { color: $.secondary }
			},
			emphasis: { itemStyle: { color: $.neutral30 } }
		} },
		sunburst: { itemStyle: { borderColor: $.background } },
		map: {
			itemStyle: {
				borderColor: $.border,
				areaColor: $.neutral10
			},
			label: { color: $.tertiary },
			emphasis: {
				label: { color: $.primary },
				itemStyle: { areaColor: $.highlight }
			},
			select: {
				label: { color: $.primary },
				itemStyle: { areaColor: $.highlight }
			}
		},
		geo: {
			itemStyle: {
				borderColor: $.border,
				areaColor: $.neutral10
			},
			emphasis: {
				label: { color: $.primary },
				itemStyle: { areaColor: $.highlight }
			},
			select: {
				label: { color: $.primary },
				itemStyle: { color: $.highlight }
			}
		}
	}, mN.categoryAxis.splitLine.show = !1;
})), gN, _N = t((() => {
	q(), hg(), gN = function() {
		function e() {}
		return e.prototype.normalizeQuery = function(e) {
			var t = {}, n = {}, r = {};
			if (H(e)) {
				var i = ag(e);
				t.mainType = i.main || null, t.subType = i.sub || null;
			} else {
				var a = [
					"Index",
					"Name",
					"Id"
				], o = {
					name: 1,
					dataIndex: 1,
					dataType: 1
				};
				R(e, function(e, i) {
					for (var s = !1, c = 0; c < a.length; c++) {
						var l = a[c], u = i.lastIndexOf(l);
						if (u > 0 && u === i.length - l.length) {
							var d = i.slice(0, u);
							d !== "data" && (t.mainType = d, t[l.toLowerCase()] = e, s = !0);
						}
					}
					o.hasOwnProperty(i) && (n[i] = e, s = !0), s || (r[i] = e);
				});
			}
			return {
				cptQuery: t,
				dataQuery: n,
				otherQuery: r
			};
		}, e.prototype.filter = function(e, t) {
			var n = this.eventInfo;
			if (!n) return !0;
			var r = n.targetEl, i = n.packedEvent, a = n.model, o = n.view;
			if (!a || !o) return !0;
			var s = t.cptQuery, c = t.dataQuery;
			return l(s, a, "mainType") && l(s, a, "subType") && l(s, a, "index", "componentIndex") && l(s, a, "name") && l(s, a, "id") && l(c, i, "name") && l(c, i, "dataIndex") && l(c, i, "dataType") && (!o.filterForExposedEvent || o.filterForExposedEvent(e, t.otherQuery, r, i));
			function l(e, t, n, r) {
				return e[n] == null || t[r || n] === e[n];
			}
		}, e.prototype.afterTrigger = function() {
			this.eventInfo = null;
		}, e;
	}();
})), vN, yN, bN, xN, SN = t((() => {
	q(), vN = [
		"symbol",
		"symbolSize",
		"symbolRotate",
		"symbolOffset"
	], yN = vN.concat(["symbolKeepAspect"]), bN = {
		createOnAllSeries: !0,
		performRawSeries: !0,
		reset: function(e, t) {
			var n = e.getData();
			if (e.legendIcon && n.setVisual("legendIcon", e.legendIcon), e.hasSymbolVisual) {
				for (var r = {}, i = {}, a = !1, o = 0; o < vN.length; o++) {
					var s = vN[o], c = e.get(s);
					V(c) ? (a = !0, i[s] = c) : r[s] = c;
				}
				if (r.symbol = r.symbol || e.defaultSymbol, n.setVisual(L({
					legendIcon: e.legendIcon || r.symbol,
					symbolKeepAspect: e.get("symbolKeepAspect")
				}, r)), !t.isSeriesFiltered(e)) {
					var l = tt(i);
					return { dataEach: a ? function(t, n) {
						for (var r = e.getRawValue(n), a = e.getDataParams(n), o = 0; o < l.length; o++) {
							var s = l[o];
							t.setItemVisual(n, s, i[s](r, a));
						}
					} : null };
				}
			}
		}
	}, xN = {
		createOnAllSeries: !0,
		performRawSeries: !0,
		reset: function(e, t) {
			if (e.hasSymbolVisual && !t.isSeriesFiltered(e)) return { dataEach: e.getData().hasItemOption ? function(e, t) {
				for (var n = e.getItemModel(t), r = 0; r < yN.length; r++) {
					var i = yN[r], a = n.getShallow(i, !0);
					a != null && e.setItemVisual(t, i, a);
				}
			} : null };
		}
	};
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/visual/helper.js
function CN(e, t, n) {
	switch (n) {
		case "color": return e.getItemVisual(t, "style")[e.getVisual("drawType")];
		case "opacity": return e.getItemVisual(t, "style").opacity;
		case "symbol":
		case "symbolSize":
		case "liftZ": return e.getItemVisual(t, n);
	}
}
function wN(e, t) {
	switch (t) {
		case "color": return e.getVisual("style")[e.getVisual("drawType")];
		case "opacity": return e.getVisual("style").opacity;
		case "symbol":
		case "symbolSize":
		case "liftZ": return e.getVisual(t);
	}
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/legacy/dataSelectAction.js
function TN(e, t) {
	R([
		[e + "ToggleSelect", "toggleSelect"],
		[e + "Select", "select"],
		[e + "UnSelect", "unselect"]
	], function(n) {
		t(n[0], function(t, r, i) {
			t = L({}, t), i.dispatchAction(L(t, {
				type: n[1],
				seriesIndex: function(t, n) {
					var r = [];
					return t.eachComponent({
						mainType: "series",
						subType: e,
						query: n
					}, function(e) {
						r.push(e.seriesIndex);
					}), r;
				}(r, t)
			}));
		});
	});
}
function EN(e, t, n, r, i) {
	var a = e + t;
	n.isSilent(a) || r.eachComponent({
		mainType: "series",
		subType: "pie"
	}, function(e) {
		for (var t = e.seriesIndex, r = e.option.selectedMap, o = i.selected, s = 0; s < o.length; s++) if (o[s].seriesIndex === t) {
			var c = e.getData(), l = nh(c, i.fromActionPayload);
			n.trigger(a, {
				type: a,
				seriesId: e.id,
				name: B(l) ? c.getName(l[0]) : c.getName(l),
				selected: H(r) ? r : L({}, r)
			});
		}
	});
}
function eP(e, t, n) {
	e.on("selectchanged", function(e) {
		var r = n.getModel();
		e.isFromClick ? (EN("map", "selectchanged", t, r, e), EN("pie", "selectchanged", t, r, e)) : e.fromAction === "select" ? (EN("map", "selected", t, r, e), EN("pie", "selected", t, r, e)) : e.fromAction === "unselect" && (EN("map", "unselected", t, r, e), EN("pie", "unselected", t, r, e));
	});
}
var tP = t((() => {
	q(), Z();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/event.js
function nP(e, t, n) {
	for (var r; e && !(t(e) && (r = e, n));) e = e.__hostTarget || e.parent;
	return r;
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/core/lifecycle.js
var rP, iP = t((() => {
	cr(), rP = new sr();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/core/impl.js
function aP(e, t) {
	oP[e] = t;
}
var oP, sP = t((() => {
	oP = {};
})), cP, lP = t((() => {
	cP = {};
}));
function uP(e) {
	return fP(e).prepare;
}
function dP(e) {
	return fP(e).fullUpdate;
}
var fP, pP = t((() => {
	Z(), fP = rh();
})), mP, hP, gP, _P = t((() => {
	mP = Math.round(Math.random() * 9), hP = typeof Object.defineProperty == "function", gP = function() {
		function e() {
			this._id = "__ec_inner_" + mP++;
		}
		return e.prototype.get = function(e) {
			return this._guard(e)[this._id];
		}, e.prototype.set = function(e, t) {
			var n = this._guard(e);
			return hP ? Object.defineProperty(n, this._id, {
				value: t,
				enumerable: !1,
				configurable: !0
			}) : n[this._id] = t, this;
		}, e.prototype.delete = function(e) {
			return this.has(e) ? (delete this._guard(e)[this._id], !0) : !1;
		}, e.prototype.has = function(e) {
			return !!this._guard(e)[this._id];
		}, e.prototype._guard = function(e) {
			if (e !== Object(e)) throw TypeError("Value of WeakMap is not a non-null object.");
			return e;
		}, e;
	}();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/symbol.js
function vP(e, t) {
	if (this.type !== "image") {
		var n = this.style;
		this.__isEmptyBrush ? (n.stroke = e, n.fill = t || Q.color.neutral00, n.lineWidth = 2) : this.shape.symbolType === "line" ? n.stroke = e : n.fill = e, this.markRedraw();
	}
}
function yP(e, t, n, r, i, a, o) {
	var s = e.indexOf("empty") === 0;
	s && (e = e.substr(5, 1).toLowerCase() + e.substr(6));
	var c = e.indexOf("image://") === 0 ? gx(e.slice(8), new Y(t, n, r, i), o ? "center" : "cover") : e.indexOf("path://") === 0 ? hx(e.slice(7), {}, new Y(t, n, r, i), o ? "center" : "cover") : new tF({ shape: {
		symbolType: e,
		x: t,
		y: n,
		width: r,
		height: i
	} });
	return c.__isEmptyBrush = s, c.setColor = vP, a && c.setColor(a), c;
}
function bP(e, t) {
	if (e != null) return B(e) || (e = [e, e]), [nm(e[0], t[0]) || 0, nm(W(e[1], e[0]), t[1]) || 0];
}
var xP, SP, CP, wP, TP, EP, eF, tF, nF = t((() => {
	q(), r7(), ga(), wd(), X(), rT(), xP = dv.extend({
		type: "triangle",
		shape: {
			cx: 0,
			cy: 0,
			width: 0,
			height: 0
		},
		buildPath: function(e, t) {
			var n = t.cx, r = t.cy, i = t.width / 2, a = t.height / 2;
			e.moveTo(n, r - a), e.lineTo(n + i, r + a), e.lineTo(n - i, r + a), e.closePath();
		}
	}), SP = dv.extend({
		type: "diamond",
		shape: {
			cx: 0,
			cy: 0,
			width: 0,
			height: 0
		},
		buildPath: function(e, t) {
			var n = t.cx, r = t.cy, i = t.width / 2, a = t.height / 2;
			e.moveTo(n, r - a), e.lineTo(n + i, r), e.lineTo(n, r + a), e.lineTo(n - i, r), e.closePath();
		}
	}), CP = dv.extend({
		type: "pin",
		shape: {
			x: 0,
			y: 0,
			width: 0,
			height: 0
		},
		buildPath: function(e, t) {
			var n = t.x, r = t.y, i = t.width / 5 * 3, a = Math.max(i, t.height), o = i / 2, s = o * o / (a - o), c = r - a + o + s, l = Math.asin(s / o), u = Math.cos(l) * o, d = Math.sin(l), f = Math.cos(l), p = o * .6, m = o * .7;
			e.moveTo(n - u, c + s), e.arc(n, c, o, Math.PI - l, Math.PI * 2 + l), e.bezierCurveTo(n + u - d * p, c + s + f * p, n, r - m, n, r), e.bezierCurveTo(n, r - m, n - u + d * p, c + s + f * p, n - u, c + s), e.closePath();
		}
	}), wP = dv.extend({
		type: "arrow",
		shape: {
			x: 0,
			y: 0,
			width: 0,
			height: 0
		},
		buildPath: function(e, t) {
			var n = t.height, r = t.width, i = t.x, a = t.y, o = r / 3 * 2;
			e.moveTo(i, a), e.lineTo(i + o, a + n), e.lineTo(i, a + n / 4 * 3), e.lineTo(i - o, a + n), e.lineTo(i, a), e.closePath();
		}
	}), TP = {
		line: xb,
		rect: ty,
		roundRect: ty,
		square: ty,
		circle: u6,
		diamond: SP,
		pin: CP,
		arrow: wP,
		triangle: xP
	}, EP = {
		line: function(e, t, n, r, i) {
			i.x1 = e, i.y1 = t + r / 2, i.x2 = e + n, i.y2 = t + r / 2;
		},
		rect: function(e, t, n, r, i) {
			i.x = e, i.y = t, i.width = n, i.height = r;
		},
		roundRect: function(e, t, n, r, i) {
			i.x = e, i.y = t, i.width = n, i.height = r, i.r = Math.min(n, r) / 4;
		},
		square: function(e, t, n, r, i) {
			var a = Math.min(n, r);
			i.x = e, i.y = t, i.width = a, i.height = a;
		},
		circle: function(e, t, n, r, i) {
			i.cx = e + n / 2, i.cy = t + r / 2, i.r = Math.min(n, r) / 2;
		},
		diamond: function(e, t, n, r, i) {
			i.cx = e + n / 2, i.cy = t + r / 2, i.width = n, i.height = r;
		},
		pin: function(e, t, n, r, i) {
			i.x = e + n / 2, i.y = t + r / 2, i.width = n, i.height = r;
		},
		arrow: function(e, t, n, r, i) {
			i.x = e + n / 2, i.y = t + r / 2, i.width = n, i.height = r;
		},
		triangle: function(e, t, n, r, i) {
			i.cx = e + n / 2, i.cy = t + r / 2, i.width = n, i.height = r;
		}
	}, eF = {}, R(TP, function(e, t) {
		eF[t] = new e();
	}), tF = dv.extend({
		type: "symbol",
		shape: {
			symbolType: "",
			x: 0,
			y: 0,
			width: 0,
			height: 0
		},
		calculateTextPosition: function(e, t, n) {
			var r = bd(e, t, n), i = this.shape;
			return i && i.symbolType === "pin" && t.position === "inside" && (r.y = n.y + n.height * .4), r;
		},
		buildPath: function(e, t, n) {
			var r = t.symbolType;
			if (r !== "none") {
				var i = eF[r];
				i || (r = "rect", i = eF[r]), EP[r](t.x, t.y, t.width, t.height, i.shape), i.buildPath(e, i.shape, n);
			}
		}
	});
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/canvas/helper.js
function rF(e) {
	return isFinite(e);
}
function iF(e, t, n) {
	var r = t.x == null ? 0 : t.x, i = t.x2 == null ? 1 : t.x2, a = t.y == null ? 0 : t.y, o = t.y2 == null ? 0 : t.y2;
	return t.global || (r = r * n.width + n.x, i = i * n.width + n.x, a = a * n.height + n.y, o = o * n.height + n.y), r = rF(r) ? r : 0, i = rF(i) ? i : 1, a = rF(a) ? a : 0, o = rF(o) ? o : 0, e.createLinearGradient(r, a, i, o);
}
function aF(e, t, n) {
	var r = n.width, i = n.height, a = Math.min(r, i), o = t.x == null ? .5 : t.x, s = t.y == null ? .5 : t.y, c = t.r == null ? .5 : t.r;
	return t.global || (o = o * r + n.x, s = s * i + n.y, c *= a), o = rF(o) ? o : .5, s = rF(s) ? s : .5, c = c >= 0 && rF(c) ? c : .5, e.createRadialGradient(o, s, 0, o, s, c);
}
function oF(e, t, n) {
	for (var r = t.type === "radial" ? aF(e, t, n) : iF(e, t, n), i = t.colorStops, a = 0; a < i.length; a++) r.addColorStop(i[a].offset, i[a].color);
	return r;
}
function sF(e, t) {
	if (e === t || !e && !t) return !1;
	if (!e || !t || e.length !== t.length) return !0;
	for (var n = 0; n < e.length; n++) if (e[n] !== t[n]) return !0;
	return !1;
}
function cF(e) {
	return parseInt(e, 10);
}
function lF(e, t, n) {
	var r = ["width", "height"][t], i = ["clientWidth", "clientHeight"][t], a = ["paddingLeft", "paddingTop"][t], o = ["paddingRight", "paddingBottom"][t];
	if (n[r] != null && n[r] !== "auto") return parseFloat(n[r]);
	var s = document.defaultView.getComputedStyle(e);
	return (e[i] || cF(s[r]) || cF(e.style[r])) - (cF(s[a]) || 0) - (cF(s[o]) || 0) || 0;
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/canvas/dashStyle.js
function uF(e, t) {
	return !e || e === "solid" || !(t > 0) ? null : e === "dashed" ? [4 * t, 2 * t] : e === "dotted" ? [t] : at(e) ? [e] : B(e) ? e : null;
}
function dF(e) {
	var t = e.style, n = t.lineDash && t.lineWidth > 0 && uF(t.lineDash, t.lineWidth), r = t.lineDashOffset;
	if (n) {
		var i = t.strokeNoScale && e.getLineScale ? e.getLineScale() : 1;
		i && i !== 1 && (n = z(n, function(e) {
			return e / i;
		}), r /= i);
	}
	return [n, r];
}
var fF = t((() => {
	q();
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/canvas/graphic.js
function pF(e) {
	var t = e.stroke;
	return !(t == null || t === "none" || !(e.lineWidth > 0));
}
function mF(e) {
	return typeof e == "string" && e !== "none";
}
function hF(e) {
	var t = e.fill;
	return t != null && t !== "none";
}
function gF(e, t) {
	if (t.fillOpacity != null && t.fillOpacity !== 1) {
		var n = e.globalAlpha;
		e.globalAlpha = t.fillOpacity * t.opacity, e.fill(), e.globalAlpha = n;
	} else e.fill();
}
function _F(e, t) {
	if (t.strokeOpacity != null && t.strokeOpacity !== 1) {
		var n = e.globalAlpha;
		e.globalAlpha = t.strokeOpacity * t.opacity, e.stroke(), e.globalAlpha = n;
	} else e.stroke();
}
function vF(e, t, n) {
	var r = Cg(t.image, t.__image, n);
	if (Tg(r)) {
		var i = e.createPattern(r, t.repeat || "repeat");
		if (typeof DOMMatrix == "function" && i && i.setTransform) {
			var a = new DOMMatrix();
			a.translateSelf(t.x || 0, t.y || 0), a.rotateSelf(0, 0, (t.rotation || 0) * hn), a.scaleSelf(t.scaleX || 1, t.scaleY || 1), i.setTransform(a);
		}
		return i;
	}
}
function yF(e, t, n, r, i) {
	var a, o = pF(n), s = hF(n), c = n.strokePercent, l = c < 1, u = !t.path;
	(!t.silent || l) && u && t.createPathProxy();
	var d = t.path || oI, f = t.__dirty;
	if (!r) {
		var p = n.fill, m = n.stroke, h = s && !!p.colorStops, g = o && !!m.colorStops, _ = s && !!p.image, v = o && !!m.image, y = void 0, b = void 0, x = void 0, S = void 0, C = void 0;
		(h || g) && (C = t.getBoundingRect()), h && (y = f ? oF(e, p, C) : t.__canvasFillGradient, t.__canvasFillGradient = y), g && (b = f ? oF(e, m, C) : t.__canvasStrokeGradient, t.__canvasStrokeGradient = b), _ && (x = f || !t.__canvasFillPattern ? vF(e, p, t) : t.__canvasFillPattern, t.__canvasFillPattern = x), v && (S = f || !t.__canvasStrokePattern ? vF(e, m, t) : t.__canvasStrokePattern, t.__canvasStrokePattern = S), h ? e.fillStyle = y : _ && (x ? e.fillStyle = x : s = !1), g ? e.strokeStyle = b : v && (S ? e.strokeStyle = S : o = !1);
	}
	var w = t.getGlobalScale();
	d.setScale(w[0], w[1], t.segmentIgnoreThreshold);
	var T, E;
	e.setLineDash && n.lineDash && (a = dF(t), T = a[0], E = a[1]);
	var D = !0;
	(u || f & 4) && (d.setDPR(e.dpr), l ? d.setContext(null) : (d.setContext(e), D = !1), d.reset(), t.buildPath(d, t.shape, r), d.toStatic(), t.pathUpdated()), D && d.rebuildPath(e, l ? c : 1), T && (e.setLineDash(T), e.lineDashOffset = E), r ? (i.batchFill = s, i.batchStroke = o) : n.strokeFirst ? (o && _F(e, n), s && gF(e, n)) : (s && gF(e, n), o && _F(e, n)), T && e.setLineDash([]);
}
function bF(e, t, n) {
	var r = t.__image = Cg(n.image, t.__image, t, t.onload);
	if (r && Tg(r)) {
		var i = n.x || 0, a = n.y || 0, o = t.getWidth(), s = t.getHeight(), c = r.width / r.height;
		if (o == null && s != null ? o = s * c : s == null && o != null ? s = o / c : o == null && s == null && (o = r.width, s = r.height), n.sWidth && n.sHeight) {
			var l = n.sx || 0, u = n.sy || 0;
			e.drawImage(r, l, u, n.sWidth, n.sHeight, i, a, o, s);
		} else if (n.sx && n.sy) {
			var l = n.sx, u = n.sy, d = o - l, f = s - u;
			e.drawImage(r, l, u, d, f, i, a, o, s);
		} else e.drawImage(r, i, a, o, s);
	}
}
function xF(e, t, n) {
	var r, i = n.text;
	if (i != null && (i += ""), i) {
		e.font = n.font || "12px sans-serif", e.textAlign = n.textAlign, e.textBaseline = n.textBaseline;
		var a = void 0, o = void 0;
		e.setLineDash && n.lineDash && (r = dF(t), a = r[0], o = r[1]), a && (e.setLineDash(a), e.lineDashOffset = o), n.strokeFirst ? (pF(n) && e.strokeText(i, n.x, n.y), hF(n) && e.fillText(i, n.x, n.y)) : (hF(n) && e.fillText(i, n.x, n.y), pF(n) && e.strokeText(i, n.x, n.y)), a && e.setLineDash([]);
	}
}
function SF(e, t, n, r, i) {
	var a = !1;
	if (!r && (n = n || {}, t === n)) return !1;
	if (r || t.opacity !== n.opacity) {
		tI(e, i), a = !0;
		var o = Math.max(Math.min(t.opacity, 1), 0);
		e.globalAlpha = isNaN(o) ? C_.opacity : o;
	}
	(r || t.blend !== n.blend) && (a || (tI(e, i), a = !0), e.globalCompositeOperation = t.blend || C_.blend);
	for (var s = 0; s < sI.length; s++) {
		var c = sI[s];
		(r || t[c] !== n[c]) && (a || (tI(e, i), a = !0), e[c] = e.dpr * (t[c] || 0));
	}
	return (r || t.shadowColor !== n.shadowColor) && (a || (tI(e, i), a = !0), e.shadowColor = t.shadowColor || C_.shadowColor), a;
}
function CF(e, t, n, r, i) {
	var a = t.style, o = r ? null : n && n.style || {};
	if (a === o) return !1;
	var s = SF(e, a, o, r, i);
	if ((r || a.fill !== o.fill) && (s || (tI(e, i), s = !0), mF(a.fill) && (e.fillStyle = a.fill)), (r || a.stroke !== o.stroke) && (s || (tI(e, i), s = !0), mF(a.stroke) && (e.strokeStyle = a.stroke)), (r || a.opacity !== o.opacity) && (s || (tI(e, i), s = !0), e.globalAlpha = a.opacity == null ? 1 : a.opacity), t.hasStroke()) {
		var c = a.lineWidth / (a.strokeNoScale && t.getLineScale ? t.getLineScale() : 1);
		e.lineWidth !== c && (s || (tI(e, i), s = !0), e.lineWidth = c);
	}
	for (var l = 0; l < cI.length; l++) {
		var u = cI[l], d = u[0];
		(r || a[d] !== o[d]) && (s || (tI(e, i), s = !0), e[d] = a[d] || u[1]);
	}
	return s;
}
function wF(e, t) {
	var n = t.transform, r = e.dpr || 1;
	n ? e.setTransform(r * n[0], r * n[1], r * n[2], r * n[3], r * n[4], r * n[5]) : e.setTransform(r, 0, 0, r, 0, 0);
}
function TF(e, t, n) {
	for (var r = !1, i = 0; i < e.length; i++) {
		var a = e[i];
		r = r || a.isZeroArea(), wF(t, a), t.beginPath(), a.buildPath(t, a.shape), t.clip();
	}
	n.allClipped = r;
}
function EF(e, t) {
	return e && t ? e[0] !== t[0] || e[1] !== t[1] || e[2] !== t[2] || e[3] !== t[3] || e[4] !== t[4] || e[5] !== t[5] : !(!e && !t);
}
function eI(e) {
	var t = hF(e), n = pF(e);
	return !(e.lineDash || !(+t ^ n) || t && typeof e.fill != "string" || n && typeof e.stroke != "string" || e.strokePercent < 1 || e.strokeOpacity < 1 || e.fillOpacity < 1);
}
function tI(e, t) {
	t.batchFill && (t.batchFill = !1, e.fill()), t.batchStroke && (t.batchStroke = !1, e.stroke());
}
function nI(e, t) {
	var n = {
		inHover: !1,
		viewWidth: 0,
		viewHeight: 0,
		beforeBrushParam: {}
	};
	rI(e, t, n), iI(e, n);
}
function rI(e, t, n) {
	var r = t.transform;
	if (!t.shouldBePainted(n.viewWidth, n.viewHeight, !1, !1)) t.__dirty &= -2, t.__isRendered = !1;
	else {
		var i = t.__clipPaths, a = n.prevElClipPaths, o = t.style, s = !1, c = !1;
		if ((!a || sF(i, a)) && (a && (tI(e, n), e.restore(), c = s = !0, n.prevElClipPaths = null, n.allClipped = !1, n.prevEl = null), i && i.length && (tI(e, n), e.save(), TF(i, e, n), s = !0, n.prevElClipPaths = i)), n.allClipped) t.__dirty &= -2, t.__isRendered = !1;
		else {
			t.beforeBrush && t.beforeBrush(n.beforeBrushParam), t.innerBeforeBrush();
			var l = n.prevEl;
			l || (c = s = !0);
			var u = t instanceof dv && t.autoBatch && eI(o);
			s || EF(r, l.transform) ? (tI(e, n), wF(e, t)) : u || tI(e, n), t instanceof dv ? (n.lastDrawType !== lI && (c = !0, n.lastDrawType = lI), CF(e, t, l, c, n), u && (n.batchFill || n.batchStroke) || e.beginPath(), yF(e, t, o, u, n)) : t instanceof mv ? (n.lastDrawType !== dI && (c = !0, n.lastDrawType = dI), CF(e, t, l, c, n), xF(e, t, o)) : t instanceof vv ? (n.lastDrawType !== uI && (c = !0, n.lastDrawType = uI), function(e, t, n, r, i) {
				return SF(e, t.style, n && n.style, r, i);
			}(e, t, l, c, n), bF(e, t, o)) : t.getTemporalDisplayables && (n.lastDrawType !== fI && (c = !0, n.lastDrawType = fI), aI(e, t, n)), t.innerAfterBrush(), t.afterBrush && (u && tI(e, n), t.afterBrush()), n.prevEl = t, t.__dirty = 0, t.__isRendered = !0;
		}
	}
}
function iI(e, t) {
	tI(e, t), t.prevElClipPaths && e.restore();
}
function aI(e, t, n) {
	var r = t.getDisplayables(), i = t.getTemporalDisplayables();
	e.save();
	for (var a = {
		prevElClipPaths: null,
		prevEl: null,
		allClipped: !1,
		viewWidth: n.viewWidth,
		viewHeight: n.viewHeight,
		inHover: n.inHover,
		beforeBrushParam: {}
	}, o = t.getCursor(), s = r.length; o < s; o++) {
		var c = r[o];
		c.beforeBrush && c.beforeBrush(n.beforeBrushParam), c.innerBeforeBrush(), rI(e, c, a), c.innerAfterBrush(), c.afterBrush && c.afterBrush(), a.prevEl = c;
	}
	iI(e, a);
	for (var l = 0, u = i.length; l < u; l++) {
		var c = i[l];
		c.beforeBrush && c.beforeBrush(n.beforeBrushParam), c.innerBeforeBrush(), rI(e, c, a), c.innerAfterBrush(), c.afterBrush && c.afterBrush(), a.prevEl = c;
	}
	iI(e, a), t.clearTemporalDisplayables(), t.notClear = !0, e.restore();
}
var oI, sI, cI, lI, uI, dI, fI, pI = t((() => {
	r1(), d0(), e_(), fv(), yv(), hv(), q(), fF(), po(), he(), oI = new u0(!0), sI = [
		"shadowBlur",
		"shadowOffsetX",
		"shadowOffsetY"
	], cI = [
		["lineCap", "butt"],
		["lineJoin", "miter"],
		["miterLimit", 10]
	], lI = 1, uI = 2, dI = 3, fI = 4;
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/decal.js
function mI(e, t) {
	if (e === "none") return null;
	var n = t.getDevicePixelRatio(), r = t.getZr(), i = r.painter.type === "svg";
	e.dirty && yI.delete(e);
	var a = yI.get(e);
	if (a) return a;
	var o = be(e, {
		symbol: "rect",
		symbolSize: 1,
		symbolKeepAspect: !0,
		color: "rgba(0, 0, 0, 0.2)",
		backgroundColor: null,
		dashArrayX: 5,
		dashArrayY: 5,
		rotation: 0,
		maxTileWidth: 512,
		maxTileHeight: 512
	});
	o.backgroundColor === "none" && (o.backgroundColor = null);
	var s = { repeat: "repeat" };
	return function(e) {
		for (var t = [n], a = !0, s = 0; s < xI.length; ++s) {
			var c = o[xI[s]];
			if (c != null && !B(c) && !H(c) && !at(c) && typeof c != "boolean") {
				a = !1;
				break;
			}
			t.push(c);
		}
		var l;
		if (a) {
			l = t.join(",") + (i ? "-svg" : "");
			var u = bI.get(l);
			u && (i ? e.svgElement = u : e.image = u);
		}
		var d = gI(o.dashArrayX), f = _I(o.dashArrayY), p = hI(o.symbol), m = function(e) {
			return z(e, function(e) {
				return vI(e);
			});
		}(d), h = vI(f), g = !i && me.createCanvas(), _ = i && {
			tag: "g",
			attrs: {},
			key: "dcl",
			children: []
		}, v = function() {
			for (var e = 1, t = 0, n = m.length; t < n; ++t) e = mp(e, m[t]);
			for (var r = 1, t = 0, n = p.length; t < n; ++t) r = mp(r, p[t].length);
			e *= r;
			var i = h * m.length * p.length;
			return {
				width: Math.max(1, Math.min(e, o.maxTileWidth)),
				height: Math.max(1, Math.min(i, o.maxTileHeight))
			};
		}(), y;
		g && (g.width = v.width * n, g.height = v.height * n, y = g.getContext("2d")), function() {
			y && (y.clearRect(0, 0, g.width, g.height), o.backgroundColor && (y.fillStyle = o.backgroundColor, y.fillRect(0, 0, g.width, g.height)));
			for (var e = 0, t = 0; t < f.length; ++t) e += f[t];
			if (e <= 0) return;
			for (var a = -h, s = 0, c = 0, l = 0; a < v.height;) {
				if (s % 2 == 0) {
					for (var u = c / 2 % p.length, m = 0, b = 0, x = 0; m < v.width * 2;) {
						for (var S = 0, t = 0; t < d[l].length; ++t) S += d[l][t];
						if (S <= 0) break;
						if (b % 2 == 0) {
							var C = (1 - o.symbolSize) * .5, w = m + d[l][b] * C, T = a + f[s] * C, E = d[l][b] * o.symbolSize, D = f[s] * o.symbolSize, O = x / 2 % p[u].length;
							k(w, T, E, D, p[u][O]);
						}
						m += d[l][b], ++x, ++b === d[l].length && (b = 0);
					}
					++l === d.length && (l = 0);
				}
				a += f[s], ++c, ++s === f.length && (s = 0);
			}
			function k(e, t, a, s, c) {
				var l = i ? 1 : n, u = yP(c, e * l, t * l, a * l, s * l, o.color, o.symbolKeepAspect);
				if (i) {
					var d = r.painter.renderOneToVNode(u);
					d && _.children.push(d);
				} else nI(y, u);
			}
		}(), a && bI.put(l, g || _), e.image = g, e.svgElement = _, e.svgWidth = v.width, e.svgHeight = v.height;
	}(s), s.rotation = o.rotation, s.scaleX = s.scaleY = i ? 1 : 1 / n, yI.set(e, s), e.dirty = !1, s;
}
function hI(e) {
	if (!e || e.length === 0) return [["rect"]];
	if (H(e)) return [[e]];
	for (var t = !0, n = 0; n < e.length; ++n) if (!H(e[n])) {
		t = !1;
		break;
	}
	if (t) return hI([e]);
	for (var r = [], n = 0; n < e.length; ++n) H(e[n]) ? r.push([e[n]]) : r.push(e[n]);
	return r;
}
function gI(e) {
	if (!e || e.length === 0) return [[0, 0]];
	if (at(e)) {
		var t = Math.ceil(e);
		return [[t, t]];
	}
	for (var n = !0, r = 0; r < e.length; ++r) if (!at(e[r])) {
		n = !1;
		break;
	}
	if (n) return gI([e]);
	for (var i = [], r = 0; r < e.length; ++r) if (at(e[r])) {
		var t = Math.ceil(e[r]);
		i.push([t, t]);
	} else {
		var t = z(e[r], function(e) {
			return Math.ceil(e);
		});
		t.length % 2 == 1 ? i.push(t.concat(t)) : i.push(t);
	}
	return i;
}
function _I(e) {
	if (!e || typeof e == "object" && e.length === 0) return [0, 0];
	if (at(e)) {
		var t = Math.ceil(e);
		return [t, t];
	}
	var n = z(e, function(e) {
		return Math.ceil(e);
	});
	return e.length % 2 ? n.concat(n) : n;
}
function vI(e) {
	for (var t = 0, n = 0; n < e.length; ++n) t += e[n];
	return e.length % 2 == 1 ? t * 2 : t;
}
var yI, bI, xI, SI = t((() => {
	_P(), rc(), q(), X(), nF(), pI(), he(), yI = new gP(), bI = new nc(100), xI = [
		"symbol",
		"symbolSize",
		"symbolKeepAspect",
		"color",
		"backgroundColor",
		"dashArrayX",
		"dashArrayY",
		"maxTileWidth",
		"maxTileHeight"
	];
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/visual/decal.js
function CI(e, t) {
	e.eachRawSeries(function(n) {
		if (!e.isSeriesFiltered(n)) {
			var r = n.getData();
			r.hasItemVisual() && r.each(function(e) {
				var n = r.getItemVisual(e, "decal");
				if (n) {
					var i = r.ensureUniqueItemVisual(e, "style");
					i.decal = mI(n, t);
				}
			});
			var i = r.getVisual("decal");
			if (i) {
				var a = r.getVisual("style");
				a.decal = mI(i, t);
			}
		}
	});
}
var wI, TI = t((() => {
	SI(), Z(), wI = wh(CI);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/core/echarts.js
function EI(e) {
	return function() {
		var t = [...arguments];
		if (this.isDisposed()) this.id;
		else return tL(this, e, t);
	};
}
function eL(e) {
	return function() {
		var t = [...arguments];
		return tL(this, e, t);
	};
}
function tL(e, t, n) {
	return n[0] = n[0] && n[0].toLowerCase(), sr.prototype[t].apply(e, n);
}
function nL(e, t, n) {
	var r = !(n && n.ssr);
	if (r) {
		var i = function(e) {
			return Sz[function(e, t) {
				return e.getAttribute ? e.getAttribute(t) : e[t];
			}(e, Tz)];
		}(e);
		if (i) return i;
	}
	var a = new dz(e, t, n);
	return a.id = "ec_" + wz++, Sz[a.id] = a, r && ch(e, Tz, a.id), sz(a), rP.trigger("afterinit", a), a;
}
function rL(e, t) {
	bz[e] = t;
}
function iL(e) {
	xe(vz, e) < 0 && vz.push(e);
}
function aL(e, t) {
	pL(_z, e, t, SL);
}
function oL(e) {
	cL("afterinit", e);
}
function sL(e) {
	cL("afterupdate", e);
}
function cL(e, t) {
	rP.on(e, t);
}
function lL(e, t, n) {
	var r, i, a, o, s;
	V(t) && (n = t, t = ""), U(e) ? (r = e.type, i = e.event, o = e.update, s = e.publishNonRefinedEvent, n || (n = e.action), a = e.refineEvent) : (r = e, i = t);
	function c(e) {
		return e.toLowerCase();
	}
	i = c(i || r);
	var l = a ? c(r) : i;
	mz[r] || (ht(fR.test(r) && fR.test(i)), a && ht(i !== r), mz[r] = {
		actionType: r,
		refinedEventType: i,
		nonRefinedEventType: l,
		update: o,
		action: n,
		refineEvent: a
	}, gz[i] = 1, a && s && (gz[l] = 1), hz[l] = r);
}
function uL(e, t) {
	ow.register(e, t);
}
function dL(e, t) {
	pL(yz, e, t, wL, "layout", !0);
}
function fL(e, t) {
	pL(yz, e, t, eR, "visual", !0);
}
function pL(e, t, n, r, i, a) {
	if ((V(t) || U(t)) && (n = t, t = r), !(xe(Ez, n) >= 0)) {
		Ez.push(n);
		var o = aN.wrapStageHandler(n, i);
		o.__prio = t, o.__raw = n, e.push(o);
	}
}
function mL(e, t) {
	xz[e] = t;
}
function hL(e, t, n) {
	var r = oP.registerMap;
	r && r(e, t, n);
}
function gL(e, t, n, r) {
	return { eventContent: {
		selected: g4(n),
		isFromClick: t.isFromClick || !1
	} };
}
var _L, vL, yL, bL, xL, SL, CL, wL, TL, EL, eR, tR, nR, rR, iR, aR, oR, sR, cR, lR, uR, dR, fR, pR, mR, hR, gR, _R, vR, yR, bR, xR, SR, CR, wR, TR, ER, ez, tz, nz, rz, iz, az, oz, sz, cz, lz, uz, dz, fz, pz, mz, hz, gz, _z, vz, yz, bz, xz, Sz, Cz, wz, Tz, Ez, eB, tB = t((() => {
	M(), Sf(), q(), ce(), fo(), cr(), pE(), s2(), cw(), vE(), mD(), vD(), hj(), _j(), tM(), r7(), Sy(), f3(), Z(), cM(), vM(), xM(), uN(), hN(), hg(), _N(), i2(), SN(), dm(), tP(), xk(), tS(), iP(), he(), sP(), pP(), lT(), TI(), _L = 1, vL = 800, yL = 900, bL = 920, xL = 1e3, SL = 2e3, CL = 5e3, wL = 1e3, TL = 1100, EL = 2e3, eR = 3e3, tR = 4e3, nR = 4500, rR = 4600, iR = 5e3, aR = 6e3, oR = 7e3, sR = {
		PROCESSOR: {
			SERIES_FILTER: vL,
			AXIS_STATISTICS: bL,
			FILTER: xL,
			STATISTIC: CL,
			STATISTICS: CL
		},
		VISUAL: {
			LAYOUT: wL,
			PROGRESSIVE_LAYOUT: TL,
			GLOBAL: EL,
			CHART: eR,
			POST_CHART_LAYOUT: rR,
			COMPONENT: tR,
			BRUSH: iR,
			CHART_ITEM: nR,
			ARIA: aR,
			DECAL: oR
		}
	}, cR = "__flagInMainProcess", lR = "__mainProcessVersion", uR = "__pendingUpdate", dR = "__needsUpdateStatus", fR = /^[a-zA-Z0-9_]+$/, pR = "__connectUpdateStatus", mR = 0, hR = 1, gR = 2, _R = function(e) {
		j(t, e);
		function t() {
			return e !== null && e.apply(this, arguments) || this;
		}
		return t;
	}(sr), vR = _R.prototype, vR.on = eL("on"), vR.off = eL("off"), dz = function(e) {
		j(t, e);
		function t(t, n, r) {
			var i = e.call(this, new gN()) || this;
			i._chartsViews = [], i._chartsMap = {}, i._componentsViews = [], i._componentsMap = {}, i._pendingActions = [], r = r || {}, i.__v_skip = !0, i._dom = t, i[lR] = 1, r.ssr;
			var a = i._zr = vf(t, {
				renderer: r.renderer || "canvas",
				devicePixelRatio: r.devicePixelRatio,
				width: r.width,
				height: r.height,
				ssr: r.ssr,
				useDirtyRect: W(r.useDirtyRect, !1),
				useCoarsePointer: W(r.useCoarsePointer, "auto"),
				pointerSize: r.pointerSize
			});
			i._ssr = r.ssr, i._throttledZrFlush = nM(K(a.flush, a), 17), i._updateTheme(n), i._locale = x9(r.locale || eS), i._coordSysMgr = new ow();
			var o = i._api = oz(i);
			function s(e, t) {
				return e.__prio - t.__prio;
			}
			return co(yz, s), co(_z, s), i._scheduler = new aN(i, o, _z, yz), i._messageCenter = new _R(), i._initEvents(), i.resize = K(i.resize, i), a.animation.on("frame", i._onframe, i), tz(a, i), nz(a, i), _t(i), i;
		}
		return t.prototype._onframe = function() {
			if (!this._disposed) {
				var e = this._scheduler, t = this._model, n = this._api;
				if (lz(this), this[uR]) {
					var r = this[uR].silent;
					this[cR] = !0, uz(this);
					try {
						yR(this), SR.update.call(this, null, this[uR].updateParams);
					} catch (e) {
						throw this[cR] = !1, this[uR] = null, e;
					}
					this._zr.flush(), this[cR] = !1, this[uR] = null, ER.call(this, r), ez.call(this, r);
				} else if (e.unfinished) {
					var i = _L;
					do {
						e.unfinished = !1;
						var a = me.getTime();
						e.performSeriesTasks(t), e.performDataProcessorTasks(t), wR(this, t), e.performVisualTasks(t), az(this, this._model, n, "remain", {}), i -= me.getTime() - a;
					} while (i > 0 && e.unfinished);
					e.unfinished || this._zr.flush();
				}
			}
		}, t.prototype.getDom = function() {
			return this._dom;
		}, t.prototype.getId = function() {
			return this.id;
		}, t.prototype.getZr = function() {
			return this._zr;
		}, t.prototype.isSSR = function() {
			return this._ssr;
		}, t.prototype.setOption = function(e, t, n) {
			if (!this[cR]) {
				if (this._disposed) this.id;
				else {
					var r, i, a;
					if (U(t) && (n = t.lazyUpdate, r = t.silent, i = t.replaceMerge, a = t.transition, t = t.notMerge), this[cR] = !0, uz(this), !this._model || t) {
						var o = new _E(this._api), s = this._theme, c = this._model = new fE();
						c.scheduler = this._scheduler, c.ssr = this._ssr, c.init(null, null, null, s, this._locale, o);
					}
					this._model.setOption(e, { replaceMerge: i }, vz);
					var l = {
						seriesTransition: a,
						optionChanged: !0
					};
					if (n) this[uR] = {
						silent: r,
						updateParams: l
					}, this[cR] = !1, this.getZr().wakeUp();
					else {
						try {
							yR(this), SR.update.call(this, null, l);
						} catch (e) {
							throw this[uR] = null, this[cR] = !1, e;
						}
						this._ssr || this._zr.flush(), this[uR] = null, this[cR] = !1, ER.call(this, r), ez.call(this, r);
					}
				}
			}
		}, t.prototype.setTheme = function(e, t) {
			if (!this[cR]) {
				if (this._disposed) this.id;
				else {
					var n = this._model;
					if (n) {
						var r = t && t.silent, i = null;
						this[uR] && (r ?? (r = this[uR].silent), i = this[uR].updateParams, this[uR] = null), this[cR] = !0, uz(this);
						try {
							this._updateTheme(e), n.setTheme(this._theme), yR(this), SR.update.call(this, { type: "setTheme" }, i);
						} catch (e) {
							throw this[cR] = !1, e;
						}
						this[cR] = !1, ER.call(this, r), ez.call(this, r);
					}
				}
			}
		}, t.prototype._updateTheme = function(e) {
			H(e) && (e = bz[e]), e && ((e = I(e)) && uD(e, !0), this._theme = e);
		}, t.prototype.getModel = function() {
			return this._model;
		}, t.prototype.getOption = function() {
			return this._model && this._model.getOption();
		}, t.prototype.getWidth = function() {
			return this._zr.getWidth();
		}, t.prototype.getHeight = function() {
			return this._zr.getHeight();
		}, t.prototype.getDevicePixelRatio = function() {
			return this._zr.painter.dpr || N.hasGlobalWindow && window.devicePixelRatio || 1;
		}, t.prototype.getRenderedCanvas = function(e) {
			return this.renderToCanvas(e);
		}, t.prototype.renderToCanvas = function(e) {
			return e = e || {}, this._zr.painter.getRenderedCanvas({
				backgroundColor: e.backgroundColor || this._model.get("backgroundColor"),
				pixelRatio: e.pixelRatio || this.getDevicePixelRatio()
			});
		}, t.prototype.renderToSVGString = function(e) {
			return e = e || {}, this._zr.painter.renderToString({ useViewBox: e.useViewBox });
		}, t.prototype.getSvgDataURL = function() {
			var e = this._zr;
			return R(e.storage.getDisplayList(), function(e) {
				e.stopAnimation(null, !0);
			}), e.painter.toDataURL();
		}, t.prototype.getDataURL = function(e) {
			if (this._disposed) this.id;
			else {
				e = e || {};
				var t = e.excludeComponents, n = this._model, r = [], i = this;
				R(t, function(e) {
					n.eachComponent({ mainType: e }, function(e) {
						var t = i._componentsMap[e.__viewId];
						t.group.ignore || (r.push(t), t.group.ignore = !0);
					});
				});
				var a = this._zr.painter.getType() === "svg" ? this.getSvgDataURL() : this.renderToCanvas(e).toDataURL("image/" + (e && e.type || "png"));
				return R(r, function(e) {
					e.group.ignore = !1;
				}), a;
			}
		}, t.prototype.getConnectedDataURL = function(e) {
			if (this._disposed) this.id;
			else {
				var t = e.type === "svg", n = this.group, r = Math.min, i = Math.max, a = 1e400;
				if (Cz[n]) {
					var o = a, s = a, c = -a, l = -a, u = [], d = e && e.pixelRatio || this.getDevicePixelRatio();
					R(Sz, function(a, d) {
						if (a.group === n) {
							var f = t ? a.getZr().painter.getSvgDom().innerHTML : a.renderToCanvas(I(e)), p = a.getDom().getBoundingClientRect();
							o = r(p.left, o), s = r(p.top, s), c = i(p.right, c), l = i(p.bottom, l), u.push({
								dom: f,
								left: p.left,
								top: p.top
							});
						}
					}), o *= d, s *= d, c *= d, l *= d;
					var f = c - o, p = l - s, m = me.createCanvas(), h = vf(m, { renderer: t ? "svg" : "canvas" });
					if (h.resize({
						width: f,
						height: p
					}), t) {
						var g = "";
						return R(u, function(e) {
							var t = e.left - o, n = e.top - s;
							g += "<g transform=\"translate(" + t + "," + n + ")\">" + e.dom + "</g>";
						}), h.painter.getSvgRoot().innerHTML = g, e.connectedBackgroundColor && h.painter.setBackgroundColor(e.connectedBackgroundColor), h.refreshImmediately(), h.painter.toDataURL();
					}
					return e.connectedBackgroundColor && h.add(new ty({
						shape: {
							x: 0,
							y: 0,
							width: f,
							height: p
						},
						style: { fill: e.connectedBackgroundColor }
					})), R(u, function(e) {
						var t = new vv({ style: {
							x: e.left * d - o,
							y: e.top * d - s,
							image: e.dom
						} });
						h.add(t);
					}), h.refreshImmediately(), m.toDataURL("image/" + (e && e.type || "png"));
				}
				return this.getDataURL(e);
			}
		}, t.prototype.convertToPixel = function(e, t, n) {
			return CR(this, "convertToPixel", e, t, n);
		}, t.prototype.convertToLayout = function(e, t, n) {
			return CR(this, "convertToLayout", e, t, n);
		}, t.prototype.convertFromPixel = function(e, t, n) {
			return CR(this, "convertFromPixel", e, t, n);
		}, t.prototype.containPixel = function(e, t) {
			if (this._disposed) this.id;
			else {
				var n = this._model, r;
				return R(ih(n, e), function(e, n) {
					n.indexOf("Models") >= 0 && R(e, function(e) {
						var i = e.coordinateSystem;
						if (i && i.containPoint) r = r || !!i.containPoint(t);
						else if (n === "seriesModels") {
							var a = this._chartsMap[e.__viewId];
							a && a.containPoint && (r = r || a.containPoint(t, e));
						}
					}, this);
				}, this), !!r;
			}
		}, t.prototype.getVisual = function(e, t) {
			var n = ih(this._model, e, { defaultMainType: "series" }), r = n.seriesModel.getData(), i = n.hasOwnProperty("dataIndexInside") ? n.dataIndexInside : n.hasOwnProperty("dataIndex") ? r.indexOfRawIndex(n.dataIndex) : null;
			return i == null ? wN(r, t) : CN(r, i, t);
		}, t.prototype.getViewOfComponentModel = function(e) {
			return this._componentsMap[e.__viewId];
		}, t.prototype.getViewOfSeriesModel = function(e) {
			return this._chartsMap[e.__viewId];
		}, t.prototype._initEvents = function() {
			var e = this;
			R(pz, function(t) {
				var n = function(n) {
					var r = e.getModel(), i = n.target, a;
					if (t === "globalout" ? a = {} : i && nP(i, function(e) {
						var t = by(e);
						if (t && t.dataIndex != null) {
							var n = t.dataModel || r.getSeriesByIndex(t.seriesIndex);
							return a = n && n.getDataParams(t.dataIndex, t.dataType, i) || {}, !0;
						}
						if (t.eventData) return a = L({}, t.eventData), !0;
					}, !0), a) {
						var o = a.componentType, s = a.componentIndex;
						(o === "markLine" || o === "markPoint" || o === "markArea") && (o = "series", s = a.seriesIndex);
						var c = o && s != null && r.getComponent(o, s), l = c && e[c.mainType === "series" ? "_chartsMap" : "_componentsMap"][c.__viewId];
						a.event = n, a.type = t, e._$eventProcessor.eventInfo = {
							targetEl: i,
							packedEvent: a,
							model: c,
							view: l
						}, e.trigger(t, a);
					}
				};
				n.zrEventfulCallAtLast = !0, e._zr.on(t, n, e);
			});
			var t = this._messageCenter;
			R(gz, function(n, r) {
				t.on(r, function(t) {
					e.trigger(r, t);
				});
			}), eP(t, this, this._api);
		}, t.prototype.isDisposed = function() {
			return this._disposed;
		}, t.prototype.clear = function() {
			this._disposed ? this.id : this.setOption({ series: [] }, !0);
		}, t.prototype.dispose = function() {
			if (this._disposed) this.id;
			else {
				this._disposed = !0, this.getDom() && ch(this.getDom(), Tz, "");
				var e = this, t = e._api, n = e._model;
				R(e._componentsViews, function(e) {
					e.dispose(n, t);
				}), R(e._chartsViews, function(e) {
					e.dispose(n, t);
				}), e._zr.dispose(), e._dom = e._model = e._chartsMap = e._componentsMap = e._chartsViews = e._componentsViews = e._scheduler = e._api = e._zr = e._throttledZrFlush = e._theme = e._coordSysMgr = e._messageCenter = null, delete Sz[e.id];
			}
		}, t.prototype.resize = function(e) {
			if (!this[cR]) {
				if (this._disposed) this.id;
				else {
					this._zr.resize(e);
					var t = this._model;
					if (this._loadingFX && this._loadingFX.resize(), t) {
						var n = t.resetOption("media"), r = e && e.silent;
						this[uR] && (r ?? (r = this[uR].silent), n = !0, this[uR] = null), this[cR] = !0, uz(this);
						try {
							n && yR(this), SR.update.call(this, {
								type: "resize",
								animation: L({ duration: 0 }, e && e.animation)
							});
						} catch (e) {
							throw this[cR] = !1, e;
						}
						this[cR] = !1, ER.call(this, r), ez.call(this, r);
					}
				}
			}
		}, t.prototype.showLoading = function(e, t) {
			if (this._disposed) this.id;
			else if (U(e) && (t = e, e = ""), e = e || "default", this.hideLoading(), xz[e]) {
				var n = xz[e](this._api, t), r = this._zr;
				this._loadingFX = n, r.add(n);
			}
		}, t.prototype.hideLoading = function() {
			this._disposed ? this.id : (this._loadingFX && this._zr.remove(this._loadingFX), this._loadingFX = null);
		}, t.prototype.makeActionFromEvent = function(e) {
			var t = L({}, e);
			return t.type = hz[e.type], t;
		}, t.prototype.dispatchAction = function(e, t) {
			if (this._disposed) this.id;
			else if (U(t) || (t = { silent: !!t }), mz[e.type] && this._model) {
				if (this[cR]) this._pendingActions.push(e);
				else {
					var n = t.silent;
					TR.call(this, e, n);
					var r = t.flush;
					r ? this._zr.flush() : r !== !1 && N.browser.weChat && this._throttledZrFlush(), ER.call(this, n), ez.call(this, n);
				}
			}
		}, t.prototype.updateLabelLayout = function() {
			rP.trigger("series:layoutlabels", this._model, this._api, { updatedSeries: [] });
		}, t.prototype.appendData = function(e) {
			if (this._disposed) this.id;
			else {
				var t = e.seriesIndex;
				this.getModel().getSeriesByIndex(t).appendData(e), this._scheduler.unfinished = !0, this.getZr().wakeUp();
			}
		}, t.internalField = function() {
			yR = function(e) {
				{
					let t = e._model;
					fP(t).prepare = {};
				}
				var t = e._scheduler;
				t.restorePipelines(e._zr, e._model), t.prepareStageTasks(), bR(e, !0), bR(e, !1), t.plan();
			}, bR = function(e, t) {
				for (var n = e._model, r = e._scheduler, i = t ? e._componentsViews : e._chartsViews, a = t ? e._componentsMap : e._chartsMap, o = e._zr, s = e._api, c = 0; c < i.length; c++) i[c].__alive = !1;
				t ? n.eachComponent(function(e, t) {
					e !== "series" && l(t);
				}) : n.eachSeries(l);
				function l(e) {
					var c = e.__requireNewView;
					e.__requireNewView = !1;
					var l = "_ec_" + e.id + "_" + e.type, u = !c && a[l];
					if (!u) {
						var d = ag(e.type);
						(u = new (t ? gj.getClass(d.main, d.sub) : Ej.getClass(d.sub))()).init(n, s), a[l] = u, i.push(u), o.add(u.group);
					}
					e.__viewId = u.__id = l, u.__alive = !0, u.__model = e, u.group.__ecComponentInfo = {
						mainType: e.mainType,
						index: e.componentIndex
					}, !t && r.prepareView(u, e, n, s);
				}
				for (var c = 0; c < i.length;) {
					var u = i[c];
					u.__alive ? c++ : (!t && u.renderTask.dispose(), o.remove(u.group), u.dispose(n, s), i.splice(c, 1), a[u.__id] === u && delete a[u.__id], u.__id = u.group.__ecComponentInfo = null);
				}
			}, xR = function(e, t, n, r, i) {
				var a = e._model;
				if (a.setUpdatePayload(n), !r) {
					R([].concat(e._componentsViews).concat(e._chartsViews), l);
					return;
				}
				var o = sh(n, r, i), s = n.excludeSeriesId, c;
				s != null && (c = G(), R(pm(s), function(e) {
					var t = Tm(e, null);
					t != null && c.set(t, !0);
				})), a && a.eachComponent(o, function(t) {
					if (!(c && c.get(t.id) != null)) {
						if (C4(n)) {
							if (t instanceof mj) n.type === "highlight" && !n.notBlur && !t.get(["emphasis", "disabled"]) && u4(t, n, e._api);
							else {
								var r = d4(t.mainType, t.componentIndex, n.name, e._api), i = r.focusSelf, a = r.dispatchers;
								n.type === "highlight" && i && !n.notBlur && l4(t.mainType, t.componentIndex, e._api), a && R(a, function(e) {
									n.type === "highlight" ? e4(e) : t4(e);
								});
							}
						} else S4(n) && t instanceof mj && (m4(t, n, e._api), h4(t), cz(e));
					}
				}, e), a && a.eachComponent(o, function(t) {
					c && c.get(t.id) != null || l(e[r === "series" ? "_chartsMap" : "_componentsMap"][t.__viewId]);
				}, e);
				function l(r) {
					r && r.__alive && r[t] && r[t](r.__model, a, e._api, n);
				}
			}, SR = {
				prepareAndUpdate: function(e) {
					yR(this), SR.update.call(this, e, e && { optionChanged: e.newOption != null });
				},
				update: function(t, n) {
					var r = this._model, i = this._api, a = this._zr, o = this._coordSysMgr, s = this._scheduler;
					if (r) {
						(function(e) {
							fP(e).fullUpdate = {};
						})(r), r.setUpdatePayload(t), s.restoreData(r, t), s.performSeriesTasks(r), o.create(r, i), rP.trigger("coordsys:aftercreate", r, i), s.performDataProcessorTasks(r, t), wR(this, r), o.update(r, i), e(r), s.performVisualTasks(r, t);
						var c = r.get("backgroundColor") || "transparent";
						a.setBackgroundColor(c);
						var l = r.get("darkMode");
						l != null && l !== "auto" && a.setDarkMode(l), rz(this, r, i, t, n), rP.trigger("afterupdate", r, i);
					}
				},
				updateTransform: function(e) {
					var t = this, n = t._model, r = t._api;
					if (n) {
						n.setUpdatePayload(e);
						var i = [];
						n.eachComponent(function(a, o) {
							if (a !== "series") {
								var s = t.getViewOfComponentModel(o);
								if (s && s.__alive) {
									if (s.updateTransform) {
										var c = s.updateTransform(o, n, r, e);
										c && c.update && i.push(s);
									} else i.push(s);
								}
							}
						});
						var a = G();
						n.eachSeries(function(i) {
							var o = t._chartsMap[i.__viewId], s = i.pipelineContext;
							if (o.updateTransform && !s.progressiveRender) {
								var c = o.updateTransform(i, n, r, e);
								c && c.update && a.set(i.uid, 1);
							} else a.set(i.uid, 1);
						}), t._scheduler.performVisualTasks(n, e, {
							setDirty: !0,
							dirtyMap: a
						}), az(t, n, r, e, {}, a), rP.trigger("afterupdate", n, r);
					}
				},
				updateView: function(t) {
					var n = this._model;
					n && (n.setUpdatePayload(t), Ej.markUpdateMethod(t, "updateView"), e(n), this._scheduler.performVisualTasks(n, t, { setDirty: !0 }), rz(this, n, this._api, t, {}), rP.trigger("afterupdate", n, this._api));
				},
				updateVisual: function(t) {
					var n = this, r = this._model;
					r && (r.setUpdatePayload(t), r.eachSeries(function(e) {
						e.getData().clearAllVisual();
					}), Ej.markUpdateMethod(t, "updateVisual"), e(r), this._scheduler.performVisualTasks(r, t, {
						visualType: "visual",
						setDirty: !0
					}), r.eachComponent(function(e, i) {
						if (e !== "series") {
							var a = n.getViewOfComponentModel(i);
							a && a.__alive && a.updateVisual(i, r, n._api, t);
						}
					}), r.eachSeries(function(e) {
						n._chartsMap[e.__viewId].updateVisual(e, r, n._api, t);
					}), rP.trigger("afterupdate", r, this._api));
				},
				updateLayout: function(e) {
					SR.update.call(this, e);
				}
			}, CR = function(e, t, n, r, i) {
				if (e._disposed) e.id;
				else for (var a = e._model, o = e._coordSysMgr.getCoordinateSystems(), s, c = ih(a, n), l = 0; l < o.length; l++) {
					var u = o[l];
					if (u[t] && (s = u[t](a, c, r, i)) != null) return s;
				}
			}, wR = function(e, t) {
				var n = e._chartsMap, r = e._scheduler;
				t.eachSeries(function(e) {
					r.updateStreamModes(e, n[e.__viewId]);
				});
			}, TR = function(e, t) {
				var n = this, r = this.getModel(), i = e.type, a = e.escapeConnect, o = mz[i], s = (o.update || "update").split(":"), c = s.pop(), l = s[0] != null && ag(s[0]);
				this[cR] = !0, uz(this);
				var u = [e], d = !1;
				e.batch && (d = !0, u = z(e.batch, function(t) {
					return t = be(L({}, t), e), t.batch = null, t;
				}));
				var f = [], p, m = [], h = o.nonRefinedEventType, g = S4(e), _ = C4(e);
				if (_ && s4(this._api), R(u, function(t) {
					var i = o.action(t, r, n._api);
					if (o.refineEvent ? m.push(i) : p = i, p = p || L({}, t), p.type = h, f.push(p), _) {
						var a = ah(e), s = a.queryOptionMap, u = a.mainTypeSpecified ? s.keys()[0] : "series";
						xR(n, c, t, u), cz(n);
					} else g ? (xR(n, c, t, "series"), cz(n)) : l && xR(n, c, t, l.main, l.sub);
				}), c !== "none" && !_ && !g && !l) try {
					this[uR] ? (yR(this), SR.update.call(this, e), this[uR] = null) : SR[c].call(this, e);
				} catch (e) {
					throw this[cR] = !1, e;
				}
				if (p = d ? {
					type: h,
					escapeConnect: a,
					batch: f
				} : f[0], this[cR] = !1, !t) {
					var v = void 0;
					if (o.refineEvent) {
						var y = o.refineEvent(m, e, r, this._api).eventContent;
						ht(U(y)), v = be({ type: o.refinedEventType }, y), v.fromAction = e.type, v.fromActionPayload = e, v.escapeConnect = !0;
					}
					var b = this._messageCenter;
					b.trigger(p.type, p), v && b.trigger(v.type, v);
				}
			}, ER = function(e) {
				for (var t = this._pendingActions; t.length;) {
					var n = t.shift();
					TR.call(this, n, e);
				}
			}, ez = function(e) {
				!e && this.trigger("updated");
			}, tz = function(e, t) {
				e.on("rendered", function(n) {
					t.trigger("rendered", n), e.animation.isFinished() && !t[uR] && !t._scheduler.unfinished && !t._pendingActions.length ? t.trigger("finished") : e.refresh();
				});
			}, nz = function(e, t) {
				e.on("mouseover", function(e) {
					var n = nP(e.target, x4);
					n && (f4(n, e, t._api), cz(t));
				}).on("mouseout", function(e) {
					var n = nP(e.target, x4);
					n && (p4(n, e, t._api), cz(t));
				}).on("click", function(e) {
					var n = nP(e.target, function(e) {
						return by(e).dataIndex != null;
					}, !0);
					if (n) {
						var r = n.selected ? "unselect" : "select", i = by(n);
						t._api.dispatchAction({
							type: r,
							dataType: i.dataType,
							dataIndexInside: i.dataIndex,
							seriesIndex: i.seriesIndex,
							isFromClick: !0
						});
					}
				});
			};
			function e(e) {
				e.clearColorPalette(), e.eachSeries(function(e) {
					e.clearColorPalette();
				});
			}
			function t(e) {
				var t = [], n = [], r = !1;
				if (e.eachComponent(function(e, i) {
					var a = i.get("zlevel") || 0, o = i.get("z") || 0, s = i.getZLevelKey();
					r = r || !!s, (e === "series" ? n : t).push({
						zlevel: a,
						z: o,
						idx: i.componentIndex,
						type: e,
						key: s
					});
				}), r) {
					var i = t.concat(n), a, o;
					co(i, function(e, t) {
						return e.zlevel === t.zlevel ? e.z - t.z : e.zlevel - t.zlevel;
					}), R(i, function(t) {
						var n = e.getComponent(t.type, t.idx), r = t.zlevel, i = t.key;
						a != null && (r = Math.max(a, r)), i ? (r === a && i !== o && r++, o = i) : o && (r === a && r++, o = ""), a = r, n.setZLevel(r);
					});
				}
			}
			rz = function(e, n, r, i, a) {
				t(n), iz(e, n, r, i, a), R(e._chartsViews, function(e) {
					e.__alive = !1;
				}), az(e, n, r, i, a), R(e._chartsViews, function(e) {
					e.__alive || e.remove(n, r);
				});
			}, iz = function(e, t, n, r, s, c) {
				R(c || e._componentsViews, function(e) {
					var s = e.__model;
					a(s, e), e.render(s, t, n, r), i(s, e), o(s, e);
				});
			}, az = function(e, t, n, s, c, l) {
				var u = e._scheduler;
				c = L(c || {}, { updatedSeries: t.getSeries() }), rP.trigger("series:beforeupdate", t, n, c);
				var d = !1;
				t.eachSeries(function(t) {
					var n = e._chartsMap[t.__viewId];
					n.__alive = !0;
					var r = n.renderTask;
					u.updatePayload(r, s), a(t, n), l && l.get(t.uid) && r.dirty(), r.perform(u.getPerformArgs(r)) && (d = !0), n.group.silent = !!t.get("silent"), function(e, t) {
						var n = e.get("blendMode") || null;
						t.eachRendered(function(e) {
							e.isGroup || (e.style.blend = n);
						});
					}(t, n), h4(t);
				}), u.unfinished = d || u.unfinished, rP.trigger("series:layoutlabels", t, n, c), rP.trigger("series:transition", t, n, c), t.eachSeries(function(t) {
					var n = e._chartsMap[t.__viewId];
					i(t, n), o(t, n);
				}), r(e, t), rP.trigger("series:afterupdate", t, n, c);
			}, cz = function(e) {
				e[dR] = !0, e.getZr().wakeUp();
			}, uz = function(e) {
				e[lR] = (e[lR] + 1) % 1e6;
			}, lz = function(e) {
				e[dR] && (e.getZr().storage.traverse(function(e) {
					rx(e) || n(e);
				}), e[dR] = !1);
			};
			function n(e) {
				for (var t = [], n = e.currentStates, r = 0; r < n.length; r++) {
					var i = n[r];
					i !== "emphasis" && i !== "blur" && i !== "select" && t.push(i);
				}
				e.selected && e.states.select && t.push("select"), e.hoverState === 2 && e.states.emphasis ? t.push("emphasis") : e.hoverState === 1 && e.states.blur && t.push("blur"), e.useStates(t);
			}
			function r(e, t) {
				var n = e._zr;
				if (n.painter.type === "canvas") {
					var r = n.storage, i = 0;
					r.traverse(function(e) {
						e.isGroup || i++;
					});
					var a = i > W(t.get("hoverLayerThreshold"), cT.hoverLayerThreshold) && !N.node && !N.worker;
					(e._usingTHL || a) && (t.eachSeries(function(t) {
						if (!t.preventUsingHoverLayer) {
							var n = e._chartsMap[t.__viewId];
							n.__alive && n.eachRendered(function(e) {
								var t = e.states.emphasis;
								t && t.hoverLayer !== 2 && (t.hoverLayer = +!!a);
							});
						}
					}), e._usingTHL = a);
				}
			}
			function i(e, t) {
				if (!e.preventAutoZ) {
					var n = m5(e);
					t.eachRendered(function(e) {
						return g5(e, n.z, n.zlevel), !0;
					});
				}
			}
			function a(e, t) {
				t.eachRendered(function(e) {
					if (!rx(e)) {
						var t = e.getTextContent(), n = e.getTextGuideLine();
						e.stateTransition && (e.stateTransition = null), t && t.stateTransition && (t.stateTransition = null), n && n.stateTransition && (n.stateTransition = null), e.hasState() ? (e.prevStates = e.currentStates, e.clearStates()) : e.prevStates && (e.prevStates = null);
					}
				});
			}
			function o(e, t) {
				var r = e.getModel("stateAnimation"), i = e.isAnimationEnabled(), a = r.get("duration"), o = a > 0 ? {
					duration: a,
					delay: r.get("delay"),
					easing: r.get("easing")
				} : null;
				t.eachRendered(function(e) {
					if (e.states && e.states.emphasis) {
						if (rx(e)) return;
						if (e instanceof dv && w4(e), e.__dirty) {
							var t = e.prevStates;
							t && e.useStates(t);
						}
						if (i) {
							e.stateTransition = o;
							var r = e.getTextContent(), a = e.getTextGuideLine();
							r && (r.stateTransition = o), a && (a.stateTransition = o);
						}
						e.__dirty && n(e);
					}
				});
			}
			oz = function(e) {
				return new (function(t) {
					j(n, t);
					function n() {
						return t !== null && t.apply(this, arguments) || this;
					}
					return n.prototype.getCoordinateSystems = function() {
						return e._coordSysMgr.getCoordinateSystems();
					}, n.prototype.getComponentByElement = function(t) {
						for (; t;) {
							var n = t.__ecComponentInfo;
							if (n != null) return e._model.getComponent(n.mainType, n.index);
							t = t.parent;
						}
					}, n.prototype.enterEmphasis = function(t, n) {
						e4(t, n), cz(e);
					}, n.prototype.leaveEmphasis = function(t, n) {
						t4(t, n), cz(e);
					}, n.prototype.enterBlur = function(t) {
						n4(t), cz(e);
					}, n.prototype.leaveBlur = function(t) {
						r4(t), cz(e);
					}, n.prototype.enterSelect = function(t) {
						i4(t), cz(e);
					}, n.prototype.leaveSelect = function(t) {
						a4(t), cz(e);
					}, n.prototype.getModel = function() {
						return e.getModel();
					}, n.prototype.getViewOfComponentModel = function(t) {
						return e.getViewOfComponentModel(t);
					}, n.prototype.getViewOfSeriesModel = function(t) {
						return e.getViewOfSeriesModel(t);
					}, n.prototype.getECUpdateCycleVersion = function() {
						return e[lR];
					}, n.prototype.usingTHL = function() {
						return e._usingTHL;
					}, n;
				}(o2))(e);
			}, sz = function(e) {
				function t(e, t) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r[pR] = t;
					}
				}
				R(hz, function(n, r) {
					e._messageCenter.on(r, function(n) {
						if (Cz[e.group] && e[pR] !== mR) {
							if (n && n.escapeConnect) return;
							var r = e.makeActionFromEvent(n), i = [];
							R(Sz, function(t) {
								t !== e && t.group === e.group && i.push(t);
							}), t(i, mR), R(i, function(e) {
								e[pR] !== hR && e.dispatchAction(r);
							}), t(i, gR);
						}
					});
				});
			};
		}(), t;
	}(sr), fz = dz.prototype, fz.on = EI("on"), fz.off = EI("off"), fz.one = function(e, t, n) {
		var r = this;
		function i() {
			var n = [...arguments];
			t && t.apply && t.apply(this, n), r.off(e, i);
		}
		this.on.call(this, e, i, n);
	}, pz = [
		"click",
		"dblclick",
		"mouseover",
		"mouseout",
		"mousemove",
		"mousedown",
		"mouseup",
		"globalout",
		"contextmenu"
	], mz = {}, hz = {}, gz = {}, _z = [], vz = [], yz = [], bz = {}, xz = {}, Sz = {}, Cz = {}, wz = +/* @__PURE__ */ new Date(), +/* @__PURE__ */ new Date(), Tz = "_echarts_instance_", Ez = [], eB = hk, fL(EL, mM), fL(nR, gM), fL(nR, _M), fL(EL, bN), fL(nR, xN), fL(oR, wI), iL(uD), aL(yL, _D), mL("default", yM), lL({
		type: i3,
		event: i3,
		update: i3
	}, Ct), lL({
		type: a3,
		event: a3,
		update: a3
	}, Ct), lL({
		type: o3,
		event: l3,
		update: o3,
		action: Ct,
		refineEvent: gL,
		publishNonRefinedEvent: !0
	}), lL({
		type: s3,
		event: l3,
		update: s3,
		action: Ct,
		refineEvent: gL,
		publishNonRefinedEvent: !0
	}), lL({
		type: c3,
		event: l3,
		update: c3,
		action: Ct,
		refineEvent: gL,
		publishNonRefinedEvent: !0
	}), rL("default", {}), rL("dark", mN);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/DataDiffer.js
function nB(e) {
	return e == null ? 0 : e.length || 1;
}
function rB(e) {
	return e;
}
var iB, aB = t((() => {
	iB = function() {
		function e(e, t, n, r, i, a) {
			this._old = e, this._new = t, this._oldKeyGetter = n || rB, this._newKeyGetter = r || rB, this.context = i, this._diffModeMultiple = a === "multiple";
		}
		return e.prototype.add = function(e) {
			return this._add = e, this;
		}, e.prototype.update = function(e) {
			return this._update = e, this;
		}, e.prototype.updateManyToOne = function(e) {
			return this._updateManyToOne = e, this;
		}, e.prototype.updateOneToMany = function(e) {
			return this._updateOneToMany = e, this;
		}, e.prototype.updateManyToMany = function(e) {
			return this._updateManyToMany = e, this;
		}, e.prototype.remove = function(e) {
			return this._remove = e, this;
		}, e.prototype.execute = function() {
			this[this._diffModeMultiple ? "_executeMultiple" : "_executeOneToOne"]();
		}, e.prototype._executeOneToOne = function() {
			var e = this._old, t = this._new, n = {}, r = Array(e.length), i = Array(t.length);
			this._initIndexMap(e, null, r, "_oldKeyGetter"), this._initIndexMap(t, n, i, "_newKeyGetter");
			for (var a = 0; a < e.length; a++) {
				var o = r[a], s = n[o], c = nB(s);
				if (c > 1) {
					var l = s.shift();
					s.length === 1 && (n[o] = s[0]), this._update && this._update(l, a);
				} else c === 1 ? (n[o] = null, this._update && this._update(s, a)) : this._remove && this._remove(a);
			}
			this._performRestAdd(i, n);
		}, e.prototype._executeMultiple = function() {
			var e = this._old, t = this._new, n = {}, r = {}, i = [], a = [];
			this._initIndexMap(e, n, i, "_oldKeyGetter"), this._initIndexMap(t, r, a, "_newKeyGetter");
			for (var o = 0; o < i.length; o++) {
				var s = i[o], c = n[s], l = r[s], u = nB(c), d = nB(l);
				if (u > 1 && d === 1) this._updateManyToOne && this._updateManyToOne(l, c), r[s] = null;
				else if (u === 1 && d > 1) this._updateOneToMany && this._updateOneToMany(l, c), r[s] = null;
				else if (u === 1 && d === 1) this._update && this._update(l, c), r[s] = null;
				else if (u > 1 && d > 1) this._updateManyToMany && this._updateManyToMany(l, c), r[s] = null;
				else if (u > 1) for (var f = 0; f < u; f++) this._remove && this._remove(c[f]);
				else this._remove && this._remove(c);
			}
			this._performRestAdd(a, r);
		}, e.prototype._performRestAdd = function(e, t) {
			for (var n = 0; n < e.length; n++) {
				var r = e[n], i = t[r], a = nB(i);
				if (a > 1) for (var o = 0; o < a; o++) this._add && this._add(i[o]);
				else a === 1 && this._add && this._add(i);
				t[r] = null;
			}
		}, e.prototype._initIndexMap = function(e, t, n, r) {
			for (var i = this._diffModeMultiple, a = 0; a < e.length; a++) {
				var o = "_ec_" + this[r](e[a], a);
				if (i || (n[a] = o), t) {
					var s = t[o], c = nB(s);
					c === 0 ? (t[o] = a, i && n.push(o)) : c === 1 ? t[o] = [s, a] : s.push(a);
				}
			}
		}, e;
	}();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/helper/dimensionHelper.js
function oB(e, t) {
	var n = {}, r = n.encode = {}, i = G(), a = [], o = [], s = {};
	R(e.dimensions, function(t) {
		var n = e.getDimensionInfo(t), c = n.coordDim;
		if (c) {
			var l = n.coordDimIndex;
			sB(r, c)[l] = t, n.isExtraCoord || (i.set(c, 1), function(e) {
				return e !== "ordinal" && e !== "time";
			}(n.type) && (a[0] = t), sB(s, c)[l] = e.getDimensionIndex(n.name)), n.defaultTooltip && o.push(t);
		}
		Cy.each(function(e, t) {
			var i = sB(r, t), a = n.otherDims[t];
			a != null && a !== !1 && (i[a] = n.name);
		});
	});
	var c = [], l = {};
	i.each(function(e, t) {
		var n = r[t];
		l[t] = n[0], c = c.concat(n);
	}), n.dataDimsOnCoord = c, n.dataDimIndicesOnCoord = z(c, function(t) {
		return e.getDimensionInfo(t).storeDimIndex;
	}), n.encodeFirstDimNotExtra = l;
	var u = r.label;
	u && u.length && (a = u.slice());
	var d = r.tooltip;
	return d && d.length ? o = d.slice() : o.length || (o = a.slice()), r.defaultedLabel = a, r.defaultedTooltip = o, n.userOutput = new cB(s, t), n;
}
function sB(e, t) {
	return e.hasOwnProperty(t) || (e[t] = []), e[t];
}
var cB, lB = t((() => {
	q(), i2(), cB = function() {
		function e(e, t) {
			this._encode = e, this._schema = t;
		}
		return e.prototype.get = function() {
			return {
				fullDimensions: this._getFullDimensionNames(),
				encode: this._encode
			};
		}, e.prototype._getFullDimensionNames = function() {
			return this._cachedDimNames || (this._cachedDimNames = this._schema ? this._schema.makeOutputDimensionNames() : []), this._cachedDimNames;
		}, e;
	}();
})), uB, dB = t((() => {
	q(), uB = function(e) {
		this.otherDims = {}, e != null && L(this, e);
	};
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/helper/SeriesDataSchema.js
function fB(e) {
	return e instanceof vB;
}
function pB(e) {
	for (var t = G(), n = 0; n < (e || []).length; n++) {
		var r = e[n], i = U(r) ? r.name : r;
		i != null && t.get(i) == null && t.set(i, n);
	}
	return t;
}
function mB(e) {
	var t = gB(e);
	return t.dimNameMap || (t.dimNameMap = pB(e.dimensionsDefine));
}
function hB(e) {
	return e > 30;
}
var gB, _B, vB, yB = t((() => {
	q(), Z(), nO(), gB = rh(), _B = {
		float: "f",
		int: "i",
		ordinal: "o",
		number: "n",
		time: "t"
	}, vB = function() {
		function e(e) {
			this.dimensions = e.dimensions, this._dimOmitted = e.dimensionOmitted, this.source = e.source, this._fullDimCount = e.fullDimensionCount, this._updateDimOmitted(e.dimensionOmitted);
		}
		return e.prototype.isDimensionOmitted = function() {
			return this._dimOmitted;
		}, e.prototype._updateDimOmitted = function(e) {
			this._dimOmitted = e, e && (this._dimNameMap || (this._dimNameMap = mB(this.source)));
		}, e.prototype.getSourceDimensionIndex = function(e) {
			return W(this._dimNameMap.get(e), -1);
		}, e.prototype.getSourceDimension = function(e) {
			var t = this.source.dimensionsDefine;
			if (t) return t[e];
		}, e.prototype.makeStoreSchema = function() {
			for (var e = this._fullDimCount, t = eO(this.source), n = !hB(e), r = "", i = [], a = 0, o = 0; a < e; a++) {
				var s = void 0, c = void 0, l = void 0, u = this.dimensions[o];
				if (u && u.storeDimIndex === a) s = t ? u.name : null, c = u.type, l = u.ordinalMeta, o++;
				else {
					var d = this.getSourceDimension(a);
					d && (s = t ? d.name : null, c = d.type);
				}
				i.push({
					property: s,
					type: c,
					ordinalMeta: l
				}), !t || s == null || u && u.isCalculationCoord || (r += n ? s.replace(/\`/g, "`1").replace(/\$/g, "`2") : s), r += "$", r += _B[c] || "f", l && (r += l.uid), r += "$";
			}
			var f = this.source;
			return {
				dimensions: i,
				hash: [
					f.seriesLayoutBy,
					f.startIndex,
					r
				].join("$$")
			};
		}, e.prototype.makeOutputDimensionNames = function() {
			for (var e = [], t = 0, n = 0; t < this._fullDimCount; t++) {
				var r = void 0, i = this.dimensions[n];
				if (i && i.storeDimIndex === t) i.isCalculationCoord || (r = i.name), n++;
				else {
					var a = this.getSourceDimension(t);
					a && (r = a.name);
				}
				e.push(r);
			}
			return e;
		}, e.prototype.appendCalculationDimension = function(e) {
			this.dimensions.push(e), e.isCalculationCoord = !0, this._fullDimCount++, this._updateDimOmitted(!0);
		}, e;
	}();
})), bB, xB, SB, CB, wB, TB, EB, eV, tV, nV, rV, iV, aV, oV, sV, cV = t((() => {
	q(), l9(), aB(), SO(), lB(), dB(), i2(), Z(), Sy(), nO(), aA(), yB(), bB = U, xB = z, SB = typeof Int32Array > "u" ? Array : Int32Array, CB = "e\0\0", wB = -1, TB = [
		"hasItemOption",
		"_nameList",
		"_idList",
		"_invertedIndicesMap",
		"_dimSummary",
		"userOutput",
		"_rawData",
		"_dimValueGetter",
		"_nameDimIdx",
		"_idDimIdx",
		"_nameRepeatCount"
	], EB = ["_approximateExtent"], sV = function() {
		function e(e, t) {
			this.type = "list", this._dimOmitted = !1, this._nameList = [], this._idList = [], this._visual = {}, this._layout = {}, this._itemVisuals = [], this._itemLayouts = [], this._graphicEls = [], this._approximateExtent = {}, this._calculationInfo = {}, this.hasItemOption = !1, this.TRANSFERABLE_METHODS = [
				"cloneShallow",
				"downSample",
				"minmaxDownSample",
				"lttbDownSample",
				"map"
			], this.CHANGABLE_METHODS = ["filterSelf", "selectRange"], this.DOWNSAMPLE_METHODS = [
				"downSample",
				"minmaxDownSample",
				"lttbDownSample"
			];
			var n, r = !1;
			fB(e) ? (n = e.dimensions, this._dimOmitted = e.isDimensionOmitted(), this._schema = e) : (r = !0, n = e), n = n || ["x", "y"];
			for (var i = {}, a = [], o = {}, s = !1, c = {}, l = 0; l < n.length; l++) {
				var u = n[l], d = H(u) ? new uB({ name: u }) : u instanceof uB ? u : new uB(u), f = d.name;
				d.type = d.type || "float", d.coordDim || (d.coordDim = f, d.coordDimIndex = 0);
				var p = d.otherDims = d.otherDims || {};
				a.push(f), i[f] = d, c[f] != null && (s = !0), d.createInvertedIndices && (o[f] = []), r && (d.storeDimIndex = l), p.itemName === 0 && (this._nameDimIdx = d.storeDimIndex), p.itemId === 0 && (this._idDimIdx = d.storeDimIndex);
			}
			if (this.dimensions = a, this._dimInfos = i, this._initGetDimensionInfo(s), this.hostModel = t, this._invertedIndicesMap = o, this._dimOmitted) {
				var m = this._dimIdxToName = G();
				R(a, function(e) {
					m.set(i[e].storeDimIndex, e);
				});
			}
		}
		return e.prototype.getDimension = function(e) {
			var t = this._recognizeDimIndex(e);
			if (t == null) return e;
			if (t = e, !this._dimOmitted) return this.dimensions[t];
			var n = this._dimIdxToName.get(t);
			if (n != null) return n;
			var r = this._schema.getSourceDimension(t);
			if (r) return r.name;
		}, e.prototype.getDimensionIndex = function(e) {
			var t = this._recognizeDimIndex(e);
			if (t != null) return t;
			if (e == null) return -1;
			var n = this._getDimInfo(e);
			return n ? n.storeDimIndex : this._dimOmitted ? this._schema.getSourceDimensionIndex(e) : -1;
		}, e.prototype._recognizeDimIndex = function(e) {
			if (at(e) || e != null && !isNaN(e) && !this._getDimInfo(e) && (!this._dimOmitted || this._schema.getSourceDimensionIndex(e) < 0)) return +e;
		}, e.prototype._getStoreDimIndex = function(e) {
			return this.getDimensionIndex(e);
		}, e.prototype.getDimensionInfo = function(e) {
			return this._getDimInfo(this.getDimension(e));
		}, e.prototype._initGetDimensionInfo = function(e) {
			var t = this._dimInfos;
			this._getDimInfo = e ? function(e) {
				return t.hasOwnProperty(e) ? t[e] : void 0;
			} : function(e) {
				return t[e];
			};
		}, e.prototype.getDimensionsOnCoord = function() {
			return this._dimSummary.dataDimsOnCoord.slice();
		}, e.prototype.mapDimension = function(e, t) {
			var n = this._dimSummary;
			if (t == null) return n.encodeFirstDimNotExtra[e];
			var r = n.encode[e];
			return r ? r[t] : null;
		}, e.prototype.mapDimensionsAll = function(e) {
			return (this._dimSummary.encode[e] || []).slice();
		}, e.prototype.getStore = function() {
			return this._store;
		}, e.prototype.initData = function(e, t, n) {
			var r = this, i;
			if (e instanceof iA && (i = e), !i) {
				var a = this.dimensions, o = yD(e) || we(e) ? new mO(e, a.length) : e;
				i = new iA();
				var s = xB(a, function(e) {
					return {
						type: r._dimInfos[e].type,
						property: e
					};
				});
				i.initData(o, s, n);
			}
			this._store = i, this._nameList = (t || []).slice(), this._idList = [], this._nameRepeatCount = {}, this._doInit(0, i.count()), this._dimSummary = oB(this, this._schema), this.userOutput = this._dimSummary.userOutput;
		}, e.prototype.appendData = function(e) {
			var t = this._store.appendData(e);
			this._doInit(t[0], t[1]);
		}, e.prototype.appendValues = function(e, t) {
			var n = this._store.appendValues(e, t && t.length), r = n.start, i = n.end, a = this._shouldMakeIdFromName();
			if (this._updateOrdinalMeta(), t) for (var o = r; o < i; o++) {
				var s = o - r;
				this._nameList[o] = t[s], a && oV(this, o);
			}
		}, e.prototype._updateOrdinalMeta = function() {
			for (var e = this._store, t = this.dimensions, n = 0; n < t.length; n++) {
				var r = this._dimInfos[t[n]];
				r.ordinalMeta && e.collectOrdinalMeta(r.storeDimIndex, r.ordinalMeta);
			}
		}, e.prototype._shouldMakeIdFromName = function() {
			var e = this._store.getProvider();
			return this._idDimIdx == null && e.getSource().sourceFormat !== "typedArray" && !e.fillStorage;
		}, e.prototype._doInit = function(e, t) {
			if (!(e >= t)) {
				var n = this._store.getProvider();
				this._updateOrdinalMeta();
				var r = this._nameList, i = this._idList;
				if (n.getSource().sourceFormat === "original" && !n.pure) for (var a = [], o = e; o < t; o++) {
					var s = n.getItem(o, a);
					if (!this.hasItemOption && gm(s) && (this.hasItemOption = !0), s) {
						var c = s.name;
						r[o] == null && c != null && (r[o] = Tm(c, null));
						var l = s.id;
						i[o] == null && l != null && (i[o] = Tm(l, null));
					}
				}
				if (this._shouldMakeIdFromName()) for (var o = e; o < t; o++) oV(this, o);
				eV(this);
			}
		}, e.prototype.getApproximateExtent = function(e, t) {
			return this._approximateExtent[e] || this._store.getDataExtent(this._getStoreDimIndex(e), t);
		}, e.prototype.setApproximateExtent = function(e, t) {
			t = this.getDimension(t), this._approximateExtent[t] = e.slice();
		}, e.prototype.getCalculationInfo = function(e) {
			return this._calculationInfo[e];
		}, e.prototype.setCalculationInfo = function(e, t) {
			bB(e) ? L(this._calculationInfo, e) : this._calculationInfo[e] = t;
		}, e.prototype.getName = function(e) {
			var t = this.getRawIndex(e), n = this._nameList[t];
			return n == null && this._nameDimIdx != null && (n = nV(this, this._nameDimIdx, t)), n ?? (n = ""), n;
		}, e.prototype._getCategory = function(e, t) {
			var n = this._store.get(e, t), r = this._store.getOrdinalMeta(e);
			return r ? r.categories[n] : n;
		}, e.prototype.getId = function(e) {
			return tV(this, this.getRawIndex(e));
		}, e.prototype.count = function() {
			return this._store.count();
		}, e.prototype.get = function(e, t) {
			var n = this._store, r = this._dimInfos[e];
			if (r) return n.get(r.storeDimIndex, t);
		}, e.prototype.getByRawIndex = function(e, t) {
			var n = this._store, r = this._dimInfos[e];
			if (r) return n.getByRawIndex(r.storeDimIndex, t);
		}, e.prototype.getIndices = function() {
			return this._store.getIndices();
		}, e.prototype.getDataExtent = function(e) {
			return this._store.getDataExtent(this._getStoreDimIndex(e), null);
		}, e.prototype.getSum = function(e) {
			return this._store.getSum(this._getStoreDimIndex(e));
		}, e.prototype.getMedian = function(e) {
			return this._store.getMedian(this._getStoreDimIndex(e));
		}, e.prototype.getValues = function(e, t) {
			var n = this, r = this._store;
			return B(e) ? r.getValues(xB(e, function(e) {
				return n._getStoreDimIndex(e);
			}), t) : r.getValues(e);
		}, e.prototype.hasValue = function(e) {
			for (var t = this._dimSummary.dataDimIndicesOnCoord, n = 0, r = t.length; n < r; n++) if (isNaN(this._store.get(t[n], e))) return !1;
			return !0;
		}, e.prototype.indexOfName = function(e) {
			for (var t = 0, n = this._store.count(); t < n; t++) if (this.getName(t) === e) return t;
			return -1;
		}, e.prototype.getRawIndex = function(e) {
			return this._store.getRawIndex(e);
		}, e.prototype.indexOfRawIndex = function(e) {
			return this._store.indexOfRawIndex(e);
		}, e.prototype.rawIndexOf = function(e, t) {
			var n = e && this._invertedIndicesMap[e], r = n && n[t];
			return r == null || isNaN(r) ? wB : r;
		}, e.prototype.each = function(e, t, n) {
			V(e) && (n = t, t = e, e = []);
			var r = n || this, i = xB(rV(e), this._getStoreDimIndex, this);
			this._store.each(i, r ? K(t, r) : t);
		}, e.prototype.filterSelf = function(e, t, n) {
			V(e) && (n = t, t = e, e = []);
			var r = n || this, i = xB(rV(e), this._getStoreDimIndex, this);
			return this._store = this._store.filter(i, r ? K(t, r) : t), this;
		}, e.prototype.selectRange = function(e) {
			var t = this, n = {}, r = tt(e), i = [];
			return R(r, function(r) {
				var a = t._getStoreDimIndex(r);
				n[a] = e[r], i.push(a);
			}), this._store = this._store.selectRange(n), this;
		}, e.prototype.mapArray = function(e, t, n) {
			V(e) && (n = t, t = e, e = []), n = n || this;
			var r = [];
			return this.each(e, function() {
				r.push(t && t.apply(this, arguments));
			}, n), r;
		}, e.prototype.map = function(e, t, n, r) {
			var i = n || r || this, a = xB(rV(e), this._getStoreDimIndex, this), o = aV(this);
			return o._store = this._store.map(a, i ? K(t, i) : t), o;
		}, e.prototype.modify = function(e, t, n, r) {
			var i = n || r || this, a = xB(rV(e), this._getStoreDimIndex, this);
			this._store.modify(a, i ? K(t, i) : t);
		}, e.prototype.downSample = function(e, t, n, r) {
			var i = aV(this);
			return i._store = this._store.downSample(this._getStoreDimIndex(e), t, n, r), i;
		}, e.prototype.minmaxDownSample = function(e, t) {
			var n = aV(this);
			return n._store = this._store.minmaxDownSample(this._getStoreDimIndex(e), t), n;
		}, e.prototype.lttbDownSample = function(e, t) {
			var n = aV(this);
			return n._store = this._store.lttbDownSample(this._getStoreDimIndex(e), t), n;
		}, e.prototype.getRawDataItem = function(e) {
			return this._store.getRawDataItem(e);
		}, e.prototype.getItemModel = function(e) {
			var t = this.hostModel, n = this.getRawDataItem(e);
			return new c9(n, t, t && t.ecModel);
		}, e.prototype.diff = function(e) {
			var t = this;
			return new iB(e ? e.getStore().getIndices() : [], this.getStore().getIndices(), function(t) {
				return tV(e, t);
			}, function(e) {
				return tV(t, e);
			});
		}, e.prototype.getVisual = function(e) {
			var t = this._visual;
			return t && t[e];
		}, e.prototype.setVisual = function(e, t) {
			this._visual = this._visual || {}, bB(e) ? L(this._visual, e) : this._visual[e] = t;
		}, e.prototype.getItemVisual = function(e, t) {
			var n = this._itemVisuals[e];
			return (n && n[t]) ?? this.getVisual(t);
		}, e.prototype.hasItemVisual = function() {
			return this._itemVisuals.length > 0;
		}, e.prototype.ensureUniqueItemVisual = function(e, t) {
			var n = this._itemVisuals, r = n[e];
			r || (r = n[e] = {});
			var i = r[t];
			return i ?? (i = this.getVisual(t), B(i) ? i = i.slice() : bB(i) && (i = L({}, i)), r[t] = i), i;
		}, e.prototype.setItemVisual = function(e, t, n) {
			var r = this._itemVisuals[e] || {};
			this._itemVisuals[e] = r, bB(t) ? L(r, t) : r[t] = n;
		}, e.prototype.clearAllVisual = function() {
			this._visual = {}, this._itemVisuals = [];
		}, e.prototype.setLayout = function(e, t) {
			bB(e) ? L(this._layout, e) : this._layout[e] = t;
		}, e.prototype.getLayout = function(e) {
			return this._layout[e];
		}, e.prototype.getItemLayout = function(e) {
			return this._itemLayouts[e];
		}, e.prototype.setItemLayout = function(e, t, n) {
			this._itemLayouts[e] = n ? L(this._itemLayouts[e] || {}, t) : t;
		}, e.prototype.clearItemLayouts = function() {
			this._itemLayouts.length = 0;
		}, e.prototype.setItemGraphicEl = function(e, t) {
			var n = this.hostModel && this.hostModel.seriesIndex;
			xy(n, this.dataType, e, t), this._graphicEls[e] = t;
		}, e.prototype.getItemGraphicEl = function(e) {
			return this._graphicEls[e];
		}, e.prototype.eachItemGraphicEl = function(e, t) {
			R(this._graphicEls, function(n, r) {
				n && e && e.call(t, n, r);
			});
		}, e.prototype.cloneShallow = function(t) {
			return t || (t = new e(this._schema ? this._schema : xB(this.dimensions, this._getDimInfo, this), this.hostModel)), iV(t, this), t._store = this._store, t;
		}, e.prototype.wrapMethod = function(e, t) {
			var n = this[e];
			V(n) && (this.__wrappedMethods = this.__wrappedMethods || [], this.__wrappedMethods.push(e), this[e] = function() {
				var e = n.apply(this, arguments);
				return t.apply(this, [e].concat(pt(arguments)));
			});
		}, e.internalField = (eV = function(e) {
			var t = e._invertedIndicesMap;
			R(t, function(n, r) {
				var i = e._dimInfos[r], a = i.ordinalMeta, o = e._store;
				if (a) {
					n = t[r] = new SB(a.categories.length);
					for (var s = 0; s < n.length; s++) n[s] = wB;
					for (var s = 0; s < o.count(); s++) n[o.get(i.storeDimIndex, s)] = s;
				}
			});
		}, nV = function(e, t, n) {
			return Tm(e._getCategory(t, n), null);
		}, tV = function(e, t) {
			var n = e._idList[t];
			return n == null && e._idDimIdx != null && (n = nV(e, e._idDimIdx, t)), n ?? (n = CB + t), n;
		}, rV = function(e) {
			return B(e) || (e = e == null ? [] : [e]), e;
		}, aV = function(t) {
			var n = new e(t._schema ? t._schema : xB(t.dimensions, t._getDimInfo, t), t.hostModel);
			return iV(n, t), n;
		}, iV = function(e, t) {
			R(TB.concat(t.__wrappedMethods || []), function(n) {
				t.hasOwnProperty(n) && (e[n] = t[n]);
			}), e.__wrappedMethods = t.__wrappedMethods, R(EB, function(n) {
				e[n] = I(t[n]);
			}), e._calculationInfo = L({}, t._calculationInfo);
		}, oV = function(e, t) {
			var n = e._nameList, r = e._idList, i = e._nameDimIdx, a = e._idDimIdx, o = n[t], s = r[t];
			if (o == null && i != null && (n[t] = o = nV(e, i, t)), s == null && a != null && (r[t] = s = nV(e, a, t)), s == null && o != null) {
				var c = e._nameRepeatCount, l = c[o] = (c[o] || 0) + 1;
				s = o, l > 1 && (s += "__ec__" + l), r[t] = s;
			}
		}, void 0), e;
	}();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/helper/createDimensions.js
function lV(e, t) {
	yD(e) || (e = xD(e)), t = t || {};
	var n = t.coordDimensions || [], r = t.dimensionsDefine || e.dimensionsDefine || [], i = G(), a = [], o = uV(e, n, r, t.dimensionsCount), s = t.canOmitUnusedDimensions && hB(o), c = r === e.dimensionsDefine, l = c ? mB(e) : pB(r), u = t.encodeDefine;
	!u && t.encodeDefaulter && (u = t.encodeDefaulter(e, o));
	for (var d = G(u), f = new eA(o), p = 0; p < f.length; p++) f[p] = -1;
	function m(e) {
		var t = f[e];
		if (t < 0) {
			var n = r[e], i = U(n) ? n : { name: n }, o = new uB(), s = i.name;
			return s != null && l.get(s) != null && (o.name = o.displayName = s), i.type != null && (o.type = i.type), i.displayName != null && (o.displayName = i.displayName), f[e] = a.length, o.storeDimIndex = e, a.push(o), o;
		}
		return a[t];
	}
	if (!s) for (var p = 0; p < o; p++) m(p);
	d.each(function(e, t) {
		var n = pm(e).slice();
		if (n.length === 1 && !H(n[0]) && n[0] < 0) d.set(t, !1);
		else {
			var r = d.set(t, []);
			R(n, function(e, n) {
				var i = H(e) ? l.get(e) : e;
				i != null && i < o && (r[n] = i, g(m(i), t, n));
			});
		}
	});
	var h = 0;
	R(n, function(e) {
		var t, n, r, i;
		if (H(e)) t = e, i = {};
		else {
			i = e, t = i.name;
			var a = i.ordinalMeta;
			i.ordinalMeta = null, i = L({}, i), i.ordinalMeta = a, n = i.dimsDef, r = i.otherDims, i.name = i.coordDim = i.coordDimIndex = i.dimsDef = i.otherDims = null;
		}
		var s = d.get(t);
		if (s !== !1) {
			if (!(s = pm(s)).length) for (var l = 0; l < (n && n.length || 1); l++) {
				for (; h < o && m(h).coordDim != null;) h++;
				h < o && s.push(h++);
			}
			R(s, function(e, a) {
				var o = m(e);
				if (c && i.type != null && (o.type = i.type), g(be(o, i), t, a), o.name == null && n) {
					var s = n[a];
					!U(s) && (s = { name: s }), o.name = o.displayName = s.name, o.defaultTooltip = s.defaultTooltip;
				}
				r && be(o.otherDims, r);
			});
		}
	});
	function g(e, t, n) {
		Cy.get(t) == null ? (e.coordDim = t, e.coordDimIndex = n, i.set(t, !0)) : e.otherDims[t] = n;
	}
	var _ = t.generateCoord, v = t.generateCoordCount, y = v != null;
	v = _ ? v || 1 : 0;
	var b = _ || "value";
	function x(e) {
		e.name ?? (e.name = e.coordDim);
	}
	if (s) R(a, function(e) {
		x(e);
	}), a.sort(function(e, t) {
		return e.storeDimIndex - t.storeDimIndex;
	});
	else for (var S = 0; S < o; S++) {
		var C = m(S);
		C.coordDim ?? (C.coordDim = dV(b, i, y), C.coordDimIndex = 0, (!_ || v <= 0) && (C.isExtraCoord = !0), v--), x(C), C.type == null && (mT(e, S) === gT.Must || C.isExtraCoord && (C.otherDims.itemName != null || C.otherDims.seriesName != null)) && (C.type = "ordinal");
	}
	return yh(a, function(e) {
		return e.name;
	}, function(e, t) {
		t > 0 && (e.name += t - 1);
	}), new vB({
		source: e,
		dimensions: a,
		fullDimensionCount: o,
		dimensionOmitted: s
	});
}
function uV(e, t, n, r) {
	var i = Math.max(e.dimensionsDetectedCount || 1, t.length, n.length, r || 0);
	return R(t, function(e) {
		var t;
		U(e) && (t = e.dimsDef) && (i = Math.max(i, t.length));
	}), i;
}
function dV(e, t, n) {
	if (n || t.hasKey(e)) {
		for (var r = 0; t.hasKey(e + r);) r++;
		e += r;
	}
	return t.set(e, !0), e;
}
var fV = t((() => {
	i2(), dB(), q(), nO(), aA(), Z(), vT(), yB();
}));
function pV(e) {
	return e.get("type") === "category";
}
var mV, hV, gV = t((() => {
	q(), Z(), mV = function(e) {
		this.coordSysDims = [], this.axisMap = G(), this.categoryAxisMap = G(), this.coordSysName = e;
	}, hV = {
		cartesian2d: function(e, t, n, r) {
			var i = e.getReferringComponents("xAxis", ng).models[0], a = e.getReferringComponents("yAxis", ng).models[0];
			t.coordSysDims = ["x", "y"], n.set("x", i), n.set("y", a), pV(i) && (r.set("x", i), t.firstCategoryDimIndex = 0), pV(a) && (r.set("y", a), t.firstCategoryDimIndex ?? (t.firstCategoryDimIndex = 1));
		},
		singleAxis: function(e, t, n, r) {
			var i = e.getReferringComponents("singleAxis", ng).models[0];
			t.coordSysDims = ["single"], n.set("single", i), pV(i) && (r.set("single", i), t.firstCategoryDimIndex = 0);
		},
		polar: function(e, t, n, r) {
			var i = e.getReferringComponents("polar", ng).models[0], a = i.findAxisModel("radiusAxis"), o = i.findAxisModel("angleAxis");
			t.coordSysDims = ["radius", "angle"], n.set("radius", a), n.set("angle", o), pV(a) && (r.set("radius", a), t.firstCategoryDimIndex = 0), pV(o) && (r.set("angle", o), t.firstCategoryDimIndex ?? (t.firstCategoryDimIndex = 1));
		},
		geo: function(e, t, n, r) {
			t.coordSysDims = ["lng", "lat"];
		},
		parallel: function(e, t, n, r) {
			var i = e.ecModel, a = i.getComponent("parallel", e.get("parallelIndex")), o = t.coordSysDims = a.dimensions.slice();
			R(a.parallelAxisIndex, function(e, a) {
				var s = i.getComponent("parallelAxis", e), c = o[a];
				n.set(c, s), pV(s) && (r.set(c, s), t.firstCategoryDimIndex ?? (t.firstCategoryDimIndex = a));
			});
		},
		matrix: function(e, t, n, r) {
			var i = e.getReferringComponents("matrix", ng).models[0];
			t.coordSysDims = ["x", "y"];
			var a = i.getDimensionModel("x"), o = i.getDimensionModel("y");
			n.set("x", a), n.set("y", o), r.set("x", a), r.set("y", o);
		}
	};
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/helper/dataStackHelper.js
function _V(e, t, n) {
	n = n || {};
	var r = n.byIndex, i = n.stackedCoordDimension, a, o, s;
	(function(e) {
		return !fB(e.schema);
	})(t) ? a = t : (o = t.schema, a = o.dimensions, s = t.store);
	var c = !!(e && e.get("stack")), l, u, d, f, p = !0;
	function m(e) {
		return e.type !== "ordinal" && e.type !== "time";
	}
	if (R(a, function(e, t) {
		H(e) && (a[t] = e = { name: e }), m(e) || (p = !1);
	}), R(a, function(e, t) {
		c && !e.isExtraCoord && (!r && !l && e.ordinalMeta && (l = e), u || !m(e) || p && (e.coordDim === "x" || e.coordDim === "angle") || i && i !== e.coordDim || (u = e));
	}), u && !r && !l && (r = !0), u) {
		d = "__\0ecstackresult_" + e.id, f = "__\0ecstackedover_" + e.id, l && (l.createInvertedIndices = !0);
		var h = u.coordDim, g = u.type, _ = 0;
		R(a, function(e) {
			e.coordDim === h && _++;
		});
		var v = {
			name: d,
			coordDim: h,
			coordDimIndex: _,
			type: g,
			isExtraCoord: !0,
			isCalculationCoord: !0,
			storeDimIndex: a.length
		}, y = {
			name: f,
			coordDim: f,
			coordDimIndex: _ + 1,
			type: g,
			isExtraCoord: !0,
			isCalculationCoord: !0,
			storeDimIndex: a.length + 1
		};
		o ? (s && (v.storeDimIndex = s.ensureCalculationDimension(f, g), y.storeDimIndex = s.ensureCalculationDimension(d, g)), o.appendCalculationDimension(v), o.appendCalculationDimension(y)) : (a.push(v), a.push(y));
	}
	return {
		stackedDimension: u && u.name,
		stackedByDimension: l && l.name,
		isStackedByIndex: r,
		stackedOverDimension: f,
		stackResultDimension: d
	};
}
function vV(e, t) {
	return !!t && t === e.getCalculationInfo("stackedDimension");
}
var yV = t((() => {
	q(), yB();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/helper/createSeriesData.js
function bV(e, t) {
	var n = e.get("coordinateSystem"), r = ow.get(n), i;
	return t && t.coordSysDims && (i = z(t.coordSysDims, function(e) {
		var n, r = { name: e }, i = t.axisMap.get(e);
		return i && (r.type = (n = i.get("type")) === "category" ? "ordinal" : n === "time" ? "time" : "float"), r;
	})), i || (i = r && (r.getDimensionsInfo ? r.getDimensionsInfo() : r.dimensions.slice()) || ["x", "y"]), i;
}
function xV(e, t, n) {
	var r, i;
	return n && R(e, function(e, a) {
		var o = e.coordDim, s = n.categoryAxisMap.get(o);
		s && (r ?? (r = a), e.ordinalMeta = s.getOrdinalMeta(), t && (e.createInvertedIndices = !0)), e.otherDims.itemName != null && (i = !0);
	}), !i && r != null && (e[r].otherDims.itemName = 0), r;
}
function SV(e, t, n) {
	n = n || {};
	var r = t.getSourceManager(), i, a = !1;
	e ? (a = !0, i = xD(e)) : (i = r.getSource(), a = i.sourceFormat === wy);
	var o = function(e) {
		var t = e.get("coordinateSystem"), n = new mV(t), r = hV[t];
		if (r) return r(e, n, n.axisMap, n.categoryAxisMap), n;
	}(t), s = bV(t, o), c = n.useEncodeDefaulter, l = V(c) ? c : c ? rt(uT, s, t) : null, u = {
		coordDimensions: s,
		generateCoord: n.generateCoord,
		encodeDefine: t.getEncode(),
		encodeDefaulter: l,
		canOmitUnusedDimensions: !a
	}, d = lV(i, u), f = xV(d.dimensions, n.createInvertedIndices, o), p = a ? null : r.getSharedDataStore(d), m = _V(t, {
		schema: d,
		store: p
	}), h = new sV(d, t);
	h.setCalculationInfo(m);
	var g = f != null && function(e) {
		if (e.sourceFormat === "original") return !B(hm(function(e) {
			for (var t = 0; t < e.length && e[t] == null;) t++;
			return e[t];
		}(e.data || [])));
	}(i) ? function(e, t, n, r) {
		return r === f ? n : this.defaultDimValueGetter(e, t, n, r);
	} : null;
	return h.hasItemOption = !1, h.initData(a ? i : p, null, g), h;
}
var CV = t((() => {
	q(), cV(), fV(), lB(), Z(), cw(), gV(), nO(), yV(), vT(), i2();
})), wV, TV = t((() => {
	hg(), wV = function() {
		function e() {}
		return e.prototype.isBlank = function() {
			return this._isBlank;
		}, e.prototype.setBlank = function(e) {
			this._isBlank = e;
		}, e;
	}(), ug(wV);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/OrdinalMeta.js
function EV(e) {
	return U(e) && e.value != null ? e.value : e + "";
}
var eH, tH, nH = t((() => {
	q(), eH = 0, tH = function() {
		function e(e) {
			this.categories = e.categories || [], this._needCollect = e.needCollect, this._deduplication = e.deduplication, this.uid = ++eH, this._onCollect = e.onCollect;
		}
		return e.createByAxisModel = function(t) {
			var n = t.option, r = n.data, i = r && z(r, EV);
			return new e({
				categories: i,
				needCollect: !i,
				deduplication: n.dedplication !== !1
			});
		}, e.prototype.getOrdinal = function(e) {
			return this._getOrCreateMap().get(e);
		}, e.prototype.parseAndCollect = function(e) {
			var t, n = this._needCollect;
			if (!H(e) && !n) return e;
			if (n && !this._deduplication) return t = this.categories.length, this.categories[t] = e, this._onCollect && this._onCollect(e, t), t;
			var r = this._getOrCreateMap();
			return (t = r.get(e)) ?? (n ? (t = this.categories.length, this.categories[t] = e, r.set(e, t), this._onCollect && this._onCollect(e, t)) : t = NaN), t;
		}, e.prototype._getOrCreateMap = function() {
			return this._map || (this._map = G(this.categories));
		}, e;
	}();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/scale/scaleMapper.js
function rH(e, t, n) {
	var r;
	e = e || {};
	var i = nS();
	if (i) {
		var a = i.createBreakScaleMapper(t, n);
		a.hasBreaks() && (R(uH, function(t) {
			a[t] && (e[t] = K(a[t], a));
		}), r = a);
	}
	return r ?? function(e, t) {
		var n = e || {}, r = [];
		return n._extents = r, r[0] = t ? t.slice() : uh(), L(n, dH), n;
	}(e, n), {
		brk: r,
		mapper: e
	};
}
function iH(e, t) {
	R(uH, function(n) {
		e[n] = t[n];
	});
}
function aH(e, t) {
	e.freeze = Ct;
}
function oH(e) {
	return e.getExtentUnsafe(0, 2);
}
function sH(e, t) {
	return e.getExtentUnsafe(1, t) || e.getExtentUnsafe(0, t);
}
function cH(e) {
	var t = e.getExtentUnsafe(0, 3);
	return t[1] - t[0];
}
function lH(e, t, n, r) {
	gh(n, r) && (e[t][0] = n, e[t][1] = r);
}
var uH, dH, fH = t((() => {
	q(), Z(), sS(), uH = tt({
		needTransform: 1,
		normalize: 1,
		scale: 1,
		transformIn: 1,
		transformOut: 1,
		contain: 1,
		getExtent: 1,
		getExtentUnsafe: 1,
		setExtent: 1,
		setExtent2: 1,
		getFilter: 1,
		sanitize: 1,
		getDefaultStartValue: 1,
		freeze: 1
	}), dH = {
		needTransform: function() {
			return !1;
		},
		normalize: function(e) {
			var t = this._extents[1] || this._extents[0];
			return t[1] === t[0] ? .5 : (e - t[0]) / (t[1] - t[0]);
		},
		scale: function(e) {
			var t = this._extents[1] || this._extents[0];
			return e * (t[1] - t[0]) + t[0];
		},
		transformIn: function(e) {
			return e;
		},
		transformOut: function(e) {
			return e;
		},
		contain: function(e) {
			var t = sH(this, null);
			return e >= t[0] && e <= t[1];
		},
		getExtent: function() {
			return this._extents[0].slice();
		},
		getExtentUnsafe: function(e) {
			return this._extents[e];
		},
		setExtent: function(e, t) {
			lH(this._extents, 0, e, t);
		},
		setExtent2: function(e, t, n) {
			var r = this._extents;
			r[e] || (r[e] = r[0].slice()), lH(r, e, t, n);
		},
		freeze: function() {}
	};
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/scale/helper.js
function pH(e) {
	return mH(e) || gH(e);
}
function mH(e) {
	return e.type === "interval";
}
function hH(e) {
	return e.type === "time";
}
function gH(e) {
	return e.type === "log";
}
function _H(e) {
	return e.type === "ordinal";
}
function vH(e) {
	var t = lp(e), n = wp(10, t), r = xp(e / n);
	return r ? r === 2 ? r = 3 : r === 3 ? r = 5 : r *= 2 : r = 1, Ef(r * n, -t);
}
function yH(e) {
	return tp(e) + 2;
}
function bH(e, t) {
	return Tp(e) / Tp(t);
}
function xH(e, t, n) {
	var r = n && n.lookup;
	if (r) {
		for (var i = 0; i < r.from.length; i++) if (e === r.from[i]) return r.to[i];
	}
	return wp(t, e);
}
function SH(e, t, n) {
	var r = e.slice();
	if (r[0] === r[1]) {
		var i = n && n.ctnShp;
		if (r[0] !== 0) {
			var a = bp(r[0]);
			t[1] || (r[1] += a / 2), r[0] -= a / 2;
		} else i && (r[0] = -1), r[1] = 1;
	}
	return hh(r[0]) && hh(r[1]) || (r[0] = 0, r[1] = 1), r[1] < r[0] && r.reverse(), r;
}
function CH(e, t) {
	return e = e || t, xp(yp(e, 1));
}
function wH(e, t, n) {
	var r = oH(e), i = r[0], a = e.count(), o = Math.max((t || 0) + 1, 1);
	i !== 0 && o > 1 && a / o > 2 && (i = Math.round(Math.ceil(i / o) * o)), i !== r[0] && c(r[0], !0, !0);
	for (var s = i; s <= r[1]; s += o) c(s, !1, s === r[0] || s === r[1]);
	s - o !== r[1] && c(r[1], !0, !0);
	function c(e, t, r) {
		n({
			value: e,
			offInterval: t
		}, r);
	}
}
var TH = t((() => {
	X(), Z(), fH();
})), EH, eU = t((() => {
	M(), TV(), nH(), q(), X(), fH(), TH(), EH = function(e) {
		j(t, e);
		function t(n) {
			var r = e.call(this) || this;
			r.type = "ordinal", r.parse = t.parse, iH(r, t.decoratedMethods);
			var i = n.ordinalMeta;
			i || (i = new tH({})), B(i) && (i = new tH({ categories: z(i, function(e) {
				return U(e) ? e.value : e;
			}) })), r._ordinalMeta = i;
			var a = rH(null, null, n.extent || [0, i.categories.length - 1]);
			return r._mapper = a.mapper, aH(r, a.mapper), r;
		}
		return t.parse = function(e) {
			return e == null ? e = NaN : H(e) ? (e = this._ordinalMeta.getOrdinal(e)) ?? (e = NaN) : e = xp(e), e;
		}, t.prototype.getTicks = function() {
			var e = [];
			return wH(this, 0, function(t) {
				e.push(t);
			}), e;
		}, t.prototype.getMinorTicks = function(e) {}, t.prototype.setSortInfo = function(e) {
			if (e == null) this._ordinalNumbersByTick = this._ticksByOrdinalNumber = null;
			else {
				for (var t = e.ordinalNumbers, n = this._ordinalNumbersByTick = [], r = this._ticksByOrdinalNumber = [], i = 0, a = this._ordinalMeta.categories.length, o = vp(a, t.length); i < o; ++i) {
					var s = n[i] = t[i];
					r[s] = i;
				}
				for (var c = 0; i < a; ++i) {
					for (; r[c] != null;) c++;
					n[i] = c, r[c] = i;
				}
			}
		}, t.prototype._getTickNumber = function(e) {
			var t = this._ticksByOrdinalNumber;
			return t && e >= 0 && e < t.length ? t[e] : e;
		}, t.prototype.getRawOrdinalNumber = function(e) {
			var t = this._ordinalNumbersByTick;
			return t && e >= 0 && e < t.length ? t[e] : e;
		}, t.prototype.getLabel = function(e) {
			if (!this.isBlank()) {
				var t = this.getRawOrdinalNumber(e.value), n = this._ordinalMeta.categories[t];
				return n == null ? "" : n + "";
			}
		}, t.prototype.count = function() {
			var e = oH(this._mapper);
			return e[1] - e[0] + 1;
		}, t.prototype.getOrdinalMeta = function() {
			return this._ordinalMeta;
		}, t.type = "ordinal", t.decoratedMethods = {
			needTransform: function() {
				return this._mapper.needTransform();
			},
			contain: function(e) {
				return this._mapper.contain(this._getTickNumber(e)) && e >= 0 && e < this._ordinalMeta.categories.length;
			},
			normalize: function(e) {
				return this._mapper.normalize(this._getTickNumber(e));
			},
			scale: function(e) {
				return this.getRawOrdinalNumber(xp(this._mapper.scale(e)));
			},
			transformIn: function(e, t) {
				return this._mapper.transformIn(this._getTickNumber(e), t);
			},
			transformOut: function(e, t) {
				return this.getRawOrdinalNumber(this._mapper.transformOut(e, t));
			},
			getExtent: function() {
				return this._mapper.getExtent();
			},
			getExtentUnsafe: function(e, t) {
				return this._mapper.getExtentUnsafe(e, t);
			},
			setExtent: function(e, t) {
				return this._mapper.setExtent(e, t);
			},
			setExtent2: function(e, t, n) {
				return this._mapper.setExtent2(e, t, n);
			}
		}, t;
	}(wV), wV.registerClass(EH);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/scale/minorTicks.js
function tU(e, t, n, r) {
	for (var i = e.getTicks({ expandToNicedExtent: !0 }), a = [], o = e.getExtent(), s = 1; s < i.length; s++) {
		var c = i[s], l = i[s - 1];
		if (!(l.break || c.break)) {
			for (var u = 0, d = [], f = (c.value - l.value) / t, p = yH(f); u < t - 1;) {
				var m = Ef(l.value + (u + 1) * f, p);
				m > o[0] && m < o[1] && d.push(m), u++;
			}
			var h = nS();
			h && h.pruneTicksByBreak("auto", d, n, function(e) {
				return e;
			}, r, o), a.push(d);
		}
	}
	return a;
}
var nU = t((() => {
	X(), sS(), TH();
})), rU, iU = t((() => {
	M(), X(), ew(), TV(), TH(), sS(), q(), nU(), fH(), rU = function(e) {
		j(t, e);
		function t(n) {
			var r = e.call(this) || this;
			return r.type = "interval", r.parse = t.parse, n = n || {}, r.brk = rH(r, rS(r, n), null).brk, r._cfg = {
				interval: 0,
				intervalPrecision: 2,
				intervalCount: void 0,
				niceExtent: void 0
			}, r;
		}
		return t.parse = function(e) {
			return e == null || e === "" ? NaN : Number(e);
		}, t.prototype.getConfig = function() {
			return I(this._cfg);
		}, t.prototype.setConfig = function(e) {
			var t = oH(this);
			this._cfg = e = I(e), e.niceExtent ?? (e.niceExtent = t.slice()), e.intervalPrecision ?? (e.intervalPrecision = yH(e.interval));
		}, t.prototype.getTicks = function(e) {
			e = e || {};
			var t = this._cfg, n = t.interval, r = oH(this), i = t.niceExtent, a = t.intervalPrecision, o = nS(), s = this.brk, c = o && s, l = [];
			if (!n) return l;
			if (e.breakTicks === "only_break" && c) return o.addBreaksToTicks(l, s.breaks, r), l;
			r[0] < i[0] && l.push({ value: e.expandToNicedExtent ? Ef(i[0] - n, a) : r[0] });
			for (var u = function(e, t) {
				return xp((t - e) / n);
			}, d = t.intervalCount, f = i[0], p = 0;; p++) {
				if (d == null) {
					if (f > i[1] || !isFinite(f) || !isFinite(i[1])) break;
				} else {
					if (p > d) break;
					f = vp(f, i[1]), p === d && (f = i[1]);
				}
				if (l.push({ value: f }), f = Ef(f + n, a), s) {
					var m = s.calcNiceTickMultiple(f, u);
					m >= 0 && (f = Ef(f + m * n, a));
				}
				if (l.length > 0 && f === l[l.length - 1].value) break;
				if (l.length > 3e3) return [];
			}
			var h = l.length ? l[l.length - 1].value : i[1];
			return r[1] > h && l.push({ value: e.expandToNicedExtent ? Ef(h + n, a) : r[1] }), c && o.pruneTicksByBreak(e.pruneByBreak, l, s.breaks, function(e) {
				return e.value;
			}, t.interval, r), c && e.breakTicks !== "none" && o.addBreaksToTicks(l, s.breaks, r), l;
		}, t.prototype.getMinorTicks = function(e) {
			return tU(this, e, iS(this), this._cfg.interval);
		}, t.prototype.getLabel = function(e, t) {
			if (e == null) return "";
			var n = t && t.precision;
			return n == null ? n = tp(e.value) || 0 : n === "auto" && (n = this._cfg.intervalPrecision), _C(Ef(e.value, n, !0));
		}, t.type = "interval", t;
	}(wV), wV.registerClass(rU);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/scale/Time.js
function aU(e, t, n, r) {
	return gS(new Date(t), e, r).getTime() === gS(new Date(n), e, r).getTime();
}
function oU(e, t) {
	return (e /= sC) > 16 ? 16 : e > 7.5 ? 7 : e > 3.5 ? 4 : e > 1.5 ? 2 : 1;
}
function sU(e) {
	var t = 30 * sC;
	return (e /= t) > 6 ? 6 : e > 3 ? 3 : e > 2 ? 2 : 1;
}
function cU(e) {
	return (e /= oC) > 12 ? 12 : e > 6 ? 6 : e > 3.5 ? 4 : e > 2 ? 2 : 1;
}
function lU(e, t) {
	return (e /= t ? aC : iC) > 30 ? 30 : e > 20 ? 20 : e > 15 ? 15 : e > 10 ? 10 : e > 5 ? 5 : e > 2 ? 2 : 1;
}
function uU(e) {
	return yp(up(e, !0), 1);
}
function dU(e, t) {
	var n = /* @__PURE__ */ new Date(0);
	n[e](1);
	var r = n.getTime();
	n[e](1 + t);
	var i = n.getTime() - r;
	return function(e, t) {
		return Math.max(0, Math.round((t - e) / i));
	};
}
function fU(e, t, n, r, i, a) {
	var o = hC, s = 0;
	function c(e, t, n, i, o, c, l) {
		for (var u = dU(o, e), d = t, f = new Date(d); d < n && d <= r[1] && (l.push({ value: d }), !(s++ > 3e3));) if (f[o](f[i]() + e), d = f.getTime(), a) {
			var p = a.calcNiceTickMultiple(d, u);
			p > 0 && (f[o](f[i]() + p * e), d = f.getTime());
		}
		l.push({
			value: d,
			notAdd: d > r[1]
		});
	}
	function l(e, i, a) {
		var o = [], s = !i.length;
		if (!aU(uS(e), r[0], r[1], n)) {
			s && (i = [{ value: function(e, t, n) {
				var r = Math.max(0, xe(mC, t) - 1);
				return gS(new Date(e), mC[r], n).getTime();
			}(r[0], e, n) }, { value: r[1] }]);
			for (var l = 0; l < i.length - 1; l++) {
				var u = i[l].value, d = i[l + 1].value;
				if (u !== d) {
					var f = void 0, p = void 0, m = void 0, h = !1;
					switch (e) {
						case "year":
							f = Math.max(1, Math.round(t / sC / 365)), p = _S(n), m = wS(n);
							break;
						case "half-year":
						case "quarter":
						case "month":
							f = sU(t), p = vS(n), m = TS(n);
							break;
						case "week":
						case "half-week":
						case "day":
							f = oU(t, 31), p = yS(n), m = ES(n), h = !0;
							break;
						case "half-day":
						case "quarter-day":
						case "hour":
							f = cU(t), p = bS(n), m = eC(n);
							break;
						case "minute":
							f = lU(t, !0), p = xS(n), m = tC(n);
							break;
						case "second":
							f = lU(t, !1), p = SS(n), m = nC(n);
							break;
						case "millisecond": f = uU(t), p = CS(n), m = rC(n);
					}
					d >= r[0] && u <= r[1] && c(f, u, d, p, m, h, o), e === "year" && a.length > 1 && l === 0 && a.unshift({ value: a[0].value - f });
				}
			}
			for (var l = 0; l < o.length; l++) a.push(o[l]);
		}
	}
	for (var u = [], d = [], f = 0, p = 0, m = 0; m < o.length; ++m) {
		var h = uS(o[m]);
		if (dS(o[m]) && (l(o[m], u[u.length - 1] || [], d), h !== (o[m + 1] ? uS(o[m + 1]) : null))) {
			if (d.length) {
				p = f, d.sort(function(e, t) {
					return e.value - t.value;
				});
				for (var g = [], _ = 0; _ < d.length; ++_) {
					var v = d[_].value;
					(_ === 0 || d[_ - 1].value !== v) && (g.push(d[_]), v >= r[0] && v <= r[1] && f++);
				}
				var y = i / t;
				if (f > y * 1.5 && p > y / 1.5 || (u.push(g), f > y || e === o[m])) break;
			}
			d = [];
		}
	}
	for (var b = Ee(z(u, function(e) {
		return Ee(e, function(e) {
			return e.value >= r[0] && e.value <= r[1] && !e.notAdd;
		});
	}), function(e) {
		return e.length > 0;
	}), x = b.length - 1, S = [], m = 0; m < b.length; ++m) for (var C = b[m], w = 0; w < C.length; ++w) {
		var T = hS(C[w].value, n);
		S.push({
			value: C[w].value,
			time: {
				level: x - m,
				upperTimeUnit: T,
				lowerTimeUnit: T
			}
		});
	}
	yh(S, bh, null), S.sort(function(e, t) {
		return e.value - t.value;
	});
	var E = S[0], D = S[S.length - 1], O = hS(r[0], n), k = hS(r[1], n);
	return (!E || E.value > r[0]) && S.unshift({
		value: r[0],
		time: {
			level: 0,
			upperTimeUnit: O,
			lowerTimeUnit: O
		},
		notNice: !0
	}), (!D || D.value < r[1]) && S.push({
		value: r[1],
		time: {
			level: 0,
			upperTimeUnit: k,
			lowerTimeUnit: k
		},
		notNice: !0
	}), S;
}
var pU, mU, hU, gU, _U = t((() => {
	M(), X(), gC(), TH(), TV(), q(), sS(), nU(), fH(), Z(), pU = function(e, t, n, r) {
		for (; n < r;) {
			var i = n + r >>> 1;
			e[i][1] < t ? n = i + 1 : r = i;
		}
		return n;
	}, mU = function(e) {
		j(t, e);
		function t(n) {
			var r = e.call(this) || this;
			return r.type = "time", r.parse = t.parse, r._locale = n.locale, r._useUTC = n.useUTC, r._interval = 0, r.brk = rH(r, rS(r, n), null).brk, r;
		}
		return t.prototype.getLabel = function(e) {
			return pS(e.value, pC[fS(uS(this._minLevelUnit))] || pC.second, this._useUTC, this._locale);
		}, t.prototype.getFormattedLabel = function(e, t, n) {
			return mS(e, t, n, this._locale, this._useUTC);
		}, t.prototype.getTicks = function(e) {
			e = e || {};
			var t = this._interval, n = oH(this), r = nS(), i = this.brk, a = r && i, o = [];
			if (!t) return o;
			var s = this._useUTC;
			if (a && e.breakTicks === "only_break") return nS().addBreaksToTicks(o, i.breaks, n), o;
			o = fU(this._minLevelUnit, this._approxInterval, s, n, cH(this), i);
			var c = mC.length - 1, l = 0;
			return R(o, function(e) {
				e.time && (c = Math.min(c, xe(mC, e.time.upperTimeUnit)), l = Math.max(l, e.time.level));
			}), a && nS().pruneTicksByBreak(e.pruneByBreak, o, i.breaks, function(e) {
				return e.value;
			}, this._approxInterval, n), a && e.breakTicks !== "none" && nS().addBreaksToTicks(o, i.breaks, n, function(e) {
				for (var t = Math.max(xe(mC, hS(e.vmin, s)), xe(mC, hS(e.vmax, s))), n = 0, r = 0; r < mC.length; r++) if (!aU(mC[r], e.vmin, e.vmax, s)) {
					n = r;
					break;
				}
				var i = Math.min(n, c);
				return {
					level: l,
					lowerTimeUnit: mC[Math.max(i, t)],
					upperTimeUnit: mC[i]
				};
			}), o;
		}, t.prototype.getMinorTicks = function(e) {
			return tU(this, e, iS(this), this._interval);
		}, t.prototype.setTimeInterval = function(e) {
			this._interval = e.interval, this._approxInterval = e.approxInterval, this._minLevelUnit = e.minLevelUnit;
		}, t.parse = function(e) {
			return at(e) ? Math.round(e) : +sp(e);
		}, t.type = "time", t;
	}(wV), hU = [
		["second", iC],
		["minute", aC],
		["hour", oC],
		["quarter-day", oC * 6],
		["half-day", oC * 12],
		["day", sC * 1.2],
		["half-week", sC * 3.5],
		["week", sC * 7],
		["month", sC * 31],
		["quarter", sC * 95],
		["half-year", cC / 2],
		["year", cC]
	], gU = function(e, t) {
		var n = e.getExtent();
		if (n[0] === n[1] && (n[0] -= sC, n[1] += sC), n[1] === -1e400 && n[0] === 1e400) {
			var r = /* @__PURE__ */ new Date();
			n[1] = +new Date(r.getFullYear(), r.getMonth(), r.getDate()), n[0] = n[1] - sC;
		}
		e.setExtent(n[0], n[1]);
		var i = CH(t.splitNumber, 10), a = cH(e) / i, o = t.minInterval, s = t.maxInterval;
		o != null && a < o && (a = o), s != null && a > s && (a = s);
		var c = hU.length, l = Math.min(pU(hU, a, 0, c), c - 1), u = hU[l][1], d = hU[Math.max(l - 1, 0)][0];
		e.setTimeInterval({
			approxInterval: a,
			interval: u,
			minLevelUnit: d
		});
	}, wV.registerClass(mU);
})), vU, yU, bU, xU, SU, CU, wU, TU = t((() => {
	M(), TV(), iU(), TH(), sS(), nU(), fH(), q(), Z(), X(), vU = 0, yU = 1, bU = 2, xU = function(e) {
		j(t, e);
		function t(n) {
			var r = e.call(this) || this;
			r.type = "log", r.parse = rU.parse, r.base = n.logBase || 10;
			var i = [], a = [], o = r._lookup = {
				from: i,
				to: a
			};
			i[vU] = i[yU] = a[vU] = a[yU] = NaN, iH(r, t.mapperMethods);
			var s = nS(), c = n.breakOption, l = { lookup: o };
			return s && s.parseAxisBreakOptionInwardTransform(c, r, { noNegative: !0 }, bU, l), r.powStub = new rU({ breakParsed: l.original }), r.intervalStub = new rU({ breakParsed: l.transformed }), aH(r, r.intervalStub), r;
		}
		return t.prototype.getTicks = function(e) {
			var t = this.base, n = this.powStub, r = nS(), i = this.intervalStub, a = { lookup: {
				from: i.getExtent(),
				to: n.getExtent()
			} };
			return z(i.getTicks(e || {}), function(e) {
				var i = xH(e.value, t, a), o;
				if (r) {
					var s = r.getTicksBreakOutwardTransform(this, e, iS(n), this._lookup);
					s && (o = s.vBreak, i = s.tickVal);
				}
				return {
					value: i,
					break: o
				};
			}, this);
		}, t.prototype.getMinorTicks = function(e) {
			return tU(this, e, iS(this.powStub), this.intervalStub.getConfig().interval);
		}, t.prototype.getLabel = function(e, t) {
			return this.intervalStub.getLabel(e, t);
		}, t.type = "log", t.mapperMethods = {
			needTransform: function() {
				return !0;
			},
			normalize: function(e) {
				return this.intervalStub.normalize(bH(e, this.base));
			},
			scale: function(e) {
				return xH(this.intervalStub.scale(e), this.base, null);
			},
			transformIn: function(e, t) {
				return e = bH(e, this.base), t && t.depth === 2 ? e : this.intervalStub.transformIn(e, t);
			},
			transformOut: function(e, t) {
				var n = t ? t.depth : null;
				return SU.depth = n, CU.lookup = this._lookup, xH(n === 2 ? e : this.intervalStub.transformOut(e, SU), this.base, CU);
			},
			contain: function(e) {
				return this.powStub.contain(e);
			},
			setExtent: function(e, t) {
				this.setExtent2(0, e, t);
			},
			setExtent2: function(e, t, n) {
				if (!(!gh(t, n) || t <= 0 || n <= 0)) {
					var r = wU, i = wU;
					if (e === 0) {
						var a = this._lookup;
						r = a.to, i = a.from;
					}
					this.powStub.setExtent2(e, r[vU] = t, r[yU] = n);
					var o = this.base;
					this.intervalStub.setExtent2(e, i[vU] = bH(t, o), i[yU] = bH(n, o));
				}
			},
			getFilter: function() {
				return { g: 0 };
			},
			sanitize: function(e, t) {
				return gh(t[0], t[1]) && hp(e) && e <= 0 && (e = t[0]), e;
			},
			getDefaultStartValue: function() {
				return 1;
			},
			getExtent: function() {
				return this.powStub.getExtent();
			},
			getExtentUnsafe: function(e, t) {
				return t === null ? this.powStub.getExtentUnsafe(e, null) : this.intervalStub.getExtentUnsafe(e, t);
			}
		}, t;
	}(wV), wV.registerClass(xU), SU = {}, CU = {}, wU = [];
})), EU, eW = t((() => {
	EU = {
		value: 1,
		category: 1,
		time: 1,
		log: 1
	};
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/axisHelper.js
function tW(e) {
	var t = e.get("type");
	return (t == null || !St(EU, t) && !wV.getClass(t)) && (t = "value"), t;
}
function nW(e, t, n) {
	var r = nS(), i;
	switch (r && (i = lW(e, t, n)), t) {
		case "category": return new EH({
			ordinalMeta: e.getOrdinalMeta ? e.getOrdinalMeta() : e.getCategories(),
			extent: uh()
		});
		case "time": return new mU({
			locale: e.ecModel.getLocaleModel(),
			useUTC: e.ecModel.get("useUTC"),
			breakOption: i
		});
		case "log": return new xU({
			logBase: e.get("logBase"),
			breakOption: i
		});
		case "value": return new rU({ breakOption: i });
		default: return new ((wV.getClass(t)) || rU)({});
	}
}
function rW(e) {
	var t = e.getLabelModel().get("formatter");
	if (e.type === "time") {
		var n = function(e) {
			return !H(e) && !V(e) ? cS(e) : e;
		}(t);
		return function(t, r) {
			return e.scale.getFormattedLabel(t, r, n);
		};
	}
	if (H(t)) return function(n) {
		var r = e.scale.getLabel(n);
		return t.replace("{value}", r ?? "");
	};
	if (V(t)) {
		if (e.type === "category") return function(n, r) {
			return t(iW(e, n), n.value - e.scale.getExtent()[0], null);
		};
		var r = nS();
		return function(n, i) {
			var a = null;
			return r && (a = r.makeAxisLabelFormatterParamBreak(a, n.break)), t(iW(e, n), i, a);
		};
	}
	return function(t) {
		return e.scale.getLabel(t);
	};
}
function iW(e, t) {
	var n = e.scale;
	return _H(n) ? n.getLabel(t) : t.value;
}
function aW(e) {
	return e.get("interval") ?? "auto";
}
function oW(e, t) {
	var n = {};
	return R(e.mapDimensionsAll(t), function(t) {
		n[function(e, t) {
			return vV(e, t) ? e.getCalculationInfo("stackResultDimension") : t;
		}(e, t)] = !0;
	}), tt(n);
}
function sW(e) {
	return e === "middle" || e === "center";
}
function cW(e) {
	return e.getShallow("show");
}
function lW(e, t, n) {
	var r = e.get("breaks", !0);
	if (r != null) return !nS() || !n || t === "category" ? void 0 : r;
}
function uW(e, t, n, r, i, a) {
	var o = gH(e), s = o ? e.intervalStub : e;
	if (s.setExtent(r[0], r[1]), o) {
		var c = e.powStub, l = { depth: 2 }, u = e.transformOut(r[0], l), d = e.transformOut(r[1], l), f = function(e, t) {
			return [e[0] !== t[0], e[1] !== t[1]];
		}(n, r);
		t[0] && !f[0] && (u = i[0]), t[1] && !f[1] && (d = i[1]), c.setExtent(u, d);
	}
	s.setConfig(a);
}
function dW(e, t) {
	return _H(e) ? e.getRawOrdinalNumber(t.value) : t.value;
}
function fW(e, t) {
	return _H(e) && !!t.get("boundaryGap");
}
var pW, mW = t((() => {
	q(), eU(), iU(), TV(), _U(), TU(), eW(), yV(), gC(), sS(), TH(), Z(), fH(), pW = rh();
})), hW, gW = t((() => {
	hW = function() {
		function e() {}
		return e.prototype.needIncludeZero = function() {
			return !this.option.scale;
		}, e.prototype.getCoordSysModel = function() {}, e;
	}();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/axisStatistics.js
function _W(e, t) {
	var n = e.model, r = tG(dP(n.ecModel)).keyed, i = r && r.get(t);
	return i && i.get(n.uid);
}
function vW(e, t) {
	var n = [];
	return yW(e.model.ecModel, function(e) {
		for (var r = 0; r < t.length; r++) t[r] && e.serByIdx[t[r].seriesIndex] && n.push(bW(e));
	}), n;
}
function yW(e, t) {
	var n = tG(dP(e)).keyed;
	n && n.each(function(e, n) {
		e.each(function(e, r) {
			t(e, n, r);
		});
	});
}
function bW(e) {
	return { liPosMinGap: e ? e.liPosMinGap : void 0 };
}
function xW(e, t, n) {
	var r = _W(e, t);
	r && SW(e.model.ecModel, r.sers, n);
}
function SW(e, t, n) {
	if (t) for (var r = 0; r < t.length; r++) {
		var i = t[r];
		e.isSeriesFiltered(i) || n(i);
	}
}
function CW(e, t) {
	var n = e.model, r = tG(dP(n.ecModel)).keys;
	r && R(r.get(n.uid), function(e) {
		t(e);
	});
}
function wW(e) {
	var t = nG(uP(e)), n = t.keyed || (t.keyed = G());
	yW(e, function(t, r, i) {
		var a = n.get(r) || n.set(r, G()), o = a.get(i) || a.set(i, {});
		t.metrics.liPosMinGap && rG.liPosMinGap(e, t, o);
	});
}
function TW(e, t, n) {
	if (e) {
		var r = t.ecModel, i = tG(dP(r)), a = e.model.uid, o = i.axSer || (i.axSer = G());
		(o.get(a) || o.set(a, [])).push(t);
		var s = t.subType, c = t.getBaseAxis() === e, l = iG.get(EW(s, c, n)) || iG.get(EW(s, c, null));
		if (l) {
			var u = i.keyed || (i.keyed = G()), d = i.keys || (i.keys = G()), f = l.key, p = u.get(f) || u.set(f, G()), m = p.get(a);
			m || (m = p.set(a, {
				axis: e,
				sers: [],
				serByIdx: []
			}), m.metrics = l.getMetrics(e), (d.get(a) || d.set(a, [])).push(f)), m.sers.push(t), m.serByIdx[t.seriesIndex] = t;
		}
	}
}
function EW(e, t, n) {
	return e + "|&" + W(t, !0) + "|&" + (n || "");
}
var eG, tG, nG, rG, iG, aG = t((() => {
	q(), Z(), pP(), eG = vh(), tG = rh(), nG = rh(), rG = {}, iG = G();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/scaleRawExtentInfo.js
function oG(e, t) {
	var n = e.scale, r = e.dataMM;
	n.sanitize && (t[0] = n.sanitize(t[0], r), t[1] = n.sanitize(t[1], r), _h(t));
}
function sG(e, t) {
	return t == null ? null : ut(t) ? NaN : e.parse(t);
}
function cG(e, t) {
	var n;
	if (_H(e)) n = [0, 0];
	else {
		var r = t.get("boundaryGap");
		typeof r == "boolean" && (r = null), n = B(r) ? r : [r, r];
	}
	return [lG(n[0]), lG(n[1])];
}
function lG(e) {
	return yd(typeof e == "boolean" ? 0 : e, 1) || 0;
}
function uG(e) {
	var t = vG(e.scale);
	return t.extent || (t.extent = uh()), t;
}
function dG(e, t) {
	uG(e).dimIdxInCoord = t.get(e.dim);
}
function fG(e, t) {
	var n = e.scale, r = e.model, i = e.dim;
	n.rawExtentInfo || pG(n, e, i, r, t);
}
function pG(e, t, n, r, i) {
	var a = uG(t), o = a.extent, s = !1;
	(function(e, t) {
		var n = e.model.ecModel, r = tG(dP(n)).axSer;
		r && SW(n, r.get(e.model.uid), t);
	})(t, function(r) {
		if (r.boxCoordinateSystem) {
			var i = tw(r).coord, c = a.dimIdxInCoord;
			if (c >= 0 && B(i)) {
				var l = i[c];
				l != null && !B(l) && dh(o, e.parse(l));
			}
		} else if (r.coordinateSystem) {
			var u = r.getData();
			if (u) {
				var d = e.getFilter ? e.getFilter() : null;
				R(oW(u, n), function(e) {
					mh(o, u.getApproximateExtent(e, d));
				});
			}
			r.__requireStartValue && r.__requireStartValue(t) && (s = !0);
		}
	});
	var c = gG(e, t, r);
	mG(e, new bG(e, r, o, s, c), i), a.extent = null;
}
function mG(e, t, n) {
	e.rawExtentInfo = t, t.from = n;
}
function hG(e, t, n, r, i) {
	e.rawExtentInfo || function(e, t) {
		var n = e.scale;
		mG(n, new bG(n, e.model, t, !1, !1), yG);
	}({
		scale: e,
		model: t
	}, i || uh());
	var a = e.rawExtentInfo.makeFinal(), o = a.effMM;
	return e.setExtent(o[0], o[1]), e.setBlank(a.isBlank), r && a.tggAxInv && n && !n.get("legacyMinMaxDontInverseAxis") && (r.inverse = !r.inverse), a;
}
function gG(e, t, n) {
	var r = fW(e, n), i = n.get("containShape", !0);
	if (i == null && !r && (i = !0), !i) return !1;
	var a = !1;
	return CW(t, function(e) {
		a = !!xG.get(e) || a;
	}), a;
}
function _G(e, t, n, r) {
	if (n.ctnShp) {
		var i;
		if (CW(e, function(t) {
			var n = xG.get(t);
			if (n) {
				var a = n(e, r);
				a && (i = i || [0, 0], fh(i, a[0]), ph(i, a[1]), function(e) {
					pW(e).noOnMyZero = !0;
				}(e));
			}
		}), i) {
			var a = t.getExtent();
			if (_H(t)) e.onBand || t.setExtent2(1, vp(a[0], a[0] + i[0]), yp(a[1], a[1] + i[1]));
			else {
				var o = a.slice();
				n.zoomFixMM[0] || (o[0] = vp(o[0], t.transformOut(t.transformIn(o[0], null) + i[0], null))), n.zoomFixMM[1] || (o[1] = yp(o[1], t.transformOut(t.transformIn(o[1], null) + i[1], null))), (o[0] < a[0] || o[1] > a[1]) && t.setExtent2(1, o[0], o[1]);
			}
		}
	}
}
var vG, yG, bG, xG, SG = t((() => {
	q(), wd(), TH(), Z(), mW(), cw(), X(), fH(), aG(), vG = rh(), yG = 3, bG = function() {
		function e(e, t, n, r, i) {
			var a = _H(e), o = a ? t.getCategories().length : null, s;
			if (a) {
				var c = t.getCategories(!0);
				s = c && !c.length;
			}
			var l = n.slice();
			(mH(e) || gH(e) || hH(e)) && (fh(l, sG(e, t.get("dataMin", !0))), ph(l, sG(e, t.get("dataMax", !0)))), function(e) {
				var t = e[1] - e[0];
				return isFinite(t) && t >= 0;
			}(l) || (l[0] = l[1] = NaN);
			var u = [], d = [!1, !1], f = t.get("min", !0);
			f === "dataMin" ? (u[0] = l[0], d[0] = !0) : (u[0] = sG(e, V(f) ? f({
				min: l[0],
				max: l[1]
			}) : f), d[0] = u[0] != null);
			var p = t.get("max", !0);
			p === "dataMax" ? (u[1] = l[1], d[1] = !0) : (u[1] = sG(e, V(p) ? p({
				min: l[0],
				max: l[1]
			}) : p), d[1] = u[1] != null);
			var m = cG(e, t), h = a ? null : l[1] - l[0] || Math.abs(l[0]);
			u[0] ?? (u[0] = a ? s ? l[0] : o ? 0 : NaN : l[0] - m[0] * h), u[1] ?? (u[1] = a ? s ? l[1] : o ? o - 1 : NaN : l[1] + m[1] * h), !hh(u[0]) && (u[0] = NaN), !hh(u[1]) && (u[1] = NaN);
			var g = s || ut(u[0]) || ut(u[1]) || a && !o, _ = mH(e), v = _ && t.needIncludeZero && t.needIncludeZero();
			v && (u[0] > 0 && u[1] > 0 && !d[0] && (u[0] = 0), u[0] < 0 && u[1] < 0 && !d[1] && (u[1] = 0));
			var y = !1;
			u[0] > u[1] && (u.reverse(), y = !0);
			var b = sG(e, t.get("startValue", !0)), x = b != null;
			!hp(b) && r && (b = e.getDefaultStartValue ? e.getDefaultStartValue() : 0), hp(b) && (x || !_ || v) && (b < u[0] && !d[0] ? (u[0] = b, d[0] = !0) : b > u[1] && !d[1] && (u[1] = b, d[1] = !0)), oG(this._i = {
				scale: e,
				dataMM: l,
				noZoomEffMM: u,
				zoomMM: [],
				fixMM: d,
				zoomFixMM: [!1, !1],
				startValue: b,
				isBlank: g,
				incl0: v,
				tggAxInv: y,
				ctnShp: i
			}, u);
		}
		return e.prototype.makeNoZoom = function() {
			return this._i.noZoomEffMM.slice();
		}, e.prototype.makeFinal = function() {
			var e = this._i, t = e.zoomMM, n = e.noZoomEffMM, r = e.zoomFixMM, i = e.fixMM, a = {
				fixMM: i,
				zoomFixMM: r,
				isBlank: e.isBlank,
				incl0: e.incl0,
				tggAxInv: e.tggAxInv,
				ctnShp: e.ctnShp,
				effMM: n.slice()
			}, o = a.effMM;
			return t[0] != null && (o[0] = t[0], i[0] = r[0] = !0), t[1] != null && (o[1] = t[1], i[1] = r[1] = !0), oG(e, o), a;
		}, e.prototype.makeRenderInfo = function() {
			return { startValue: this._i.startValue };
		}, e.prototype.setZoomMM = function(e, t) {
			this._i.zoomMM[e] = t;
		}, e;
	}(), xG = G();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/axisNiceTicks.js
function CG(e, t) {
	var n = gH(e), r = n ? e.intervalStub : e, i = t.fixMinMax || [], a = n ? e.getExtent() : null, o = r.getExtent(), s = SH(o, i, t.rawExtentResult);
	r.setExtent(s[0], s[1]), s = r.getExtent();
	var c = n ? TG(r, t) : wG(r, t), l = c.intervalPrecision, u = c.interval, d = t.userInterval;
	d != null && (c.interval = d, c.intervalPrecision = yH(d)), i[0] || (s[0] = Ef(Sp(s[0] / u) * u, l)), i[1] || (s[1] = Ef(Cp(s[1] / u) * u, l)), d != null && (c.niceExtent = s.slice()), uW(e, i, o, s, a, c);
}
function wG(e, t) {
	var n = CH(t.splitNumber, 5), r = cH(e), i = t.minInterval, a = t.maxInterval, o = up(r / n, !0);
	i != null && o < i && (o = i), a != null && o > a && (o = a);
	var s = yH(o), c = e.getExtent(), l = [Ef(Cp(c[0] / o) * o, s), Ef(Sp(c[1] / o) * o, s)];
	return {
		interval: o,
		intervalPrecision: s,
		niceExtent: l
	};
}
function TG(e, t) {
	var n = CH(t.splitNumber, 10), r = e.getExtent(), i = cH(e), a = yp(cp(i), 1);
	n / i * a <= .5 && (a *= 10);
	var o = yH(a), s = [Ef(Cp(r[0] / a) * a, o), Ef(Sp(r[1] / a) * a, o)];
	return {
		intervalPrecision: o,
		interval: a,
		niceExtent: s
	};
}
function EG(e) {
	var t = e.scale, n = e.model;
	eK(t, n, n.axis, n.ecModel, null);
}
function eK(e, t, n, r, i) {
	var a = hG(e, t, r, n, i), o = mH(e) || hH(e);
	(function(e, t) {
		tK[e.type](e, t);
	})(e, {
		splitNumber: t.get("splitNumber"),
		fixMinMax: a.fixMM,
		userInterval: t.get("interval"),
		minInterval: o ? t.get("minInterval") : null,
		maxInterval: o ? t.get("maxInterval") : null,
		rawExtentResult: a
	}), n && r && _G(n, e, a, r);
}
var tK, nK = t((() => {
	q(), TH(), X(), mW(), _U(), SG(), fH(), tK = {
		interval: CG,
		log: CG,
		time: gU,
		ordinal: Ct
	};
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/extension.js
function rK(e) {
	B(e) ? R(e, function(e) {
		rK(e);
	}) : xe(iK, e) >= 0 || (iK.push(e), V(e) && (e = { install: e }), e.install(aK));
}
var iK, aK, oK = t((() => {
	tB(), _j(), tM(), Ew(), hj(), q(), sP(), Sf(), lP(), iK = [], aK = {
		registerPreprocessor: iL,
		registerProcessor: aL,
		registerPostInit: oL,
		registerPostUpdate: sL,
		registerUpdateLifecycle: cL,
		registerAction: lL,
		registerCoordinateSystem: uL,
		registerLayout: dL,
		registerVisual: fL,
		registerTransform: eB,
		registerLoading: mL,
		registerMap: hL,
		registerImpl: aP,
		PRIORITY: sR,
		ComponentModel: Tw,
		ComponentView: gj,
		SeriesModel: mj,
		ChartView: Ej,
		registerComponentModel: function(e) {
			Tw.registerClass(e);
		},
		registerComponentView: function(e) {
			gj.registerClass(e);
		},
		registerSeriesModel: function(e) {
			mj.registerClass(e);
		},
		registerChartView: function(e) {
			Ej.registerClass(e);
		},
		registerCustomSeries: function(e, t) {
			{
				let n = e;
				cP[n] = t;
			}
		},
		registerSubTypeDefaulter: function(e, t) {
			Tw.registerSubTypeDefaulter(e, t);
		},
		registerPainter: function(e, t) {
			{
				let n = e;
				yf[n] = t;
			}
		}
	};
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/axisTickLabelBuilder.js
function sK(e) {
	return {
		out: { noPxChangeTryDetermine: [] },
		kind: e
	};
}
function cK(e, t) {
	var n = e.getLabelModel().get("customValues");
	if (n) {
		var r = e.scale;
		return { labels: z(lK(n, r), function(t, n) {
			return {
				formattedLabel: rW(e)(t, n),
				rawLabel: r.getLabel(t),
				tick: t
			};
		}) };
	}
	return e.type === "category" ? function(e, t) {
		var n = e.getLabelModel(), r = uK(e, n, t);
		return !n.get("show") || e.scale.isBlank() ? { labels: [] } : r;
	}(e, t) : function(e) {
		var t = e.scale.getTicks(), n = rW(e);
		return { labels: z(t, function(t, r) {
			return {
				formattedLabel: n(t, r),
				rawLabel: e.scale.getLabel(t),
				tick: t
			};
		}) };
	}(e);
}
function lK(e, t) {
	var n = t.getExtent(), r = [];
	return R(e, function(e) {
		(e = t.parse(e)) >= n[0] && e <= n[1] && r.push(e);
	}), yh(r, xh, null), ep(r), z(r, function(e) {
		return { value: e };
	});
}
function uK(e, t, n) {
	var r = wK(e), i = aW(t), a = n.kind === SK.estimate;
	if (!a) {
		var o = pK(r, i);
		if (o) return o;
	}
	var s, c;
	V(i) ? s = yK(e, i, !1) : (c = i === "auto" ? hK(e, n) : i, s = yK(e, c, !1));
	var l = {
		labels: s,
		labelCategoryInterval: c
	};
	return a ? n.out.noPxChangeTryDetermine.push(function() {
		return mK(r, i, l), !0;
	}) : mK(r, i, l), l;
}
function dK(e, t) {
	var n = CK(e), r = aW(t), i = pK(n, r);
	if (i) return i;
	var a, o;
	if ((!t.get("show") || e.scale.isBlank()) && (a = []), V(r)) a = yK(e, r, !0);
	else if (r === "auto") {
		var s = uK(e, e.getLabelModel(), sK(SK.determine));
		o = s.labelCategoryInterval, a = z(s.labels, function(e) {
			return e.tick;
		});
	} else o = r, a = yK(e, o, !0);
	return mK(n, r, {
		ticks: a,
		tickCategoryInterval: o
	});
}
function fK(e) {
	return function(t) {
		return xK(t)[e] || (xK(t)[e] = { list: [] });
	};
}
function pK(e, t) {
	for (var n = 0; n < e.list.length; n++) if (e.list[n].key === t) return e.list[n].value;
}
function mK(e, t, n) {
	return e.list.push({
		key: t,
		value: n
	}), n;
}
function hK(e, t) {
	if (t.kind === SK.estimate) {
		var n = e.calculateCategoryInterval(t);
		return t.out.noPxChangeTryDetermine.push(function() {
			return xK(e).autoInterval = n, !0;
		}), n;
	}
	return xK(e).autoInterval ?? (xK(e).autoInterval = e.calculateCategoryInterval(t));
}
function gK(e, t) {
	var n = t.kind, r = function(e) {
		var t = e.getLabelModel();
		return {
			axisRotate: e.getRotate ? e.getRotate() : e.isHorizontal && !e.isHorizontal() ? 90 : 0,
			labelRotate: t.get("rotate") || 0,
			font: t.getFont()
		};
	}(e), i = rW(e), a = (r.axisRotate - r.labelRotate) / 180 * Math.PI, o = e.scale, s = o.getExtent(), c = o.count();
	if (s[1] - s[0] < 1) return 0;
	var l = 1;
	c > 40 && (l = Math.max(1, Math.floor(c / 40)));
	for (var u = s[0], d = e.dataToCoord(u + 1) - e.dataToCoord(u), f = Math.abs(d * Math.cos(a)), p = Math.abs(d * Math.sin(a)), m = 0, h = 0; u <= s[1]; u += l) {
		var g = 0, _ = 0, v = hd(i({ value: u }), r.font, "center", "top");
		g = v.width * 1.3, _ = v.height * 1.3, m = Math.max(m, g, 7), h = Math.max(h, _, 7);
	}
	var y = m / f, b = h / p;
	isNaN(y) && (y = 1e400), isNaN(b) && (b = 1e400);
	var x = Math.max(0, Math.floor(Math.min(y, b)));
	return n === SK.estimate ? (t.out.noPxChangeTryDetermine.push(K(_K, null, e, x, c)), x) : vK(e, x, c) ?? x;
}
function _K(e, t, n) {
	return vK(e, t, n) == null;
}
function vK(e, t, n) {
	var r = bK(e.model), i = e.getExtent(), a = r.lastAutoInterval, o = r.lastTickCount;
	if (a != null && o != null && Math.abs(a - t) <= 1 && Math.abs(o - n) <= 1 && a > t && r.axisExtent0 === i[0] && r.axisExtent1 === i[1]) return a;
	r.lastTickCount = n, r.lastAutoInterval = t, r.axisExtent0 = i[0], r.axisExtent1 = i[1];
}
function yK(e, t, n) {
	var r = rW(e), i = e.scale, a = [], o = V(t);
	return wH(i, o ? 0 : t, function(e, s) {
		var c = i.getLabel(e);
		if (o) {
			var l = !!t(e.value, c);
			if (e.offInterval = !l, !l && !s) return;
		}
		a.push(n ? e : {
			formattedLabel: r(e),
			rawLabel: c,
			tick: e
		});
	}), a;
}
var bK, xK, SK, CK, wK, TK = t((() => {
	q(), wd(), Z(), mW(), X(), TH(), bK = rh(), xK = rh(), SK = {
		estimate: 1,
		determine: 2
	}, CK = fK("axisTick"), wK = fK("axisLabel");
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/axisBand.js
function EK(e, t) {
	t = t || {};
	var n = {
		w: NaN,
		w2: NaN
	}, r = e.scale, i = t.fromStat, a = t.min, o = function(e) {
		var t = sH(e, 3);
		return t[1] - t[0];
	}(r);
	hp(o) || (o = NaN);
	var s = e.getExtent(), c = bp(s[1] - s[0]);
	return _H(r) ? function(e, t, n, r) {
		var i = t.onBand, a = n + +!!i;
		a === 0 && (a = 1), e.w = r / a, !i && n && r && (e.w2 = e.w * n / r);
	}(n, e, o, c) : i && eq(n, e, o, c, i), a != null && (n.w = hp(n.w) ? yp(a, n.w) : a), n;
}
function eq(e, t, n, r, i) {
	var a = !1, o = -1e400;
	R(i.key ? [function(e, t) {
		return bW(_W(e, t));
	}(t, i.key)] : vW(t, i.sers || []), function(e) {
		var t = e.liPosMinGap;
		t != null && (t > 0 ? (t > o && (o = t), a = !1) : t === -2 && (a = !0));
	}), hp(n) && n > 0 && hp(o) ? (e.w = r / n * o, e.w2 = o) : a && (e.w = r * tq, e.w2 = e.w * n / r);
}
var tq, nq = t((() => {
	q(), TH(), X(), aG(), fH(), tq = .8;
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/Axis.js
function rq(e) {
	var t = e.getExtent();
	if (e.onBand) {
		var n = (t[1] - t[0]) / e.scale.count() / 2;
		t[0] += n, t[1] -= n;
	}
	return t;
}
function iq(e, t, n) {
	var r = t.length;
	if (!e.onBand || n || !r) return !1;
	var i = EK(e).w;
	if (!i) return !1;
	R(t, function(e) {
		e.coord -= i / 2;
	});
	var a = e.scale.getExtent(), o = t[r - 1];
	return o.tick.offInterval && t.pop(), t.push({
		coord: o.coord + i,
		tick: { value: a[1] + 1 }
	}), !0;
}
var aq, oq, sq = t((() => {
	q(), X(), TK(), TH(), nq(), mW(), aq = [0, 1], oq = function() {
		function e(e, t, n) {
			this.onBand = !1, this.inverse = !1, this.dim = e, this.scale = t, this._extent = n || [0, 0];
		}
		return e.prototype.contain = function(e) {
			var t = this._extent, n = Math.min(t[0], t[1]), r = Math.max(t[0], t[1]);
			return e >= n && e <= r;
		}, e.prototype.containData = function(e) {
			return this.scale.contain(this.scale.parse(e));
		}, e.prototype.getExtent = function() {
			return this._extent.slice();
		}, e.prototype.setExtent = function(e, t) {
			var n = this._extent;
			n[0] = e, n[1] = t;
		}, e.prototype.dataToCoord = function(e, t) {
			var n = this.scale;
			return e = n.normalize(n.parse(e)), Cf(e, aq, rq(this), t);
		}, e.prototype.coordToData = function(e, t) {
			var n = Cf(e, rq(this), aq, t);
			return this.scale.scale(n);
		}, e.prototype.pointToData = function(e, t) {}, e.prototype.getTicksCoords = function(e) {
			e = e || {};
			var t = e.tickModel || this.getTickModel(), n = z(function(e, t, n) {
				var r = e.scale, i = e.getTickModel().get("customValues");
				return i ? { ticks: lK(i, r) } : e.type === "category" ? dK(e, t) : { ticks: r.getTicks(n) };
			}(this, t, {
				breakTicks: e.breakTicks,
				pruneByBreak: e.pruneByBreak
			}).ticks, function(e) {
				return {
					coord: this.dataToCoord(dW(this.scale, e)),
					tick: e
				};
			}, this), r = t.get("alignWithLabel"), i = iq(this, n, r);
			return z(n, function(e) {
				return {
					coord: e.coord,
					tickValue: e.tick.value,
					onBand: i
				};
			});
		}, e.prototype.getMinorTicksCoords = function() {
			if (_H(this.scale)) return [];
			var e = this.model.getModel("minorTick").get("splitNumber");
			return e > 0 && e < 100 || (e = 5), z(this.scale.getMinorTicks(e), function(e) {
				return z(e, function(e) {
					return {
						coord: this.dataToCoord(e),
						tickValue: e
					};
				}, this);
			}, this);
		}, e.prototype.getViewLabels = function(e) {
			return e = e || sK(SK.determine), cK(this, e).labels;
		}, e.prototype.getLabelModel = function() {
			return this.model.getModel("axisLabel");
		}, e.prototype.getTickModel = function() {
			return this.model.getModel("axisTick");
		}, e.prototype.getBandWidth = function() {
			return EK(this, { min: 1 }).w;
		}, e.prototype.calculateCategoryInterval = function(e) {
			return e = e || sK(SK.determine), gK(this, e);
		}, e;
	}();
})), cq = t((() => {
	cV(), Sf(), rr(), q(), Ec(), cM(), CV(), mW(), gW(), l9(), Sw(), yV(), Sy(), x7(), nK(), fV(), nF(), f3(), oK(), he(), M(), ga(), X(), gC(), r7(), ew(), ce(), sq(), pI();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/label/labelGuideHelper.js
function lq(e, t, n, r, i, a, o, s) {
	var c = i - e, l = a - t, u = n - e, d = r - t, f = Math.sqrt(u * u + d * d);
	u /= f, d /= f;
	var p = (c * u + l * d) / f;
	s && (p = Math.min(Math.max(p, 0), 1)), p *= f;
	var m = o[0] = e + p * u, h = o[1] = t + p * d;
	return Math.sqrt((m - i) * (m - i) + (h - a) * (h - a));
}
function uq(e, t) {
	if (t <= 180 && t > 0) {
		t = t / 180 * Math.PI, gq.fromArray(e[0]), _q.fromArray(e[1]), vq.fromArray(e[2]), J.sub(yq, gq, _q), J.sub(bq, vq, _q);
		var n = yq.len(), r = bq.len();
		if (!(n < .001 || r < .001)) {
			yq.scale(1 / n), bq.scale(1 / r);
			var i = yq.dot(bq);
			if (Math.cos(t) < i) {
				var a = lq(_q.x, _q.y, vq.x, vq.y, gq.x, gq.y, xq, !1);
				Sq.fromArray(xq), Sq.scaleAndAdd(bq, a / Math.tan(Math.PI - t));
				var o = vq.x === _q.x ? (Sq.y - _q.y) / (vq.y - _q.y) : (Sq.x - _q.x) / (vq.x - _q.x);
				if (isNaN(o)) return;
				o < 0 ? J.copy(Sq, _q) : o > 1 && J.copy(Sq, vq), Sq.toArray(e[1]);
			}
		}
	}
}
function dq(e, t, n) {
	if (n <= 180 && n > 0) {
		n = n / 180 * Math.PI, gq.fromArray(e[0]), _q.fromArray(e[1]), vq.fromArray(e[2]), J.sub(yq, _q, gq), J.sub(bq, vq, _q);
		var r = yq.len(), i = bq.len();
		if (!(r < .001 || i < .001) && (yq.scale(1 / r), bq.scale(1 / i), yq.dot(t) < Math.cos(n))) {
			var a = lq(_q.x, _q.y, vq.x, vq.y, gq.x, gq.y, xq, !1);
			Sq.fromArray(xq);
			var o = Math.PI / 2, s = o + Math.acos(bq.dot(t)) - n;
			if (s >= o) J.copy(Sq, vq);
			else {
				Sq.scaleAndAdd(bq, a / Math.tan(Math.PI / 2 - s));
				var c = vq.x === _q.x ? (Sq.y - _q.y) / (vq.y - _q.y) : (Sq.x - _q.x) / (vq.x - _q.x);
				if (isNaN(c)) return;
				c < 0 ? J.copy(Sq, _q) : c > 1 && J.copy(Sq, vq);
			}
			Sq.toArray(e[1]);
		}
	}
}
function fq(e, t, n, r) {
	var i = n === "normal", a = i ? e : e.ensureState(n);
	a.ignore = t;
	var o = r.get("smooth");
	o = o === !0 ? .3 : Math.max(+o, 0) || 0, a.shape = a.shape || {}, a.shape.smooth = o;
	var s = r.getModel("lineStyle").getLineStyle();
	i ? e.useStyle(s) : a.style = s;
}
function pq(e, t) {
	var n = t.smooth, r = t.points;
	if (r) {
		if (e.moveTo(r[0][0], r[0][1]), n > 0 && r.length >= 3) {
			var i = tr(r[0], r[1]), a = tr(r[1], r[2]);
			if (!i || !a) {
				e.lineTo(r[1][0], r[1][1]), e.lineTo(r[2][0], r[2][1]);
				return;
			}
			var o = Math.min(i, a) * n, s = wn([], r[1], r[0], o / i), c = wn([], r[1], r[2], o / a), l = wn([], s, c, .5);
			e.bezierCurveTo(s[0], s[1], s[0], s[1], l[0], l[1]), e.bezierCurveTo(c[0], c[1], c[0], c[1], r[2][0], r[2][1]);
		} else for (var u = 1; u < r.length; u++) e.lineTo(r[u][0], r[u][1]);
	}
}
function mq(e, t, n) {
	var r = e.getTextGuideLine(), i = e.getTextContent();
	if (!i) r && e.removeTextGuideLine();
	else {
		for (var a = t.normal, o = a.get("show"), s = i.ignore, c = 0; c < r3.length; c++) {
			var l = r3[c], u = t[l], d = l === "normal";
			if (u) {
				var f = u.get("show");
				if ((d ? s : W(i.states[l] && i.states[l].ignore, s)) || !W(f, o)) {
					var p = d ? r : r && r.states[l];
					p && (p.ignore = !0), r && fq(r, !0, l, u);
					continue;
				}
				r || (r = new _b(), e.setTextGuideLine(r), d || !s && o || fq(r, !0, "normal", t.normal), e.stateProxy && (r.stateProxy = e.stateProxy)), fq(r, !1, l, u);
			}
		}
		if (r) {
			be(r.style, n), r.style.fill = null;
			var m = a.get("showAbove"), h = e.textGuideLineConfig = e.textGuideLineConfig || {};
			h.showAbove = m || !1, r.buildPath = pq;
		}
	}
}
function hq(e, t) {
	t = t || "labelLine";
	for (var n = { normal: e.getModel(t) }, r = 0; r < n3.length; r++) {
		var i = n3[r];
		n[i] = e.getModel([i, t]);
	}
	return n;
}
var gq, _q, vq, yq, bq, xq, Sq, Cq = t((() => {
	r7(), d0(), q(), rr(), f3(), u0.CMD, gq = new J(), _q = new J(), vq = new J(), yq = new J(), bq = new J(), xq = [], Sq = new J();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/label/labelLayoutHelper.js
function wq(e, t, n) {
	n = n || dJ, t ? e.dirty |= n : e.dirty &= ~n;
}
function Tq(e, t) {
	return t = t || dJ, e.dirty == null || !!(e.dirty & t);
}
function Eq(e) {
	if (e) return Tq(e) && eJ(e, e.label, e), e;
}
function eJ(e, t, n) {
	var r = t.getComputedTransform();
	e.transform = p5(e.transform, r);
	var i = e.localRect = f5(e.localRect, t.getBoundingRect()), a = t.style, o = a.margin, s = n && n.marginForce, c = n && n.minMarginForce, l = n && n.marginDefault, u = a.__marginType;
	u == null && l && (o = l, u = b7.textMargin);
	for (var d = 0; d < 4; d++) fJ[d] = u === b7.minMargin && c && c[d] != null ? c[d] : s && s[d] != null ? s[d] : o ? o[d] : 0;
	u === b7.textMargin && o5(i, fJ, !1, !1);
	var f = e.rect = f5(e.rect, i);
	return r && f.applyTransform(r), u === b7.minMargin && o5(f, fJ, !1, !1), e.axisAligned = d5(r), (e.label = e.label || {}).ignore = t.ignore, wq(e, !1), wq(e, !0, uJ), e;
}
function tJ(e, t, n) {
	return e.transform = p5(e.transform, n), e.localRect = f5(e.localRect, t), e.rect = f5(e.rect, t), n && e.rect.applyTransform(n), e.axisAligned = d5(n), e.obb = void 0, (e.label = e.label || {}).ignore = !1, e;
}
function nJ(e, t) {
	if (e) {
		e.label.x += t.x, e.label.y += t.y, e.label.markRedraw();
		var n = e.transform;
		n && (n[4] += t.x, n[5] += t.y);
		var r = e.rect;
		r && (r.x += t.x, r.y += t.y);
		var i = e.obb;
		i && i.fromBoundingRect(e.localRect, n);
	}
}
function rJ(e, t) {
	for (var n = 0; n < cJ.length; n++) {
		var r = cJ[n];
		e[r] ?? (e[r] = t[r]);
	}
	return Eq(e);
}
function iJ(e) {
	var t = e.obb;
	return (!t || Tq(e, uJ)) && (e.obb = t = t || new b8(), t.fromBoundingRect(e.localRect, e.transform), wq(e, !1, uJ)), t;
}
function aJ(e, t, n, r, i) {
	var a = e.length, o = S5[t], s = C5[t];
	if (a < 2) return !1;
	e.sort(function(e, t) {
		return e.rect[o] - t.rect[o];
	});
	for (var c = 0, l, u = !1, d = 0, f = 0; f < a; f++) {
		var p = e[f], m = p.rect;
		(l = m[o] - c) < 0 && (m[o] -= l, p.label[o] -= l, u = !0);
		var h = Math.max(-l, 0);
		d += h, c = m[o] + m[s];
	}
	d > 0 && i && S(-d / a, 0, a);
	var g = e[0], _ = e[a - 1], v, y;
	b(), v < 0 && C(-v, .8), y < 0 && C(y, .8), b(), x(v, y, 1), x(y, v, -1), b(), v < 0 && w(-v), y < 0 && w(y);
	function b() {
		v = g.rect[o] - n, y = r - _.rect[o] - _.rect[s];
	}
	function x(e, t, n) {
		if (e < 0) {
			var r = Math.min(t, -e);
			if (r > 0) {
				S(r * n, 0, a);
				var i = r + e;
				i < 0 && C(-i * n, 1);
			} else C(-e * n, 1);
		}
	}
	function S(t, n, r) {
		t !== 0 && (u = !0);
		for (var i = n; i < r; i++) {
			var a = e[i], s = a.rect;
			s[o] += t, a.label[o] += t;
		}
	}
	function C(t, n) {
		for (var r = [], i = 0, c = 1; c < a; c++) {
			var l = e[c - 1].rect, u = Math.max(e[c].rect[o] - l[o] - l[s], 0);
			r.push(u), i += u;
		}
		if (i) {
			var d = Math.min(Math.abs(t) / i, n);
			if (t > 0) for (var c = 0; c < a - 1; c++) {
				var f = r[c] * d;
				S(f, 0, c + 1);
			}
			else for (var c = a - 1; c > 0; c--) {
				var f = r[c - 1] * d;
				S(-f, c, a);
			}
		}
	}
	function w(e) {
		var t = e < 0 ? -1 : 1;
		e = Math.abs(e);
		for (var n = Math.ceil(e / (a - 1)), r = 0; r < a - 1; r++) if (t > 0 ? S(n, 0, r + 1) : S(-n, a - r - 1, a), (e -= n) <= 0) return;
	}
	return u;
}
function oJ(e) {
	var t = [];
	e.sort(function(e, t) {
		return +!!t.suggestIgnore - !!e.suggestIgnore || t.priority - e.priority;
	});
	function n(e) {
		if (!e.ignore) {
			var t = e.ensureState("emphasis");
			t.ignore ?? (t.ignore = !1);
		}
		e.ignore = !0;
	}
	for (var r = 0; r < e.length; r++) {
		var i = Eq(e[r]);
		if (!i.label.ignore) {
			for (var a = i.label, o = i.labelLine, s = !1, c = 0; c < t.length; c++) if (sJ(i, t[c], null, { touchThreshold: .05 })) {
				s = !0;
				break;
			}
			s ? (n(a), o && n(o)) : t.push(i);
		}
	}
}
function sJ(e, t, n, r) {
	return !e || !t || e.label && e.label.ignore || t.label && t.label.ignore || !e.rect.intersect(t.rect, n, r) ? !1 : e.axisAligned && t.axisAligned ? !0 : iJ(e).intersect(iJ(t), n, r);
}
var cJ, lJ, uJ, dJ, fJ, pJ = t((() => {
	r7(), x7(), cJ = [
		"label",
		"labelLine",
		"layoutOption",
		"priority",
		"defaultAttr",
		"marginForce",
		"minMarginForce",
		"marginDefault",
		"suggestIgnore"
	], lJ = 1, uJ = 2, dJ = lJ | uJ, fJ = [
		0,
		0,
		0,
		0
	];
})), mJ = t((() => {
	tB(), cq();
})), hJ = t((() => {
	mJ();
})), gJ, _J = t((() => {
	M(), CV(), hj(), nF(), r7(), rT(), gJ = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n.hasSymbolVisual = !0, n;
		}
		return t.prototype.getInitialData = function(e) {
			return SV(null, this, { useEncodeDefaulter: !0 });
		}, t.prototype.getLegendIcon = function(e) {
			var t = new hf(), n = yP("line", 0, e.itemHeight / 2, e.itemWidth, 0, e.lineStyle.stroke, !1);
			t.add(n), n.setStyle(e.lineStyle);
			var r = this.getData().getVisual("symbol"), i = this.getData().getVisual("symbolRotate"), a = r === "none" ? "circle" : r, o = e.itemHeight * .8, s = yP(a, (e.itemWidth - o) / 2, (e.itemHeight - o) / 2, o, o, e.itemStyle.fill);
			return t.add(s), s.setStyle(e.itemStyle), s.rotation = (e.iconRotate === "inherit" ? i : e.iconRotate || 0) * Math.PI / 180, s.setOrigin([e.itemWidth / 2, e.itemHeight / 2]), a.indexOf("empty") > -1 && (s.style.stroke = s.style.fill, s.style.fill = Q.color.neutral00, s.style.lineWidth = 2), t;
		}, t.type = "series.line", t.dependencies = ["grid", "polar"], t.defaultOption = {
			z: 3,
			coordinateSystem: "cartesian2d",
			legendHoverLink: !0,
			clip: !0,
			label: { position: "top" },
			endLabel: {
				show: !1,
				valueAnimation: !0,
				distance: 8
			},
			lineStyle: {
				width: 2,
				type: "solid"
			},
			emphasis: { scale: !0 },
			step: !1,
			smooth: !1,
			smoothMonotone: null,
			symbol: "emptyCircle",
			symbolSize: 6,
			symbolRotate: null,
			showSymbol: !0,
			showAllSymbol: "auto",
			connectNulls: !1,
			sampling: "none",
			animationEasing: "linear",
			progressive: 0,
			hoverLayerThreshold: 1e400,
			universalTransition: { divideShape: "clone" },
			triggerLineEvent: !1,
			triggerEvent: !1
		}, t;
	}(mj);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/helper/labelHelper.js
function vJ(e, t) {
	var n = e.mapDimensionsAll("defaultedLabel"), r = n.length;
	if (r === 1) {
		var i = sO(e, t, n[0]);
		return i == null ? null : i + "";
	}
	if (r) {
		for (var a = [], o = 0; o < n.length; o++) a.push(sO(e, t, n[o]));
		return a.join(" ");
	}
}
function yJ(e, t) {
	var n = e.mapDimensionsAll("defaultedLabel");
	if (!B(t)) return t + "";
	for (var r = [], i = 0; i < n.length; i++) {
		var a = e.getDimensionIndex(n[i]);
		a >= 0 && r.push(t[a]);
	}
	return r.join(" ");
}
var bJ = t((() => {
	SO(), q();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/helper/Symbol.js
function xJ(e, t) {
	this.parent.drift(e, t);
}
var SJ, CJ = t((() => {
	M(), nF(), r7(), Sy(), f3(), bJ(), q(), x7(), yv(), lx(), SJ = function(e) {
		j(t, e);
		function t(t, n, r, i) {
			var a = e.call(this) || this;
			return a.updateData(t, n, r, i), a;
		}
		return t.prototype._createSymbol = function(e, t, n, r, i, a) {
			this.removeAll();
			var o = yP(e, -1, -1, 2, 2, null, a);
			o.attr({
				z2: W(i, 100),
				culling: !0,
				scaleX: r[0] / 2,
				scaleY: r[1] / 2
			}), o.drift = xJ, this._symbolType = e, this.add(o);
		}, t.prototype.stopSymbolAnimation = function(e) {
			this.childAt(0).stopAnimation(null, e);
		}, t.prototype.getSymbolType = function() {
			return this._symbolType;
		}, t.prototype.getSymbolPath = function() {
			return this.childAt(0);
		}, t.prototype.highlight = function() {
			e4(this.childAt(0));
		}, t.prototype.downplay = function() {
			t4(this.childAt(0));
		}, t.prototype.setZ = function(e, t) {
			var n = this.childAt(0);
			n.zlevel = e, n.z = t;
		}, t.prototype.setDraggable = function(e, t) {
			var n = this.childAt(0);
			n.draggable = e, n.cursor = !t && e ? "move" : n.cursor;
		}, t.prototype.updateData = function(e, n, r, i) {
			this.silent = !1;
			var a = e.getItemVisual(n, "symbol") || "circle", o = e.hostModel, s = t.getSymbolSize(e, n), c = t.getSymbolZ2(e, n), l = a !== this._symbolType, u = i && i.disableAnimation;
			if (l) {
				var d = e.getItemVisual(n, "symbolKeepAspect");
				this._createSymbol(a, e, n, s, c, d);
			} else {
				var f = this.childAt(0);
				f.silent = !1;
				var p = {
					scaleX: s[0] / 2,
					scaleY: s[1] / 2
				};
				u ? f.attr(p) : tx(f, p, o, n), sx(f);
			}
			if (this._updateCommon(e, n, s, r, i), l) {
				var f = this.childAt(0);
				if (!u) {
					var p = {
						scaleX: this._sizeX,
						scaleY: this._sizeY,
						style: { opacity: f.style.opacity }
					};
					f.scaleX = f.scaleY = 0, f.style.opacity = 0, nx(f, p, o, n);
				}
			}
			u && this.childAt(0).stopAnimation("leave");
		}, t.prototype._updateCommon = function(e, t, n, r, i) {
			var a = this.childAt(0), o = e.hostModel, s, c, l, u, d, f, p, m, h;
			if (r && (s = r.emphasisItemStyle, c = r.blurItemStyle, l = r.selectItemStyle, u = r.focus, d = r.blurScope, p = r.labelStatesModels, m = r.hoverScale, h = r.cursorStyle, f = r.emphasisDisabled), !r || e.hasItemOption) {
				var g = r && r.itemModel ? r.itemModel : e.getItemModel(t), _ = g.getModel("emphasis");
				s = _.getModel("itemStyle").getItemStyle(), l = g.getModel(["select", "itemStyle"]).getItemStyle(), c = g.getModel(["blur", "itemStyle"]).getItemStyle(), u = _.get("focus"), d = _.get("blurScope"), f = _.get("disabled"), p = s7(g), m = _.getShallow("scale"), h = g.getShallow("cursor");
			}
			var v = e.getItemVisual(t, "symbolRotate");
			a.attr("rotation", (v || 0) * Math.PI / 180 || 0);
			var y = bP(e.getItemVisual(t, "symbolOffset"), n);
			y && (a.x = y[0], a.y = y[1]), h && a.attr("cursor", h);
			var b = e.getItemVisual(t, "style"), x = b.fill;
			if (a instanceof vv) {
				var S = a.style;
				a.useStyle(L({
					image: S.image,
					x: S.x,
					y: S.y,
					width: S.width,
					height: S.height
				}, b));
			} else a.__isEmptyBrush ? a.useStyle(L({}, b)) : a.useStyle(b), a.style.decal = null, a.setColor(x, i && i.symbolInnerColor), a.style.strokeNoScale = !0;
			var C = e.getItemVisual(t, "liftZ"), w = this._z2;
			C == null ? w != null && (a.z2 = w, this._z2 = null) : w ?? (this._z2 = a.z2, a.z2 += C);
			var T = i && i.useNameLabel;
			o7(a, p, {
				labelFetcher: o,
				labelDataIndex: t,
				defaultText: function(t) {
					return T ? e.getName(t) : vJ(e, t);
				},
				inheritColor: x,
				defaultOpacity: b.opacity
			}), this._sizeX = n[0] / 2, this._sizeY = n[1] / 2;
			var E = a.ensureState("emphasis");
			E.style = s, a.ensureState("select").style = l, a.ensureState("blur").style = c;
			var D = m == null || m === !0 ? Math.max(1.1, 3 / this._sizeY) : isFinite(m) && m > 0 ? +m : 1;
			E.scaleX = this._sizeX * D, E.scaleY = this._sizeY * D, this.setSymbolScale(1), v4(this, u, d, f);
		}, t.prototype.setSymbolScale = function(e) {
			this.scaleX = this.scaleY = e;
		}, t.prototype.fadeOut = function(e, t, n) {
			var r = this.childAt(0), i = by(this).dataIndex, a = n && n.animation;
			if (this.silent = r.silent = !0, n && n.fadeLabel) {
				var o = r.getTextContent();
				o && ix(o, { style: { opacity: 0 } }, t, {
					dataIndex: i,
					removeOpt: a,
					cb: function() {
						r.removeTextContent();
					}
				});
			} else r.removeTextContent();
			ix(r, {
				style: { opacity: 0 },
				scaleX: 0,
				scaleY: 0
			}, t, {
				dataIndex: i,
				cb: e,
				removeOpt: a
			});
		}, t.getSymbolSize = function(e, t) {
			return function(e) {
				return B(e) || (e = [+e, +e]), [e[0] || 0, e[1] || 0];
			}(e.getItemVisual(t, "symbolSize"));
		}, t.getSymbolZ2 = function(e, t) {
			return e.getItemVisual(t, "z2");
		}, t;
	}(hf);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/helper/SymbolDraw.js
function wJ(e, t, n, r) {
	return t && !isNaN(t[0]) && !isNaN(t[1]) && !(r && r.isIgnore && r.isIgnore(n)) && !(r && r.clipShape && !r.clipShape.contain(t[0], t[1])) && e.getItemVisual(n, "symbol") !== "none";
}
function TJ(e) {
	return e != null && !U(e) && (e = { isIgnore: e }), e || {};
}
function EJ(e) {
	var t = e.hostModel, n = t.getModel("emphasis");
	return {
		emphasisItemStyle: n.getModel("itemStyle").getItemStyle(),
		blurItemStyle: t.getModel(["blur", "itemStyle"]).getItemStyle(),
		selectItemStyle: t.getModel(["select", "itemStyle"]).getItemStyle(),
		focus: n.get("focus"),
		blurScope: n.get("blurScope"),
		emphasisDisabled: n.get("disabled"),
		hoverScale: n.get("scale"),
		labelStatesModels: s7(t),
		cursorStyle: t.get("cursor")
	};
}
function eY(e, t, n, r, i, a, o) {
	var s = new e(t, n, r, i);
	return s.setPosition(a), t.setItemGraphicEl(n, s), o.add(s), s;
}
var tY, nY = t((() => {
	r7(), CJ(), q(), x7(), tY = function() {
		function e(e) {
			this.group = new hf(), this._SymbolCtor = e || SJ;
		}
		return e.prototype.updateData = function(e, t) {
			this._progressiveEls = null, t = TJ(t);
			var n = this.group, r = e.hostModel, i = this._data, a = this._SymbolCtor, o = t.disableAnimation, s = this._seriesScope = EJ(e), c = { disableAnimation: o }, l = t.getSymbolPoint || function(t) {
				return e.getItemLayout(t);
			};
			i || n.removeAll(), e.diff(i).add(function(r) {
				var i = l(r);
				wJ(e, i, r, t) && eY(a, e, r, s, c, i, n);
			}).update(function(u, d) {
				var f = i.getItemGraphicEl(d), p = l(u);
				if (!wJ(e, p, u, t)) n.remove(f);
				else {
					var m = e.getItemVisual(u, "symbol") || "circle", h = f && f.getSymbolType && f.getSymbolType();
					if (!f || h && h !== m) n.remove(f), (f = new a(e, u, s, c)).setPosition(p);
					else {
						f.updateData(e, u, s, c);
						var g = {
							x: p[0],
							y: p[1]
						};
						o ? f.attr(g) : tx(f, g, r);
					}
					n.add(f), e.setItemGraphicEl(u, f);
				}
			}).remove(function(e) {
				var t = i.getItemGraphicEl(e);
				t && t.fadeOut(function() {
					n.remove(t);
				}, r);
			}).execute(), this._getSymbolPoint = l, this._data = e;
		}, e.prototype.updateLayout = function(e) {
			var t = this._data;
			if (t) for (var n = this, r = t.getStore(), i = 0, a = r.count(); i < a; i++) {
				var o = t.getItemGraphicEl(i), s = n._getSymbolPoint(i);
				wJ(t, s, i, e) ? ((o = o || eY(n._SymbolCtor, t, i, n._seriesScope, { disableAnimation: !0 }, s, n.group)).stopAnimation(), o.setPosition(s), o.markRedraw()) : o && (n.group.remove(o), t.setItemGraphicEl(i, null));
			}
		}, e.prototype.incrementalPrepareUpdate = function(e) {
			this._seriesScope = EJ(e), this._data = null, this.group.removeAll();
		}, e.prototype.incrementalUpdate = function(e, t, n, r) {
			this._progressiveEls = [], r = TJ(r);
			function i(e) {
				e.isGroup || (e.incremental = n, e.ensureState("emphasis").hoverLayer = 2);
			}
			for (var a = e.start; a < e.end; a++) {
				var o = t.getItemLayout(a);
				if (wJ(t, o, a, r)) {
					var s = new this._SymbolCtor(t, a, this._seriesScope);
					s.traverse(i), s.setPosition(o), this.group.add(s), t.setItemGraphicEl(a, s), this._progressiveEls.push(s);
				}
			}
		}, e.prototype.eachRendered = function(e) {
			u5(this._progressiveEls || this.group, e);
		}, e.prototype.remove = function(e) {
			var t = this.group, n = this._data;
			n && e ? n.eachItemGraphicEl(function(e) {
				e.fadeOut(function() {
					t.remove(e);
				}, n.hostModel);
			}) : t.removeAll();
		}, e;
	}();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/line/helper.js
function rY(e, t, n) {
	var r = e.getBaseAxis(), i = e.getOtherAxis(r), a = iY(i, n), o = r.dim, s = i.dim, c = t.mapDimension(s), l = t.mapDimension(o), u = +(s === "x" || s === "radius"), d = z(e.dimensions, function(e) {
		return t.mapDimension(e);
	}), f = !1, p = t.getCalculationInfo("stackResultDimension");
	return vV(t, d[0]) && (f = !0, d[0] = p), vV(t, d[1]) && (f = !0, d[1] = p), {
		dataDimsForPoint: d,
		valueStart: a,
		valueAxisDim: s,
		baseAxisDim: o,
		stacked: !!f,
		valueDim: c,
		baseDim: l,
		baseDataOffset: u,
		stackedOverDimension: t.getCalculationInfo("stackedOverDimension")
	};
}
function iY(e, t) {
	var n = 0, r = e.scale.getExtent();
	return t === "start" ? n = r[0] : t === "end" ? n = r[1] : at(t) && !isNaN(t) ? n = t : r[0] > 0 ? n = r[0] : r[1] < 0 && (n = r[1]), n;
}
function aY(e, t, n, r) {
	var i = NaN;
	e.stacked && (i = n.get(n.getCalculationInfo("stackedOverDimension"), r)), isNaN(i) && (i = e.valueStart);
	var a = e.baseDataOffset, o = [];
	return o[a] = n.get(e.baseDim, r), o[1 - a] = i, t.dataToPoint(o);
}
function oY(e, t) {
	return !isFinite(e) || !isFinite(t);
}
var sY = t((() => {
	yV(), q();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/vendor.js
function cY(e) {
	return lY({ ctor: uY }, e).arr;
}
function lY(e, t) {
	var n = e.arr, r = e.ctor;
	if (t > rm && (t = rm), !n || e.typed && n.length < t) {
		var i = void 0;
		if (r) try {
			i = new r(t), e.typed = !0, n && i.set(n);
		} catch {}
		if (!i && (i = [], e.typed = !1, n)) for (var a = 0, o = n.length; a < o; a++) i[a] = n[a];
		e.arr = i;
	}
	return e;
}
var uY, dY, fY = t((() => {
	i2(), X(), uY = typeof Float32Array < "u" ? Float32Array : void 0, dY = typeof Float64Array < "u" ? Float64Array : void 0;
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/line/lineAnimationDiff.js
function pY(e, t) {
	var n = [];
	return t.diff(e).add(function(e) {
		n.push({
			cmd: "+",
			idx: e
		});
	}).update(function(e, t) {
		n.push({
			cmd: "=",
			idx: t,
			idx1: e
		});
	}).remove(function(e) {
		n.push({
			cmd: "-",
			idx: e
		});
	}).execute(), n;
}
function mY(e, t, n, r, i, a, o, s) {
	for (var c = pY(e, t), l = [], u = [], d = [], f = [], p = [], m = [], h = [], g = rY(i, t, o), _ = e.getLayout("points") || [], v = t.getLayout("points") || [], y = 0; y < c.length; y++) {
		var b = c[y], x = !0, S = void 0, C = void 0;
		switch (b.cmd) {
			case "=":
				S = b.idx * 2, C = b.idx1 * 2;
				var w = _[S], T = _[S + 1], E = v[C], D = v[C + 1];
				(isNaN(w) || isNaN(T)) && (w = E, T = D), l.push(w, T), u.push(E, D), d.push(n[S], n[S + 1]), f.push(r[C], r[C + 1]), h.push(t.getRawIndex(b.idx1));
				break;
			case "+":
				var O = b.idx, k = g.dataDimsForPoint, A = i.dataToPoint([t.get(k[0], O), t.get(k[1], O)]);
				C = O * 2, l.push(A[0], A[1]), u.push(v[C], v[C + 1]);
				var ee = aY(g, i, t, O);
				d.push(ee[0], ee[1]), f.push(r[C], r[C + 1]), h.push(t.getRawIndex(O));
				break;
			case "-": x = !1;
		}
		x && (p.push(b), m.push(m.length));
	}
	m.sort(function(e, t) {
		return h[e] - h[t];
	});
	for (var te = l.length, ne = cY(te), re = cY(te), ie = cY(te), j = cY(te), ae = [], y = 0; y < m.length; y++) {
		var M = m[y], oe = y * 2, se = M * 2;
		ne[oe] = l[se], ne[oe + 1] = l[se + 1], re[oe] = u[se], re[oe + 1] = u[se + 1], ie[oe] = d[se], ie[oe + 1] = d[se + 1], j[oe] = f[se], j[oe + 1] = f[se + 1], ae[y] = p[M];
	}
	return {
		current: ne,
		next: re,
		stackedOnCurrent: ie,
		stackedOnNext: j,
		status: ae
	};
}
var hY = t((() => {
	sY(), fY();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/line/poly.js
function gY(e, t, n, r, i, a, o, s, c) {
	for (var l, u, d, f, p, m, h = n, g = 0; g < r; g++) {
		var _ = t[h * 2], v = t[h * 2 + 1];
		if (h >= i || h < 0) break;
		if (oY(_, v)) {
			if (c) {
				h += a;
				continue;
			}
			break;
		}
		if (h === n) e[a > 0 ? "moveTo" : "lineTo"](_, v), d = _, f = v;
		else {
			var y = _ - l, b = v - u;
			if (y * y + b * b < .5) {
				h += a;
				continue;
			}
			if (o > 0) {
				for (var x = h + a, S = t[x * 2], C = t[x * 2 + 1]; S === _ && C === v && g < r;) g++, x += a, h += a, S = t[x * 2], C = t[x * 2 + 1], _ = t[h * 2], v = t[h * 2 + 1], y = _ - l, b = v - u;
				var w = g + 1;
				if (c) for (; oY(S, C) && w < r;) w++, x += a, S = t[x * 2], C = t[x * 2 + 1];
				var T = .5, E = 0, D = 0, O = void 0, k = void 0;
				if (w >= r || oY(S, C)) p = _, m = v;
				else {
					E = S - l, D = C - u;
					var A = _ - l, ee = S - _, te = v - u, ne = C - v, re = void 0, ie = void 0;
					if (s === "x") {
						re = Math.abs(A), ie = Math.abs(ee);
						var j = E > 0 ? 1 : -1;
						p = _ - j * re * o, m = v, O = _ + j * ie * o, k = v;
					} else if (s === "y") {
						re = Math.abs(te), ie = Math.abs(ne);
						var ae = D > 0 ? 1 : -1;
						p = _, m = v - ae * re * o, O = _, k = v + ae * ie * o;
					} else re = Math.sqrt(A * A + te * te), ie = Math.sqrt(ee * ee + ne * ne), T = ie / (ie + re), p = _ - E * o * (1 - T), m = v - D * o * (1 - T), O = _ + E * o * T, k = v + D * o * T, O = _Y(O, vY(S, _)), k = _Y(k, vY(C, v)), O = vY(O, _Y(S, _)), k = vY(k, _Y(C, v)), E = O - _, D = k - v, p = _ - E * re / ie, m = v - D * re / ie, p = _Y(p, vY(l, _)), m = _Y(m, vY(u, v)), p = vY(p, _Y(l, _)), m = vY(m, _Y(u, v)), E = _ - p, D = v - m, O = _ + E * ie / re, k = v + D * ie / re;
				}
				e.bezierCurveTo(d, f, p, m, _, v), d = O, f = k;
			} else e.lineTo(_, v);
		}
		l = _, u = v, h += a;
	}
	return g;
}
var _Y, vY, yY, bY, xY, SY, CY = t((() => {
	M(), fv(), d0(), xs(), rT(), sY(), _Y = Math.min, vY = Math.max, yY = function() {
		this.smooth = 0, this.smoothConstraint = !0;
	}, bY = function(e) {
		j(t, e);
		function t(t) {
			var n = e.call(this, t) || this;
			return n.type = "ec-polyline", n;
		}
		return t.prototype.getDefaultStyle = function() {
			return {
				stroke: Q.color.neutral99,
				fill: null
			};
		}, t.prototype.getDefaultShape = function() {
			return new yY();
		}, t.prototype.buildPath = function(e, t) {
			var n = t.points, r = 0, i = n.length / 2;
			if (t.connectNulls) {
				for (; i > 0 && oY(n[i * 2 - 2], n[i * 2 - 1]); i--);
				for (; r < i && oY(n[r * 2], n[r * 2 + 1]); r++);
			}
			for (; r < i;) r += gY(e, n, r, i, i, 1, t.smooth, t.smoothMonotone, t.connectNulls) + 1;
		}, t.prototype.getPointOn = function(e, t) {
			this.path || (this.createPathProxy(), this.buildPath(this.path, this.shape));
			for (var n = this.path.data, r = u0.CMD, i, a, o = t === "x", s = [], c = 0; c < n.length;) {
				var l = n[c++], u = void 0, d = void 0, f = void 0, p = void 0, m = void 0, h = void 0, g = void 0;
				switch (l) {
					case r.M:
						i = n[c++], a = n[c++];
						break;
					case r.L:
						if (u = n[c++], d = n[c++], (g = o ? (e - i) / (u - i) : (e - a) / (d - a)) <= 1 && g >= 0) {
							var _ = o ? (d - a) * g + a : (u - i) * g + i;
							return o ? [e, _] : [_, e];
						}
						i = u, a = d;
						break;
					case r.C:
						u = n[c++], d = n[c++], f = n[c++], p = n[c++], m = n[c++], h = n[c++];
						var v = o ? es(i, u, f, m, e, s) : es(a, d, p, h, e, s);
						if (v > 0) for (var y = 0; y < v; y++) {
							var b = s[y];
							if (b <= 1 && b >= 0) {
								var _ = o ? To(a, d, p, h, b) : To(i, u, f, m, b);
								return o ? [e, _] : [_, e];
							}
						}
						i = m, a = h;
				}
			}
		}, t;
	}(dv), xY = function(e) {
		j(t, e);
		function t() {
			return e !== null && e.apply(this, arguments) || this;
		}
		return t;
	}(yY), SY = function(e) {
		j(t, e);
		function t(t) {
			var n = e.call(this, t) || this;
			return n.type = "ec-polygon", n;
		}
		return t.prototype.getDefaultShape = function() {
			return new xY();
		}, t.prototype.buildPath = function(e, t) {
			var n = t.points, r = t.stackedOnPoints, i = 0, a = n.length / 2, o = t.smoothMonotone;
			if (t.connectNulls) {
				for (; a > 0 && oY(n[a * 2 - 2], n[a * 2 - 1]); a--);
				for (; i < a && oY(n[i * 2], n[i * 2 + 1]); i++);
			}
			for (; i < a;) {
				var s = gY(e, n, i, a, a, 1, t.smooth, o, t.connectNulls);
				gY(e, r, i + s - 1, s, a, -1, t.stackedOnSmooth, o, t.connectNulls), i += s + 1, e.closePath();
			}
		}, t;
	}(dv);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/helper/createClipPathFromCoordSys.js
function wY(e, t, n, r, i) {
	var a = e.getArea(), o = a.x, s = a.y, c = a.width, l = a.height, u = n.get(["lineStyle", "width"]) || 0;
	o -= u / 2, s -= u / 2, c += u, l += u, c = Math.ceil(c), o !== Math.floor(o) && (o = Math.floor(o), c++);
	var d = new ty({ shape: {
		x: o,
		y: s,
		width: c,
		height: l
	} });
	if (t) {
		var f = e.getBaseAxis(), p = f.isHorizontal(), m = f.inverse;
		p ? (m && (d.shape.x += c), d.shape.width = 0) : (m || (d.shape.y += l), d.shape.height = 0);
		var h = V(i) ? function(e) {
			i(e, d);
		} : null;
		nx(d, { shape: {
			width: c,
			height: l,
			x: o,
			y: s
		} }, n, null, r, h);
	}
	return d;
}
function TY(e, t, n) {
	var r = e.getArea(), i = Ef(r.r0, 1), a = Ef(r.r, 1), o = new ib({ shape: {
		cx: Ef(e.cx, 1),
		cy: Ef(e.cy, 1),
		r0: i,
		r: a,
		startAngle: r.startAngle,
		endAngle: r.endAngle,
		clockwise: r.clockwise
	} });
	return t && (e.getBaseAxis().dim === "angle" ? o.shape.endAngle = r.startAngle : o.shape.r = i, nx(o, { shape: {
		endAngle: r.endAngle,
		r: a
	} }, n)), o;
}
var EY = t((() => {
	r7(), X(), q();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/CoordinateSystem.js
function eX(e, t) {
	return e.type === t;
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/line/LineView.js
function tX(e, t) {
	if (e.length === t.length) {
		for (var n = 0; n < e.length; n++) if (e[n] !== t[n]) return;
		return !0;
	}
}
function nX(e) {
	for (var t = uh(), n = uh(), r = 0; r < e.length;) {
		var i = e[r++], a = e[r++];
		oY(i, a) || (dh(t, i), dh(n, a));
	}
	return [t, n];
}
function rX(e, t) {
	var n = nX(e), r = n[0], i = n[1], a = nX(t), o = a[0], s = a[1];
	return Math.max(Math.abs(r[0] - o[0]), Math.abs(i[0] - s[0]), Math.abs(r[1] - o[1]), Math.abs(i[1] - s[1]));
}
function iX(e) {
	return at(e) ? e : e ? .5 : 0;
}
function aX(e, t, n) {
	if (n.valueDim == null) return [];
	for (var r = t.count(), i = cY(r * 2), a = 0; a < r; a++) {
		var o = aY(n, e, t, a);
		i[a * 2] = o[0], i[a * 2 + 1] = o[1];
	}
	return i;
}
function oX(e, t, n, r, i) {
	var a = n.getBaseAxis(), o = a.dim === "x" || a.dim === "radius" ? 0 : 1, s = [], c = 0, l = [], u = [], d = [], f = [];
	if (i) {
		for (c = 0; c < e.length; c += 2) {
			var p = t || e;
			oY(p[c], p[c + 1]) || f.push(e[c], e[c + 1]);
		}
		e = f;
	}
	for (c = 0; c < e.length - 2; c += 2) switch (d[0] = e[c + 2], d[1] = e[c + 3], u[0] = e[c], u[1] = e[c + 1], s.push(u[0], u[1]), r) {
		case "end":
			l[o] = d[o], l[1 - o] = u[1 - o], s.push(l[0], l[1]);
			break;
		case "middle":
			var m = (u[o] + d[o]) / 2, h = [];
			l[o] = h[o] = m, l[1 - o] = u[1 - o], h[1 - o] = d[1 - o], s.push(l[0], l[1]), s.push(h[0], h[1]);
			break;
		default: l[o] = u[o], l[1 - o] = d[1 - o], s.push(l[0], l[1]);
	}
	return s.push(e[c++], e[c++]), s;
}
function sX(e, t) {
	var n = [], r = e.length, i, a;
	function o(e, t, n) {
		var r = e.coord;
		return {
			coord: n,
			color: _c((n - r) / (t.coord - r), [e.color, t.color])
		};
	}
	for (var s = 0; s < r; s++) {
		var c = e[s], l = c.coord;
		if (l < 0) i = c;
		else if (l > t) {
			a ? n.push(o(a, c, t)) : i && n.push(o(i, c, 0), o(i, c, t));
			break;
		} else i && (n.push(o(i, c, 0)), i = null), n.push(c), a = c;
	}
	return n;
}
function cX(e, t, n) {
	var r = e.getVisual("visualMeta");
	if (r && r.length && e.count() && t.type === "cartesian2d") {
		for (var i, a, o = r.length - 1; o >= 0; o--) {
			var s = e.getDimensionInfo(r[o].dimension);
			if ((i = s && s.coordDim) === "x" || i === "y") {
				a = r[o];
				break;
			}
		}
		if (a) {
			var c = t.getAxis(i), l = z(a.stops, function(e) {
				return {
					coord: c.toGlobalCoord(c.dataToCoord(e.value)),
					color: e.color
				};
			}), u = l.length, d = a.outerColors.slice();
			u && l[0].coord > l[u - 1].coord && (l.reverse(), d.reverse());
			var f = sX(l, i === "x" ? n.getWidth() : n.getHeight()), p = f.length;
			if (!p && u) return l[0].coord < 0 ? d[1] ? d[1] : l[u - 1].color : d[0] ? d[0] : l[0].color;
			var m = f[0].coord - 10, h = f[p - 1].coord + 10, g = h - m;
			if (g < .001) return "transparent";
			R(f, function(e) {
				e.offset = (e.coord - m) / g;
			}), f.push({
				offset: p ? f[p - 1].offset : .5,
				color: d[1] || "transparent"
			}), f.unshift({
				offset: p ? f[0].offset : .5,
				color: d[0] || "transparent"
			});
			var _ = new c8(0, 0, 0, 0, f, !0);
			return _[i] = m, _[i + "2"] = h, _;
		}
	}
}
function lX(e, t, n) {
	var r = e.get("showAllSymbol"), i = r === "auto";
	if (!r || i) {
		var a = n.getAxesByScale("ordinal")[0];
		if (a && !(i && uX(a, t))) {
			var o = t.mapDimension(a.dim), s = {};
			return R(a.getViewLabels(), function(e) {
				e.tick.offInterval || (s[dW(a.scale, e.tick)] = 1);
			}), function(e) {
				return !s.hasOwnProperty(t.get(o, e));
			};
		}
	}
}
function uX(e, t) {
	var n = e.getExtent(), r = Math.abs(n[1] - n[0]) / e.scale.count();
	isNaN(r) && (r = 0);
	for (var i = t.count(), a = Math.max(1, Math.round(i / 5)), o = 0; o < i; o += a) if (SJ.getSymbolSize(t, o)[+!!e.isHorizontal()] * 1.5 > r) return !1;
	return !0;
}
function dX(e, t) {
	return [e[t * 2], e[t * 2 + 1]];
}
function fX(e, t, n) {
	for (var r = e.length / 2, i = n === "x" ? 0 : 1, a, o, s = 0, c = -1, l = 0; l < r; l++) if (o = e[l * 2 + i], !oY(o, e[l * 2 + 1 - i])) {
		if (l === 0) a = o;
		else {
			if (a <= t && o >= t || a >= t && o <= t) {
				c = l;
				break;
			}
			s = l, a = o;
		}
	}
	return {
		range: [s, c],
		t: (t - a) / (o - a)
	};
}
function pX(e) {
	if (e.get(["endLabel", "show"])) return !0;
	for (var t = 0; t < n3.length; t++) if (e.get([
		n3[t],
		"endLabel",
		"show"
	])) return !0;
	return !1;
}
function mX(e, t, n, r) {
	if (eX(t, "cartesian2d")) {
		var i = r.getModel("endLabel"), a = i.get("valueAnimation"), o = r.getData(), s = { lastFrameIndex: 0 }, c = pX(r) ? function(n, r) {
			e._endLabelOnDuring(n, r, o, s, a, i, t);
		} : null, l = t.getBaseAxis().isHorizontal(), u = wY(t, n, r, function() {
			var t = e._endLabel;
			t && n && s.originalX != null && t.attr({
				x: s.originalX,
				y: s.originalY
			});
		}, c);
		if (!r.get("clip", !0)) {
			var d = u.shape, f = Math.max(d.width, d.height);
			l ? (d.y -= f, d.height += f * 2) : (d.x -= f, d.width += f * 2);
		}
		return c && c(1, u), u;
	}
	return TY(t, n, r);
}
var hX, gX = t((() => {
	M(), q(), nY(), CJ(), hY(), r7(), Z(), CY(), tM(), sY(), EY(), f3(), x7(), bJ(), Sy(), fY(), ew(), Ec(), mW(), hX = function(e) {
		j(t, e);
		function t() {
			return e !== null && e.apply(this, arguments) || this;
		}
		return t.prototype.init = function() {
			var e = new hf(), t = new tY();
			this.group.add(t.group), this._symbolDraw = t, this._lineGroup = e, this._changePolyState = K(this._changePolyState, this);
		}, t.prototype.render = function(e, t, n) {
			var r = e.coordinateSystem, i = this.group, a = e.getData(), o = e.getModel("lineStyle"), s = e.getModel("areaStyle"), c = a.getLayout("points") || [], l = r.type === "polar", u = this._coordSys, d = this._symbolDraw, f = this._polyline, p = this._polygon, m = this._lineGroup, h = !t.ssr && e.get("animation"), g = !s.isEmpty(), _ = s.get("origin"), v = rY(r, a, _), y = g && aX(r, a, v), b = e.get("showSymbol"), x = e.get("connectNulls"), S = b && !l && lX(e, a, r), C = this._data;
			C && C.eachItemGraphicEl(function(e, t) {
				e.__temp && (i.remove(e), C.setItemGraphicEl(t, null));
			}), b || d.remove(), i.add(m);
			var w = !l && e.get("step"), T;
			r && r.getArea && e.get("clip", !0) && ((T = r.getArea()).width == null ? T.r0 && (T.r0 -= .5, T.r += .5) : (T.x -= .1, T.y -= .1, T.width += .2, T.height += .2)), this._clipShapeForSymbol = T;
			var E = cX(a, r, n) || a.getVisual("style")[a.getVisual("drawType")];
			if (!(f && u.type === r.type && w === this._step)) b && d.updateData(a, {
				isIgnore: S,
				clipShape: T,
				disableAnimation: !0,
				getSymbolPoint: function(e) {
					return [c[e * 2], c[e * 2 + 1]];
				}
			}), h && this._initSymbolLabelAnimation(a, r, T), w && (y && (y = oX(y, c, r, w, x)), c = oX(c, null, r, w, x)), f = this._newPolyline(c), g ? p = this._newPolygon(c, y) : p && (m.remove(p), p = this._polygon = null), l || this._initOrUpdateEndLabel(e, r, SC(E)), m.setClipPath(mX(this, r, !0, e));
			else {
				g && !p ? p = this._newPolygon(c, y) : p && !g && (m.remove(p), p = this._polygon = null), l || this._initOrUpdateEndLabel(e, r, SC(E));
				var D = m.getClipPath();
				D ? nx(D, { shape: mX(this, r, !1, e).shape }, e) : m.setClipPath(mX(this, r, !0, e)), b && d.updateData(a, {
					isIgnore: S,
					clipShape: T,
					disableAnimation: !0,
					getSymbolPoint: function(e) {
						return [c[e * 2], c[e * 2 + 1]];
					}
				}), tX(this._stackedOnPoints, y) && tX(this._points, c) || (h ? this._doUpdateAnimation(a, y, r, n, w, _, x) : (w && (y && (y = oX(y, c, r, w, x)), c = oX(c, null, r, w, x)), f.setShape({ points: c }), p && p.setShape({
					points: c,
					stackedOnPoints: y
				})));
			}
			var O = e.getModel("emphasis"), k = O.get("focus"), A = O.get("blurScope"), ee = O.get("disabled");
			if (f.useStyle(be(o.getLineStyle(), {
				fill: "none",
				stroke: E,
				lineJoin: "bevel"
			})), y4(f, e, "lineStyle"), f.style.lineWidth > 0 && e.get([
				"emphasis",
				"lineStyle",
				"width"
			]) === "bolder") {
				var te = f.getState("emphasis").style;
				te.lineWidth = +f.style.lineWidth + 1;
			}
			by(f).seriesIndex = e.seriesIndex, v4(f, k, A, ee);
			var ne = iX(e.get("smooth")), re = e.get("smoothMonotone");
			if (f.setShape({
				smooth: ne,
				smoothMonotone: re,
				connectNulls: x
			}), p) {
				var ie = a.getCalculationInfo("stackedOnSeries"), j = 0;
				p.useStyle(be(s.getAreaStyle(), {
					fill: E,
					opacity: .7,
					lineJoin: "bevel",
					decal: a.getVisual("style").decal
				})), ie && (j = iX(ie.get("smooth"))), p.setShape({
					smooth: ne,
					stackedOnSmooth: j,
					smoothMonotone: re,
					connectNulls: x
				}), y4(p, e, "areaStyle"), by(p).seriesIndex = e.seriesIndex, v4(p, k, A, ee);
			}
			var ae = this._changePolyState;
			a.eachItemGraphicEl(function(e) {
				e && (e.onHoverStateChange = ae);
			}), this._polyline.onHoverStateChange = ae, this._data = a, this._coordSys = r, this._stackedOnPoints = y, this._points = c, this._step = w, this._valueOrigin = _;
			var M = e.get("triggerEvent"), oe = e.get("triggerLineEvent"), se = oe === !0 || M === !0 || M === "line", N = oe === !0 || M === !0 || M === "area";
			this.packEventData(e, f, se), p && this.packEventData(e, p, N);
		}, t.prototype.packEventData = function(e, t, n) {
			by(t).eventData = n ? {
				componentType: "series",
				componentSubType: "line",
				componentIndex: e.componentIndex,
				seriesIndex: e.seriesIndex,
				seriesName: e.name,
				seriesType: "line",
				selfType: t === this._polygon ? "area" : "line"
			} : null;
		}, t.prototype.highlight = function(e, t, n, r) {
			var i = e.getData(), a = nh(i, r);
			if (this._changePolyState("emphasis"), !(a instanceof Array) && a != null && a >= 0) {
				var o = i.getLayout("points"), s = i.getItemGraphicEl(a);
				if (!s) {
					var c = o[a * 2], l = o[a * 2 + 1];
					if (oY(c, l) || this._clipShapeForSymbol && !this._clipShapeForSymbol.contain(c, l)) return;
					var u = e.get("zlevel") || 0, d = e.get("z") || 0;
					s = new SJ(i, a), s.x = c, s.y = l, s.setZ(u, d);
					var f = s.getSymbolPath().getTextContent();
					f && (f.zlevel = u, f.z = d, f.z2 = this._polyline.z2 + 1), s.__temp = !0, i.setItemGraphicEl(a, s), s.stopSymbolAnimation(!0), this.group.add(s);
				}
				s.highlight();
			} else Ej.prototype.highlight.call(this, e, t, n, r);
		}, t.prototype.downplay = function(e, t, n, r) {
			var i = e.getData(), a = nh(i, r);
			if (this._changePolyState("normal"), a != null && a >= 0) {
				var o = i.getItemGraphicEl(a);
				o && (o.__temp ? (i.setItemGraphicEl(a, null), this.group.remove(o)) : o.downplay());
			} else Ej.prototype.downplay.call(this, e, t, n, r);
		}, t.prototype._changePolyState = function(e) {
			var t = this._polygon;
			v2(this._polyline, e), t && v2(t, e);
		}, t.prototype._newPolyline = function(e) {
			var t = this._polyline;
			return t && this._lineGroup.remove(t), t = new bY({
				shape: { points: e },
				segmentIgnoreThreshold: 2,
				z2: 10
			}), this._lineGroup.add(t), this._polyline = t, t;
		}, t.prototype._newPolygon = function(e, t) {
			var n = this._polygon;
			return n && this._lineGroup.remove(n), n = new SY({
				shape: {
					points: e,
					stackedOnPoints: t
				},
				segmentIgnoreThreshold: 2
			}), this._lineGroup.add(n), this._polygon = n, n;
		}, t.prototype._initSymbolLabelAnimation = function(e, t, n) {
			var r, i, a = t.getBaseAxis(), o = a.inverse;
			t.type === "cartesian2d" ? (r = a.isHorizontal(), i = !1) : t.type === "polar" && (r = a.dim === "angle", i = !0);
			var s = e.hostModel, c = s.get("animationDuration");
			V(c) && (c = c(null));
			var l = s.get("animationDelay") || 0, u = V(l) ? l(null) : l;
			e.eachItemGraphicEl(function(e, a) {
				var s = e;
				if (s) {
					var d = [e.x, e.y], f = void 0, p = void 0, m = void 0;
					if (n) {
						if (i) {
							var h = n, g = t.pointToCoord(d);
							r ? (f = h.startAngle, p = h.endAngle, m = -g[1] / 180 * Math.PI) : (f = h.r0, p = h.r, m = g[0]);
						} else {
							var _ = n;
							r ? (f = _.x, p = _.x + _.width, m = e.x) : (f = _.y + _.height, p = _.y, m = e.y);
						}
					}
					var v = p === f ? 0 : (m - f) / (p - f);
					o && (v = 1 - v);
					var y = V(l) ? l(a) : c * v + u, b = s.getSymbolPath(), x = b.getTextContent();
					s.attr({
						scaleX: 0,
						scaleY: 0
					}), s.animateTo({
						scaleX: 1,
						scaleY: 1
					}, {
						duration: 200,
						setToFinal: !0,
						delay: y
					}), x && x.animateFrom({ style: { opacity: 0 } }, {
						duration: 300,
						delay: y
					}), b.disableLabelAnimation = !0;
				}
			});
		}, t.prototype._initOrUpdateEndLabel = function(e, t, n) {
			var r = e.getModel("endLabel");
			if (pX(e)) {
				var i = e.getData(), a = this._polyline, o = i.getLayout("points");
				if (!o) {
					a.removeTextContent(), this._endLabel = null;
					return;
				}
				var s = this._endLabel;
				s || (s = this._endLabel = new hy({ z2: 200 }), s.ignoreClip = !0, a.setTextContent(this._endLabel), a.disableLabelAnimation = !0);
				var c = function(e) {
					for (var t = e.length / 2; t > 0 && oY(e[t * 2 - 2], e[t * 2 - 1]); t--);
					return t - 1;
				}(o);
				c >= 0 && (o7(a, s7(e, "endLabel"), {
					inheritColor: n,
					labelFetcher: e,
					labelDataIndex: c,
					defaultText: function(e, t, n) {
						return n == null ? vJ(i, e) : yJ(i, n);
					},
					enableTextSetter: !0
				}, function(e, t) {
					var n = t.getBaseAxis(), r = n.isHorizontal(), i = n.inverse, a = r ? i ? "right" : "left" : "center", o = r ? "middle" : i ? "top" : "bottom";
					return { normal: {
						align: e.get("align") || a,
						verticalAlign: e.get("verticalAlign") || o
					} };
				}(r, t)), a.textConfig.position = null);
			} else this._endLabel && (this._polyline.removeTextContent(), this._endLabel = null);
		}, t.prototype._endLabelOnDuring = function(e, t, n, r, i, a, o) {
			var s = this._endLabel, c = this._polyline;
			if (s) {
				e < 1 && r.originalX == null && (r.originalX = s.x, r.originalY = s.y);
				var l = n.getLayout("points"), u = n.hostModel, d = u.get("connectNulls"), f = a.get("precision"), p = a.get("distance") || 0, m = o.getBaseAxis(), h = m.isHorizontal(), g = m.inverse, _ = t.shape, v = g ? h ? _.x : _.y + _.height : h ? _.x + _.width : _.y, y = (h ? p : 0) * (g ? -1 : 1), b = (h ? 0 : -p) * (g ? -1 : 1), x = h ? "x" : "y", S = fX(l, v, x), C = S.range, w = C[1] - C[0], T = void 0;
				if (w >= 1) {
					if (w > 1 && !d) {
						var E = dX(l, C[0]);
						s.attr({
							x: E[0] + y,
							y: E[1] + b
						}), i && (T = u.getRawValue(C[0]));
					} else {
						var E = c.getPointOn(v, x);
						E && s.attr({
							x: E[0] + y,
							y: E[1] + b
						});
						var D = u.getRawValue(C[0]), O = u.getRawValue(C[1]);
						i && (T = lh(n, f, D, O, S.t));
					}
					r.lastFrameIndex = C[0];
				} else {
					var k = e === 1 || r.lastFrameIndex > 0 ? C[0] : 0, E = dX(l, k);
					i && (T = u.getRawValue(k)), s.attr({
						x: E[0] + y,
						y: E[1] + b
					});
				}
				if (i) {
					var A = y7(s);
					typeof A.setLabelText == "function" && A.setLabelText(T);
				}
			}
		}, t.prototype._doUpdateAnimation = function(e, t, n, r, i, a, o) {
			var s = this._polyline, c = this._polygon, l = e.hostModel, u = mY(this._data, e, this._stackedOnPoints, t, this._coordSys, n, this._valueOrigin, a), d = u.current, f = u.stackedOnCurrent, p = u.next, m = u.stackedOnNext;
			if (i && (f = oX(u.stackedOnCurrent, u.current, n, i, o), d = oX(u.current, null, n, i, o), m = oX(u.stackedOnNext, u.next, n, i, o), p = oX(u.next, null, n, i, o)), rX(d, p) > 3e3 || c && rX(f, m) > 3e3) s.stopAnimation(), s.setShape({ points: p }), c && (c.stopAnimation(), c.setShape({
				points: p,
				stackedOnPoints: m
			}));
			else {
				s.shape.__points = u.current, s.shape.points = d;
				var h = { shape: { points: p } };
				u.current !== d && (h.shape.__points = u.next), s.stopAnimation(), tx(s, h, l), c && (c.setShape({
					points: d,
					stackedOnPoints: f
				}), c.stopAnimation(), tx(c, { shape: { stackedOnPoints: m } }, l), s.shape.points !== c.shape.points && (c.shape.points = s.shape.points));
				for (var g = [], _ = u.status, v = 0; v < _.length; v++) if (_[v].cmd === "=") {
					var y = e.getItemGraphicEl(_[v].idx1);
					y && g.push({
						el: y,
						ptIdx: v
					});
				}
				s.animators && s.animators.length && s.animators[0].during(function() {
					c && c.dirtyShape();
					for (var e = s.shape.__points, t = 0; t < g.length; t++) {
						var n = g[t].el, r = g[t].ptIdx * 2;
						n.x = e[r], n.y = e[r + 1], n.markRedraw();
					}
				});
			}
		}, t.prototype.remove = function(e) {
			var t = this.group, n = this._data;
			this._lineGroup.removeAll(), this._symbolDraw.remove(!0), n && n.eachItemGraphicEl(function(e, r) {
				e.__temp && (t.remove(e), n.setItemGraphicEl(r, null));
			}), this._polyline = this._polygon = this._coordSys = this._points = this._stackedOnPoints = this._endLabel = this._data = null;
		}, t.type = "line", t;
	}(Ej);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/layout/points.js
function _X(e, t) {
	return {
		seriesType: e,
		plan: vj(),
		reset: function(e) {
			var n = e.getData(), r = e.coordinateSystem, i = e.pipelineContext, a = t || i.large;
			if (r) {
				var o = z(r.dimensions, function(e) {
					return n.mapDimension(e);
				}).slice(0, 2), s = o.length, c = n.getCalculationInfo("stackResultDimension");
				vV(n, o[0]) && (o[0] = c), vV(n, o[1]) && (o[1] = c);
				var l = n.getStore(), u = n.getDimensionIndex(o[0]), d = n.getDimensionIndex(o[1]);
				return s && { progress: function(e, t) {
					for (var n = e.end - e.start, i = a && cY(n * s), o = [], c = [], f = e.start, p = 0; f < e.end; f++) {
						var m = void 0;
						if (s === 1) {
							var h = l.get(u, f);
							m = r.dataToPoint(h, null, c);
						} else o[0] = l.get(u, f), o[1] = l.get(d, f), m = r.dataToPoint(o, null, c);
						a ? (i[p++] = m[0], i[p++] = m[1]) : t.setItemLayout(f, m.slice());
					}
					a && (t.setLayout("points", i), t.setLayout("pointsRange", {
						start: e.start,
						end: e.end
					}));
				} };
			}
		}
	};
}
var vX = t((() => {
	q(), yj(), yV(), fY();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/processor/dataSample.js
function yX(e) {
	return {
		seriesType: e,
		reset: function(e, t, n) {
			var r = e.getData(), i = e.get("sampling"), a = e.coordinateSystem, o = r.count();
			if (o > 10 && a.type === "cartesian2d" && i) {
				var s = a.getBaseAxis(), c = a.getOtherAxis(s), l = s.getExtent(), u = n.getDevicePixelRatio(), d = Math.abs(l[1] - l[0]) * (u || 1), f = Math.round(o / d);
				if (isFinite(f) && f > 1) {
					i === "lttb" ? e.setData(r.lttbDownSample(r.mapDimension(c.dim), 1 / f)) : i === "minmax" && e.setData(r.minmaxDownSample(r.mapDimension(c.dim), 1 / f));
					var p = void 0;
					H(i) ? p = bX[i] : V(i) && (p = i), p && e.setData(r.downSample(r.mapDimension(c.dim), 1 / f, p, xX));
				}
			}
		}
	};
}
var bX, xX, SX = t((() => {
	q(), bX = {
		average: function(e) {
			for (var t = 0, n = 0, r = 0; r < e.length; r++) isNaN(e[r]) || (t += e[r], n++);
			return n === 0 ? NaN : t / n;
		},
		sum: function(e) {
			for (var t = 0, n = 0; n < e.length; n++) t += e[n] || 0;
			return t;
		},
		max: function(e) {
			for (var t = -1e400, n = 0; n < e.length; n++) e[n] > t && (t = e[n]);
			return isFinite(t) ? t : NaN;
		},
		min: function(e) {
			for (var t = 1e400, n = 0; n < e.length; n++) e[n] < t && (t = e[n]);
			return isFinite(t) ? t : NaN;
		},
		nearest: function(e) {
			return e[0];
		}
	}, xX = function(e) {
		return Math.round(e.length / 2);
	};
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/line/install.js
function CX(e) {
	e.registerChartView(hX), e.registerSeriesModel(gJ), e.registerLayout(_X("line", !0)), e.registerVisual({
		seriesType: "line",
		reset: function(e) {
			var t = e.getData(), n = e.getModel("lineStyle").getLineStyle();
			n && !n.stroke && (n.stroke = t.getVisual("style").fill), t.setVisual("legendLineStyle", n);
		}
	}), e.registerProcessor(e.PRIORITY.PROCESSOR.STATISTIC, yX("line"));
}
var wX = t((() => {
	_J(), gX(), vX(), SX();
})), TX, EX = t((() => {
	M(), sq(), TX = function(e) {
		j(t, e);
		function t(t, n, r, i, a) {
			var o = e.call(this, t, n, r) || this;
			return o.index = 0, o.type = i || "value", o.position = a || "bottom", o;
		}
		return t.prototype.isHorizontal = function() {
			var e = this.position;
			return e === "top" || e === "bottom";
		}, t.prototype.getGlobalExtent = function(e) {
			var t = this.getExtent();
			return t[0] = this.toGlobalCoord(t[0]), t[1] = this.toGlobalCoord(t[1]), e && t[0] > t[1] && t.reverse(), t;
		}, t.prototype.pointToData = function(e, t) {
			return this.coordToData(this.toLocalCoord(e[this.dim === "x" ? 0 : 1]), t);
		}, t.prototype.setCategorySortInfo = function(e) {
			if (this.type !== "category") return !1;
			this.model.option.categorySortInfo = e, this.scale.setSortInfo(e);
		}, t;
	}(oq);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/axis/axisBreakHelper.js
function eZ() {
	return tZ;
}
var tZ, nZ = t((() => {
	tZ = null;
})), rZ, iZ = t((() => {
	rZ = "expandAxisBreak";
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/axis/AxisBuilder.js
function aZ(e, t, n, r) {
	var i = n.axis, a = t.ensureRecord(n), o = [], s, c = xZ(e.axisName) && sW(e.nameLocation);
	R(r, function(e) {
		var t = Eq(e);
		if (t && !t.label.ignore) {
			o.push(t);
			var n = a.transGroup;
			c && (n.transform ? bi(nQ, n.transform) : mi(nQ), t.transform && gi(nQ, nQ, t.transform), Y.copy(rQ, t.localRect), rQ.applyTransform(nQ), s ? s.union(rQ) : Y.copy(s = new Y(0, 0, 0, 0), rQ));
		}
	});
	var l = Math.abs(a.dirVec.x) > .1 ? "x" : "y", u = a.transGroup[l];
	if (o.sort(function(e, t) {
		return Math.abs(e.label[l] - u) - Math.abs(t.label[l] - u);
	}), c && s) {
		var d = i.getExtent(), f = Math.min(d[0], d[1]), p = Math.max(d[0], d[1]) - f;
		s.union(new Y(f, 0, p, 1));
	}
	a.stOccupiedRect = s, a.labelInfoList = o;
}
function oZ(e, t, n) {
	var r = new J();
	sJ(e, t, r, {
		direction: Math.atan2(n.y, n.x),
		bidirectional: !1,
		touchThreshold: .05
	}) && nJ(t, r);
}
function sZ(e, t, n, r) {
	for (var i = J.dot(r, t) >= 0, a = 0, o = e.length; a < o; a++) {
		var s = e[i ? a : o - 1 - a];
		s.label.ignore || oZ(s, n, r);
	}
}
function cZ(e, t, n, r, i, a, o, s) {
	vZ(t) || _Z(e, t, i, s, r, o);
	var c = t.labelLayoutList;
	bZ(e, r, c, a), SZ(r, e.rotation, c);
	var l = e.optionHideOverlap;
	uZ(r, c, l), l && oJ(Ee(c, function(e) {
		return e && !e.label.ignore;
	})), aZ(e, n, r, c);
}
function lZ(e, t, n, r) {
	var i = ap(n - e), a, o, s = r[0] > r[1], c = t === "start" && !s || t !== "start" && s;
	return op(i - CZ / 2) ? (o = c ? "bottom" : "top", a = "center") : op(i - CZ * 1.5) ? (o = c ? "top" : "bottom", a = "center") : (o = "middle", a = i < CZ * 1.5 && i > CZ / 2 ? c ? "left" : "right" : c ? "right" : "left"), {
		rotation: i,
		textAlign: a,
		textVerticalAlign: o
	};
}
function uZ(e, t, n) {
	var r = e.axis, i = e.get(["axisLabel", "customValues"]);
	if (r.type === "category" && aW(r.getLabelModel()) === 0) return;
	function a(e, a, o) {
		var s = Eq(t[a]), c = Eq(t[o]), l = r.scale;
		if (s && c) {
			if (e == null) {
				if (!n && i) return;
				var u = EZ(s.label).labelInfo.tick;
				if (hH(l) && u.notNice || _H(l) && u.offInterval) {
					fZ(s.label);
					return;
				}
			}
			if (e === !1 || s.suggestIgnore) fZ(s.label);
			else if (c.suggestIgnore) fZ(c.label);
			else {
				if (!n) {
					var d = [
						0,
						0,
						0,
						0
					];
					s = rJ({ marginForce: d }, s), c = rJ({ marginForce: d }, c);
				}
				sJ(s, c, null, { touchThreshold: .1 }) && fZ(e ? c.label : s.label);
			}
		}
	}
	var o = e.get(["axisLabel", "showMinLabel"]), s = e.get(["axisLabel", "showMaxLabel"]), c = t.length;
	a(o, 0, 1), a(s, c - 1, c - 2);
}
function dZ(e, t, n) {
	e.showMinorTicks || R(t, function(e) {
		if (e && e.label.ignore) for (var t = 0; t < n.length; t++) {
			var r = n[t], i = eQ(r), a = EZ(e.label);
			if (i.tickValue != null && !i.onBand && i.tickValue === a.labelInfo.tick.value) {
				fZ(r);
				return;
			}
		}
	});
}
function fZ(e) {
	e && (e.ignore = !0);
}
function pZ(e, t, n, r, i) {
	for (var a = [], o = [], s = [], c = 0; c < e.length; c++) {
		var l = e[c].coord;
		o[0] = l, o[1] = 0, s[0] = l, s[1] = n, t && (Tn(o, o, t), Tn(s, s, t));
		var u = new xb({
			shape: {
				x1: o[0],
				y1: o[1],
				x2: s[0],
				y2: s[1]
			},
			style: r,
			z2: 2,
			autoBatch: !0,
			silent: !0
		});
		yx(u.shape, u.style.lineWidth), u.anid = i + "_" + e[c].tickValue, a.push(u);
		var d = eQ(u);
		d.onBand = !!e[c].onBand, d.tickValue = e[c].tickValue;
	}
	return a;
}
function mZ(e, t, n, r) {
	var i = r.axis, a = r.getModel("axisTick"), o = a.get("show");
	if (o === "auto" && (o = !0, e.raw.axisTickAutoShow != null && (o = !!e.raw.axisTickAutoShow)), !o || i.scale.isBlank()) return [];
	for (var s = a.getModel("lineStyle"), c = e.tickDirection * a.get("length"), l = pZ(i.getTicksCoords(), n.transform, c, be(s.getLineStyle(), { stroke: r.get([
		"axisLine",
		"lineStyle",
		"color"
	]) }), "ticks"), u = 0; u < l.length; u++) t.add(l[u]);
	return l;
}
function hZ(e, t, n, r, i) {
	var a = r.axis, o = r.getModel("minorTick");
	if (e.showMinorTicks && !a.scale.isBlank()) {
		var s = a.getMinorTicksCoords();
		if (s.length) for (var c = o.getModel("lineStyle"), l = i * o.get("length"), u = be(c.getLineStyle(), be(r.getModel("axisTick").getLineStyle(), { stroke: r.get([
			"axisLine",
			"lineStyle",
			"color"
		]) })), d = 0; d < s.length; d++) for (var f = pZ(s[d], n.transform, l, u, "minorticks_" + d), p = 0; p < f.length; p++) t.add(f[p]);
	}
}
function gZ(e, t, n) {
	if (vZ(e)) {
		var r = e.axisLabelsCreationContext.out.noPxChangeTryDetermine;
		if (n.noPxChange) {
			for (var i = !0, a = 0; a < r.length; a++) i = i && r[a]();
			if (i) return !1;
		}
		r.length && (t.remove(e.labelGroup), yZ(e, null, null, null));
	}
	return !0;
}
function _Z(e, t, n, r, i, a) {
	var o = i.axis, s = dt(e.raw.axisLabelShow, i.get(["axisLabel", "show"])), c = new hf();
	n.add(c);
	var l = sK(r);
	if (!s || o.scale.isBlank()) yZ(t, [], c, l);
	else {
		var u = i.getModel("axisLabel"), d = o.getViewLabels(l), f = (dt(e.raw.labelRotate, u.get("rotate")) || 0) * CZ / 180, p = aQ.innerTextLayout(e.rotation, f, e.labelDirection), m = i.getCategories && i.getCategories(!0), h = [], g = i.get("triggerEvent"), _ = 1e400, v = -1e400;
		R(d, function(e, t) {
			var n = e.tick, r = e.formattedLabel, s = e.rawLabel, l = u, f = dW(o.scale, n);
			if (m && m[f]) {
				var y = m[f];
				U(y) && y.textStyle && (l = new c9(y.textStyle, u, i.ecModel));
			}
			var b = l.getTextColor() || i.get([
				"axisLine",
				"lineStyle",
				"color"
			]), x = l.getShallow("align", !0) || p.textAlign, S = W(l.getShallow("alignMinLabel", !0), x), C = W(l.getShallow("alignMaxLabel", !0), x), w = l.getShallow("verticalAlign", !0) || l.getShallow("baseline", !0) || p.textVerticalAlign, T = W(l.getShallow("verticalAlignMinLabel", !0), w), E = W(l.getShallow("verticalAlignMaxLabel", !0), w), D = 10 + (n.time?.level || 0);
			_ = Math.min(_, D), v = Math.max(v, D);
			var O = new hy({
				x: 0,
				y: 0,
				rotation: 0,
				silent: aQ.isLabelSilent(i),
				z2: D,
				style: c7(l, {
					text: r,
					align: t === 0 ? S : t === d.length - 1 ? C : x,
					verticalAlign: t === 0 ? T : t === d.length - 1 ? E : w,
					fill: V(b) ? b(o.type === "category" ? s : o.type === "value" ? f + "" : f, t) : b
				})
			});
			O.anid = "label_" + f;
			var k = EZ(O);
			if (k.labelInfo = e, k.layoutRotation = p.rotation, c5({
				el: O,
				componentModel: i,
				itemName: r,
				formatterParamsExtra: {
					isTruncated: function() {
						return O.isTruncated;
					},
					value: s,
					tickIndex: t
				}
			}), g) {
				var A = aQ.makeAxisEventDataBase(i);
				A.targetType = "axisLabel", A.value = s, A.tickIndex = t;
				var ee = e.tick.break;
				if (ee) {
					var te = ee.parsedBreak;
					A.break = {
						start: te.vmin,
						end: te.vmax
					};
				}
				o.type === "category" && (A.dataIndex = f), by(O).eventData = A, ee && function(e, t, n, r) {
					n.on("click", function(n) {
						var i = {
							type: rZ,
							breaks: [{
								start: r.parsedBreak.breakOption.start,
								end: r.parsedBreak.breakOption.end
							}]
						};
						i[e.axis.dim + "AxisIndex"] = e.componentIndex, t.dispatchAction(i);
					});
				}(i, a, O, ee);
			}
			h.push(O), c.add(O);
		}), yZ(t, z(h, function(e) {
			return {
				label: e,
				priority: EZ(e).labelInfo.tick.break ? e.z2 + (v - _ + 1) : e.z2,
				defaultAttr: { ignore: e.ignore }
			};
		}), c, l);
	}
}
function vZ(e) {
	return !!e.labelLayoutList;
}
function yZ(e, t, n, r) {
	e.labelLayoutList = t, e.labelGroup = n, e.axisLabelsCreationContext = r;
}
function bZ(e, t, n, r) {
	var i = t.get(["axisLabel", "margin"]);
	R(n, function(n, a) {
		var o = Eq(n);
		if (o) {
			var s = o.label, c = EZ(s);
			o.suggestIgnore = s.ignore, s.ignore = !1, Eu(cQ, lQ);
			var l = t.axis;
			cQ.x = l.dataToCoord(dW(l.scale, c.labelInfo.tick)), cQ.y = e.labelOffset + e.labelDirection * i, cQ.rotation = c.layoutRotation, r.add(cQ), cQ.updateTransform(), r.remove(cQ), cQ.decomposeTransform(), Eu(s, cQ), s.markRedraw(), wq(o, !0), Eq(o);
		}
	});
}
function xZ(e) {
	return !!e;
}
function SZ(e, t, n) {
	var r = nS();
	if (r) {
		var i = r.retrieveAxisBreakPairs(n, function(e) {
			return e && EZ(e.label).labelInfo.tick.break;
		}, !0), a = e.get(["breakLabelLayout", "moveOverlap"], !0);
		(a === !0 || a === "auto") && R(i, function(r) {
			eZ().adjustBreakLabelPair(e.axis.inverse, t, [Eq(n[r[0]]), Eq(n[r[1]])]);
		});
	}
}
var CZ, wZ, TZ, EZ, eQ, tQ, nQ, rQ, iQ, aQ, oQ, sQ, cQ, lQ, uQ = t((() => {
	q(), r7(), Sy(), x7(), l9(), X(), nF(), rr(), mW(), pJ(), Z(), nZ(), iZ(), sS(), ga(), xi(), ld(), TK(), TH(), CZ = Math.PI, wZ = [
		[
			1,
			2,
			1,
			2
		],
		[
			5,
			3,
			5,
			3
		],
		[
			8,
			3,
			8,
			3
		]
	], TZ = [
		[
			0,
			1,
			0,
			1
		],
		[
			0,
			3,
			0,
			3
		],
		[
			0,
			3,
			0,
			3
		]
	], EZ = rh(), eQ = rh(), tQ = function() {
		function e(e) {
			this.recordMap = {}, this.resolveAxisNameOverlap = e;
		}
		return e.prototype.ensureRecord = function(e) {
			var t = e.axis.dim, n = e.componentIndex, r = this.recordMap, i = r[t] || (r[t] = []);
			return i[n] || (i[n] = { ready: {} });
		}, e;
	}(), nQ = pi(), rQ = new Y(0, 0, 0, 0), iQ = function(e, t, n, r, i, a) {
		if (sW(e.nameLocation)) {
			var o = a.stOccupiedRect;
			o && oZ(tJ({}, o, a.transGroup.transform), r, i);
		} else sZ(a.labelInfoList, a.dirVec, r, i);
	}, aQ = function() {
		function e(e, t, n, r) {
			this.group = new hf(), this._axisModel = e, this._api = t, this._local = {}, this._shared = r || new tQ(iQ), this._resetCfgDetermined(n);
		}
		return e.prototype.updateCfg = function(e) {
			var t = this._cfg.raw;
			t.position = e.position, t.labelOffset = e.labelOffset, this._resetCfgDetermined(t);
		}, e.prototype.__getRawCfg = function() {
			return this._cfg.raw;
		}, e.prototype._resetCfgDetermined = function(e) {
			var t = this._axisModel, n = t.getDefaultOption ? t.getDefaultOption() : {}, r = W(e.axisName, t.get("name")), i = t.get("nameMoveOverlap");
			(i == null || i === "auto") && (i = W(e.defaultNameMoveOverlap, !0));
			var a = {
				raw: e,
				position: e.position,
				rotation: e.rotation,
				nameDirection: W(e.nameDirection, 1),
				tickDirection: W(e.tickDirection, 1),
				labelDirection: W(e.labelDirection, 1),
				labelOffset: W(e.labelOffset, 0),
				silent: W(e.silent, !0),
				axisName: r,
				nameLocation: ft(t.get("nameLocation"), n.nameLocation, "end"),
				shouldNameMoveOverlap: xZ(r) && i,
				optionHideOverlap: t.get(["axisLabel", "hideOverlap"]),
				showMinorTicks: t.get(["minorTick", "show"])
			};
			this._cfg = a;
			var o = new hf({
				x: a.position[0],
				y: a.position[1],
				rotation: a.rotation
			});
			o.updateTransform(), this._transformGroup = o;
			var s = this._shared.ensureRecord(t);
			s.transGroup = this._transformGroup, s.dirVec = new J(Math.cos(-a.rotation), Math.sin(-a.rotation));
		}, e.prototype.build = function(e, t) {
			var n = this;
			return e || (e = {
				axisLine: !0,
				axisTickLabelEstimate: !1,
				axisTickLabelDetermine: !0,
				axisName: !0
			}), R(oQ, function(r) {
				e[r] && sQ[r](n._cfg, n._local, n._shared, n._axisModel, n.group, n._transformGroup, n._api, t || {});
			}), this;
		}, e.innerTextLayout = function(e, t, n) {
			var r = ap(t - e), i, a;
			return op(r) ? (a = n > 0 ? "top" : "bottom", i = "center") : op(r - CZ) ? (a = n > 0 ? "bottom" : "top", i = "center") : (a = "middle", i = r > 0 && r < CZ ? n > 0 ? "right" : "left" : n > 0 ? "left" : "right"), {
				rotation: r,
				textAlign: i,
				textVerticalAlign: a
			};
		}, e.makeAxisEventDataBase = function(e) {
			var t = {
				componentType: e.mainType,
				componentIndex: e.componentIndex
			};
			return t[e.mainType + "Index"] = e.componentIndex, t;
		}, e.isLabelSilent = function(e) {
			var t = e.get("tooltip");
			return e.get("silent") || !(e.get("triggerEvent") || t && t.show);
		}, e;
	}(), oQ = [
		"axisLine",
		"axisTickLabelEstimate",
		"axisTickLabelDetermine",
		"axisName"
	], sQ = {
		axisLine: function(e, t, n, r, i, a, o) {
			var s = r.get(["axisLine", "show"]);
			if (s === "auto" && (s = !0, e.raw.axisLineAutoShow != null && (s = !!e.raw.axisLineAutoShow)), s) {
				var c = r.axis.getExtent(), l = a.transform, u = [c[0], 0], d = [c[1], 0], f = u[0] > d[0];
				l && (Tn(u, u, l), Tn(d, d, l));
				var p = L({ lineCap: "round" }, r.getModel(["axisLine", "lineStyle"]).getLineStyle()), m = {
					strokeContainThreshold: e.raw.strokeContainThreshold || 5,
					silent: !0,
					z2: 1,
					style: p
				};
				if (r.get(["axisLine", "breakLine"]) && aS(r.axis.scale)) eZ().buildAxisBreakLine(r, i, a, m);
				else {
					var h = new xb(L({ shape: {
						x1: u[0],
						y1: u[1],
						x2: d[0],
						y2: d[1]
					} }, m));
					yx(h.shape, h.style.lineWidth), h.anid = "line", i.add(h);
				}
				var g = r.get(["axisLine", "symbol"]);
				if (g != null) {
					var _ = r.get(["axisLine", "symbolSize"]);
					H(g) && (g = [g, g]), (H(_) || at(_)) && (_ = [_, _]);
					var v = bP(r.get(["axisLine", "symbolOffset"]) || 0, _), y = _[0], b = _[1];
					R([{
						rotate: e.rotation + Math.PI / 2,
						offset: v[0],
						r: 0
					}, {
						rotate: e.rotation - Math.PI / 2,
						offset: v[1],
						r: Math.sqrt((u[0] - d[0]) * (u[0] - d[0]) + (u[1] - d[1]) * (u[1] - d[1]))
					}], function(t, n) {
						if (g[n] !== "none" && g[n] != null) {
							var r = yP(g[n], -y / 2, -b / 2, y, b, p.stroke, !0), a = t.r + t.offset, o = f ? d : u;
							r.attr({
								rotation: t.rotate,
								x: o[0] + a * Math.cos(e.rotation),
								y: o[1] - a * Math.sin(e.rotation),
								silent: !0,
								z2: 11
							}), i.add(r);
						}
					});
				}
			}
		},
		axisTickLabelEstimate: function(e, t, n, r, i, a, o, s) {
			gZ(t, i, s) && cZ(e, t, n, r, i, a, o, SK.estimate);
		},
		axisTickLabelDetermine: function(e, t, n, r, i, a, o, s) {
			gZ(t, i, s) && cZ(e, t, n, r, i, a, o, SK.determine);
			var c = mZ(e, i, a, r);
			dZ(e, t.labelLayoutList, c), hZ(e, i, a, r, e.tickDirection);
		},
		axisName: function(e, t, n, r, i, a, o, s) {
			var c = n.ensureRecord(r);
			t.nameEl && (i.remove(t.nameEl), t.nameEl = c.nameLayout = c.nameLocation = null);
			var l = e.axisName;
			if (xZ(l)) {
				var u = e.nameLocation, d = e.nameDirection, f = r.getModel("nameTextStyle"), p = r.get("nameGap") || 0, m = r.axis.getExtent(), h = r.axis.inverse ? -1 : 1, g = new J(0, 0), _ = new J(0, 0);
				u === "start" ? (g.x = m[0] - h * p, _.x = -h) : u === "end" ? (g.x = m[1] + h * p, _.x = h) : (g.x = (m[0] + m[1]) / 2, g.y = e.labelOffset + d * p, _.y = d);
				var v = pi();
				_.transform(vi(v, v, e.rotation));
				var y = r.get("nameRotate");
				y != null && (y = y * CZ / 180);
				var b, x;
				sW(u) ? b = aQ.innerTextLayout(e.rotation, y ?? e.rotation, d) : (b = lZ(e.rotation, u, y || 0, m), (x = e.raw.axisNameAvailableWidth) != null && (x = Math.abs(x / Math.sin(b.rotation)), !isFinite(x) && (x = null)));
				var S = f.getFont(), C = r.get("nameTruncate", !0) || {}, w = C.ellipsis, T = dt(e.raw.nameTruncateMaxWidth, C.maxWidth, x), E = s.nameMarginLevel || 0, D = new hy({
					x: g.x,
					y: g.y,
					rotation: b.rotation,
					silent: aQ.isLabelSilent(r),
					style: c7(f, {
						text: l,
						font: S,
						overflow: "truncate",
						width: T,
						ellipsis: w,
						fill: f.getTextColor() || r.get([
							"axisLine",
							"lineStyle",
							"color"
						]),
						align: f.get("align") || b.textAlign,
						verticalAlign: f.get("verticalAlign") || b.textVerticalAlign
					}),
					z2: 1
				});
				if (c5({
					el: D,
					componentModel: r,
					itemName: l
				}), D.__fullText = l, D.anid = "name", r.get("triggerEvent")) {
					var O = aQ.makeAxisEventDataBase(r);
					O.targetType = "axisName", O.name = l, by(D).eventData = O;
				}
				a.add(D), D.updateTransform(), t.nameEl = D;
				var k = c.nameLayout = Eq({
					label: D,
					priority: D.z2,
					defaultAttr: { ignore: D.ignore },
					marginDefault: sW(u) ? wZ[E] : TZ[E]
				});
				if (c.nameLocation = u, i.add(D), D.decomposeTransform(), e.shouldNameMoveOverlap && k) {
					var A = n.ensureRecord(r);
					n.resolveAxisNameOverlap(e, n, r, k, _, A);
				}
			}
		}
	}, cQ = new ty(), lQ = new ty();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/cartesian/cartesianAxisHelper.js
function dQ(e, t, n) {
	n = n || {};
	var r = t.axis, i = {}, a = r.getAxesOnZeroOf()[0], o = r.position, s = a ? "onZero" : o, c = r.dim, l = [
		e.x,
		e.x + e.width,
		e.y,
		e.y + e.height
	], u = {
		left: 0,
		right: 1,
		top: 0,
		bottom: 1,
		onZero: 2
	}, d = t.get("offset") || 0, f = c === "x" ? [l[2] - d, l[3] + d] : [l[0] - d, l[1] + d];
	if (a) {
		var p = a.toGlobalCoord(a.dataToCoord(0));
		f[u.onZero] = Math.max(Math.min(p, f[1]), f[0]);
	}
	i.position = [c === "y" ? f[u[s]] : l[0], c === "x" ? f[u[s]] : l[3]], i.rotation = Math.PI / 2 * (c === "x" ? 0 : 1), i.labelDirection = i.tickDirection = i.nameDirection = {
		top: -1,
		bottom: 1,
		left: -1,
		right: 1
	}[o], i.labelOffset = a ? f[u[o]] - f[u.onZero] : 0, t.get(["axisTick", "inside"]) && (i.tickDirection = -i.tickDirection), dt(n.labelInside, t.get(["axisLabel", "inside"])) && (i.labelDirection = -i.labelDirection);
	var m = t.get(["axisLabel", "rotate"]);
	return i.labelRotate = s === "top" ? -m : m, i.z2 = 1, i;
}
function fQ(e) {
	var t = {
		xAxisModel: null,
		yAxisModel: null
	};
	return R(t, function(n, r) {
		var i = r.replace(/Model$/, "");
		t[r] = e.getReferringComponents(i, ng).models[0];
	}), t;
}
var pQ = t((() => {
	q(), Z(), uQ(), TH();
}));
function mQ(e, t, n) {
	var r = G(), i = n.serUids, a = n.liPosMinGap, o, s = t.axis, c = s.scale, l = c.needTransform(), u = c.getFilter ? c.getFilter() : null, d = ak(u);
	function f(n) {
		SW(e, t.sers, function(e) {
			var t = e.getRawData(), r = t.getDimensionIndex(t.mapDimension(s.dim));
			r >= 0 && n(r, e, t.getStore());
		});
	}
	var p = 0;
	if (f(function(e, t, n) {
		r.set(t.uid, 1), i && i.hasKey(t.uid) || (o = !0), p += n.count();
	}), i && i.keys().length === r.keys().length || (o = !0), !o && a != null) t.liPosMinGap = a;
	else {
		lY(hQ, p);
		var m = 0;
		f(function(e, t, n) {
			for (var r = 0, i = n.count(); r < i; ++r) {
				var a = n.get(e, r);
				isFinite(a) && (!u || ok(d, a)) && (l && (a = c.transformIn(a, null)), hQ.arr[m++] = a);
			}
		});
		var h = hQ.typed ? hQ.arr.subarray(0, m) : (hQ.arr.length = m, hQ.arr);
		hQ.typed ? h.sort() : ep(h);
		for (var g = 1e400, _ = 1; _ < m; ++_) {
			var v = h[_] - h[_ - 1];
			v > 0 && v < g && (g = v);
		}
		n.liPosMinGap = t.liPosMinGap = hp(g) ? g : m > 0 ? -2 : -1, n.serUids = r;
	}
}
var hQ, gQ = t((() => {
	q(), X(), lk(), fY(), aG(), hQ = lY({ ctor: dY }, 50);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/helper/axisSnippets.js
function _Q(e) {
	return function(t, n) {
		var r = EK(t, { fromStat: { key: e } });
		if (hp(r.w2)) return [-r.w2 / 2, r.w2 / 2];
	};
}
function vQ(e, t) {
	return e + "|&" + t;
}
function yQ(e) {
	return rG.liPosMinGap = mQ, { liPosMinGap: !_H(e.scale) };
}
var bQ = t((() => {
	nq(), aG(), gQ(), TH(), X();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/layout/barCommon.js
function xQ(e, t, n, r) {
	(function(e, t) {
		var n = EW(t.seriesType, t.baseAxis, t.coordSysType);
		iG.set(n, t), eG(e, function() {
			e.registerProcessor(e.PRIORITY.PROCESSOR.AXIS_STATISTICS, { overallReset: wW });
		});
	})(e, {
		key: t,
		seriesType: n,
		coordSysType: r,
		getMetrics: yQ
	});
}
var SQ = t((() => {
	bQ(), aG();
})), CQ, wQ, TQ, EQ, e$ = t((() => {
	M(), Ew(), Sw(), rT(), CQ = {
		left: 0,
		right: 0,
		top: 0,
		bottom: 0
	}, wQ = ["25%", "25%"], TQ = "cartesian2d", EQ = function(e) {
		j(t, e);
		function t() {
			return e !== null && e.apply(this, arguments) || this;
		}
		return t.prototype.mergeDefaultAndTheme = function(t, n) {
			var r = gw(t.outerBounds);
			e.prototype.mergeDefaultAndTheme.apply(this, arguments), r && t.outerBounds && hw(t.outerBounds, r);
		}, t.prototype.mergeOption = function(t, n) {
			e.prototype.mergeOption.apply(this, arguments), this.option.outerBounds && t.outerBounds && hw(this.option.outerBounds, t.outerBounds);
		}, t.type = "grid", t.dependencies = ["xAxis", "yAxis"], t.layoutMode = "box", t.defaultOption = {
			show: !1,
			z: 0,
			left: "15%",
			top: 65,
			right: "10%",
			bottom: 80,
			containLabel: !1,
			outerBoundsMode: "auto",
			outerBounds: CQ,
			outerBoundsContain: "all",
			outerBoundsClampWidth: wQ[0],
			outerBoundsClampHeight: wQ[1],
			backgroundColor: Q.color.transparent,
			borderWidth: 1,
			borderColor: Q.color.neutral30
		}, t;
	}(Tw);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/layout/barGrid.js
function t$(e) {
	return e.get("stack") || l$ + e.seriesIndex;
}
function n$(e, t) {
	var n = vQ(t, TQ), r = [], i = EK(e, {
		fromStat: { key: n },
		min: 1
	});
	return xW(e, n, function(e) {
		r.push({
			barWidth: nm(e.get("barWidth"), i.w),
			barMaxWidth: nm(e.get("barMaxWidth"), i.w),
			barMinWidth: nm(e.get("barMinWidth") || (o$(e) ? .5 : 1), i.w),
			barGap: e.get("barGap"),
			barCategoryGap: e.get("barCategoryGap"),
			defaultBarGap: e.get("defaultBarGap"),
			stackId: t$(e)
		});
	}), {
		bandWidthResult: i,
		seriesInfo: r
	};
}
function r$(e) {
	var t = e.bandWidthResult.w, n = t, r = 0, i, a, o = [], s = {};
	R(e.seriesInfo, function(e, t) {
		t || (a = e.defaultBarGap || 0);
		var c = e.stackId;
		St(s, c) || r++;
		var l = s[c];
		l || (l = s[c] = {
			width: 0,
			maxWidth: 0
		}, o.push(c));
		var u = e.barWidth;
		u && !l.width && (l.width = u, u = vp(n, u), n -= u);
		var d = e.barMaxWidth;
		d && (l.maxWidth = d);
		var f = e.barMinWidth;
		f && (l.minWidth = f);
		var p = e.barGap;
		p != null && (a = p);
		var m = e.barCategoryGap;
		m != null && (i = m);
	}), i ?? (i = yp(35 - o.length * 4, 15) + "%");
	var c = nm(i, t), l = nm(a, 1), u = (n - c) / (r + (r - 1) * l);
	u = yp(u, 0), R(o, function(e) {
		var t = s[e], i = t.maxWidth, a = t.minWidth;
		if (t.width) {
			var o = t.width;
			i && (o = vp(o, i)), a && (o = yp(o, a)), t.width = o, n -= o + l * o, r--;
		} else {
			var o = u;
			i && i < o && (o = vp(i, n)), a && a > o && (o = a), o !== u && (t.width = o, n -= o + l * o, r--);
		}
	}), u = (n - c) / (r + (r - 1) * l), u = yp(u, 0);
	var d = 0, f;
	R(o, function(e) {
		var t = s[e];
		t.width || (t.width = u), f = t, d += t.width * (1 + l);
	}), f && (d -= f.width * l);
	var p = {}, m = -d / 2;
	return R(o, function(e) {
		var n = s[e];
		p[e] = p[e] || {
			bandWidth: t,
			offset: m,
			width: n.width
		}, m += n.width * (1 + l);
	}), p;
}
function i$(e) {
	return {
		seriesType: e,
		overallReset: function(t) {
			var n = vQ(e, TQ);
			(function(e, t, n) {
				var r = tG(dP(e)).keyed, i = r && r.get(t);
				i && i.each(function(e) {
					n(e.axis);
				});
			})(t, n, function(t) {
				var r = function(e, t) {
					var n = n$(e, t);
					return n.columnMap = r$(n), n;
				}(t, e);
				xW(t, n, function(e) {
					var t = r.columnMap[t$(e)];
					e.getData().setLayout({
						bandWidth: t.bandWidth,
						offset: t.offset,
						size: t.width
					});
				});
			});
		}
	};
}
function a$(e) {
	return {
		seriesType: e,
		plan: vj(),
		reset: function(e) {
			if (e.coordinateSystem && e.coordinateSystem.type === "cartesian2d") {
				var t = e.getData(), n = e.coordinateSystem, r = n.getBaseAxis(), i = n.getOtherAxis(r), a = t.getDimensionIndex(t.mapDimension(i.dim)), o = t.getDimensionIndex(t.mapDimension(r.dim)), s = e.get("showBackground", !0), c = t.mapDimension(i.dim), l = t.getCalculationInfo("stackResultDimension"), u = vV(t, c) && !!t.getCalculationInfo("stackedOnSeries"), d = i.isHorizontal(), f = i.toGlobalCoord(i.dataToCoord(i.scale.rawExtentInfo.makeRenderInfo().startValue)), p = o$(e), m = e.get("barMinHeight") || 0, h = l && t.getDimensionIndex(l), g = t.getLayout("size"), _ = t.getLayout("offset");
				return { progress: function(e, t) {
					for (var r = e.count, i = p && cY(r * 3), c = p && s && cY(r * 3), l = p && cY(r), v = n.master.getRect(), y = d ? v.width : v.height, b, x = t.getStore(), S = 0; (b = e.next()) != null;) {
						var C = x.get(u ? h : a, b), w = x.get(o, b), T = f, E = void 0;
						u && (E = +C - x.get(a, b));
						var D = void 0, O = void 0, k = void 0, A = void 0;
						if (d) {
							var ee = n.dataToPoint([C, w]);
							u && (T = n.dataToPoint([E, w])[0]), D = T, O = ee[1] + _, k = ee[0] - T, A = g, bp(k) < m && (k = (k < 0 ? -1 : 1) * m);
						} else {
							var ee = n.dataToPoint([w, C]);
							u && (T = n.dataToPoint([w, E])[1]), D = ee[0] + _, O = T, k = g, A = ee[1] - T, bp(A) < m && (A = (A <= 0 ? -1 : 1) * m);
						}
						p ? (i[S] = D, i[S + 1] = O, i[S + 2] = d ? k : A, c && (c[S] = d ? v.x : D, c[S + 1] = d ? O : v.y, c[S + 2] = y), l[b] = b) : t.setItemLayout(b, {
							x: D,
							y: O,
							width: k,
							height: A
						}), S += 3;
					}
					p && t.setLayout({
						largePoints: i,
						largeDataIndices: l,
						largeBackgroundPoints: c,
						valueAxisHorizontal: d
					});
				} };
			}
		}
	};
}
function o$(e) {
	return e.pipelineContext && e.pipelineContext.large;
}
function s$(e) {
	c$(e, function() {
		function t(t) {
			var n = vQ(t, TQ);
			xQ(e, n, t, TQ), function(e, t) {
				xG.set(e, t);
			}(n, function(e) {
				return _Q(vQ(e, TQ));
			}(t));
		}
		t("bar"), t("pictorialBar");
	});
}
var c$, l$, u$ = t((() => {
	q(), X(), yV(), yj(), fY(), Z(), pQ(), SG(), aG(), nq(), SQ(), e$(), bQ(), c$ = vh(), l$ = "__ec_stack_";
})), d$, f$ = t((() => {
	M(), hj(), CV(), q(), d$ = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n;
		}
		return t.prototype.getInitialData = function(e, t) {
			return SV(null, this, { useEncodeDefaulter: !0 });
		}, t.prototype.getMarkerPosition = function(e, t, n) {
			var r = this.coordinateSystem;
			if (r && r.clampData) {
				var i = r.clampData(e), a = r.dataToPoint(i);
				if (n) R(r.getAxes(), function(e, n) {
					if (e.type === "category" && t != null) {
						var r = e.getTicksCoords(), o = e.getTickModel().get("alignWithLabel"), s = i[n], c = t[n] === "x1" || t[n] === "y1";
						if (c && !o && (s += 1), r.length < 2) return;
						if (r.length === 2) {
							a[n] = e.toGlobalCoord(e.getExtent()[+!!c]);
							return;
						}
						for (var l = void 0, u = void 0, d = 1, f = 0; f < r.length; f++) {
							var p = r[f].coord, m = f === r.length - 1 ? r[f - 1].tickValue + d : r[f].tickValue;
							if (m === s) {
								u = p;
								break;
							}
							if (m < s) l = p;
							else if (l != null && m > s) {
								u = (p + l) / 2;
								break;
							}
							f === 1 && (d = m - r[0].tickValue);
						}
						u ?? (l ? l && (u = r[r.length - 1].coord) : u = r[0].coord), a[n] = e.toGlobalCoord(u);
					}
				});
				else {
					var o = this.getData(), s = o.getLayout("offset"), c = o.getLayout("size"), l = +!r.getBaseAxis().isHorizontal();
					a[l] += s + c / 2;
				}
				return a;
			}
			return [NaN, NaN];
		}, t.prototype.__requireStartValue = function(e) {
			return this.getBaseAxis() !== e;
		}, t.type = "series.__base_bar__", t.defaultOption = {
			z: 2,
			coordinateSystem: "cartesian2d",
			legendHoverLink: !0,
			barMinHeight: 0,
			barMinAngle: 0,
			large: !1,
			largeThreshold: 400,
			progressive: 3e3,
			progressiveChunkMode: "mod",
			defaultBarGap: "10%"
		}, t;
	}(mj), mj.registerClass(d$);
})), p$, m$ = t((() => {
	M(), f$(), CV(), h9(), rT(), Z(), SQ(), p$ = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n;
		}
		return t.prototype.getInitialData = function() {
			return SV(null, this, {
				useEncodeDefaulter: !0,
				createInvertedIndices: !!this.get("realtimeSort", !0) || null
			});
		}, t.prototype.getProgressive = function() {
			return this.get("large") ? this.get("progressive") : !1;
		}, t.prototype.__preparePipelineContext = function(e, t) {
			var n = Ch(this, e, t);
			return n.progressiveRender && (n.large = !0), n;
		}, t.prototype.brushSelector = function(e, t, n) {
			return n.rect(t.getItemLayout(e));
		}, t.type = "series.bar", t.dependencies = ["grid", "polar"], t.defaultOption = p9(d$.defaultOption, {
			clip: !0,
			roundCap: !1,
			showBackground: !1,
			backgroundStyle: {
				color: "rgba(180, 180, 180, 0.2)",
				borderColor: null,
				borderWidth: 0,
				borderType: "solid",
				borderRadius: 0,
				shadowBlur: 0,
				shadowColor: null,
				shadowOffsetX: 0,
				shadowOffsetY: 0,
				opacity: 1
			},
			select: { itemStyle: {
				borderColor: Q.color.primary,
				borderWidth: 2
			} },
			realtimeSort: !1
		}), t;
	}(d$);
})), h$, g$, _$ = t((() => {
	M(), r7(), h$ = function() {
		this.cx = 0, this.cy = 0, this.r0 = 0, this.r = 0, this.startAngle = 0, this.endAngle = Math.PI * 2, this.clockwise = !0;
	}, g$ = function(e) {
		j(t, e);
		function t(t) {
			var n = e.call(this, t) || this;
			return n.type = "sausage", n;
		}
		return t.prototype.getDefaultShape = function() {
			return new h$();
		}, t.prototype.buildPath = function(e, t) {
			var n = t.cx, r = t.cy, i = Math.max(t.r0 || 0, 0), a = Math.max(t.r, 0), o = (a - i) * .5, s = i + o, c = t.startAngle, l = t.endAngle, u = t.clockwise, d = Math.PI * 2, f = u ? l - c < d : c - l < d;
			f || (c = l - (u ? d : -d));
			var p = Math.cos(c), m = Math.sin(c), h = Math.cos(l), g = Math.sin(l);
			f ? (e.moveTo(p * i + n, m * i + r), e.arc(p * s + n, m * s + r, o, -Math.PI + c, c, !u)) : e.moveTo(p * a + n, m * a + r), e.arc(n, r, a, c, l, !u), e.arc(h * s + n, g * s + r, o, l - Math.PI * 2, l - Math.PI, !u), i !== 0 && e.arc(n, r, i, l, c, u);
		}, t;
	}(dv);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/label/sectorLabel.js
function v$(e, t) {
	t = t || {};
	var n = t.isRoundCap;
	return function(t, r, i) {
		var a = r.position;
		if (!a || a instanceof Array) return bd(t, r, i);
		var o = e(a), s = r.distance == null ? 5 : r.distance, c = this.shape, l = c.cx, u = c.cy, d = c.r, f = c.r0, p = (d + f) / 2, m = c.startAngle, h = c.endAngle, g = (m + h) / 2, _ = n ? Math.abs(d - f) / 2 : 0, v = Math.cos, y = Math.sin, b = l + d * v(m), x = u + d * y(m), S = "left", C = "top";
		switch (o) {
			case "startArc":
				b = l + (f - s) * v(g), x = u + (f - s) * y(g), S = "center", C = "top";
				break;
			case "insideStartArc":
				b = l + (f + s) * v(g), x = u + (f + s) * y(g), S = "center", C = "bottom";
				break;
			case "startAngle":
				b = l + p * v(m) + b$(m, s + _, !1), x = u + p * y(m) + x$(m, s + _, !1), S = "right", C = "middle";
				break;
			case "insideStartAngle":
				b = l + p * v(m) + b$(m, -s + _, !1), x = u + p * y(m) + x$(m, -s + _, !1), S = "left", C = "middle";
				break;
			case "middle":
				b = l + p * v(g), x = u + p * y(g), S = "center", C = "middle";
				break;
			case "endArc":
				b = l + (d + s) * v(g), x = u + (d + s) * y(g), S = "center", C = "bottom";
				break;
			case "insideEndArc":
				b = l + (d - s) * v(g), x = u + (d - s) * y(g), S = "center", C = "top";
				break;
			case "endAngle":
				b = l + p * v(h) + b$(h, s + _, !0), x = u + p * y(h) + x$(h, s + _, !0), S = "left", C = "middle";
				break;
			case "insideEndAngle":
				b = l + p * v(h) + b$(h, -s + _, !0), x = u + p * y(h) + x$(h, -s + _, !0), S = "right", C = "middle";
				break;
			default: return bd(t, r, i);
		}
		return t = t || {}, t.x = b, t.y = x, t.align = S, t.verticalAlign = C, t;
	};
}
function y$(e, t, n, r) {
	if (at(r)) e.setTextConfig({ rotation: r });
	else if (B(t)) e.setTextConfig({ rotation: 0 });
	else {
		var i = e.shape, a = i.clockwise ? i.startAngle : i.endAngle, o = i.clockwise ? i.endAngle : i.startAngle, s = (a + o) / 2, c, l = n(t);
		switch (l) {
			case "startArc":
			case "insideStartArc":
			case "middle":
			case "insideEndArc":
			case "endArc":
				c = s;
				break;
			case "startAngle":
			case "insideStartAngle":
				c = a;
				break;
			case "endAngle":
			case "insideEndAngle":
				c = o;
				break;
			default:
				e.setTextConfig({ rotation: 0 });
				return;
		}
		var u = Math.PI * 1.5 - c;
		l === "middle" && u > Math.PI / 2 && u < Math.PI * 1.5 && (u -= Math.PI), e.setTextConfig({ rotation: u });
	}
}
function b$(e, t, n) {
	return t * Math.sin(e) * (n ? -1 : 1);
}
function x$(e, t, n) {
	return t * Math.cos(e) * (n ? 1 : -1);
}
var S$ = t((() => {
	wd(), q();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/helper/sectorHelper.js
function C$(e, t, n) {
	var r = e.get("borderRadius");
	if (r == null) return n ? { cornerRadius: 0 } : null;
	B(r) || (r = [
		r,
		r,
		r,
		r
	]);
	var i = Math.abs(t.r || 0 - t.r0 || 0);
	return { cornerRadius: z(r, function(e) {
		return yd(e, i);
	}) };
}
var w$ = t((() => {
	q(), wd();
}));
function T$(e, t, n, r, i, a, o, s) {
	var c, l;
	a ? (l = {
		x: r.x,
		width: r.width
	}, c = {
		y: r.y,
		height: r.height
	}) : (l = {
		y: r.y,
		height: r.height
	}, c = {
		x: r.x,
		width: r.width
	}), s || (o ? tx : nx)(n, { shape: c }, t, i, null);
	var u = t ? e.baseAxis.model : null;
	(o ? tx : nx)(n, { shape: l }, u, i);
}
function E$(e, t) {
	for (var n = 0; n < t.length; n++) if (!isFinite(e[t[n]])) return !0;
	return !1;
}
function De(e) {
	return function(e) {
		var t = e ? "Arc" : "Angle";
		return function(e) {
			switch (e) {
				case "start":
				case "insideStart":
				case "end":
				case "insideEnd": return e + t;
				default: return e;
			}
		};
	}(e);
}
function Oe(e, t, n, r, i, a, o, s) {
	var c = t.getItemVisual(n, "style");
	if (!s) {
		var l = r.get(["itemStyle", "borderRadius"]) || 0;
		e.setShape("r", l);
	} else if (!a.get("roundCap")) {
		var u = e.shape;
		L(u, C$(r.getModel("itemStyle"), u, !0)), e.setShape(u);
	}
	e.useStyle(c);
	var d = r.getShallow("cursor");
	d && e.attr("cursor", d);
	var f = s ? o ? i.r >= i.r0 ? "endArc" : "startArc" : i.endAngle >= i.startAngle ? "endAngle" : "startAngle" : o ? function(e, t) {
		return e.height === 0 ? t.getOtherAxis(t.getBaseAxis()).inverse ? "bottom" : "top" : e.height > 0 ? "bottom" : "top";
	}(i, a.coordinateSystem) : function(e, t) {
		return e.width === 0 ? t.getOtherAxis(t.getBaseAxis()).inverse ? "left" : "right" : e.width >= 0 ? "right" : "left";
	}(i, a.coordinateSystem), p = s7(r);
	o7(e, p, {
		labelFetcher: a,
		labelDataIndex: n,
		defaultText: vJ(a.getData(), n),
		inheritColor: c.fill,
		defaultOpacity: c.opacity,
		defaultOutsidePosition: f
	});
	var m = e.getTextContent();
	if (s && m) {
		var h = r.get(["label", "position"]);
		e.textConfig.inside = h === "middle" || null, y$(e, h === "outside" ? f : h, De(o), r.get(["label", "rotate"]));
	}
	m7(m, p, a.getRawValue(n), function(e) {
		return yJ(t, e);
	});
	var g = r.getModel(["emphasis"]);
	v4(e, g.get("focus"), g.get("blurScope"), g.get("disabled")), y4(e, r), i.startAngle != null && i.endAngle != null && i.startAngle === i.endAngle && (e.style.fill = "none", e.style.stroke = "none", R(e.states, function(e) {
		e.style && (e.style.fill = e.style.stroke = "none");
	}));
}
function ke(e, t) {
	var n = e.get(["itemStyle", "borderColor"]);
	if (!n || n === "none") return 0;
	var r = e.get(["itemStyle", "borderWidth"]) || 0, i = isNaN(t.width) ? Number.MAX_VALUE : Math.abs(t.width), a = isNaN(t.height) ? Number.MAX_VALUE : Math.abs(t.height);
	return Math.min(r, i, a);
}
function Ae(e, t, n, r) {
	var i = e.getData(), a = +!!i.getLayout("valueAxisHorizontal"), o = i.getLayout("largeDataIndices"), s = i.getLayout("size"), c = e.getModel("backgroundStyle"), l = i.getLayout("largeBackgroundPoints"), u = r ? Sh(e) : 0;
	if (l) {
		var d = new Ue({
			shape: { points: l },
			incremental: u,
			silent: !0,
			z2: 0
		});
		d.baseDimIdx = a, d.largeDataIndices = o, d.barWidth = s, d.useStyle(c.getItemStyle()), t.add(d), n && n.push(d);
	}
	var f = new Ue({
		shape: { points: i.getLayout("largePoints") },
		incremental: u,
		ignoreCoarsePointer: !0,
		z2: 1
	});
	f.baseDimIdx = a, f.largeDataIndices = o, f.barWidth = s, t.add(f), f.useStyle(i.getVisual("style")), f.style.stroke = null, by(f).seriesIndex = e.seriesIndex, e.get("silent") || (f.on("mousedown", We), f.on("mousemove", We)), n && n.push(f);
}
function je(e, t, n) {
	for (var r = e.baseDimIdx, i = 1 - r, a = e.shape.points, o = e.largeDataIndices, s = [], c = [], l = e.barWidth, u = 0, d = a.length / 3; u < d; u++) {
		var f = u * 3;
		if (c[r] = l, c[i] = a[f + 2], s[r] = a[f + r], s[i] = a[f + i], c[i] < 0 && (s[i] += c[i], c[i] = -c[i]), t >= s[0] && t <= s[0] + c[0] && n >= s[1] && n <= s[1] + c[1]) return o[u];
	}
	return -1;
}
function Me(e, t, n) {
	if (eX(n, "cartesian2d")) {
		var r = t, i = n.getArea();
		return {
			x: e ? r.x : i.x,
			y: e ? i.y : r.y,
			width: e ? r.width : i.width,
			height: e ? i.height : r.height
		};
	}
	var i = n.getArea(), a = t;
	return {
		cx: i.cx,
		cy: i.cy,
		r0: e ? i.r0 : a.r0,
		r: e ? i.r : a.r,
		startAngle: e ? a.startAngle : 0,
		endAngle: e ? a.endAngle : Math.PI * 2
	};
}
var Ne, Pe, Fe, Ie, Le, Re, ze, Be, Ve, He, Ue, We, Ge = t((() => {
	M(), fv(), gf(), q(), r7(), Sy(), f3(), x7(), cM(), EY(), _$(), tM(), bJ(), S$(), lx(), w$(), Z(), SQ(), Ne = Math.max, Pe = Math.min, Fe = function(e) {
		j(t, e);
		function t() {
			var t = e.call(this) || this;
			return t.type = "bar", t._isFirstFrame = !0, t;
		}
		return t.prototype.render = function(e, t, n, r) {
			this._model = e, this._removeOnRenderedListener(n), this._updateDrawMode(e);
			var i = e.get("coordinateSystem");
			(i === "cartesian2d" || i === "polar") && (this._progressiveEls = null, this._isLargeDraw ? this._renderLarge(e, t, n) : this._renderNormal(e, t, n, r));
		}, t.prototype.incrementalPrepareRender = function(e) {
			this._clear(), this._updateDrawMode(e), this._updateLargeClip(e);
		}, t.prototype.incrementalRender = function(e, t) {
			this._progressiveEls = [], this._incrementalRenderLarge(e, t);
		}, t.prototype.eachRendered = function(e) {
			u5(this._progressiveEls || this.group, e);
		}, t.prototype._updateDrawMode = function(e) {
			var t = e.pipelineContext.large;
			(this._isLargeDraw == null || t !== this._isLargeDraw) && (this._isLargeDraw = t, this._clear());
		}, t.prototype._renderNormal = function(e, t, n, r) {
			var i = this.group, a = e.getData(), o = this._data, s = e.coordinateSystem, c = s.getBaseAxis(), l;
			s.type === "cartesian2d" ? l = c.isHorizontal() : s.type === "polar" && (l = c.dim === "angle");
			var u = e.isAnimationEnabled() ? e : null, d = function(e, t) {
				var n = e.get("realtimeSort", !0), r = t.getBaseAxis();
				if (n && r.type === "category" && t.type === "cartesian2d") return {
					baseAxis: r,
					otherAxis: t.getOtherAxis(r)
				};
			}(e, s);
			d && this._enableRealtimeSort(d, a, n);
			var f = e.get("clip", !0) || d, p = s.getArea();
			i.removeClipPath();
			var m = e.get("roundCap", !0), h = e.get("showBackground", !0), g = e.getModel("backgroundStyle"), _ = g.get("borderRadius") || 0, v = [], y = this._backgroundEls, b = r && r.isInitSort, x = r && r.type === "changeAxisOrder";
			function S(e) {
				var t = Ve[s.type](a, e);
				if (!t) return null;
				var n = function(e, t, n) {
					return new (e.type === "polar" ? ib : ty)({
						shape: Me(t, n, e),
						silent: !0,
						z2: 0
					});
				}(s, l, t);
				return n.useStyle(g.getItemStyle()), s.type === "cartesian2d" ? n.setShape("r", _) : n.setShape("cornerRadius", _), v[e] = n, n;
			}
			a.diff(o).add(function(t) {
				var n = a.getItemModel(t), r = Ve[s.type](a, t, n);
				if (r && (h && S(t), a.hasValue(t) && Be[s.type](r))) {
					var o = !1;
					f && (o = Ie[s.type](p, r));
					var g = Le[s.type](e, a, t, r, l, u, c.model, !1, m);
					d && (g.forceLabelAnimation = !0), Oe(g, a, t, n, r, e, l, s.type === "polar"), b ? g.attr({ shape: r }) : d ? T$(d, u, g, r, t, l, !1, !1) : nx(g, { shape: r }, e, t), a.setItemGraphicEl(t, g), i.add(g), g.ignore = o;
				}
			}).update(function(t, n) {
				var r = a.getItemModel(t), C = Ve[s.type](a, t, r);
				if (C) {
					if (h) {
						var w = void 0;
						y.length === 0 ? w = S(n) : ((w = y[n]).useStyle(g.getItemStyle()), s.type === "cartesian2d" ? w.setShape("r", _) : w.setShape("cornerRadius", _), v[t] = w);
						var T = Ve[s.type](a, t), E = Me(l, T, s);
						tx(w, { shape: E }, u, t);
					}
					var D = o.getItemGraphicEl(n);
					if (!a.hasValue(t) || !Be[s.type](C)) i.remove(D);
					else {
						var O = !1;
						if (f && (O = Ie[s.type](p, C)) && i.remove(D), D && (D.type === "sector" && m || D.type === "sausage" && !m) && (D && ox(D, e, n), D = null), D ? sx(D) : D = Le[s.type](e, a, t, C, l, u, c.model, !0, m), d && (D.forceLabelAnimation = !0), x) {
							var k = D.getTextContent();
							if (k) {
								var A = y7(k);
								A.prevValue != null && (A.prevValue = A.value);
							}
						} else Oe(D, a, t, r, C, e, l, s.type === "polar");
						b ? D.attr({ shape: C }) : d ? T$(d, u, D, C, t, l, !0, x) : tx(D, { shape: C }, e, t, null), a.setItemGraphicEl(t, D), D.ignore = O, i.add(D);
					}
				}
			}).remove(function(t) {
				var n = o.getItemGraphicEl(t);
				n && ox(n, e, t);
			}).execute();
			var C = this._backgroundGroup || (this._backgroundGroup = new hf());
			C.removeAll();
			for (var w = 0; w < v.length; ++w) C.add(v[w]);
			i.add(C), this._backgroundEls = v, this._data = a;
		}, t.prototype._renderLarge = function(e, t, n) {
			this._clear(), Ae(e, this.group), this._updateLargeClip(e);
		}, t.prototype._incrementalRenderLarge = function(e, t) {
			this._removeBackground(), Ae(t, this.group, this._progressiveEls, !0);
		}, t.prototype._updateLargeClip = function(e) {
			var t = e.get("clip", !0) && function(e, t, n, r, i) {
				return e ? e.type === "polar" ? TY(e, t, n) : e.type === "cartesian2d" ? wY(e, t, n, r, i) : null : null;
			}(e.coordinateSystem, !1, e), n = this.group;
			t ? n.setClipPath(t) : n.removeClipPath();
		}, t.prototype._enableRealtimeSort = function(e, t, n) {
			var r = this;
			if (t.count()) {
				var i = e.baseAxis;
				if (this._isFirstFrame) this._dispatchInitSort(t, e, n), this._isFirstFrame = !1;
				else {
					var a = function(e) {
						var n = t.getItemGraphicEl(e), r = n && n.shape;
						return r && Math.abs(i.isHorizontal() ? r.height : r.width) || 0;
					};
					this._onRendered = function() {
						r._updateSortWithinSameData(t, a, i, n);
					}, n.getZr().on("rendered", this._onRendered);
				}
			}
		}, t.prototype._dataSort = function(e, t, n) {
			var r = [];
			return e.each(e.mapDimension(t.dim), function(e, t) {
				var i = n(t);
				i = i ?? NaN, r.push({
					dataIndex: t,
					mappedValue: i,
					ordinalNumber: e
				});
			}), r.sort(function(e, t) {
				return t.mappedValue - e.mappedValue;
			}), { ordinalNumbers: z(r, function(e) {
				return e.ordinalNumber;
			}) };
		}, t.prototype._isOrderChangedWithinSameData = function(e, t, n) {
			for (var r = n.scale, i = e.mapDimension(n.dim), a = Number.MAX_VALUE, o = 0, s = r.getOrdinalMeta().categories.length; o < s; ++o) {
				var c = e.rawIndexOf(i, r.getRawOrdinalNumber(o)), l = c < 0 ? Number.MIN_VALUE : t(e.indexOfRawIndex(c));
				if (l > a) return !0;
				a = l;
			}
			return !1;
		}, t.prototype._isOrderDifferentInView = function(e, t) {
			for (var n = t.scale, r = n.getExtent(), i = Math.max(0, r[0]), a = Math.min(r[1], n.getOrdinalMeta().categories.length - 1); i <= a; ++i) if (e.ordinalNumbers[i] !== n.getRawOrdinalNumber(i)) return !0;
		}, t.prototype._updateSortWithinSameData = function(e, t, n, r) {
			if (this._isOrderChangedWithinSameData(e, t, n)) {
				var i = this._dataSort(e, n, t);
				this._isOrderDifferentInView(i, n) && (this._removeOnRenderedListener(r), r.dispatchAction({
					type: "changeAxisOrder",
					componentType: n.dim + "Axis",
					axisId: n.index,
					sortInfo: i
				}));
			}
		}, t.prototype._dispatchInitSort = function(e, t, n) {
			var r = t.baseAxis, i = this._dataSort(e, r, function(n) {
				return e.get(e.mapDimension(t.otherAxis.dim), n);
			});
			n.dispatchAction({
				type: "changeAxisOrder",
				componentType: r.dim + "Axis",
				isInitSort: !0,
				axisId: r.index,
				sortInfo: i
			});
		}, t.prototype.remove = function(e, t) {
			this._clear(this._model), this._removeOnRenderedListener(t);
		}, t.prototype.dispose = function(e, t) {
			this._removeOnRenderedListener(t);
		}, t.prototype._removeOnRenderedListener = function(e) {
			this._onRendered && (e.getZr().off("rendered", this._onRendered), this._onRendered = null);
		}, t.prototype._clear = function(e) {
			var t = this.group, n = this._data;
			e && e.isAnimationEnabled() && n && !this._isLargeDraw ? (this._removeBackground(), this._backgroundEls = [], n.eachItemGraphicEl(function(t) {
				ox(t, e, by(t).dataIndex);
			})) : t.removeAll(), this._data = null, this._isFirstFrame = !0;
		}, t.prototype._removeBackground = function() {
			this.group.remove(this._backgroundGroup), this._backgroundGroup = null;
		}, t.type = "bar", t;
	}(Ej), Ie = {
		cartesian2d: function(e, t) {
			var n = t.width < 0 ? -1 : 1, r = t.height < 0 ? -1 : 1;
			n < 0 && (t.x += t.width, t.width = -t.width), r < 0 && (t.y += t.height, t.height = -t.height);
			var i = e.x + e.width, a = e.y + e.height, o = Ne(t.x, e.x), s = Pe(t.x + t.width, i), c = Ne(t.y, e.y), l = Pe(t.y + t.height, a), u = s < o, d = l < c;
			return t.x = u && o > i ? s : o, t.y = d && c > a ? l : c, t.width = u ? 0 : s - o, t.height = d ? 0 : l - c, n < 0 && (t.x += t.width, t.width = -t.width), r < 0 && (t.y += t.height, t.height = -t.height), u || d;
		},
		polar: function(e, t) {
			var n = t.r0 <= t.r ? 1 : -1;
			if (n < 0) {
				var r = t.r;
				t.r = t.r0, t.r0 = r;
			}
			var i = Pe(t.r, e.r), a = Ne(t.r0, e.r0);
			t.r = i, t.r0 = a;
			var o = i - a < 0;
			if (n < 0) {
				var r = t.r;
				t.r = t.r0, t.r0 = r;
			}
			return o;
		}
	}, Le = {
		cartesian2d: function(e, t, n, r, i, a, o, s, c) {
			var l = new ty({
				shape: L({}, r),
				z2: 1
			});
			if (l.__dataIndex = n, l.name = "item", a) {
				var u = l.shape, d = i ? "height" : "width";
				u[d] = 0;
			}
			return l;
		},
		polar: function(e, t, n, r, i, a, o, s, c) {
			var l = !i && c ? g$ : ib, u = new l({
				shape: r,
				z2: 1
			});
			if (u.name = "item", u.calculateTextPosition = v$(De(i), { isRoundCap: l === g$ }), a) {
				var d = u.shape, f = i ? "r" : "endAngle", p = {};
				d[f] = i ? r.r0 : r.startAngle, p[f] = r[f], (s ? tx : nx)(u, { shape: p }, a);
			}
			return u;
		}
	}, Re = [
		"x",
		"y",
		"width",
		"height"
	], ze = [
		"cx",
		"cy",
		"r",
		"startAngle",
		"endAngle"
	], Be = {
		cartesian2d: function(e) {
			return !E$(e, Re);
		},
		polar: function(e) {
			return !E$(e, ze);
		}
	}, Ve = {
		cartesian2d: function(e, t, n) {
			var r = e.getItemLayout(t);
			if (!r) return null;
			var i = n ? ke(n, r) : 0, a = r.width > 0 ? 1 : -1, o = r.height > 0 ? 1 : -1;
			return {
				x: r.x + a * i / 2,
				y: r.y + o * i / 2,
				width: r.width - a * i,
				height: r.height - o * i
			};
		},
		polar: function(e, t, n) {
			var r = e.getItemLayout(t);
			return {
				cx: r.cx,
				cy: r.cy,
				r0: r.r0,
				r: r.r,
				startAngle: r.startAngle,
				endAngle: r.endAngle,
				clockwise: r.clockwise
			};
		}
	}, He = function() {}, Ue = function(e) {
		j(t, e);
		function t(t) {
			var n = e.call(this, t) || this;
			return n.type = "largeBar", n;
		}
		return t.prototype.getDefaultShape = function() {
			return new He();
		}, t.prototype.buildPath = function(e, t) {
			for (var n = t.points, r = this.baseDimIdx, i = 1 - this.baseDimIdx, a = [], o = [], s = this.barWidth, c = 0; c < n.length; c += 3) o[r] = s, o[i] = n[c + 2], a[r] = n[c + r], a[i] = n[c + i], e.rect(a[0], a[1], o[0], o[1]);
		}, t;
	}(dv), We = nM(function(e) {
		var t = this, n = je(t, e.offsetX, e.offsetY);
		by(t).dataIndex = n >= 0 ? n : null;
	}, 30, !1);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/bar/install.js
function Ke(e) {
	e.registerChartView(Fe), e.registerSeriesModel(p$), e.registerLayout(e.PRIORITY.VISUAL.LAYOUT, i$("bar")), e.registerLayout(e.PRIORITY.VISUAL.PROGRESSIVE_LAYOUT, a$("bar")), e.registerProcessor(e.PRIORITY.PROCESSOR.STATISTIC, yX("bar")), e.registerAction({
		type: "changeAxisOrder",
		event: "changeAxisOrder",
		update: "update"
	}, function(e, t) {
		var n = e.componentType || "series";
		t.eachComponent({
			mainType: n,
			query: e
		}, function(t) {
			e.sortInfo && t.axis.setCategorySortInfo(e.sortInfo);
		});
	}), s$(e);
}
var qe = t((() => {
	u$(), SX(), m$(), Ge(), SQ();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/processor/dataFilter.js
function Je(e) {
	return {
		seriesType: e,
		reset: function(e, t) {
			var n = t.findComponents({ mainType: "legend" });
			if (n && n.length) {
				var r = e.getData();
				r.filterSelf(function(e) {
					for (var t = r.getName(e), i = 0; i < n.length; i++) if (!n[i].isSelected(t)) return !1;
					return !0;
				});
			}
		}
	};
}
var Ye = t((() => {
	fV(), cV(), q();
})), Xe, Ze = t((() => {
	Xe = function() {
		function e(e, t) {
			this._getDataWithEncodedVisual = e, this._getRawData = t;
		}
		return e.prototype.getAllNames = function() {
			var e = this._getRawData();
			return e.mapArray(e.getName);
		}, e.prototype.containName = function(e) {
			return this._getRawData().indexOfName(e) >= 0;
		}, e.prototype.indexOfName = function(e) {
			return this._getDataWithEncodedVisual().indexOfName(e);
		}, e.prototype.getItemVisual = function(e, t) {
			return this._getDataWithEncodedVisual().getItemVisual(e, t);
		}, e;
	}();
})), Qe, $e, Dt = t((() => {
	M(), Ye(), q(), Z(), X(), vT(), Ze(), hj(), cw(), Qe = rh(), $e = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n;
		}
		return t.prototype.init = function(t) {
			e.prototype.init.apply(this, arguments), this.legendVisualProvider = new Xe(K(this.getData, this), K(this.getRawData, this)), this._defaultLabelLine(t);
		}, t.prototype.mergeOption = function() {
			e.prototype.mergeOption.apply(this, arguments);
		}, t.prototype.getInitialData = function() {
			return function(e, t, n) {
				t = B(t) && { coordDimensions: t } || L({ encodeDefine: e.getEncode() }, t);
				var r = e.getSource(), i = lV(r, t).dimensions, a = new sV(i, e);
				return a.initData(r, n), a;
			}(this, {
				coordDimensions: ["value"],
				encodeDefaulter: rt(dT, this)
			});
		}, t.prototype.getDataParams = function(t) {
			var n = this.getData(), r = Qe(n), i = r.seats;
			if (!i) {
				var a = [];
				n.each(n.mapDimension("value"), function(e) {
					a.push(e);
				}), i = r.seats = rp(a, n.hostModel.get("percentPrecision"));
			}
			var o = e.prototype.getDataParams.call(this, t);
			return o.percent = i[t] || 0, o.$vars.push("percent"), o;
		}, t.prototype._defaultLabelLine = function(e) {
			mm(e, "labelLine", ["show"]);
			var t = e.labelLine, n = e.emphasis.labelLine;
			t.show = t.show && e.label.show, n.show = n.show && e.emphasis.label.show;
		}, t.type = "series.pie", t.defaultOption = {
			z: 2,
			legendHoverLink: !0,
			colorBy: "data",
			center: ["50%", "50%"],
			radius: [0, "50%"],
			clockwise: !0,
			startAngle: 90,
			endAngle: "auto",
			padAngle: 0,
			minAngle: 0,
			minShowLabelAngle: 0,
			selectedOffset: 10,
			percentPrecision: 2,
			stillShowZeroSum: !0,
			coordinateSystemUsage: "box",
			left: 0,
			top: 0,
			right: 0,
			bottom: 0,
			width: null,
			height: null,
			label: {
				rotate: 0,
				show: !0,
				overflow: "truncate",
				position: "outer",
				alignTo: "none",
				edgeDistance: "25%",
				distanceToLabelLine: 5
			},
			labelLine: {
				show: !0,
				length: 15,
				length2: 30,
				smooth: !1,
				minTurnAngle: 90,
				maxSurfaceAngle: 90,
				lineStyle: {
					width: 1,
					type: "solid"
				}
			},
			itemStyle: {
				borderWidth: 1,
				borderJoin: "round"
			},
			showEmptyCircle: !0,
			emptyCircleStyle: {
				color: "lightgray",
				opacity: 1
			},
			labelLayout: { hideOverlap: !0 },
			emphasis: {
				scale: !0,
				scaleSize: 5
			},
			avoidLabelOverlap: !0,
			animationType: "expansion",
			animationDuration: 1e3,
			animationTypeUpdate: "transition",
			animationEasingUpdate: "cubicInOut",
			animationDurationUpdate: 500,
			animationEasing: "cubicInOut"
		}, t;
	}(mj), function(e) {
		sw.set(e.fullType, { getCoord2: void 0 }).getCoord2 = e.getCoord2;
	}({
		fullType: $e.type,
		getCoord2: function(e) {
			return e.getShallow("center");
		}
	});
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/pie/labelLayout.js
function Ot(e, t, n, r, i, a, o, s, c, l) {
	if (e.length < 2) return;
	function u(e) {
		for (var a = e.rB, o = a * a, s = 0; s < e.list.length; s++) {
			var c = e.list[s], l = Math.abs(c.label.y - n), u = r + c.len, d = u * u, f = t + (Math.sqrt(Math.abs((1 - l * l / o) * d)) + c.len2) * i, p = f - c.label.x;
			At(c, c.targetTextWidth - p * i, !0), c.label.x = f;
		}
	}
	for (var d = e.length, f = 0; f < d; f++) if (e[f].position === "outer" && e[f].labelAlignTo === "labelLine") {
		var p = e[f].label.x - l;
		e[f].linePoints[1][0] += p, e[f].label.x = l;
	}
	aJ(e, 1, c, c + o) && function(e) {
		for (var a = {
			list: [],
			maxY: 0
		}, o = {
			list: [],
			maxY: 0
		}, s = 0; s < e.length; s++) if (e[s].labelAlignTo === "none") {
			var c = e[s], l = c.label.y > n ? o : a, d = Math.abs(c.label.y - n);
			if (d >= l.maxY) {
				var f = c.label.x - t - c.len2 * i, p = r + c.len;
				l.rB = Math.abs(f) < p ? Math.sqrt(d * d / (1 - f * f / p / p)) : p, l.maxY = d;
			}
			l.list.push(c);
		}
		u(a), u(o);
	}(e);
}
function kt(e, t, n, r, i, a, o, s) {
	for (var c = [], l = [], u = Number.MAX_VALUE, d = -Number.MAX_VALUE, f = 0; f < e.length; f++) {
		var p = e[f].label;
		Mt(e[f]) || (p.x < t ? (u = Math.min(u, p.x), c.push(e[f])) : (d = Math.max(d, p.x), l.push(e[f])));
	}
	for (var f = 0; f < e.length; f++) {
		var m = e[f];
		if (!Mt(m) && m.linePoints) {
			if (m.labelStyleWidth != null) continue;
			var p = m.label, h = m.linePoints, g = void 0;
			g = m.labelAlignTo === "edge" ? p.x < t ? h[2][0] - m.labelDistance - o - m.edgeDistance : o + i - m.edgeDistance - h[2][0] - m.labelDistance : m.labelAlignTo === "labelLine" ? p.x < t ? u - o - m.bleedMargin : o + i - d - m.bleedMargin : p.x < t ? p.x - o - m.bleedMargin : o + i - p.x - m.bleedMargin, m.targetTextWidth = g, At(m, g, !1);
		}
	}
	Ot(l, t, n, r, 1, i, a, o, s, d), Ot(c, t, n, r, -1, i, a, o, s, u);
	for (var f = 0; f < e.length; f++) {
		var m = e[f];
		if (!Mt(m) && m.linePoints) {
			var p = m.label, h = m.linePoints, _ = m.labelAlignTo === "edge", v = p.style.padding, y = v ? v[1] + v[3] : 0, b = p.style.backgroundColor ? 0 : y, x = m.rect.width + b, S = h[1][0] - h[2][0];
			_ ? p.x < t ? h[2][0] = o + m.edgeDistance + x + m.labelDistance : h[2][0] = o + i - m.edgeDistance - x - m.labelDistance : (p.x < t ? h[2][0] = p.x + m.labelDistance : h[2][0] = p.x - m.labelDistance, h[1][0] = h[2][0] + S), h[1][1] = h[2][1] = p.y;
		}
	}
}
function At(e, t, n) {
	if (e.labelStyleWidth == null) {
		var r = e.label, i = r.style, a = e.rect, o = i.backgroundColor, s = i.padding, c = s ? s[1] + s[3] : 0, l = i.overflow, u = a.width + (o ? 0 : c);
		if (t < u || n) {
			if (l && l.match("break")) {
				r.setStyle("backgroundColor", null), r.setStyle("width", t - c);
				var d = r.getBoundingRect();
				r.setStyle("width", Math.ceil(d.width)), r.setStyle("backgroundColor", o);
			} else {
				var f = t - c, p = t < u ? f : n ? f > e.unconstrainedWidth ? null : f : null;
				r.setStyle("width", p);
			}
			jt(a, r);
		}
	}
}
function jt(e, t) {
	It.rect = e, eJ(It, t, Ft);
}
function Mt(e) {
	return e.position === "center";
}
function Nt(e) {
	var t = e.getData(), n = [], r, i, a = !1, o = (e.get("minShowLabelAngle") || 0) * Pt, s = t.getLayout("viewRect"), c = t.getLayout("r"), l = s.width, u = s.x, d = s.y, f = s.height;
	function p(e) {
		e.ignore = !0;
	}
	function m(e) {
		if (!e.ignore) return !0;
		for (var t in e.states) if (e.states[t].ignore === !1) return !0;
		return !1;
	}
	t.each(function(e) {
		var s = t.getItemGraphicEl(e), d = s.shape, h = s.getTextContent(), g = s.getTextGuideLine(), _ = t.getItemModel(e), v = _.getModel("label"), y = v.get("position") || _.get([
			"emphasis",
			"label",
			"position"
		]), b = v.get("distanceToLabelLine"), x = v.get("alignTo"), S = nm(v.get("edgeDistance"), l), C = v.get("bleedMargin");
		C ?? (C = Math.min(l, f) > 200 ? 10 : 2);
		var w = _.getModel("labelLine"), T = w.get("length");
		T = nm(T, l);
		var E = w.get("length2");
		if (E = nm(E, l), Math.abs(d.endAngle - d.startAngle) < o) R(h.states, p), h.ignore = !0, g && (R(g.states, p), g.ignore = !0);
		else if (m(h)) {
			var D = (d.startAngle + d.endAngle) / 2, O = Math.cos(D), k = Math.sin(D), A, ee, te, ne;
			r = d.cx, i = d.cy;
			var re = y === "inside" || y === "inner";
			if (y === "center") A = d.cx, ee = d.cy, ne = "center";
			else {
				var ie = (re ? (d.r + d.r0) / 2 * O : d.r * O) + r, j = (re ? (d.r + d.r0) / 2 * k : d.r * k) + i;
				if (A = ie + O * 3, ee = j + k * 3, !re) {
					var ae = ie + O * (T + c - d.r), M = j + k * (T + c - d.r), oe = ae + (O < 0 ? -1 : 1) * E, se = M;
					A = x === "edge" ? O < 0 ? u + S : u + l - S : oe + (O < 0 ? -b : b), ee = se, te = [
						[ie, j],
						[ae, M],
						[oe, se]
					];
				}
				ne = re ? "center" : x === "edge" ? O > 0 ? "right" : "left" : O > 0 ? "left" : "right";
			}
			var N = Math.PI, ce = 0, le = v.get("rotate");
			if (at(le)) ce = N / 180 * le;
			else if (y === "center") ce = 0;
			else if (le === "radial" || le === !0) ce = O < 0 ? -D + N : -D;
			else if (le === "tangential" || le === "tangential-noflip" && y !== "outside" && y !== "outer") {
				var P = Math.atan2(O, k);
				P < 0 && (P = N * 2 + P), k > 0 && le !== "tangential-noflip" && (P = N + P), ce = P - N;
			}
			if (a = !!ce, h.x = A, h.y = ee, h.rotation = ce, h.setStyle({ verticalAlign: "middle" }), re) {
				h.setStyle({ align: ne });
				var ue = h.states.select;
				ue && (ue.x += h.x, ue.y += h.y);
			} else {
				var F = new Y(0, 0, 0, 0);
				jt(F, h), n.push({
					label: h,
					labelLine: g,
					position: y,
					len: T,
					len2: E,
					minTurnAngle: w.get("minTurnAngle"),
					maxSurfaceAngle: w.get("maxSurfaceAngle"),
					surfaceNormal: new J(O, k),
					linePoints: te,
					textAlign: ne,
					labelDistance: b,
					labelAlignTo: x,
					edgeDistance: S,
					bleedMargin: C,
					rect: F,
					unconstrainedWidth: F.width,
					labelStyleWidth: h.style.width
				});
			}
			s.setTextConfig({ inside: re });
		}
	}), !a && e.get("avoidLabelOverlap") && kt(n, r, i, c, l, f, u, d);
	for (var h = 0; h < n.length; h++) {
		var g = n[h], _ = g.label, v = g.labelLine, y = isNaN(_.x) || isNaN(_.y);
		if (_) {
			_.setStyle({ align: g.textAlign }), y && (R(_.states, p), _.ignore = !0);
			var b = _.states.select;
			b && (b.x += _.x, b.y += _.y);
		}
		if (v) {
			var x = g.linePoints;
			y || !x ? (R(v.states, p), v.ignore = !0) : (uq(x, g.minTurnAngle), dq(x, g.surfaceNormal, g.maxSurfaceAngle), v.setShape({ points: x }), _.__hostTarget.textGuideLineConfig = { anchor: new J(x[0][0], x[0][1]) });
		}
	}
}
var Pt, Ft, It, Lt = t((() => {
	X(), r7(), ga(), q(), Cq(), pJ(), Pt = Math.PI / 180, Ft = {
		minMarginForce: [
			null,
			0,
			null,
			0
		],
		marginDefault: [
			1,
			0,
			1,
			0
		]
	}, It = {};
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/pie/pieLayout.js
function Rt(e, t) {
	e.eachSeriesByType("pie", function(e) {
		var n = e.getData(), r = n.mapDimension("value"), i = dw(e, t), a = i.cx, o = i.cy, s = i.r, c = i.r0, l = i.viewRect, u = -e.get("startAngle") * Bt, d = e.get("endAngle"), f = e.get("padAngle") * Bt;
		d = d === "auto" ? u - zt : -d * Bt;
		var p = e.get("minAngle") * Bt + f, m = 0;
		n.each(r, function(e) {
			!isNaN(e) && m++;
		});
		var h = n.getSum(r), g = Math.PI / (h || m) * 2, _ = e.get("clockwise"), v = e.get("roseType"), y = e.get("stillShowZeroSum"), b = n.getDataExtent(r);
		b[0] = 0;
		var x = _ ? 1 : -1, S = [u, d], C = x * f / 2;
		b1(S, !_), u = S[0], d = S[1];
		var w = Ht(e);
		w.startAngle = u, w.endAngle = d, w.clockwise = _, w.cx = a, w.cy = o, w.r = s, w.r0 = c;
		var T = Math.abs(d - u), E = T, D = 0, O = u;
		if (n.setLayout({
			viewRect: l,
			r: s
		}), n.each(r, function(e, t) {
			var r;
			if (isNaN(e)) n.setItemLayout(t, {
				angle: NaN,
				startAngle: NaN,
				endAngle: NaN,
				clockwise: _,
				cx: a,
				cy: o,
				r0: c,
				r: v ? NaN : s
			});
			else {
				(r = v === "area" ? T / m : h === 0 && y ? g : e * g) < p ? (r = p, E -= p) : D += e;
				var i = O + x * r, l = 0, u = 0;
				f > r ? u = l = O + x * r / 2 : (l = O + C, u = i - C), n.setItemLayout(t, {
					angle: r,
					startAngle: l,
					endAngle: u,
					clockwise: _,
					cx: a,
					cy: o,
					r0: c,
					r: v ? Cf(e, b, [c, s]) : s
				}), O = i;
			}
		}), E < zt && m) {
			if (E <= .001) {
				var k = T / m;
				n.each(r, function(e, t) {
					if (!isNaN(e)) {
						var r = n.getItemLayout(t);
						r.angle = k;
						var i = 0, a = 0;
						k < f ? a = i = u + x * (t + .5) * k : (i = u + x * t * k + C, a = u + x * (t + 1) * k - C), r.startAngle = i, r.endAngle = a;
					}
				});
			} else g = E / D, O = u, n.each(r, function(e, t) {
				if (!isNaN(e)) {
					var r = n.getItemLayout(t), i = r.angle === p ? p : e * g, a = 0, o = 0;
					i < f ? o = a = O + x * i / 2 : (a = O + C, o = O + x * i - C), r.startAngle = a, r.endAngle = o, O += x * i;
				}
			});
		}
	});
}
var zt, Bt, Vt, Ht, Ut = t((() => {
	X(), Dt(), d0(), Z(), Sw(), zt = Math.PI * 2, Bt = Math.PI / 180, Vt = function(e, t) {
		return {
			seriesType: e,
			overallReset: t
		};
	}("pie", Rt), Ht = rh();
})), Wt, Gt, Kt = t((() => {
	M(), q(), r7(), f3(), tM(), Dt(), Lt(), Cq(), x7(), w$(), lx(), Ut(), Wt = function(e) {
		j(t, e);
		function t(t, n, r) {
			var i = e.call(this) || this;
			i.z2 = 2;
			var a = new hy();
			return i.setTextContent(a), i.updateData(t, n, r, !0), i;
		}
		return t.prototype.updateData = function(e, t, n, r) {
			var i = this, a = e.hostModel, o = e.getItemModel(t), s = o.getModel("emphasis"), c = e.getItemLayout(t), l = L(C$(o.getModel("itemStyle"), c, !0), c);
			if (isNaN(l.startAngle)) i.setShape(l);
			else {
				if (r) {
					i.setShape(l);
					var u = a.getShallow("animationType");
					a.ecModel.ssr ? (nx(i, {
						scaleX: 0,
						scaleY: 0
					}, a, {
						dataIndex: t,
						isFrom: !0
					}), i.originX = l.cx, i.originY = l.cy) : u === "scale" ? (i.shape.r = c.r0, nx(i, { shape: { r: c.r } }, a, t)) : n == null ? (i.shape.endAngle = c.startAngle, tx(i, { shape: { endAngle: c.endAngle } }, a, t)) : (i.setShape({
						startAngle: n,
						endAngle: n
					}), nx(i, { shape: {
						startAngle: c.startAngle,
						endAngle: c.endAngle
					} }, a, t));
				} else sx(i), tx(i, { shape: l }, a, t);
				i.useStyle(e.getItemVisual(t, "style")), y4(i, o);
				var d = (c.startAngle + c.endAngle) / 2, f = a.get("selectedOffset"), p = Math.cos(d) * f, m = Math.sin(d) * f, h = o.getShallow("cursor");
				h && i.attr("cursor", h), this._updateLabel(a, e, t), i.ensureState("emphasis").shape = L({ r: c.r + (s.get("scale") && s.get("scaleSize") || 0) }, C$(s.getModel("itemStyle"), c)), L(i.ensureState("select"), {
					x: p,
					y: m,
					shape: C$(o.getModel(["select", "itemStyle"]), c)
				}), L(i.ensureState("blur"), { shape: C$(o.getModel(["blur", "itemStyle"]), c) });
				var g = i.getTextGuideLine(), _ = i.getTextContent();
				g && L(g.ensureState("select"), {
					x: p,
					y: m
				}), L(_.ensureState("select"), {
					x: p,
					y: m
				}), v4(this, s.get("focus"), s.get("blurScope"), s.get("disabled"));
			}
		}, t.prototype._updateLabel = function(e, t, n) {
			var r = this, i = t.getItemModel(n), a = i.getModel("labelLine"), o = t.getItemVisual(n, "style"), s = o && o.fill, c = o && o.opacity;
			o7(r, s7(i), {
				labelFetcher: t.hostModel,
				labelDataIndex: n,
				inheritColor: s,
				defaultOpacity: c,
				defaultText: e.getFormattedLabel(n, "normal") || t.getName(n)
			});
			var l = r.getTextContent();
			r.setTextConfig({
				position: null,
				rotation: null
			}), l.attr({ z2: 10 });
			var u = i.get(["label", "position"]);
			if (u !== "outside" && u !== "outer") r.removeTextGuideLine();
			else {
				var d = this.getTextGuideLine();
				d || (d = new _b(), this.setTextGuideLine(d)), mq(this, hq(i), {
					stroke: s,
					opacity: ft(a.get(["lineStyle", "opacity"]), c, 1)
				});
			}
		}, t;
	}(ib), Gt = function(e) {
		j(t, e);
		function t() {
			var t = e !== null && e.apply(this, arguments) || this;
			return t.type = "pie", t.ignoreLabelLineUpdate = !0, t;
		}
		return t.prototype.render = function(e, t, n, r) {
			var i = e.getData(), a = this._data, o = this.group, s;
			if (!a && i.count() > 0) {
				for (var c = i.getItemLayout(0), l = 1; isNaN(c && c.startAngle) && l < i.count(); ++l) c = i.getItemLayout(l);
				c && (s = c.startAngle);
			}
			if (this._emptyCircleSector && o.remove(this._emptyCircleSector), i.count() === 0 && e.get("showEmptyCircle")) {
				var u = Ht(e), d = new ib({ shape: I(u) });
				d.useStyle(e.getModel("emptyCircleStyle").getItemStyle()), this._emptyCircleSector = d, o.add(d);
			}
			i.diff(a).add(function(e) {
				var t = new Wt(i, e, s);
				i.setItemGraphicEl(e, t), o.add(t);
			}).update(function(e, t) {
				var n = a.getItemGraphicEl(t);
				n.updateData(i, e, s), n.off("click"), o.add(n), i.setItemGraphicEl(e, n);
			}).remove(function(t) {
				ox(a.getItemGraphicEl(t), e, t);
			}).execute(), Nt(e), e.get("animationTypeUpdate") !== "expansion" && (this._data = i);
		}, t.prototype.dispose = function() {}, t.prototype.containPoint = function(e, t) {
			var n = t.getData().getItemLayout(0);
			if (n) {
				var r = e[0] - n.cx, i = e[1] - n.cy, a = Math.sqrt(r * r + i * i);
				return a <= n.r && a >= n.r0;
			}
		}, t.type = "pie", t;
	}(Ej);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/processor/negativeDataFilter.js
function qt(e) {
	return {
		seriesType: e,
		reset: function(e, t) {
			var n = e.getData();
			n.filterSelf(function(e) {
				var t = n.mapDimension("value"), r = n.get(t, e);
				return !(at(r) && !isNaN(r) && r < 0);
			});
		}
	};
}
var Jt = t((() => {
	q();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/pie/install.js
function Yt(e) {
	e.registerChartView(Gt), e.registerSeriesModel($e), TN("pie", e.registerAction), e.registerLayout(Vt), e.registerProcessor(Je("pie")), e.registerProcessor(qt("pie"));
}
var Xt = t((() => {
	tP(), Kt(), Dt(), Jt(), Ut();
})), Zt, Qt = t((() => {
	M(), CV(), hj(), rT(), Zt = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n.hasSymbolVisual = !0, n;
		}
		return t.prototype.getInitialData = function(e, t) {
			return SV(null, this, { useEncodeDefaulter: !0 });
		}, t.prototype.getProgressive = function() {
			return this.option.progressive ?? (this.option.large ? 5e3 : this.get("progressive"));
		}, t.prototype.getProgressiveThreshold = function() {
			return this.option.progressiveThreshold ?? (this.option.large ? 1e4 : this.get("progressiveThreshold"));
		}, t.prototype.brushSelector = function(e, t, n) {
			return n.point(t.getItemLayout(e));
		}, t.prototype.getZLevelKey = function() {
			return this.getData().count() > this.getProgressiveThreshold() ? this.id : "";
		}, t.type = "series.scatter", t.dependencies = [
			"grid",
			"polar",
			"geo",
			"singleAxis",
			"calendar",
			"matrix"
		], t.defaultOption = {
			coordinateSystem: "cartesian2d",
			z: 2,
			legendHoverLink: !0,
			symbolSize: 10,
			large: !1,
			largeThreshold: 2e3,
			itemStyle: { opacity: .8 },
			emphasis: { scale: !0 },
			clip: !0,
			select: { itemStyle: { borderColor: Q.color.primary } },
			universalTransition: { divideShape: "clone" }
		}, t;
	}(mj);
})), $t, Dn, On, kn, An = t((() => {
	M(), r7(), nF(), Sy(), $t = 4, Dn = function() {}, On = function(e) {
		j(t, e);
		function t(t) {
			var n = e.call(this, t) || this;
			return n._off = 0, n.hoverDataIdx = -1, n;
		}
		return t.prototype.getDefaultShape = function() {
			return new Dn();
		}, t.prototype.reset = function() {
			this.notClear = !1, this._off = 0;
		}, t.prototype.beforeBrush = function(e) {
			e && !e.contentRetained && this.reset();
		}, t.prototype.buildPath = function(e, t) {
			var n = t.points, r = t.size, i = this.symbolProxy, a = i.shape, o = e.getContext ? e.getContext() : e, s = o && r[0] < $t, c = this.softClipShape, l;
			if (s) this._ctx = o;
			else {
				for (this._ctx = null, l = this._off; l < n.length;) {
					var u = n[l++], d = n[l++];
					isNaN(u) || isNaN(d) || (!c || c.contain(u, d)) && (a.x = u - r[0] / 2, a.y = d - r[1] / 2, a.width = r[0], a.height = r[1], i.buildPath(e, a, !0));
				}
				this.incremental && (this._off = l, this.notClear = !0);
			}
		}, t.prototype.afterBrush = function() {
			var e = this.shape, t = e.points, n = e.size, r = this._ctx, i = this.softClipShape, a;
			if (r) {
				for (a = this._off; a < t.length;) {
					var o = t[a++], s = t[a++];
					isNaN(o) || isNaN(s) || (!i || i.contain(o, s)) && r.fillRect(o - n[0] / 2, s - n[1] / 2, n[0], n[1]);
				}
				this.incremental && (this._off = a, this.notClear = !0);
			}
		}, t.prototype.findDataIndex = function(e, t) {
			for (var n = this.shape, r = n.points, i = n.size, a = Math.max(i[0], 4), o = Math.max(i[1], 4), s = r.length / 2 - 1; s >= 0; s--) {
				var c = s * 2, l = r[c] - a / 2, u = r[c + 1] - o / 2;
				if (e >= l && t >= u && e <= l + a && t <= u + o) return s;
			}
			return -1;
		}, t.prototype.contain = function(e, t) {
			var n = this.transformCoordToLocal(e, t), r = this.getBoundingRect();
			return e = n[0], t = n[1], r.contain(e, t) ? (this.hoverDataIdx = this.findDataIndex(e, t)) >= 0 : (this.hoverDataIdx = -1, !1);
		}, t.prototype.getBoundingRect = function() {
			var e = this._rect;
			if (!e) {
				for (var t = this.shape, n = t.points, r = t.size, i = r[0], a = r[1], o = 1e400, s = 1e400, c = -1e400, l = -1e400, u = 0; u < n.length;) {
					var d = n[u++], f = n[u++];
					o = Math.min(d, o), c = Math.max(d, c), s = Math.min(f, s), l = Math.max(f, l);
				}
				e = this._rect = new Y(o - i / 2, s - a / 2, c - o + i, l - s + a);
			}
			return e;
		}, t;
	}(dv), kn = function() {
		function e() {
			this.group = new hf();
		}
		return e.prototype.updateData = function(e, t) {
			this._clear(), this._data = e;
			var n = this._create();
			n.setShape({ points: e.getLayout("points") }), this._setCommon(n, e, t);
		}, e.prototype.updateLayout = function(e) {
			var t = this._data;
			if (t) {
				var n = t.getLayout("points");
				this.group.eachChild(function(e) {
					if (e.startIndex != null) {
						var t = (e.endIndex - e.startIndex) * 2, r = e.startIndex * 4 * 2;
						n = new Float32Array(n.buffer, r, t);
					}
					e.setShape("points", n), e.reset(), e.stopAnimation();
				});
			}
		}, e.prototype.incrementalPrepareUpdate = function(e) {
			this._clear();
		}, e.prototype.incrementalUpdate = function(e, t, n, r) {
			var i = this._newAdded[0], a = t.getLayout("points"), o = i && i.shape.points;
			if (o && o.length < 2e4) {
				var s = o.length, c = new Float32Array(s + a.length);
				c.set(o), c.set(a, s), i.endIndex = e.end, i.setShape({ points: c });
			} else {
				this._newAdded = [];
				var l = this._create();
				l.startIndex = e.start, l.endIndex = e.end, l.incremental = n, l.setShape({ points: a }), this._setCommon(l, t, r);
			}
		}, e.prototype.eachRendered = function(e) {
			this._newAdded[0] && e(this._newAdded[0]);
		}, e.prototype._create = function() {
			var e = new On({ cursor: "default" });
			return e.ignoreCoarsePointer = !0, this.group.add(e), this._newAdded.push(e), e;
		}, e.prototype._setCommon = function(e, t, n) {
			var r = t.hostModel;
			n = n || {};
			var i = t.getVisual("symbolSize");
			e.setShape("size", i instanceof Array ? i : [i, i]), e.softClipShape = n.clipShape || null, e.symbolProxy = yP(t.getVisual("symbol"), 0, 0, 0, 0), e.setColor = e.symbolProxy.setColor;
			var a = e.shape.size[0] < $t;
			e.useStyle(r.getModel("itemStyle").getItemStyle(a ? [
				"color",
				"shadowBlur",
				"shadowColor"
			] : ["color"]));
			var o = t.getVisual("style"), s = o && o.fill;
			s && e.setColor(s);
			var c = by(e);
			c.seriesIndex = r.seriesIndex, e.on("mousemove", function(t) {
				c.dataIndex = null;
				var n = e.hoverDataIdx;
				n >= 0 && (c.dataIndex = n + (e.startIndex || 0));
			});
		}, e.prototype.remove = function() {
			this._clear();
		}, e.prototype._clear = function() {
			this._newAdded = [], this.group.removeAll();
		}, e;
	}();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/scatter/ScatterView.js
function jn(e) {
	return { clipShape: function(e) {
		var t = e.coordinateSystem;
		if (e.get("clip", !0) && t && (!t.shouldClip || t.shouldClip())) return t.getArea && t.getArea(.1);
	}(e) };
}
var Mn, Nn = t((() => {
	M(), nY(), An(), vX(), tM(), Z(), EY(), Mn = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n;
		}
		return t.prototype.render = function(e, t, n) {
			var r = e.getData();
			this._updateSymbolDraw(r, e).updateData(r, jn(e)), this._finished = !0;
		}, t.prototype.incrementalPrepareRender = function(e, t, n) {
			var r = e.getData();
			this._updateSymbolDraw(r, e).incrementalPrepareUpdate(r), this._finished = !1;
		}, t.prototype.incrementalRender = function(e, t, n) {
			this._symbolDraw.incrementalUpdate(e, t.getData(), Sh(t), jn(t)), this._finished = e.end === t.getData().count();
		}, t.prototype.updateTransform = function(e, t, n) {
			var r = e.getData();
			if (this.group.dirty(), this._finished) {
				var i = _X("").reset(e, t, n);
				i.progress && i.progress({
					start: 0,
					end: r.count(),
					count: r.count()
				}, r), this._symbolDraw.updateLayout(jn(e));
			} else return { update: !0 };
		}, t.prototype.eachRendered = function(e) {
			this._symbolDraw && this._symbolDraw.eachRendered(e);
		}, t.prototype._updateSymbolDraw = function(e, t) {
			var n = this._symbolDraw, r = t.pipelineContext.large;
			return n && r === this._isLargeDraw || (n && n.remove(), n = this._symbolDraw = r ? new kn() : new tY(), this._isLargeDraw = r, this.group.removeAll()), this.group.add(n.group), n;
		}, t.prototype.remove = function(e, t) {
			this._symbolDraw && this._symbolDraw.remove(!0), this._symbolDraw = null;
		}, t.prototype.dispose = function() {}, t.type = "scatter", t;
	}(Ej);
})), Pn, Fn = t((() => {
	M(), q(), Ew(), gW(), Z(), Pn = function(e) {
		j(t, e);
		function t() {
			return e !== null && e.apply(this, arguments) || this;
		}
		return t.prototype.getCoordSysModel = function() {
			return this.getReferringComponents("grid", ng).models[0];
		}, t.type = "cartesian2dAxis", t;
	}(Tw), Ce(Pn, hW);
})), In, Ln, Rn, zn, Bn, Vn, Hn = t((() => {
	q(), rT(), In = {
		show: !0,
		z: 0,
		inverse: !1,
		name: "",
		nameLocation: "end",
		nameRotate: null,
		nameTruncate: {
			maxWidth: null,
			ellipsis: "...",
			placeholder: "."
		},
		nameTextStyle: {},
		nameGap: 15,
		silent: !1,
		triggerEvent: !1,
		tooltip: { show: !1 },
		axisPointer: {},
		axisLine: {
			show: !0,
			onZero: "auto",
			onZeroAxisIndex: null,
			lineStyle: {
				color: Q.color.axisLine,
				width: 1,
				type: "solid"
			},
			symbol: ["none", "none"],
			symbolSize: [10, 15],
			breakLine: !0
		},
		axisTick: {
			show: !0,
			inside: !1,
			length: 5,
			lineStyle: { width: 1 }
		},
		axisLabel: {
			show: !0,
			inside: !1,
			rotate: 0,
			showMinLabel: null,
			showMaxLabel: null,
			margin: 8,
			fontSize: 12,
			color: Q.color.axisLabel,
			textMargin: [0, 3]
		},
		splitLine: {
			show: !0,
			showMinLine: !0,
			showMaxLine: !0,
			lineStyle: {
				color: Q.color.axisSplitLine,
				width: 1,
				type: "solid"
			}
		},
		splitArea: {
			show: !1,
			areaStyle: { color: [Q.color.backgroundTint, Q.color.backgroundTransparent] }
		},
		breakArea: {
			show: !0,
			itemStyle: {
				color: Q.color.neutral00,
				borderColor: Q.color.border,
				borderWidth: 1,
				borderType: [3, 3],
				opacity: .6
			},
			zigzagAmplitude: 4,
			zigzagMinSpan: 4,
			zigzagMaxSpan: 20,
			zigzagZ: 100,
			expandOnClick: !0
		},
		breakLabelLayout: { moveOverlap: "auto" }
	}, Ln = ve({
		boundaryGap: !0,
		deduplication: null,
		jitter: 0,
		jitterOverlap: !0,
		jitterMargin: 2,
		splitLine: { show: !1 },
		axisTick: {
			alignWithLabel: !1,
			interval: "auto",
			show: "auto"
		},
		axisLabel: { interval: "auto" }
	}, In), Rn = ve({
		boundaryGap: [0, 0],
		axisLine: { show: "auto" },
		axisTick: { show: "auto" },
		splitNumber: 5,
		minorTick: {
			show: !1,
			splitNumber: 5,
			length: 3,
			lineStyle: {}
		},
		minorSplitLine: {
			show: !1,
			lineStyle: {
				color: Q.color.axisMinorSplitLine,
				width: 1
			}
		}
	}, In), zn = ve({
		splitNumber: 6,
		axisLabel: { rich: { primary: { fontWeight: "bold" } } },
		splitLine: { show: !1 }
	}, Rn), Bn = be({ logBase: 10 }, Rn), Vn = {
		category: Ln,
		value: Rn,
		time: zn,
		log: Bn
	};
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/axisModelCreator.js
function Un(e, t, n, r) {
	R(EU, function(i, a) {
		var o = ve(ve({}, Vn[a], !0), r, !0), s = function(e) {
			j(n, e);
			function n() {
				var n = e !== null && e.apply(this, arguments) || this;
				return n.type = t + "Axis." + a, n;
			}
			return n.prototype.mergeDefaultAndTheme = function(e, t) {
				var n = mw(this), r = n ? gw(e) : {};
				ve(e, t.getTheme().get(a + "Axis")), ve(e, this.getDefaultOption()), e.type = Wn(e), n && hw(e, r, n);
			}, n.prototype.optionUpdated = function() {
				this.option.type === "category" && (this.__ordinalMeta = tH.createByAxisModel(this));
			}, n.prototype.getCategories = function(e) {
				var t = this.option;
				if (t.type === "category") return e ? t.data : this.__ordinalMeta.categories;
			}, n.prototype.getOrdinalMeta = function() {
				return this.__ordinalMeta;
			}, n.prototype.updateAxisBreaks = function(e) {
				var t = eZ();
				return t ? t.updateModelAxisBreak(this, e) : { breaks: [] };
			}, n.type = t + "Axis." + a, n.defaultOption = o, n;
		}(n);
		e.registerComponentModel(s);
	}), e.registerSubTypeDefaulter(t + "Axis", Wn);
}
function Wn(e) {
	return e.type || (e.data ? "category" : "value");
}
var Gn = t((() => {
	M(), Hn(), Sw(), nH(), eW(), q(), nZ();
})), Kn, qn = t((() => {
	q(), Kn = function() {
		function e(e) {
			this.type = "cartesian", this._dimList = [], this._axes = {}, this.name = e || "";
		}
		return e.prototype.getAxis = function(e) {
			return this._axes[e];
		}, e.prototype.getAxes = function() {
			return z(this._dimList, function(e) {
				return this._axes[e];
			}, this);
		}, e.prototype.getAxesByScale = function(e) {
			return e = e.toLowerCase(), Ee(this.getAxes(), function(t) {
				return t.scale.type === e;
			});
		}, e.prototype.addAxis = function(e) {
			var t = e.dim;
			this._axes[t] = e, this._dimList.push(t);
		}, e;
	}();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/cartesian/Cartesian2D.js
function Jn(e) {
	return (e.type === "interval" || e.type === "time") && !aS(e);
}
var Yn, Xn, Zn = t((() => {
	M(), ga(), qn(), e$(), rr(), fH(), sS(), Yn = ["x", "y"], Xn = function(e) {
		j(t, e);
		function t() {
			var t = e !== null && e.apply(this, arguments) || this;
			return t.type = TQ, t.dimensions = Yn, t;
		}
		return t.prototype.calcAffineTransform = function() {
			this._transform = this._invTransform = null;
			var e = this.getAxis("x").scale, t = this.getAxis("y").scale;
			if (Jn(e) && Jn(t)) {
				var n = sH(e, null), r = sH(t, null), i = this.dataToPoint([n[0], r[0]]), a = this.dataToPoint([n[1], r[1]]), o = n[1] - n[0], s = r[1] - r[0];
				if (o && s) {
					var c = (a[0] - i[0]) / o, l = (a[1] - i[1]) / s, u = i[0] - n[0] * c, d = i[1] - r[0] * l, f = this._transform = [
						c,
						0,
						0,
						l,
						u,
						d
					];
					this._invTransform = bi([], f);
				}
			}
		}, t.prototype.getBaseAxis = function() {
			return this.getAxesByScale("ordinal")[0] || this.getAxesByScale("time")[0] || this.getAxis("x");
		}, t.prototype.containPoint = function(e) {
			var t = this.getAxis("x"), n = this.getAxis("y");
			return t.contain(t.toLocalCoord(e[0])) && n.contain(n.toLocalCoord(e[1]));
		}, t.prototype.containData = function(e) {
			return this.getAxis("x").containData(e[0]) && this.getAxis("y").containData(e[1]);
		}, t.prototype.containZone = function(e, t) {
			var n = this.dataToPoint(e), r = this.dataToPoint(t), i = this.getArea(), a = new Y(n[0], n[1], r[0] - n[0], r[1] - n[1]);
			return i.intersect(a);
		}, t.prototype.dataToPoint = function(e, t, n) {
			n = n || [];
			var r = e[0], i = e[1];
			if (this._transform && r != null && isFinite(r) && i != null && isFinite(i)) return Tn(n, e, this._transform);
			var a = this.getAxis("x"), o = this.getAxis("y");
			return n[0] = a.toGlobalCoord(a.dataToCoord(r, t)), n[1] = o.toGlobalCoord(o.dataToCoord(i, t)), n;
		}, t.prototype.clampData = function(e, t) {
			var n = this.getAxis("x").scale, r = this.getAxis("y").scale, i = n.getExtent(), a = r.getExtent(), o = n.parse(e[0]), s = r.parse(e[1]);
			return t = t || [], t[0] = Math.min(Math.max(Math.min(i[0], i[1]), o), Math.max(i[0], i[1])), t[1] = Math.min(Math.max(Math.min(a[0], a[1]), s), Math.max(a[0], a[1])), t;
		}, t.prototype.pointToData = function(e, t, n) {
			if (n = n || [], this._invTransform) return Tn(n, e, this._invTransform);
			var r = this.getAxis("x"), i = this.getAxis("y");
			return n[0] = r.coordToData(r.toLocalCoord(e[0]), t), n[1] = i.coordToData(i.toLocalCoord(e[1]), t), n;
		}, t.prototype.getOtherAxis = function(e) {
			return this.getAxis(e.dim === "x" ? "y" : "x");
		}, t.prototype.getArea = function(e) {
			e = e || 0;
			var t = this.getAxis("x").getGlobalExtent(), n = this.getAxis("y").getGlobalExtent(), r = Math.min(t[0], t[1]) - e, i = Math.min(n[0], n[1]) - e, a = Math.max(t[0], t[1]) - r + e, o = Math.max(n[0], n[1]) - i + e;
			return new Y(r, i, a, o);
		}, t;
	}(Kn);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/axisAlignTicks.js
function Qn(e, t) {
	var n = e.scale, r = e.model, i = hG(n, r, r.ecModel, e, null), a = gH(n), o = gH(t) ? t.intervalStub : t, s = a ? n.intervalStub : n, c = n.base, l = o.getTicks(), u = o.getTicks({ expandToNicedExtent: !0 }), d = l.length - 1, f, p, m;
	if (d === 1) f = p = 0, m = 1;
	else if (d === 2) {
		var h = bp(l[0].value - l[1].value), g = bp(l[1].value - l[2].value);
		f = p = 0, h === g ? m = 2 : (m = 1, h < g ? f = h / g : p = g / h);
	} else {
		var _ = o.getConfig().interval;
		f = (1 - (l[0].value - u[0].value) / _) % 1, p = (1 - (u[d].value - l[d].value) / _) % 1, m = d - +!!f - !!p;
	}
	var v = i.zoomFixMM, y = v[0] || v[1], b = [i.fixMM[0] || y, i.fixMM[1] || y], x = n.getExtent(), S = s.getExtent(), C = SH(S, b), w, T, E, D, O, k;
	function A(e) {
		for (var t = 0; t < 50 && !e(); t++) E = a ? E * yp(c, 2) : vH(E), D = yH(E);
	}
	function ee() {
		w = Ef(k - E * f, D);
	}
	function te() {
		T = Ef(O + E * p, D);
	}
	function ne() {
		k = f ? Ef(w + E * f, D) : w;
	}
	function re() {
		O = p ? Ef(T - E * p, D) : T;
	}
	if (b[0] && b[1]) {
		w = C[0], T = C[1], E = (T - w) / (m + f + p);
		var ie = e.getExtent(), j = bp(ie[1] - ie[0]);
		D = np([T, w], j, .5 / m), ne(), re(), hp(D) && (E = Ef(E, D));
	} else {
		var ae = C[1] - C[0];
		E = a ? yp(cp(ae), 1) : up(ae / m, 2), D = yH(E), b[0] ? (w = C[0], A(function() {
			if (ne(), O = Ef(k + E * m, D), te(), T >= C[1]) return !0;
		})) : b[1] ? (T = C[1], A(function() {
			if (re(), k = Ef(O - E * m, D), ee(), w <= C[0]) return !0;
		})) : A(function() {
			k = Ef(Cp(C[0] / E) * E, D), O = Ef(Sp(C[1] / E) * E, D);
			var e = xp((O - k) / E);
			if (e <= m) {
				var t = m - e, n = void 0, r = i.incl0 || a;
				if (r && C[0] === 0) n = [0, t];
				else if (r && C[1] === 0) n = [t, 0];
				else {
					var o = Sp(t / 2);
					n = t % 2 == 0 ? [o, o] : w + T < C[0] + C[1] ? [o, o + 1] : [o + 1, o];
				}
				if (k = Ef(k - E * n[0], D), O = Ef(O + E * n[1], D), ee(), te(), w <= C[0] && T >= C[1]) return !0;
			}
		});
	}
	uW(n, b, S, [w, T], x, {
		interval: E,
		intervalCount: m,
		intervalPrecision: D,
		niceExtent: [k, O]
	});
}
var $n = t((() => {
	X(), mW(), TH(), SG();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/cartesian/Grid.js
function Dr(e, t) {
	return e.getCoordSysModel() === t;
}
function Or(e, t, n, r) {
	n.getAxesOnZeroOf = function() {
		return a ? [a] : [];
	};
	var i = e[t], a, o = n.model, s = o.get(["axisLine", "onZero"]), c = o.get(["axisLine", "onZeroAxisIndex"]);
	if (!s) return;
	if (c != null) kr(s, i[c]) && (a = i[c]);
	else for (var l in i) if (St(i, l) && kr(s, i[l]) && !r[u(i[l])]) {
		a = i[l];
		break;
	}
	a && (r[u(a)] = !0);
	function u(e) {
		return e.dim + "_" + e.index;
	}
}
function kr(e, t) {
	if (!t) return !1;
	var n = function(e, t, n) {
		var r = e.getExtentUnsafe(0, null), i = r[0], a = r[1];
		return gh(i, a) ? i === t || a === t ? 2 : i < t && a > t ? 1 : 3 : 3;
	}(t.scale, 0, !1), r = t && t.type !== "category" && t.type !== "time" && n !== 3;
	return r && e === "auto" && function(e) {
		return pW(e).noOnMyZero;
	}(t) && (r = !1), r;
}
function Ar(e) {
	for (var t = tt(e), n, r = [], i = t.length - 1; i >= 0; i--) {
		var a = e[+t[i]];
		pH(a.scale) && lW(a.model, a.type, !0) == null && (a.model.get("alignTicks") && a.model.get("interval") == null ? r.push(a) : n = a);
	}
	n || (n = r.pop()), n && R(r, function(e) {
		e.__alignTo = n;
	});
}
function jr(e, t) {
	return aS(e.scale) || aS(t.scale) || t.scale.getTicks().length < 2;
}
function Mr(e, t) {
	var n = e.getExtent(), r = n[0] + n[1];
	e.toGlobalCoord = e.dim === "x" ? function(e) {
		return e + t;
	} : function(e) {
		return r - e + t;
	}, e.toLocalCoord = e.dim === "x" ? function(e) {
		return e - t;
	} : function(e) {
		return r - e + t;
	};
}
function Nr(e, t) {
	R(e.x, function(e) {
		return Pr(e, t.x, t.width);
	}), R(e.y, function(e) {
		return Pr(e, t.y, t.height);
	});
}
function Pr(e, t, n) {
	var r = [0, n], i = +!!e.inverse;
	e.setExtent(r[i], r[1 - i]), Mr(e, t);
}
function Fr(e, t, n, r, i, a, o) {
	Lr(r, i, SK.estimate, t, !1, o);
	var s = [
		0,
		0,
		0,
		0
	];
	l(0), l(1), u(r, 0, NaN), u(r, 1, NaN);
	var c = et(s, function(e) {
		return e > 0;
	}) == null;
	return o5(r, s, !0, !0, n), Nr(i, r), c;
	function l(e) {
		R(i[S5[e]], function(t) {
			if (cW(t.model)) {
				var n = a.ensureRecord(t.model), r = n.labelInfoList;
				if (r) for (var i = 0; i < r.length; i++) {
					var o = r[i], s = t.scale.normalize(dW(t.scale, EZ(o.label).labelInfo.tick));
					s = e === 1 ? 1 - s : s, u(o.rect, e, s), u(o.rect, 1 - e, NaN);
				}
				var c = n.nameLayout;
				if (c) {
					var s = sW(n.nameLocation) ? .5 : NaN;
					u(c.rect, e, s), u(c.rect, 1 - e, NaN);
				}
			}
		});
	}
	function u(t, n, r) {
		var i = e[S5[n]] - t[S5[n]], a = t[C5[n]] + t[S5[n]] - (e[C5[n]] + e[S5[n]]);
		i = d(i, 1 - r), a = d(a, r);
		var o = zr[n][0], c = zr[n][1];
		s[o] = yp(s[o], i), s[c] = yp(s[c], a);
	}
	function d(e, t) {
		return e > 0 && !ut(t) && t > 1e-4 && (e /= t), e;
	}
}
function Ir(e, t, n, r, i) {
	var a = new tQ(Vr);
	return R(n, function(n) {
		return R(n, function(n) {
			if (cW(n.model)) {
				var o = !r;
				n.axisBuilder = function(e, t, n, r, i, a) {
					for (var o = dQ(e, n), s = !1, c = !1, l = 0; l < t.length; l++) pH(t[l].getOtherAxis(n.axis).scale) && (s = c = !0, n.axis.type === "category" && n.axis.onBand && (c = !1));
					return o.axisLineAutoShow = s, o.axisTickAutoShow = c, o.defaultNameMoveOverlap = a, new aQ(n, r, o, i);
				}(e, t, n.model, i, a, o);
			}
		});
	}), a;
}
function Lr(e, t, n, r, i, a) {
	var o = n === SK.determine;
	R(t, function(t) {
		return R(t, function(t) {
			cW(t.model) && (function(e, t, n) {
				var r = dQ(t, n);
				e.updateCfg(r);
			}(t.axisBuilder, e, t.model), t.axisBuilder.build(o ? { axisTickLabelDetermine: !0 } : { axisTickLabelEstimate: !0 }, { noPxChange: i }));
		});
	});
	var s = {
		x: 0,
		y: 0
	};
	c(0), c(1);
	function c(t) {
		s[S5[1 - t]] = e[C5[t]] <= a.refContainer[C5[t]] * .5 ? 0 : 1 - t == 1 ? 2 : 1;
	}
	R(t, function(e, t) {
		return R(e, function(e) {
			cW(e.model) && ((r === "all" || o) && e.axisBuilder.build({ axisName: !0 }, { nameMarginLevel: s[t] }), o && e.axisBuilder.build({ axisLine: !0 }));
		});
	});
}
function Rr(e, t, n) {
	var r, i = e.get("outerBoundsMode", !0);
	i === "same" ? r = t.clone() : (i == null || i === "auto") && (r = fw(e.get("outerBounds", !0) || CQ, n.refContainer));
	var a = e.get("outerBoundsContain", !0), o = a == null || a === "auto" || xe(["all", "axisLabel"], a) < 0 ? "all" : a, s = [Tf(W(e.get("outerBoundsClampWidth", !0), wQ[0]), t.width), Tf(W(e.get("outerBoundsClampHeight", !0), wQ[1]), t.height)];
	return {
		outerBoundsRect: r,
		parsedOuterBoundsContain: o,
		outerBoundsClamp: s
	};
}
var zr, Br, Vr, Hr = t((() => {
	q(), Sw(), mW(), Zn(), EX(), Z(), e$(), pQ(), TH(), $n(), r7(), uQ(), TK(), cw(), X(), nK(), yB(), SG(), sS(), aG(), zr = [[3, 1], [0, 2]], Br = function() {
		function e(e, t, n) {
			this.type = "grid", this._coordsMap = {}, this._coordsList = [], this._axesMap = {}, this._axesList = [], this.axisPointerEnabled = !0, this.dimensions = Yn, this._initCartesian(e, t, n), this.model = e;
		}
		return e.prototype.getRect = function() {
			return this._rect;
		}, e.prototype.update = function(e, t) {
			var n = this._axesMap;
			R(this._axesList, function(e) {
				fG(e, 1);
				var t = e.scale;
				_H(t) && t.setSortInfo(e.model.get("categorySortInfo"));
			});
			function r(e) {
				for (var t = tt(e), n = [], r = t.length - 1; r >= 0; r--) {
					var i = e[+t[r]];
					i.__alignTo ? n.push(i) : EG(i);
				}
				R(n, function(e) {
					jr(e, e.__alignTo) ? EG(e) : Qn(e, e.__alignTo.scale);
				});
			}
			r(n.x), r(n.y);
			var i = {};
			R(n.x, function(e) {
				Or(n, "y", e, i);
			}), R(n.y, function(e) {
				Or(n, "x", e, i);
			}), this.resize(this.model, t);
		}, e.prototype.resize = function(e, t, n) {
			var r = pw(e, t), i = this._rect = fw(e.getBoxLayoutParams(), r.refContainer), a = this._axesMap, o = this._coordsList, s = e.get("containLabel");
			if (Nr(a, i), !n) {
				var c = Ir(i, o, a, s, t), l = void 0;
				if (s) l = Fr(i.clone(), "axisLabel", null, i, a, c, r);
				else {
					var u = Rr(e, i, r), d = u.outerBoundsRect, f = u.parsedOuterBoundsContain, p = u.outerBoundsClamp;
					d && (l = Fr(d, f, p, i, a, c, r));
				}
				Lr(i, a, SK.determine, null, l, r), R(this._coordsList, function(e) {
					e.calcAffineTransform();
				});
			}
		}, e.prototype.getAxis = function(e, t) {
			var n = this._axesMap[e];
			if (n != null) return n[t || 0];
		}, e.prototype.getAxes = function() {
			return this._axesList.slice();
		}, e.prototype.getCartesian = function(e, t) {
			if (e != null && t != null) {
				var n = "x" + e + "y" + t;
				return this._coordsMap[n];
			}
			U(e) && (t = e.yAxisIndex, e = e.xAxisIndex);
			for (var r = 0, i = this._coordsList; r < i.length; r++) if (i[r].getAxis("x").index === e || i[r].getAxis("y").index === t) return i[r];
		}, e.prototype.getCartesians = function() {
			return this._coordsList.slice();
		}, e.prototype.convertToPixel = function(e, t, n) {
			var r = this._findConvertTarget(t);
			return r.cartesian ? r.cartesian.dataToPoint(n) : r.axis ? r.axis.toGlobalCoord(r.axis.dataToCoord(n)) : null;
		}, e.prototype.convertFromPixel = function(e, t, n) {
			var r = this._findConvertTarget(t);
			return r.cartesian ? r.cartesian.pointToData(n) : r.axis ? r.axis.coordToData(r.axis.toLocalCoord(n)) : null;
		}, e.prototype._findConvertTarget = function(e) {
			var t = e.seriesModel, n = e.xAxisModel || t && t.getReferringComponents("xAxis", ng).models[0], r = e.yAxisModel || t && t.getReferringComponents("yAxis", ng).models[0], i = e.gridModel, a = this._coordsList, o, s;
			return t ? (o = t.coordinateSystem, xe(a, o) < 0 && (o = null)) : n && r ? o = this.getCartesian(n.componentIndex, r.componentIndex) : n ? s = this.getAxis("x", n.componentIndex) : r ? s = this.getAxis("y", r.componentIndex) : i && i.coordinateSystem === this && (o = this._coordsList[0]), {
				cartesian: o,
				axis: s
			};
		}, e.prototype.containPoint = function(e) {
			var t = this._coordsList[0];
			if (t) return t.containPoint(e);
		}, e.prototype._initCartesian = function(e, t, n) {
			var r = this, i = this, a = {
				left: !1,
				right: !1,
				top: !1,
				bottom: !1
			}, o = {
				x: {},
				y: {}
			}, s = {
				x: 0,
				y: 0
			};
			if (t.eachComponent("xAxis", c("x"), this), t.eachComponent("yAxis", c("y"), this), !s.x || !s.y) {
				this._axesMap = {}, this._axesList = [];
				return;
			}
			this._axesMap = o, R(o.x, function(t, n) {
				R(o.y, function(i, a) {
					var o = "x" + n + "y" + a, s = new Xn(o);
					s.master = r, s.model = e, r._coordsMap[o] = s, r._coordsList.push(s), s.addAxis(t), s.addAxis(i);
				});
			}), Ar(o.x), Ar(o.y);
			function c(t) {
				return function(n, r) {
					if (Dr(n, e)) {
						var c = n.get("position");
						t === "x" ? c !== "top" && c !== "bottom" && (c = a.bottom ? "top" : "bottom") : c !== "left" && c !== "right" && (c = a.left ? "right" : "left"), a[c] = !0;
						var l = tW(n), u = new TX(t, nW(n, l, !0), [0, 0], l, c);
						u.onBand = fW(u.scale, n), u.inverse = n.get("inverse"), n.axis = u, u.model = n, u.grid = i, u.index = r, i._axesList.push(u), o[t][r] = u, s[t]++;
					}
				};
			}
		}, e.prototype.getTooltipAxes = function(e) {
			var t = [], n = [];
			return R(this.getCartesians(), function(r) {
				var i = e != null && e !== "auto" ? r.getAxis(e) : r.getBaseAxis(), a = r.getOtherAxis(i);
				xe(t, i) < 0 && t.push(i), xe(n, a) < 0 && n.push(a);
			}), {
				baseAxes: t,
				otherAxes: n
			};
		}, e.create = function(t, n) {
			var r = [];
			return t.eachComponent("grid", function(i, a) {
				var o = new e(i, t, n);
				o.name = "grid_" + a, o.resize(i, n, !0), i.coordinateSystem = o, r.push(o), R(o._axesList, function(t) {
					dG(t, e.dimIdxMap);
				});
			}), t.eachSeries(function(e) {
				var t, n;
				rw({
					targetModel: e,
					coordSysType: TQ,
					coordSysProvider: function() {
						var r = fQ(e), i = r.xAxisModel, a = r.yAxisModel;
						return t = i.axis, n = a.axis, i.getCoordSysModel().coordinateSystem.getCartesian(i.componentIndex, a.componentIndex);
					}
				}), t && n && (TW(t, e, TQ), TW(n, e, TQ));
			}, this), r;
		}, e.dimensions = Yn, e.dimIdxMap = pB(Yn), e;
	}(), Vr = function(e, t, n, r, i, a) {
		var o = n.axis.dim === "x" ? "y" : "x";
		iQ(e, t, n, r, i, a), sW(e.nameLocation) || R(t.recordMap[o], function(e) {
			e && e.labelInfoList && e.dirVec && sZ(e.labelInfoList, e.dirVec, r, i);
		});
	};
}));
function Ur(e, t, n) {
	var r = t.getComponent("tooltip"), i = t.getComponent("axisPointer"), a = i.get("link", !0) || [], o = [];
	R(n.getCoordinateSystems(), function(n) {
		if (!n.axisPointerEnabled) return;
		var s = Zr(n.model), c = e.coordSysAxesInfo[s] = {};
		e.coordSysMap[s] = n;
		var l = n.model.getModel("tooltip", r);
		if (R(n.getAxes(), rt(p, !1, null)), n.getTooltipAxes && r && l.get("show")) {
			var u = l.get("trigger") === "axis", d = l.get(["axisPointer", "type"]) === "cross", f = n.getTooltipAxes(l.get(["axisPointer", "axis"]));
			(u || d) && R(f.baseAxes, rt(p, !d || "cross", u)), d && R(f.otherAxes, rt(p, "cross", !1));
		}
		function p(r, s, u) {
			var d = u.model.getModel("axisPointer", i), f = d.get("show");
			if (f && (f !== "auto" || r || Xr(d))) {
				s ?? (s = d.get("triggerTooltip")), d = r ? Wr(u, l, i, t, r, s) : d;
				var p = d.get("snap"), m = d.get("triggerEmphasis"), h = Zr(u.model), g = s || p || u.type === "category", _ = e.axesInfo[h] = {
					key: h,
					axis: u,
					coordSys: n,
					axisPointerModel: d,
					triggerTooltip: s,
					triggerEmphasis: m,
					involveSeries: g,
					snap: p,
					useHandle: Xr(d),
					seriesModels: [],
					linkGroup: null
				};
				c[h] = _, e.seriesInvolved = e.seriesInvolved || g;
				var v = Kr(a, u);
				if (v != null) {
					var y = o[v] || (o[v] = { axesInfo: {} });
					y.axesInfo[h] = _, y.mapper = a[v].mapper, _.linkGroup = y;
				}
			}
		}
	});
}
function Wr(e, t, n, r, i, a) {
	var o = t.getModel("axisPointer"), s = [
		"type",
		"snap",
		"lineStyle",
		"shadowStyle",
		"label",
		"animation",
		"animationDurationUpdate",
		"animationEasingUpdate",
		"z"
	], c = {};
	R(s, function(e) {
		c[e] = I(o.get(e));
	}), c.snap = e.type !== "category" && !!a, o.get("type") === "cross" && (c.type = "line");
	var l = c.label || (c.label = {});
	if (l.show ?? (l.show = !1), i === "cross" && (l.show = o.get(["label", "show"]) ?? !0, !a)) {
		var u = c.lineStyle = o.get("crossStyle");
		u && be(l, u.textStyle);
	}
	return e.model.getModel("axisPointer", new c9(c, n, r));
}
function Gr(e, t) {
	t.eachSeries(function(t) {
		var n = t.coordinateSystem, r = t.get(["tooltip", "trigger"], !0), i = t.get(["tooltip", "show"], !0);
		n && n.model && r !== "none" && r !== !1 && r !== "item" && i !== !1 && t.get(["axisPointer", "show"], !0) !== !1 && R(e.coordSysAxesInfo[Zr(n.model)], function(e) {
			var r = e.axis;
			n.getAxis(r.dim) === r && (e.seriesModels.push(t), e.seriesDataCount ?? (e.seriesDataCount = 0), e.seriesDataCount += t.getData().count());
		});
	});
}
function Kr(e, t) {
	for (var n = t.model, r = t.dim, i = 0; i < e.length; i++) {
		var a = e[i] || {};
		if (qr(a[r + "AxisId"], n.id) || qr(a[r + "AxisIndex"], n.componentIndex) || qr(a[r + "AxisName"], n.name)) return i;
	}
}
function qr(e, t) {
	return e === "all" || B(e) && xe(e, t) >= 0 || e === t;
}
function Jr(e) {
	var t = Yr(e);
	if (t) {
		var n = t.axisPointerModel, r = t.axis.scale, i = n.option, a = n.get("status"), o = n.get("value");
		o != null && (o = r.parse(o));
		var s = Xr(n);
		a ?? (i.status = s ? "show" : "hide");
		var c = r.getExtent();
		(o == null || o > c[1]) && (o = c[1]), o < c[0] && (o = c[0]), i.value = o, s && (i.status = t.axis.scale.isBlank() ? "hide" : "show");
	}
}
function Yr(e) {
	var t = (e.ecModel.getComponent("axisPointer") || {}).coordSysAxesInfo;
	return t && t.axesInfo[Zr(e)];
}
function Xr(e) {
	return !!e.get(["handle", "show"]);
}
function Zr(e) {
	return e.type + "||" + e.id;
}
var Qr = t((() => {
	l9(), q();
})), $r, Di, Oi = t((() => {
	M(), Qr(), _j(), $r = {}, Di = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n;
		}
		return t.prototype.render = function(t, n, r, i) {
			this.axisPointerClass && Jr(t), e.prototype.render.apply(this, arguments), this._doUpdateAxisPointerClass(t, r, !0);
		}, t.prototype.updateAxisPointer = function(e, t, n, r) {
			this._doUpdateAxisPointerClass(e, n, !1);
		}, t.prototype.remove = function(e, t) {
			var n = this._axisPointer;
			n && n.remove(t);
		}, t.prototype.dispose = function(t, n) {
			this._disposeAxisPointer(n), e.prototype.dispose.apply(this, arguments);
		}, t.prototype._doUpdateAxisPointerClass = function(e, n, r) {
			var i = t.getAxisPointerClass(this.axisPointerClass);
			if (i) {
				var a = function(e) {
					var t = Yr(e);
					return t && t.axisPointerModel;
				}(e);
				a ? (this._axisPointer || (this._axisPointer = new i())).render(e, a, n, r) : this._disposeAxisPointer(n);
			}
		}, t.prototype._disposeAxisPointer = function(e) {
			this._axisPointer && this._axisPointer.dispose(e), this._axisPointer = null;
		}, t.registerAxisPointerClass = function(e, t) {
			$r[e] = t;
		}, t.getAxisPointerClass = function(e) {
			return e && $r[e];
		}, t.type = "axis", t;
	}(gj);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/axis/axisSplitHelper.js
function ki(e, t, n, r) {
	var i = n.axis;
	if (!i.scale.isBlank()) {
		var a = n.getModel("splitArea"), o = a.getModel("areaStyle"), s = o.get("color"), c = r.coordinateSystem.getRect(), l = i.getTicksCoords({
			tickModel: a,
			breakTicks: "none",
			pruneByBreak: "preserve_extent_bound"
		});
		if (l.length) {
			var u = s.length, d = Ai(e).splitAreaColors, f = G(), p = 0;
			if (d) for (var m = 0; m < l.length; m++) {
				var h = d.get(l[m].tickValue);
				if (h != null) {
					p = (h + (u - 1) * m) % u;
					break;
				}
			}
			var g = i.toGlobalCoord(l[0].coord), _ = o.getAreaStyle();
			s = B(s) ? s : [s];
			for (var m = 1; m < l.length; m++) {
				var v = i.toGlobalCoord(l[m].coord), y = void 0, b = void 0, x = void 0, S = void 0;
				i.isHorizontal() ? (y = g, b = c.y, x = v - y, S = c.height, g = y + x) : (y = c.x, b = g, x = c.width, S = v - b, g = b + S);
				var C = l[m - 1].tickValue;
				C != null && f.set(C, p), t.add(new ty({
					anid: C == null ? null : "area_" + C,
					shape: {
						x: y,
						y: b,
						width: x,
						height: S
					},
					style: be({ fill: s[p] }, _),
					autoBatch: !0,
					silent: !0
				})), p = (p + 1) % u;
			}
			Ai(e).splitAreaColors = f;
		}
	}
}
var Ai, ji = t((() => {
	q(), r7(), Z(), Ai = rh();
})), Mi, Ni, Pi, Fi, Ii, Li = t((() => {
	M(), q(), r7(), Oi(), ji(), nZ(), mW(), Mi = [
		"splitArea",
		"splitLine",
		"minorSplitLine",
		"breakArea"
	], Ni = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n.axisPointerClass = "CartesianAxisPointer", n;
		}
		return t.prototype.render = function(t, n, r, i) {
			this.group.removeAll();
			var a = this._axisGroup;
			this._axisGroup = new hf(), this.group.add(this._axisGroup), cW(t) && (this._axisGroup.add(t.axis.axisBuilder.group), R(Mi, function(e) {
				t.get([e, "show"]) && Pi[e](this, this._axisGroup, t, t.getCoordSysModel(), r);
			}, this), i && i.type === "changeAxisOrder" && i.isInitSort || Ex(a, this._axisGroup, t), e.prototype.render.call(this, t, n, r, i));
		}, t.prototype.remove = function() {
			{
				let e = this;
				Ai(e).splitAreaColors = null;
			}
		}, t.type = "cartesianAxis", t;
	}(Di), Pi = {
		splitLine: function(e, t, n, r, i) {
			var a = n.axis;
			if (!a.scale.isBlank()) {
				var o = n.getModel("splitLine"), s = o.getModel("lineStyle"), c = s.get("color"), l = o.get("showMinLine") !== !1, u = o.get("showMaxLine") !== !1;
				c = B(c) ? c : [c];
				for (var d = r.coordinateSystem.getRect(), f = a.isHorizontal(), p = 0, m = a.getTicksCoords({
					tickModel: o,
					breakTicks: "none",
					pruneByBreak: "preserve_extent_bound"
				}), h = [], g = [], _ = s.getLineStyle(), v = 0; v < m.length; v++) {
					var y = a.toGlobalCoord(m[v].coord);
					if (!(v === 0 && !l || v === m.length - 1 && !u)) {
						var b = m[v].tickValue;
						f ? (h[0] = y, h[1] = d.y, g[0] = y, g[1] = d.y + d.height) : (h[0] = d.x, h[1] = y, g[0] = d.x + d.width, g[1] = y);
						var x = p++ % c.length, S = new xb({
							anid: b == null ? null : "line_" + b,
							autoBatch: !0,
							shape: {
								x1: h[0],
								y1: h[1],
								x2: g[0],
								y2: g[1]
							},
							style: be({ stroke: c[x] }, _),
							silent: !0
						});
						yx(S.shape, _.lineWidth), t.add(S);
					}
				}
			}
		},
		minorSplitLine: function(e, t, n, r, i) {
			var a = n.axis, o = n.getModel("minorSplitLine").getModel("lineStyle"), s = r.coordinateSystem.getRect(), c = a.isHorizontal(), l = a.getMinorTicksCoords();
			if (l.length) for (var u = [], d = [], f = o.getLineStyle(), p = 0; p < l.length; p++) for (var m = 0; m < l[p].length; m++) {
				var h = a.toGlobalCoord(l[p][m].coord);
				c ? (u[0] = h, u[1] = s.y, d[0] = h, d[1] = s.y + s.height) : (u[0] = s.x, u[1] = h, d[0] = s.x + s.width, d[1] = h);
				var g = new xb({
					anid: "minor_line_" + l[p][m].tickValue,
					autoBatch: !0,
					shape: {
						x1: u[0],
						y1: u[1],
						x2: d[0],
						y2: d[1]
					},
					style: f,
					silent: !0
				});
				yx(g.shape, f.lineWidth), t.add(g);
			}
		},
		splitArea: function(e, t, n, r, i) {
			ki(e, t, n, r);
		},
		breakArea: function(e, t, n, r, i) {
			var a = eZ(), o = n.axis.scale;
			a && o.type !== "ordinal" && a.rectCoordBuildBreakAxis(t, e, n, r.coordinateSystem.getRect(), i);
		}
	}, Fi = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n;
		}
		return t.type = "xAxis", t;
	}(Ni), Ii = function(e) {
		j(t, e);
		function t() {
			var t = e !== null && e.apply(this, arguments) || this;
			return t.type = Fi.type, t;
		}
		return t.type = "yAxis", t;
	}(Ni);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/grid/installSimple.js
function Ri(e) {
	e.registerComponentView(zi), e.registerComponentModel(EQ), e.registerCoordinateSystem("cartesian2d", Br), Un(e, "x", Pn, Bi), Un(e, "y", Pn, Bi), e.registerComponentView(Fi), e.registerComponentView(Ii), e.registerPreprocessor(function(e) {
		e.xAxis && e.yAxis && !e.grid && (e.grid = {});
	});
}
var zi, Bi, Vi = t((() => {
	M(), _j(), e$(), r7(), q(), Fn(), Gn(), Hr(), Li(), zi = function(e) {
		j(t, e);
		function t() {
			var t = e !== null && e.apply(this, arguments) || this;
			return t.type = "grid", t;
		}
		return t.prototype.render = function(e, t) {
			this.group.removeAll(), e.get("show") && this.group.add(new ty({
				shape: e.coordinateSystem.getRect(),
				style: be({ fill: e.get("backgroundColor") }, e.getItemStyle()),
				silent: !0,
				z2: -1
			}));
		}, t.type = "grid", t;
	}(gj), Bi = { offset: 0 };
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/scatter/install.js
function Hi(e) {
	rK(Ri), e.registerSeriesModel(Zt), e.registerChartView(Mn), e.registerLayout(_X("scatter"));
}
var Ui = t((() => {
	oK(), Qt(), Nn(), Vi(), vX();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/helper/interactionMutex.js
function Wi(e, t) {
	return !!Gi(e)[t];
}
var Gi, Ki = t((() => {
	tB(), q(), Z(), Gi = rh(), lL({
		type: "takeGlobalCursor",
		event: "globalCursorTaken",
		update: "update"
	}, Ct);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/helper/cursorHelper.js
function qi(e, t, n) {
	var r = t.getComponentByElement(e.topTarget);
	if (!r || r === n || Ji.hasOwnProperty(r.mainType)) return !1;
	var i = r.coordinateSystem;
	if (!i || i.model === n) return !1;
	var a = m5(r), o = m5(n);
	return !((a.zlevel - o.zlevel || a.z - o.z) <= 0);
}
var Ji, Yi = t((() => {
	r7(), Ji = {
		axisPointer: 1,
		tooltip: 1,
		brush: 1
	};
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/helper/RoamController.js
function Xi(e) {
	return e.__ecRoamConsumed;
}
function Zi(e) {
	var t = Ma(e);
	return t.roam = t.roam || {}, t.uniform = t.uniform || {}, t;
}
function Qi(e, t, n, r) {
	for (var i = Zi(e).roam, a = i[t] = i[t] || [], o = 0; o < a.length; o++) {
		var s = a[o].zInfoParsed;
		if ((s.zlevel - r.zlevel || s.z - r.z || s.z2 - r.z2) <= 0) break;
	}
	a.splice(o, 0, {
		listener: n,
		zInfoParsed: r
	}), Da(e, t);
}
function $i(e, t, n) {
	for (var r = Zi(e).roam[t] || [], i = 0; i < r.length; i++) if (r[i].listener === n) {
		r.splice(i, 1), r.length || Oa(e, t);
		return;
	}
}
function Da(e, t) {
	var n = Zi(e);
	n.uniform[t] || e.on(t, n.uniform[t] = function(e) {
		var r = n.roam[t];
		if (r) for (var i = 0; i < r.length; i++) r[i].listener(e);
	});
}
function Oa(e, t) {
	var n = Zi(e).uniform;
	n[t] && (e.off(t, n[t]), n[t] = null);
}
function ka(e, t, n, r, i) {
	i.isAvailableBehavior = K(Aa, null, n, r), e.trigger(t, i);
}
function Aa(e, t, n) {
	var r = n[e];
	return !e || r && (!H(r) || t.event[r + "Key"]);
}
var ja, Ma, Na = t((() => {
	M(), cr(), ci(), Ki(), q(), Z(), r7(), Yi(), ja = function(e) {
		j(t, e);
		function t(t) {
			var n = e.call(this) || this;
			n._zr = t;
			var r = K(n._mousedownHandler, n), i = K(n._mousemoveHandler, n), a = K(n._mouseupHandler, n), o = K(n._mousewheelHandler, n), s = K(n._pinchHandler, n);
			return n.enable = function(e, n) {
				var c = n.zInfo, l = m5(c.component), u = l.z, d = l.zlevel, f = {
					component: c.component,
					z: u,
					zlevel: d,
					z2: W(c.z2, -1e400)
				}, p = L({}, n.triggerInfo);
				this._opt = be(L({}, n), {
					zoomOnMouseWheel: !0,
					moveOnMouseMove: !0,
					moveOnMouseWheel: !1,
					preventDefaultMouseMove: !0,
					zInfoParsed: f,
					triggerInfo: p,
					cursorGrab: "grab",
					cursorGrabbing: "grabbing"
				}), e ?? (e = !0), (!this._enabled || this._controlType !== e) && (this.disable(), this._enabled = !0, (e === !0 || e === "move" || e === "pan") && (Qi(t, "mousedown", r, f), Qi(t, "mousemove", i, f), Qi(t, "mouseup", a, f)), e === !0 || e === "scale" || e === "zoom") && (Qi(t, "mousewheel", o, f), Qi(t, "pinch", s, f));
			}, n.disable = function() {
				this._enabled && (this._enabled = !1, $i(t, "mousedown", r), $i(t, "mousemove", i), $i(t, "mouseup", a), $i(t, "mousewheel", o), $i(t, "pinch", s));
			}, n;
		}
		return t.prototype.isDragging = function() {
			return this._dragging;
		}, t.prototype.isPinching = function() {
			return this._pinching;
		}, t.prototype._checkPointer = function(e, t, n) {
			var r = this._opt, i = r.zInfoParsed;
			if (qi(e, r.api, i.component)) return !1;
			var a = r.triggerInfo, o = a.roamTrigger, s = !1;
			return o === "global" && (s = !0), s || (s = a.isInSelf(e, t, n)), s && a.isInClip && !a.isInClip(e, t, n) && (s = !1), s;
		}, t.prototype._decideCursorStyle = function(e, t, n, r) {
			var i = e.target;
			if (!i && this._checkPointer(e, t, n)) return this._opt.cursorGrab;
			if (r) return i && i.cursor || "default";
		}, t.prototype.dispose = function() {
			this.disable();
		}, t.prototype._mousedownHandler = function(e) {
			if (!(ri(e) || Xi(e))) {
				for (var t = e.target; t;) {
					if (t.draggable) return;
					t = t.__hostTarget || t.parent;
				}
				var n = e.offsetX, r = e.offsetY;
				this._checkPointer(e, n, r) && (this._x = n, this._y = r, this._dragging = !0);
			}
		}, t.prototype._mousemoveHandler = function(e) {
			var t = this._zr;
			if (!(e.gestureEvent === "pinch" || Wi(t, "globalPan") || Xi(e))) {
				var n = e.offsetX, r = e.offsetY;
				if (!this._dragging || !Aa("moveOnMouseMove", e, this._opt)) {
					var i = this._decideCursorStyle(e, n, r, !1);
					i && t.setCursorStyle(i);
				} else {
					t.setCursorStyle(this._opt.cursorGrabbing);
					var a = this._x, o = this._y, s = n - a, c = r - o;
					this._x = n, this._y = r, this._opt.preventDefaultMouseMove && si(e.event), e.__ecRoamConsumed = !0, ka(this, "pan", "moveOnMouseMove", e, {
						dx: s,
						dy: c,
						oldX: a,
						oldY: o,
						newX: n,
						newY: r,
						isAvailableBehavior: null
					});
				}
			}
		}, t.prototype._mouseupHandler = function(e) {
			if (!Xi(e)) {
				var t = this._zr;
				if (!ri(e)) {
					this._dragging = !1;
					var n = this._decideCursorStyle(e, e.offsetX, e.offsetY, !0);
					n && t.setCursorStyle(n);
				}
			}
		}, t.prototype._mousewheelHandler = function(e) {
			if (!Xi(e)) {
				var t = Aa("zoomOnMouseWheel", e, this._opt), n = Aa("moveOnMouseWheel", e, this._opt), r = e.wheelDelta, i = Math.abs(r), a = e.offsetX, o = e.offsetY;
				if (r !== 0 && (t || n)) {
					if (t) {
						var s = i > 3 ? 1.4 : i > 1 ? 1.2 : 1.1, c = r > 0 ? s : 1 / s;
						this._checkTriggerMoveZoom(this, "zoom", "zoomOnMouseWheel", e, {
							scale: c,
							originX: a,
							originY: o,
							isAvailableBehavior: null
						});
					}
					if (n) {
						var l = Math.abs(r), u = (r > 0 ? 1 : -1) * (l > 3 ? .4 : l > 1 ? .15 : .05);
						this._checkTriggerMoveZoom(this, "scrollMove", "moveOnMouseWheel", e, {
							scrollDelta: u,
							originX: a,
							originY: o,
							isAvailableBehavior: null
						});
					}
				}
			}
		}, t.prototype._pinchHandler = function(e) {
			if (!(Wi(this._zr, "globalPan") || Xi(e))) {
				var t = e.pinchScale > 1 ? 1.1 : 1 / 1.1;
				this._checkTriggerMoveZoom(this, "zoom", null, e, {
					scale: t,
					originX: e.pinchX,
					originY: e.pinchY,
					isAvailableBehavior: null
				});
			}
		}, t.prototype._checkTriggerMoveZoom = function(e, t, n, r, i) {
			e._checkPointer(r, i.originX, i.originY) && (si(r.event), r.__ecRoamConsumed = !0, ka(e, t, n, r, i));
		}, t;
	}(sr), Ma = rh();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/helper/sliderMove.js
function Pa(e, t, n, r, i, a) {
	e = e || 0;
	var o = ip(n[1], -n[0]);
	if (i != null && (i = Ia(i, [0, o])), a != null && (a = Math.max(a, i ?? 0)), r === "all") {
		var s = Math.abs(ip(t[1], -t[0]));
		s = Ia(s, [0, o]), i = a = Ia(s, [i, a]), r = 0;
	}
	t[0] = Ia(t[0], n), t[1] = Ia(t[1], n);
	var c = Fa(t, r);
	t[r] += e;
	var l = i || 0, u = n.slice();
	c.sign < 0 ? u[0] = ip(u[0], l) : u[1] = ip(u[1], -l), t[r] = Ia(t[r], u);
	var d = Fa(t, r);
	return i != null && (d.sign !== c.sign || d.span < i) && (t[1 - r] = ip(t[r], c.sign * i)), d = Fa(t, r), a != null && d.span > a && (t[1 - r] = ip(t[r], d.sign * a)), t;
}
function Fa(e, t) {
	var n = e[t] - e[1 - t];
	return {
		span: Math.abs(n),
		sign: n > 0 ? -1 : n < 0 ? 1 : t ? -1 : 1
	};
}
function Ia(e, t) {
	return Math.min(t[1] == null ? 1e400 : t[1], Math.max(t[0] == null ? -1e400 : t[0], e));
}
var La = t((() => {
	X();
})), Ra = t((() => {
	wX(), qe(), Xt(), Ui(), oK(), q(), M(), r7(), f3(), nF(), tM(), hj(), Ye(), Ze(), ej(), x7(), yv(), lx(), Hn(), l9(), gW(), Ew(), rT(), h9(), uQ(), _j(), sq(), iU(), X(), $n(), Sw(), SG(), TH(), aG(), Z(), Na(), gf(), d6(), ny(), m6(), Sb(), hb(), vb(), c6(), l8(), d8(), hv(), Ec(), ga(), rr(), Sy(), SI(), ld(), s2(), r1(), i2(), vT(), cw(), tP(), dm(), CJ(), v1(), cV(), fV(), fv(), tE(), aB(), _g(), ew(), CV(), rj(), nY(), xs(), w$(), d0(), _$(), Cq(), cM(), mW(), La(), nK(), Gn(), cr(), Ki(), Yi(), lB(), EY(), nq(), bQ(), yj(), fY(), vX(), g0(), he(), bJ(), SQ(), f$(), u$(), CY(), y0(), Cl(), lP();
})), za = t((() => {
	Ra();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/axisPointer/BaseAxisPointer.js
function Ba(e, t, n, r) {
	Va(Ga(n).lastProp, r) || (Ga(n).lastProp = r, t ? tx(n, r, e) : (n.stopAnimation(), n.attr(r)));
}
function Va(e, t) {
	if (U(e) && U(t)) {
		var n = !0;
		return R(t, function(t, r) {
			n = n && Va(e[r], t);
		}), !!n;
	}
	return e === t;
}
function Ha(e, t) {
	e[t.get(["label", "show"]) ? "show" : "hide"]();
}
function Ua(e) {
	return {
		x: e.x || 0,
		y: e.y || 0,
		rotation: e.rotation || 0
	};
}
function Wa(e, t, n) {
	var r = t.get("z"), i = t.get("zlevel");
	e && e.traverse(function(e) {
		e.type !== "group" && (r != null && (e.z = r), i != null && (e.zlevel = i), e.silent = n);
	});
}
var Ga, Ka, qa, Ja, Ya = t((() => {
	q(), r7(), Qr(), ci(), cM(), Z(), nq(), Ga = rh(), Ka = I, qa = K, Ja = function() {
		function e() {
			this._dragging = !1, this.animationThreshold = 15;
		}
		return e.prototype.render = function(e, t, n, r) {
			var i = t.get("value"), a = t.get("status");
			if (this._axisModel = e, this._axisPointerModel = t, this._api = n, r || this._lastValue !== i || this._lastStatus !== a) {
				this._lastValue = i, this._lastStatus = a;
				var o = this._group, s = this._handle;
				if (!a || a === "hide") o && o.hide(), s && s.hide();
				else {
					o && o.show(), s && s.show();
					var c = {};
					this.makeElOption(c, i, e, t, n);
					var l = c.graphicKey;
					l !== this._lastGraphicKey && this.clear(n), this._lastGraphicKey = l;
					var u = this._moveAnimation = this.determineAnimation(e, t);
					if (!o) o = this._group = new hf(), this.createPointerEl(o, c, e, t), this.createLabelEl(o, c, e, t), n.getZr().add(o);
					else {
						var d = rt(Ba, t, u);
						this.updatePointerEl(o, c, d), this.updateLabelEl(o, c, d, t);
					}
					Wa(o, t, !0), this._renderHandle(i);
				}
			}
		}, e.prototype.remove = function(e) {
			this.clear(e);
		}, e.prototype.dispose = function(e) {
			this.clear(e);
		}, e.prototype.determineAnimation = function(e, t) {
			var n = t.get("animation"), r = e.axis, i = r.type === "category", a = t.get("snap");
			if (!a && !i) return !1;
			if (n === "auto" || n == null) {
				var o = this.animationThreshold;
				if (i && EK(r).w > o) return !0;
				if (a) {
					var s = Yr(e).seriesDataCount, c = r.getExtent();
					return Math.abs(c[0] - c[1]) / s > o;
				}
				return !1;
			}
			return n === !0;
		}, e.prototype.makeElOption = function(e, t, n, r, i) {}, e.prototype.createPointerEl = function(e, t, n, r) {
			var i = t.pointer;
			if (i) {
				var a = Ga(e).pointerEl = new ux[i.type](Ka(t.pointer));
				e.add(a);
			}
		}, e.prototype.createLabelEl = function(e, t, n, r) {
			if (t.label) {
				var i = Ga(e).labelEl = new hy(Ka(t.label));
				e.add(i), Ha(i, r);
			}
		}, e.prototype.updatePointerEl = function(e, t, n) {
			var r = Ga(e).pointerEl;
			r && t.pointer && (r.setStyle(t.pointer.style), n(r, { shape: t.pointer.shape }));
		}, e.prototype.updateLabelEl = function(e, t, n, r) {
			var i = Ga(e).labelEl;
			i && (i.setStyle(t.label.style), n(i, {
				x: t.label.x,
				y: t.label.y
			}), Ha(i, r));
		}, e.prototype._renderHandle = function(e) {
			if (!this._dragging && this.updateHandleTransform) {
				var t = this._axisPointerModel, n = this._api.getZr(), r = this._handle, i = t.getModel("handle"), a = t.get("status");
				if (!i.get("show") || !a || a === "hide") r && n.remove(r), this._handle = null;
				else {
					var o;
					this._handle || (o = !0, r = this._handle = n5(i.get("icon"), {
						cursor: "move",
						draggable: !0,
						onmousemove: function(e) {
							si(e.event);
						},
						onmousedown: qa(this._onHandleDragMove, this, 0, 0),
						drift: qa(this._onHandleDragMove, this),
						ondragend: qa(this._onHandleDragEnd, this)
					}), n.add(r)), Wa(r, t, !1), r.setStyle(i.getItemStyle(null, [
						"color",
						"borderColor",
						"borderWidth",
						"opacity",
						"shadowColor",
						"shadowBlur",
						"shadowOffsetX",
						"shadowOffsetY"
					]));
					var s = i.get("size");
					B(s) || (s = [s, s]), r.scaleX = s[0] / 2, r.scaleY = s[1] / 2, rM(this, "_doDispatchAxisPointer", i.get("throttle") || 0, "fixRate"), this._moveHandleToValue(e, o);
				}
			}
		}, e.prototype._moveHandleToValue = function(e, t) {
			Ba(this._axisPointerModel, !t && this._moveAnimation, this._handle, Ua(this.getHandleTransform(e, this._axisModel, this._axisPointerModel)));
		}, e.prototype._onHandleDragMove = function(e, t) {
			var n = this._handle;
			if (n) {
				this._dragging = !0;
				var r = this.updateHandleTransform(Ua(n), [e, t], this._axisModel, this._axisPointerModel);
				this._payloadInfo = r, n.stopAnimation(), n.attr(Ua(r)), Ga(n).lastProp = null, this._doDispatchAxisPointer();
			}
		}, e.prototype._doDispatchAxisPointer = function() {
			if (this._handle) {
				var e = this._payloadInfo, t = this._axisModel;
				this._api.dispatchAction({
					type: "updateAxisPointer",
					x: e.cursorPoint[0],
					y: e.cursorPoint[1],
					tooltipOption: e.tooltipOption,
					axesInfo: [{
						axisDim: t.axis.dim,
						axisIndex: t.componentIndex
					}]
				});
			}
		}, e.prototype._onHandleDragEnd = function() {
			if (this._dragging = !1, this._handle) {
				var e = this._axisPointerModel.get("value");
				this._moveHandleToValue(e), this._api.dispatchAction({ type: "hideTip" });
			}
		}, e.prototype.clear = function(e) {
			this._lastValue = null, this._lastStatus = null;
			var t = e.getZr(), n = this._group, r = this._handle;
			t && n && (this._lastGraphicKey = null, n && t.remove(n), r && t.remove(r), this._group = null, this._handle = null, this._payloadInfo = null), iM(this, "_doDispatchAxisPointer");
		}, e.prototype.doClear = function() {}, e.prototype.buildLabel = function(e, t, n) {
			return n = n || 0, {
				x: e[n],
				y: e[1 - n],
				width: t[n],
				height: t[1 - n]
			};
		}, e;
	}();
}));
function Xa(e, t, n, r, i) {
	var a = Qa(n.get("value"), t.axis, t.ecModel, n.get("seriesDataIndices"), {
		precision: n.get(["label", "precision"]),
		formatter: n.get(["label", "formatter"])
	}), o = n.getModel("label"), s = wC(o.get("padding") || 0), c = o.getFont(), l = hd(a, c), u = i.position, d = l.width + s[1] + s[3], f = l.height + s[0] + s[2], p = i.align;
	p === "right" && (u[0] -= d), p === "center" && (u[0] -= d / 2);
	var m = i.verticalAlign;
	m === "bottom" && (u[1] -= f), m === "middle" && (u[1] -= f / 2), Za(u, d, f, r);
	var h = o.get("backgroundColor");
	h && h !== "auto" || (h = t.get([
		"axisLine",
		"lineStyle",
		"color"
	])), e.label = {
		x: u[0],
		y: u[1],
		style: c7(o, {
			text: a,
			font: c,
			fill: o.getTextColor(),
			padding: s,
			backgroundColor: h
		}),
		z2: 10
	};
}
function Za(e, t, n, r) {
	var i = r.getWidth(), a = r.getHeight();
	e[0] = Math.min(e[0] + t, i) - t, e[1] = Math.min(e[1] + n, a) - n, e[0] = Math.max(e[0], 0), e[1] = Math.max(e[1], 0);
}
function Qa(e, t, n, r, i) {
	e = t.scale.parse(e);
	var a = t.scale.getLabel({ value: e }, { precision: i.precision }), o = i.formatter;
	if (o) {
		var s = {
			value: iW(t, { value: e }),
			axisDimension: t.dim,
			axisIndex: t.index,
			seriesData: []
		};
		R(r, function(e) {
			var t = n.getSeriesByIndex(e.seriesIndex), r = e.dataIndexInside, i = t && t.getDataParams(r);
			i && s.seriesData.push(i);
		}), H(o) ? a = o.replace("{value}", a) : V(o) && (a = o(s));
	}
	return a;
}
function $a(e, t, n) {
	var r = pi();
	return vi(r, r, n.rotation), _i(r, r, n.position), Sx([e.dataToCoord(t), (n.labelOffset || 0) + (n.labelDirection || 1) * (n.labelMargin || 0)], r);
}
var Do = t((() => {
	q(), r7(), wd(), ew(), mW(), uQ(), x7(), nq(), X();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/axisPointer/CartesianAxisPointer.js
function Oo(e, t) {
	var n = {};
	return n[t.dim + "AxisIndex"] = t.index, e.getCartesian(n);
}
function ko(e) {
	return e.dim === "x" ? 0 : 1;
}
var Ao, jo, Mo = t((() => {
	M(), Ya(), Do(), pQ(), X(), Ao = function(e) {
		j(t, e);
		function t() {
			return e !== null && e.apply(this, arguments) || this;
		}
		return t.prototype.makeElOption = function(e, t, n, r, i) {
			var a = n.axis, o = a.grid, s = r.get("type"), c = a.getGlobalExtent(), l = Oo(o, a).getOtherAxis(a).getGlobalExtent(), u = a.toGlobalCoord(a.dataToCoord(t, !0));
			if (s && s !== "none") {
				var d = function(e) {
					var t = e.get("type"), n = e.getModel(t + "Style"), r;
					return t === "line" ? (r = n.getLineStyle(), r.fill = null) : t === "shadow" && (r = n.getAreaStyle(), r.stroke = null), r;
				}(r), f = jo[s](a, u, c, l, r.get("seriesDataIndices"), r.ecModel);
				f.style = d, e.graphicKey = f.type, e.pointer = f;
			}
			(function(e, t, n, r, i, a) {
				var o = aQ.innerTextLayout(n.rotation, 0, n.labelDirection);
				n.labelMargin = i.get(["label", "margin"]), Xa(t, r, i, a, {
					position: $a(r.axis, e, n),
					align: o.textAlign,
					verticalAlign: o.textVerticalAlign
				});
			})(t, e, dQ(o.getRect(), n), n, r, i);
		}, t.prototype.getHandleTransform = function(e, t, n) {
			var r = dQ(t.axis.grid.getRect(), t, { labelInside: !1 });
			r.labelMargin = n.get(["handle", "margin"]);
			var i = $a(t.axis, e, r);
			return {
				x: i[0],
				y: i[1],
				rotation: r.rotation + (r.labelDirection < 0 ? Math.PI : 0)
			};
		}, t.prototype.updateHandleTransform = function(e, t, n, r) {
			var i = n.axis, a = i.grid, o = i.getGlobalExtent(!0), s = Oo(a, i).getOtherAxis(i).getGlobalExtent(), c = i.dim === "x" ? 0 : 1, l = [e.x, e.y];
			l[c] += t[c], l[c] = vp(o[1], l[c]), l[c] = yp(o[0], l[c]);
			var u = (s[1] + s[0]) / 2, d = [u, u];
			return d[c] = l[c], {
				x: l[0],
				y: l[1],
				rotation: e.rotation,
				cursorPoint: d,
				tooltipOption: [{ verticalAlign: "middle" }, { align: "center" }][c]
			};
		}, t;
	}(Ja), jo = {
		line: function(e, t, n, r) {
			return {
				type: "Line",
				subPixelOptimize: !0,
				shape: function(e, t, n) {
					return n = n || 0, {
						x1: e[n],
						y1: e[1 - n],
						x2: t[n],
						y2: t[1 - n]
					};
				}([t, r[0]], [t, r[1]], ko(e))
			};
		},
		shadow: function(e, t, n, r, i, a) {
			var o = function(e, t, n) {
				return EK(e, {
					fromStat: { sers: z(t, function(e) {
						return n.getSeriesByIndex(e.seriesIndex);
					}) },
					min: 1
				}).w;
			}(e, i, a), s = r[1] - r[0], c = function(e, t, n) {
				return [yp(vp(t[0], t[1]), e - n / 2), vp(e + n / 2, yp(t[0], t[1]))];
			}(t, n, o), l = c[0], u = c[1];
			return {
				type: "Rect",
				shape: function(e, t, n) {
					return n = n || 0, {
						x: e[n],
						y: e[1 - n],
						width: t[n],
						height: t[1 - n]
					};
				}([l, r[0]], [u - l, s], ko(e))
			};
		}
	};
})), No, Po = t((() => {
	M(), Ew(), rT(), No = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n;
		}
		return t.type = "axisPointer", t.defaultOption = {
			show: "auto",
			z: 50,
			type: "line",
			snap: !1,
			triggerTooltip: !0,
			triggerEmphasis: !0,
			value: null,
			status: null,
			link: [],
			animation: null,
			animationDurationUpdate: 200,
			lineStyle: {
				color: Q.color.border,
				width: 1,
				type: "dashed"
			},
			shadowStyle: { color: Q.color.shadowTint },
			label: {
				show: !0,
				formatter: null,
				precision: "auto",
				margin: 3,
				color: Q.color.neutral00,
				padding: [
					5,
					7,
					5,
					7
				],
				backgroundColor: Q.color.accent60,
				borderColor: null,
				borderWidth: 0,
				borderRadius: 3
			},
			handle: {
				show: !1,
				icon: "M10.7,11.9v-1.3H9.3v1.3c-4.9,0.3-8.8,4.4-8.8,9.4c0,5,3.9,9.1,8.8,9.4h1.3c4.9-0.3,8.8-4.4,8.8-9.4C19.5,16.3,15.6,12.2,10.7,11.9z M13.3,24.4H6.7v-1.2h6.6z M13.3,22H6.7v-1.2h6.6z M13.3,19.6H6.7v-1.2h6.6z",
				size: 45,
				margin: 50,
				color: Q.color.accent40,
				throttle: 40
			}
		}, t;
	}(Tw);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/axisPointer/globalListener.js
function Fo(e, t, n) {
	if (!N.node) {
		var r = t.getZr();
		Vo(r).records || (Vo(r).records = {}), Io(r, t);
		var i = Vo(r).records[e] || (Vo(r).records[e] = {});
		i.handler = n;
	}
}
function Io(e, t) {
	if (Vo(e).initialized) return;
	Vo(e).initialized = !0, n("click", rt(Ro, "click")), n("mousemove", rt(Ro, "mousemove")), n("mousewheel", rt(Ro, "mousewheel")), n("globalout", Lo);
	function n(n, r) {
		e.on(n, function(n) {
			var i = zo(t);
			Ho(Vo(e).records, function(e) {
				e && r(e, n, i.dispatchAction);
			}), function(e, t) {
				var n = e.showTip.length, r = e.hideTip.length, i;
				n ? i = e.showTip[n - 1] : r && (i = e.hideTip[r - 1]), i && (i.dispatchAction = null, t.dispatchAction(i));
			}(i.pendings, t);
		});
	}
}
function Lo(e, t, n) {
	e.handler("leave", null, n);
}
function Ro(e, t, n, r) {
	t.handler(e, n, r);
}
function zo(e) {
	var t = {
		showTip: [],
		hideTip: []
	}, n = function(r) {
		var i = t[r.type];
		i ? i.push(r) : (r.dispatchAction = n, e.dispatchAction(r));
	};
	return {
		dispatchAction: n,
		pendings: t
	};
}
function Bo(e, t) {
	if (!N.node) {
		var n = t.getZr();
		(Vo(n).records || {})[e] && (Vo(n).records[e] = null);
	}
}
var Vo, Ho, Uo = t((() => {
	q(), ce(), Z(), Vo = rh(), Ho = R;
})), Wo, Go = t((() => {
	M(), Uo(), _j(), Wo = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n;
		}
		return t.prototype.render = function(e, t, n) {
			var r = t.getComponent("tooltip"), i = e.get("triggerOn") || r && r.get("triggerOn") || "mousemove|click|mousewheel";
			Fo("axisPointer", n, function(e, t, n) {
				i !== "none" && (e === "leave" || i.indexOf(e) >= 0) && n({
					type: "updateAxisPointer",
					currTrigger: e,
					x: t && t.offsetX,
					y: t && t.offsetY
				});
			});
		}, t.prototype.remove = function(e, t) {
			Bo("axisPointer", t);
		}, t.prototype.dispose = function(e, t) {
			Bo("axisPointer", t);
		}, t.type = "axisPointer", t;
	}(gj);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/axisPointer/findPointFromSeries.js
function Ko(e, t) {
	var n = [], r = e.seriesIndex, i;
	if (r == null || !(i = t.getSeriesByIndex(r))) return { point: [] };
	var a = i.getData(), o = nh(a, e);
	if (o == null || o < 0 || B(o)) return { point: [] };
	var s = a.getItemGraphicEl(o), c = i.coordinateSystem;
	if (i.getTooltipPosition) n = i.getTooltipPosition(o) || [];
	else if (c && c.dataToPoint) {
		if (e.isStacked) {
			var l = c.getBaseAxis(), u = c.getOtherAxis(l).dim, d = l.dim, f = +(u === "x" || u === "radius"), p = a.mapDimension(d), m = [];
			m[f] = a.get(p, o), m[1 - f] = a.get(a.getCalculationInfo("stackResultDimension"), o), n = c.dataToPoint(m) || [];
		} else n = c.dataToPoint(a.getValues(z(c.dimensions, function(e) {
			return a.mapDimension(e);
		}), o)) || [];
	} else if (s) {
		var h = s.getBoundingRect().clone();
		h.applyTransform(s.transform), n = [h.x + h.width / 2, h.y + h.height / 2];
	}
	return {
		point: n,
		el: s
	};
}
var qo = t((() => {
	q(), Z();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/axisPointer/axisTrigger.js
function Jo(e, t, n) {
	var r = e.currTrigger, i = [e.x, e.y], a = e, o = e.dispatchAction || K(n.dispatchAction, n), s = t.getComponent("axisPointer").coordSysAxesInfo;
	if (s) {
		js(i) && (i = Ko({
			seriesIndex: a.seriesIndex,
			dataIndex: a.dataIndex
		}, t).point);
		var c = js(i), l = a.axesInfo, u = s.axesInfo, d = r === "leave" || js(i), f = {}, p = {}, m = {
			list: [],
			map: {}
		}, h = {
			showPointer: rt(Zo, p),
			showTooltip: rt(Qo, m)
		};
		R(s.coordSysMap, function(e, t) {
			var n = c || e.containPoint(i);
			R(s.coordSysAxesInfo[t], function(e, t) {
				var r = e.axis, a = ks(l, e);
				if (!d && n && (!l || a)) {
					var o = a && a.value;
					o == null && !c && (o = r.pointToData(i)), o != null && Yo(e, o, h, !1, f);
				}
			});
		});
		var g = {};
		return R(u, function(e, t) {
			var n = e.linkGroup;
			n && !p[t] && R(n.axesInfo, function(t, r) {
				var i = p[r];
				if (t !== e && i) {
					var a = i.value;
					n.mapper && (a = e.axis.scale.parse(n.mapper(a, As(t), As(e)))), g[e.key] = a;
				}
			});
		}), R(g, function(e, t) {
			Yo(u[t], e, h, !0, f);
		}), $o(p, u, f), Ds(m, i, e, o), Os(u, o, n), f;
	}
}
function Yo(e, t, n, r, i) {
	var a = e.axis;
	if (!a.scale.isBlank() && a.containData(t)) {
		if (!e.involveSeries) n.showPointer(e, t);
		else {
			var o = Xo(t, e), s = o.payloadBatch, c = o.snapToValue;
			s[0] && i.seriesIndex == null && L(i, s[0]), !r && e.snap && a.containData(c) && c != null && (t = c), n.showPointer(e, t, s), n.showTooltip(e, o, c);
		}
	}
}
function Xo(e, t) {
	var n = t.axis, r = n.dim, i = e, a = [], o = Number.MAX_VALUE, s = -1;
	return R(t.seriesModels, function(t, c) {
		var l = t.getData().mapDimensionsAll(r), u, d;
		if (t.getAxisTooltipData) {
			var f = t.getAxisTooltipData(l, e, n);
			d = f.dataIndices, u = f.nestestValue;
		} else {
			if (!(d = t.indicesOfNearest(r, l[0], e, n.type === "category" ? .5 : null)).length) return;
			u = t.getData().get(l[0], d[0]);
		}
		if (hp(u)) {
			var p = e - u, m = Math.abs(p);
			m <= o && ((m < o || p >= 0 && s < 0) && (o = m, s = p, i = u, a.length = 0), R(d, function(e) {
				a.push({
					seriesIndex: t.seriesIndex,
					dataIndexInside: e,
					dataIndex: t.getData().getRawIndex(e)
				});
			}));
		}
	}), {
		payloadBatch: a,
		snapToValue: i
	};
}
function Zo(e, t, n, r) {
	e[t.key] = {
		value: n,
		payloadBatch: r
	};
}
function Qo(e, t, n, r) {
	var i = n.payloadBatch, a = t.axis, o = a.model, s = t.axisPointerModel;
	if (t.triggerTooltip && i.length) {
		var c = t.coordSys.model, l = Zr(c), u = e.map[l];
		u || (u = e.map[l] = {
			coordSysId: c.id,
			coordSysIndex: c.componentIndex,
			coordSysType: c.type,
			coordSysMainType: c.mainType,
			dataByAxis: []
		}, e.list.push(u)), u.dataByAxis.push({
			axisDim: a.dim,
			axisIndex: o.componentIndex,
			axisType: o.type,
			axisId: o.id,
			value: r,
			valueLabelOpt: {
				precision: s.get(["label", "precision"]),
				formatter: s.get(["label", "formatter"])
			},
			seriesDataIndices: i.slice()
		});
	}
}
function $o(e, t, n) {
	var r = n.axesInfo = [];
	R(t, function(t, n) {
		var i = t.axisPointerModel.option, a = e[n];
		a ? (!t.useHandle && (i.status = "show"), i.value = a.value, i.seriesDataIndices = (a.payloadBatch || []).slice()) : !t.useHandle && (i.status = "hide"), i.status === "show" && r.push({
			axisDim: t.axis.dim,
			axisIndex: t.axis.model.componentIndex,
			value: i.value
		});
	});
}
function Ds(e, t, n, r) {
	if (js(t) || !e.list.length) r({ type: "hideTip" });
	else {
		var i = ((e.list[0].dataByAxis[0] || {}).seriesDataIndices || [])[0] || {};
		r({
			type: "showTip",
			escapeConnect: !0,
			x: t[0],
			y: t[1],
			tooltipOption: n.tooltipOption,
			position: n.position,
			dataIndexInside: i.dataIndexInside,
			dataIndex: i.dataIndex,
			seriesIndex: i.seriesIndex,
			dataByCoordSys: e.list
		});
	}
}
function Os(e, t, n) {
	var r = n.getZr(), i = "axisPointerLastHighlights", a = Ms(r)[i] || {}, o = Ms(r)[i] = {};
	R(e, function(e, t) {
		var n = e.axisPointerModel.option;
		n.status === "show" && e.triggerEmphasis && R(n.seriesDataIndices, function(e) {
			o[e.seriesIndex + "|" + e.dataIndex] = e;
		});
	});
	var s = [], c = [];
	function l(e) {
		return {
			seriesIndex: e.seriesIndex,
			dataIndex: e.dataIndex
		};
	}
	R(a, function(e, t) {
		!o[t] && c.push(l(e));
	}), R(o, function(e, t) {
		!a[t] && s.push(l(e));
	}), c.length && n.dispatchAction({
		type: "downplay",
		escapeConnect: !0,
		notBlur: !0,
		batch: c
	}), s.length && n.dispatchAction({
		type: "highlight",
		escapeConnect: !0,
		notBlur: !0,
		batch: s
	});
}
function ks(e, t) {
	for (var n = 0; n < (e || []).length; n++) {
		var r = e[n];
		if (t.axis.dim === r.axisDim && t.axis.model.componentIndex === r.axisIndex) return r;
	}
}
function As(e) {
	var t = e.axis.model, n = {}, r = n.axisDim = e.axis.dim;
	return n.axisIndex = n[r + "AxisIndex"] = t.componentIndex, n.axisName = n[r + "AxisName"] = t.name, n.axisId = n[r + "AxisId"] = t.id, n;
}
function js(e) {
	return !e || e[0] == null || isNaN(e[0]) || e[1] == null || isNaN(e[1]);
}
var Ms, Ns = t((() => {
	Z(), Qr(), qo(), q(), X(), Ms = rh();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/axisPointer/install.js
function Ps(e) {
	Di.registerAxisPointerClass("CartesianAxisPointer", Ao), e.registerComponentModel(No), e.registerComponentView(Wo), e.registerPreprocessor(function(e) {
		if (e) {
			e.axisPointer && e.axisPointer.length !== 0 || (e.axisPointer = {});
			var t = e.axisPointer.link;
			t && !B(t) && (e.axisPointer.link = [t]);
		}
	}), e.registerProcessor(e.PRIORITY.PROCESSOR.STATISTIC, { overallReset: function(e, t) {
		e.getComponent("axisPointer").coordSysAxesInfo = function(e, t) {
			var n = {
				axesInfo: {},
				seriesInvolved: !1,
				coordSysAxesInfo: {},
				coordSysMap: {}
			};
			return Ur(n, e, t), n.seriesInvolved && Gr(n, e), n;
		}(e, t);
	} }), e.registerAction({
		type: "updateAxisPointer",
		event: "updateAxisPointer",
		update: ":updateAxisPointer"
	}, Jo);
}
var Fs = t((() => {
	Oi(), Mo(), Po(), Go(), q(), Qr(), Ns();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/grid/install.js
function Is(e) {
	rK(Ri), rK(Ps);
}
var Ls = t((() => {
	Vi(), Fs(), oK();
}));
function Rs(e) {
	return e + "Axis";
}
function zs(e, t) {
	var n = G(), r = [], i = G();
	e.eachComponent({
		mainType: "dataZoom",
		query: t
	}, function(e) {
		i.get(e.uid) || s(e);
	});
	var a;
	do
		a = !1, e.eachComponent("dataZoom", o);
	while (a);
	function o(e) {
		!i.get(e.uid) && c(e) && (s(e), a = !0);
	}
	function s(e) {
		i.set(e.uid, !0), r.push(e), e.eachTargetAxis(function(e, t) {
			(n.get(e) || n.set(e, []))[t] = !0;
		});
	}
	function c(e) {
		var t = !1;
		return e.eachTargetAxis(function(e, r) {
			var i = n.get(e);
			i && i[r] && (t = !0);
		}), t;
	}
	return r;
}
function Bs(e) {
	var t = e.ecModel, n = {
		infoList: [],
		infoMap: G()
	};
	return e.eachTargetAxis(function(e, r) {
		var i = t.getComponent(Rs(e), r);
		if (i) {
			var a = i.getCoordSysModel();
			if (a) {
				var o = a.uid, s = n.infoMap.get(o);
				s || (s = {
					model: a,
					axisModels: []
				}, n.infoList.push(s), n.infoMap.set(o, s)), s.axisModels.push(i);
			}
		}
	}), n;
}
function Vs(e) {
	var t = Gs(uP(e));
	return t.axisProxyMap || (t.axisProxyMap = G());
}
function Hs(e) {
	if (e) return Vs(e.ecModel).get(e.uid);
}
function Us(e, t) {
	var n = t.getAxisModel().axis.__alignTo;
	return n && e.getAxisProxy(n.dim, n.model.componentIndex) ? Hs(n.model) : null;
}
var Ws, Gs, Ks, qs = t((() => {
	q(), Z(), pP(), Ws = [
		"x",
		"y",
		"radius",
		"angle",
		"single"
	], Gs = rh(), Ks = [
		"cartesian2d",
		"polar",
		"singleAxis"
	];
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/dataZoom/DataZoomModel.js
function Js(e) {
	var t = {};
	return R([
		"start",
		"end",
		"startValue",
		"endValue",
		"throttle"
	], function(n) {
		e.hasOwnProperty(n) && (t[n] = e[n]);
	}), t;
}
var Ys, Xs, Zs = t((() => {
	M(), q(), Ew(), qs(), Z(), Ys = function() {
		function e() {
			this.indexList = [], this.indexMap = [];
		}
		return e.prototype.add = function(e) {
			this.indexMap[e] || (this.indexList.push(e), this.indexMap[e] = !0);
		}, e;
	}(), Xs = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n._autoThrottle = !0, n._noTarget = !0, n._rangePropMode = ["percent", "percent"], n;
		}
		return t.prototype.init = function(e, t, n) {
			var r = Js(e);
			this.settledOption = r, this.mergeDefaultAndTheme(e, n), this._doInit(r);
		}, t.prototype.mergeOption = function(e) {
			var t = Js(e);
			ve(this.option, e, !0), ve(this.settledOption, t, !0), this._doInit(t);
		}, t.prototype._doInit = function(e) {
			var t = this.option;
			this._setDefaultThrottle(e), this._updateRangeUse(e);
			var n = this.settledOption;
			R([["start", "startValue"], ["end", "endValue"]], function(e, r) {
				this._rangePropMode[r] === "value" && (t[e[0]] = n[e[0]] = null);
			}, this), this._resetTarget();
		}, t.prototype._resetTarget = function() {
			var e = this.get("orient", !0), t = this._targetAxisInfoMap = G();
			this._fillSpecifiedTargetAxis(t) ? this._orient = e || this._makeAutoOrientByTargetAxis() : (this._orient = e || "horizontal", this._fillAutoTargetAxisByOrient(t, this._orient)), this._noTarget = !0, t.each(function(e) {
				e.indexList.length && (this._noTarget = !1);
			}, this);
		}, t.prototype._fillSpecifiedTargetAxis = function(e) {
			var t = !1;
			return R(Ws, function(n) {
				var r = this.getReferringComponents(Rs(n), rg);
				if (r.specified) {
					t = !0;
					var i = new Ys();
					R(r.models, function(e) {
						i.add(e.componentIndex);
					}), e.set(n, i);
				}
			}, this), t;
		}, t.prototype._fillAutoTargetAxisByOrient = function(e, t) {
			var n = this.ecModel, r = !0;
			if (r) {
				var i = t === "vertical" ? "y" : "x", a = n.findComponents({ mainType: i + "Axis" });
				o(a, i);
			}
			if (r) {
				var a = n.findComponents({
					mainType: "singleAxis",
					filter: function(e) {
						return e.get("orient", !0) === t;
					}
				});
				o(a, "single");
			}
			function o(t, n) {
				var i = t[0];
				if (i) {
					var a = new Ys();
					if (a.add(i.componentIndex), e.set(n, a), r = !1, n === "x" || n === "y") {
						var o = i.getReferringComponents("grid", ng).models[0];
						o && R(t, function(e) {
							i.componentIndex !== e.componentIndex && o === e.getReferringComponents("grid", ng).models[0] && a.add(e.componentIndex);
						});
					}
				}
			}
			r && R(Ws, function(t) {
				if (r) {
					var i = n.findComponents({
						mainType: Rs(t),
						filter: function(e) {
							return e.get("type", !0) === "category";
						}
					});
					if (i[0]) {
						var a = new Ys();
						a.add(i[0].componentIndex), e.set(t, a), r = !1;
					}
				}
			}, this);
		}, t.prototype._makeAutoOrientByTargetAxis = function() {
			var e;
			return this.eachTargetAxis(function(t) {
				!e && (e = t);
			}, this), e === "y" ? "vertical" : "horizontal";
		}, t.prototype._setDefaultThrottle = function(e) {
			if (e.hasOwnProperty("throttle") && (this._autoThrottle = !1), this._autoThrottle) {
				var t = this.ecModel.option;
				this.option.throttle = t.animation && t.animationDurationUpdate > 0 ? 100 : 20;
			}
		}, t.prototype._updateRangeUse = function(e) {
			var t = this._rangePropMode, n = this.get("rangeMode");
			R([["start", "startValue"], ["end", "endValue"]], function(r, i) {
				var a = e[r[0]] != null, o = e[r[1]] != null;
				a && !o ? t[i] = "percent" : !a && o ? t[i] = "value" : n ? t[i] = n[i] : a && (t[i] = "percent");
			});
		}, t.prototype.noTarget = function() {
			return this._noTarget;
		}, t.prototype.getFirstTargetAxisModel = function() {
			var e;
			return this.eachTargetAxis(function(t, n) {
				e ?? (e = this.ecModel.getComponent(Rs(t), n));
			}, this), e;
		}, t.prototype.eachTargetAxis = function(e, t) {
			this._targetAxisInfoMap.each(function(n, r) {
				R(n.indexList, function(n) {
					e.call(t, r, n);
				});
			});
		}, t.prototype.getAxisProxy = function(e, t) {
			return Hs(this.getAxisModel(e, t));
		}, t.prototype.getAxisModel = function(e, t) {
			var n = this._targetAxisInfoMap.get(e);
			if (n && n.indexMap[t]) return this.ecModel.getComponent(Rs(e), t);
		}, t.prototype.setRawRange = function(e) {
			var t = this.option, n = this.settledOption;
			R([["start", "startValue"], ["end", "endValue"]], function(r) {
				(e[r[0]] != null || e[r[1]] != null) && (t[r[0]] = n[r[0]] = e[r[0]], t[r[1]] = n[r[1]] = e[r[1]]);
			}, this), this._updateRangeUse(e);
		}, t.prototype.setCalculatedRange = function(e) {
			var t = this.option;
			R([
				"start",
				"startValue",
				"end",
				"endValue"
			], function(n) {
				t[n] = e[n];
			});
		}, t.prototype.getPercentRange = function() {
			var e = this.findRepresentativeAxisProxy();
			if (e) return e.getWindow().percent;
		}, t.prototype.getValueRange = function(e, t) {
			if (e == null && t == null) {
				var n = this.findRepresentativeAxisProxy();
				if (n) return n.getWindow().value;
			} else return this.getAxisProxy(e, t).getWindow().value;
		}, t.prototype.findRepresentativeAxisProxy = function(e) {
			if (e) return Hs(e);
			for (var t, n = this._targetAxisInfoMap.keys(), r = 0; r < n.length; r++) for (var i = n[r], a = this._targetAxisInfoMap.get(i), o = 0; o < a.indexList.length; o++) {
				var s = this.getAxisProxy(i, a.indexList[o]);
				if (s.hostedBy(this)) return s;
				t || (t = s);
			}
			return t;
		}, t.prototype.getRangePropMode = function() {
			return this._rangePropMode.slice();
		}, t.prototype.getOrient = function() {
			return this._orient;
		}, t.type = "dataZoom", t.dependencies = [
			"xAxis",
			"yAxis",
			"radiusAxis",
			"angleAxis",
			"singleAxis",
			"series",
			"toolbox"
		], t.defaultOption = {
			z: 4,
			filterMode: "filter",
			start: 0,
			end: 100
		}, t;
	}(Tw);
})), Qs, $s = t((() => {
	M(), _j(), Qs = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n;
		}
		return t.prototype.render = function(e, t, n, r) {
			this.dataZoomModel = e, this.ecModel = t, this.api = n;
		}, t.type = "dataZoom", t;
	}(gj);
})), Dc, Oc = t((() => {
	q(), X(), La(), qs(), Z(), TH(), SG(), Dc = function() {
		function e(e, t, n, r) {
			this._dimName = e, this._axisIndex = t, this.ecModel = r, this._dataZoomModel = n;
		}
		return e.prototype.hostedBy = function(e) {
			return this._dataZoomModel === e;
		}, e.prototype.getWindow = function() {
			return I(this._window);
		}, e.prototype.getTargetSeriesModels = function() {
			var e = [];
			return this.ecModel.eachSeries(function(t) {
				if (function(e) {
					var t = e.get("coordinateSystem");
					return xe(Ks, t) >= 0;
				}(t)) {
					var n = Rs(this._dimName), r = t.getReferringComponents(n, ng).models[0];
					r && this._axisIndex === r.componentIndex && e.push(t);
				}
			}, this), e;
		}, e.prototype.getAxisModel = function() {
			return this.ecModel.getComponent(this._dimName + "Axis", this._axisIndex);
		}, e.prototype.getMinMaxSpan = function() {
			return I(this._minMaxSpan);
		}, e.prototype.calculateDataWindow = function(e) {
			var t = this._extent, n = this.getAxisModel().axis, r = n.scale, i = this._dataZoomModel.getRangePropMode(), a = [0, 100], o = [], s = [], c, l = [!1, !1];
			R(["start", "end"], function(n, u) {
				var d = e[n], f = e[n + "Value"];
				i[u] === "percent" ? (d ?? (d = a[u]), f = Cf(d, a, t), l[u] = !0) : (c = !0, f == null ? f = t[u] : (f = r.parse(f), r.sanitize && (f = r.sanitize(f, t))), d = Cf(f, t, a)), s[u] = f == null || isNaN(f) ? t[u] : f, o[u] = d == null || isNaN(d) ? a[u] : d;
			}), ep(s), ep(o);
			var u = this._minMaxSpan;
			c ? d(s, o, t, a, !1) : d(o, s, a, t, !0);
			function d(e, t, n, r, i) {
				var a = i ? "Span" : "ValueSpan";
				Pa(0, e, n, "all", u["min" + a], u["max" + a]);
				for (var o = 0; o < 2; o++) t[o] = Cf(e[o], n, r, !0), i && (t[o] = t[o], l[o] = !0);
				_h(t);
			}
			var f = _H(r) || hH(r), p = n.getExtent(), m = bp(p[1] - p[0]), h = f ? 0 : np(s, m, .5);
			R([[0, Cp], [1, Sp]], function(e) {
				var n = e[0], r = e[1];
				l[n] && isFinite(h) && (s[n] = Ef(s[n], h), s[n] = vp(t[1], yp(t[0], s[n])), o[n] === a[n] && (s[n] = t[n], f && (s[n] = r(s[n]))));
			}), _h(s);
			var g = [Cf(s[0], t, a, !0), Cf(s[1], t, a, !0)];
			return _h(g), {
				value: s,
				percent: o,
				percentInverted: g,
				valuePrecision: h
			};
		}, e.prototype.reset = function(e, t) {
			if (this.hostedBy(e)) {
				var n = this.getAxisModel().axis;
				fG(n, 2);
				var r = n.scale.rawExtentInfo;
				this._extent = r.makeNoZoom(), this._updateMinMaxSpan();
				var i = e.settledOption;
				t && (i = be({
					start: t[0],
					end: t[1]
				}, i));
				var a = this._window = this.calculateDataWindow(i), o = a.percent, s = a.value;
				o[0] !== 0 && r.setZoomMM(0, s[0]), o[1] !== 100 && r.setZoomMM(1, s[1]);
			}
		}, e.prototype.filterData = function(e, t) {
			if (this.hostedBy(e)) {
				var n = this._dimName, r = this.getTargetSeriesModels(), i = e.get("filterMode"), a = this._window.value;
				i !== "none" && R(r, function(e) {
					var t = e.getData(), r = t.mapDimensionsAll(n);
					if (r.length) {
						if (i === "weakFilter") {
							var o = t.getStore(), s = z(r, function(e) {
								return t.getDimensionIndex(e);
							}, t);
							t.filterSelf(function(e) {
								for (var t, n, i, c = 0; c < r.length; c++) {
									var l = o.get(s[c], e), u = !isNaN(l), d = l < a[0], f = l > a[1];
									if (u && !d && !f) return !0;
									u && (i = !0), d && (t = !0), f && (n = !0);
								}
								return i && t && n;
							});
						} else R(r, function(n) {
							if (i === "empty") e.setData(t = t.map(n, function(e) {
								return e >= a[0] && e <= a[1] ? e : NaN;
							}));
							else {
								var r = {};
								r[n] = a, t.selectRange(r);
							}
						});
						R(r, function(e) {
							t.setApproximateExtent(a, e);
						});
					}
				});
			}
		}, e.prototype._updateMinMaxSpan = function() {
			var e = this._minMaxSpan = {}, t = this._dataZoomModel, n = this._extent;
			R(["min", "max"], function(r) {
				var i = t.get(r + "Span"), a = t.get(r + "ValueSpan");
				a != null && (a = this.getAxisModel().axis.scale.parse(a)), a == null ? i != null && (a = Cf(i, [0, 100], n, !0) - n[0]) : i = Cf(n[0] + a, n, [0, 100], !0), e[r + "Span"] = i, e[r + "ValueSpan"] = a;
			}, this);
		}, e;
	}();
})), kc, Ac = t((() => {
	q(), qs(), Oc(), kc = {
		dirtyOnOverallProgress: !0,
		getTargetSeries: function(e) {
			var t = [];
			(function(t) {
				e.eachComponent("dataZoom", function(n) {
					n.eachTargetAxis(function(r, i) {
						t(r, i, e.getComponent(Rs(r), i), n);
					});
				});
			})(function(n, r, i, a) {
				if (!Hs(i)) {
					var o = new Dc(n, r, a, e);
					t.push(o), function(e, t) {
						Vs(e.ecModel).set(e.uid, t);
					}(i, o);
				}
			});
			var n = G();
			return R(t, function(e) {
				R(e.getTargetSeriesModels(), function(e) {
					n.set(e.uid, e);
				});
			}), n;
		},
		overallReset: function(e, t) {
			e.eachComponent("dataZoom", function(e) {
				var n = [];
				e.eachTargetAxis(function(t, r) {
					var i = e.getAxisProxy(t, r), a = Us(e, i);
					a ? n.push([i, a]) : i.reset(e, null);
				}), R(n, function(t) {
					t[0].reset(e, t[1].getWindow().percentInverted);
				}), e.eachTargetAxis(function(n, r) {
					e.getAxisProxy(n, r).filterData(e, t);
				});
			}), e.eachComponent("dataZoom", function(e) {
				var t = e.findRepresentativeAxisProxy();
				if (t) {
					var n = t.getWindow(), r = n.percent, i = n.value;
					e.setCalculatedRange({
						start: r[0],
						end: r[1],
						startValue: i[0],
						endValue: i[1]
					});
				}
			});
		}
	};
})), jc = t((() => {
	qs(), q();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/dataZoom/installCommon.js
function Mc(e) {
	Nc(e, function() {
		e.registerProcessor(e.PRIORITY.PROCESSOR.FILTER, kc), e.registerAction("dataZoom", function(e, t) {
			R(zs(t, e), function(t) {
				t.setRawRange({
					start: e.start,
					end: e.end,
					startValue: e.startValue,
					endValue: e.endValue
				});
			});
		}), e.registerSubTypeDefaulter("dataZoom", function() {
			return "slider";
		});
	});
}
var Nc, Pc = t((() => {
	Ac(), jc(), Z(), Nc = vh();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/helper/listComponent.js
function Fc(e, t) {
	var n = wC(t.get("padding")), r = t.getItemStyle(["color", "opacity"]);
	return r.fill = t.get("backgroundColor"), new ty({
		shape: {
			x: e.x - n[3],
			y: e.y - n[0],
			width: e.width + n[1] + n[3],
			height: e.height + n[0] + n[2],
			r: t.get("borderRadius")
		},
		style: r,
		silent: !0,
		z2: -1
	});
}
var Ic = t((() => {
	ew(), r7();
})), Lc, Rc = t((() => {
	M(), Ew(), rT(), Lc = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n;
		}
		return t.type = "tooltip", t.dependencies = ["axisPointer"], t.defaultOption = {
			z: 60,
			show: !0,
			showContent: !0,
			trigger: "item",
			triggerOn: "mousemove|click|mousewheel",
			alwaysShowContent: !1,
			renderMode: "auto",
			confine: null,
			showDelay: 0,
			hideDelay: 100,
			transitionDuration: .4,
			displayTransition: !0,
			enterable: !1,
			backgroundColor: Q.color.neutral00,
			shadowBlur: 10,
			shadowColor: "rgba(0, 0, 0, .2)",
			shadowOffsetX: 1,
			shadowOffsetY: 2,
			borderRadius: 4,
			borderWidth: 1,
			defaultBorderColor: Q.color.border,
			padding: null,
			extraCssText: "",
			axisPointer: {
				type: "line",
				axis: "auto",
				animation: "auto",
				animationDurationUpdate: 200,
				animationEasingUpdate: "exponentialOut",
				crossStyle: {
					color: Q.color.borderShade,
					width: 1,
					type: "dashed",
					textStyle: {}
				}
			},
			textStyle: {
				color: Q.color.tertiary,
				fontSize: 14
			}
		}, t;
	}(Tw);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/tooltip/helper.js
function zc(e) {
	var t = e.get("confine");
	return t == null ? e.get("renderMode") === "richText" : !!t;
}
function Bc(e) {
	if (N.domSupported) {
		for (var t = document.documentElement.style, n = 0, r = e.length; n < r; n++) if (e[n] in t) return e[n];
	}
}
function Vc(e, t) {
	if (!e) return t;
	t = vC(t, !0);
	var n = e.indexOf(t);
	return (e = n === -1 ? t : "-" + e.slice(0, n) + "-" + t).toLowerCase();
}
var Hc, Uc, Wc = t((() => {
	ew(), ce(), Hc = Bc([
		"transform",
		"webkitTransform",
		"OTransform",
		"MozTransform",
		"msTransform"
	]), Uc = Bc([
		"webkitTransition",
		"transition",
		"OTransition",
		"MozTransition",
		"msTransition"
	]);
}));
function Gc(e, t, n) {
	if (!H(n) || n === "inside") return "";
	var r = e.get("backgroundColor"), i = e.get("borderWidth");
	t = SC(t);
	var a = function(e) {
		return e = e === "left" ? "right" : e === "right" ? "left" : e === "top" ? "bottom" : "top";
	}(n), o = Math.max(Math.round(i) * 1.5, 6), s = "", c = Qc + ":", l;
	xe(["left", "right"], a) > -1 ? (s += "top:50%", c += "translateY(-50%) rotate(" + (l = a === "left" ? -225 : -45) + "deg)") : (s += "left:50%", c += "translateX(-50%) rotate(" + (l = a === "top" ? 225 : 45) + "deg)");
	var u = l * Math.PI / 180, d = o + i, f = d * Math.abs(Math.cos(u)) + d * Math.abs(Math.sin(u)), p = Math.round(((f - Math.SQRT2 * i) / 2 + Math.SQRT2 * i - (f - d) / 2) * 100) / 100;
	s += ";" + a + ":-" + p + "px";
	var m = t + " solid " + i + "px;";
	return "<div style=\"" + [
		"position:absolute;width:" + o + "px;height:" + o + "px;z-index:-1;",
		s + ";" + c + ";",
		"border-bottom:" + m,
		"border-right:" + m,
		"background-color:" + r + ";"
	].join("") + "\"></div>";
}
function Kc(e, t, n) {
	var r = "cubic-bezier(0.23,1,0.32,1)", i = "", a = "";
	return n && (i = " " + e / 2 + "s " + r, a = "opacity" + i + ",visibility" + i), t || (i = " " + e + "s " + r, a += (a.length ? "," : "") + (N.transformSupported ? "" + Qc + i : ",left" + i + ",top" + i)), Zc + ":" + a;
}
function qc(e, t, n) {
	var r = e.toFixed(0) + "px", i = t.toFixed(0) + "px";
	if (!N.transformSupported) return n ? "top:" + i + ";left:" + r + ";" : [["top", i], ["left", r]];
	var a = N.transform3dSupported, o = "translate" + (a ? "3d" : "") + "(" + r + "," + i + (a ? ",0" : "") + ")";
	return n ? "top:0;left:0;" + Qc + ":" + o + ";" : [
		["top", 0],
		["left", 0],
		[Hc, o]
	];
}
function Jc(e) {
	var t = [], n = e.get("fontSize"), r = e.getTextColor();
	r && t.push("color:" + r), t.push("font:" + e.getFont());
	var i = W(e.get("lineHeight"), Math.round(n * 3 / 2));
	n && t.push("line-height:" + i + "px");
	var a = e.get("textShadowColor"), o = e.get("textShadowBlur") || 0, s = e.get("textShadowOffsetX") || 0, c = e.get("textShadowOffsetY") || 0;
	return a && o && t.push("text-shadow:" + s + "px " + c + "px " + o + "px " + a), R(["decoration", "align"], function(n) {
		var r = e.get(n);
		r && t.push("text-" + n + ":" + r);
	}), t.join(";");
}
function Yc(e, t, n, r) {
	var i = [], a = e.get("transitionDuration"), o = e.get("backgroundColor"), s = e.get("shadowBlur"), c = e.get("shadowColor"), l = e.get("shadowOffsetX"), u = e.get("shadowOffsetY"), d = e.getModel("textStyle"), f = SA(e, "html"), p = l + "px " + u + "px " + s + "px " + c;
	return i.push("box-shadow:" + p), t && a > 0 && i.push(Kc(a, n, r)), o && i.push("background-color:" + o), R([
		"width",
		"color",
		"radius"
	], function(t) {
		var n = "border-" + t, r = vC(n), a = e.get(r);
		a != null && i.push(n + ":" + a + (t === "color" ? "" : "px"));
	}), i.push(Jc(d)), f != null && i.push("padding:" + wC(f).join("px ") + "px"), i.join(";") + ";";
}
function Xc(e, t, n, r, i) {
	var a = t && t.painter;
	if (n) {
		var o = a && a.getViewportRoot();
		o && function(e, t, n, r, i) {
			return mr(br, t, r, i, !0) && mr(e, n, br[0], br[1]);
		}(e, o, n, r, i);
	} else {
		e[0] = r, e[1] = i;
		var s = a && a.getViewportRootOffset();
		s && (e[0] += s.offsetLeft, e[1] += s.offsetTop);
	}
	e[2] = e[0] / t.getWidth(), e[3] = e[1] / t.getHeight();
}
var Zc, Qc, $c, Dl, Ol = t((() => {
	q(), ci(), Cr(), ce(), ew(), Wc(), ej(), Zc = Vc(Uc, "transition"), Qc = Vc(Hc, "transform"), $c = "position:absolute;display:block;border-style:solid;white-space:nowrap;z-index:9999999;" + (N.transform3dSupported ? "will-change:transform;" : ""), Dl = function() {
		function e(e, t) {
			if (this._show = !1, this._styleCoord = [
				0,
				0,
				0,
				0
			], this._enterable = !0, this._alwaysShowContent = !1, this._firstShow = !0, this._longHide = !0, N.wxa) return null;
			var n = document.createElement("div");
			n.domBelongToZr = !0, this.el = n;
			var r = this._zr = e.getZr(), i = t.appendTo, a = i && (H(i) ? document.querySelector(i) : ct(i) ? i : V(i) && i(e.getDom()));
			Xc(this._styleCoord, r, a, e.getWidth() / 2, e.getHeight() / 2), (a || e.getDom()).appendChild(n), this._api = e, this._container = a;
			var o = this;
			n.onmouseenter = function() {
				o._enterable && (clearTimeout(o._hideTimeout), o._show = !0), o._inContent = !0;
			}, n.onmousemove = function(e) {
				if (e = e || window.event, !o._enterable) {
					var t = r.handler;
					ei(r.painter.getViewportRoot(), e, !0), t.dispatch("mousemove", e);
				}
			}, n.onmouseleave = function() {
				o._inContent = !1, o._enterable && o._show && o.hideLater(o._hideDelay);
			};
		}
		return e.prototype.update = function(e) {
			if (!this._container) {
				var t = this._api.getDom(), n = function(e, t) {
					var n = e.currentStyle || document.defaultView && document.defaultView.getComputedStyle(e);
					return n ? n[t] : null;
				}(t, "position"), r = t.style;
				r.position !== "absolute" && n !== "absolute" && (r.position = "relative");
			}
			var i = e.get("alwaysShowContent");
			i && this._moveIfResized(), this._alwaysShowContent = i, this._enableDisplayTransition = e.get("displayTransition") && e.get("transitionDuration") > 0, this.el.className = e.get("className") || "";
		}, e.prototype.show = function(e, t) {
			clearTimeout(this._hideTimeout), clearTimeout(this._longHideTimeout);
			var n = this.el, r = n.style, i = this._styleCoord;
			n.innerHTML ? r.cssText = $c + Yc(e, !this._firstShow, this._longHide, this._enableDisplayTransition) + qc(i[0], i[1], !0) + ("border-color:" + SC(t) + ";") + (e.get("extraCssText") || "") + ";pointer-events:" + (this._enterable ? "auto" : "none") : r.display = "none", this._show = !0, this._firstShow = !1, this._longHide = !1;
		}, e.prototype.setContent = function(e, t, n, r, i) {
			var a = this.el;
			if (e == null) a.innerHTML = "";
			else {
				var o = "";
				if (H(i) && n.get("trigger") === "item" && !zc(n) && (o = Gc(n, r, i)), H(e)) a.innerHTML = e + o;
				else if (e) {
					a.innerHTML = "", B(e) || (e = [e]);
					for (var s = 0; s < e.length; s++) ct(e[s]) && e[s].parentNode !== a && a.appendChild(e[s]);
					if (o && a.childNodes.length) {
						var c = document.createElement("div");
						c.innerHTML = o, a.appendChild(c);
					}
				}
			}
		}, e.prototype.setEnterable = function(e) {
			this._enterable = e;
		}, e.prototype.getSize = function() {
			var e = this.el;
			return e ? [e.offsetWidth, e.offsetHeight] : [0, 0];
		}, e.prototype.moveTo = function(e, t) {
			if (this.el) {
				var n = this._styleCoord;
				if (Xc(n, this._zr, this._container, e, t), n[0] != null && n[1] != null) {
					var r = this.el.style;
					R(qc(n[0], n[1]), function(e) {
						r[e[0]] = e[1];
					});
				}
			}
		}, e.prototype._moveIfResized = function() {
			var e = this._styleCoord[2], t = this._styleCoord[3];
			this.moveTo(e * this._zr.getWidth(), t * this._zr.getHeight());
		}, e.prototype.hide = function() {
			var e = this, t = this.el.style;
			this._enableDisplayTransition ? (t.visibility = "hidden", t.opacity = "0") : t.display = "none", N.transform3dSupported && (t.willChange = ""), this._show = !1, this._longHideTimeout = setTimeout(function() {
				return e._longHide = !0;
			}, 500);
		}, e.prototype.hideLater = function(e) {
			this._show && !(this._inContent && this._enterable) && !this._alwaysShowContent && (e ? (this._hideDelay = e, this._show = !1, this._hideTimeout = setTimeout(K(this.hide, this), e)) : this.hide());
		}, e.prototype.isShow = function() {
			return this._show;
		}, e.prototype.dispose = function() {
			clearTimeout(this._hideTimeout), clearTimeout(this._longHideTimeout);
			var e = this._zr;
			pr(e && e.painter && e.painter.getViewportRoot(), this._container);
			var t = this.el;
			if (t) {
				t.onmouseenter = t.onmousemove = t.onmouseleave = null;
				var n = t.parentNode;
				n && n.removeChild(t);
			}
			this.el = this._container = null;
		}, e;
	}();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/tooltip/TooltipRichContent.js
function kl(e) {
	return Math.max(0, e);
}
function Al(e) {
	var t = kl(e.shadowBlur || 0), n = kl(e.shadowOffsetX || 0), r = kl(e.shadowOffsetY || 0);
	return {
		left: kl(t - n),
		right: kl(t + n),
		top: kl(t - r),
		bottom: kl(t + r)
	};
}
function jl(e, t, n, r) {
	e[0] = n, e[1] = r, e[2] = e[0] / t.getWidth(), e[3] = e[1] / t.getHeight();
}
var Ml, Nl = t((() => {
	q(), yy(), ej(), dm(), Ml = function() {
		function e(e) {
			this._show = !1, this._styleCoord = [
				0,
				0,
				0,
				0
			], this._alwaysShowContent = !1, this._enterable = !0, this._zr = e.getZr(), jl(this._styleCoord, this._zr, e.getWidth() / 2, e.getHeight() / 2);
		}
		return e.prototype.update = function(e) {
			var t = e.get("alwaysShowContent");
			t && this._moveIfResized(), this._alwaysShowContent = t;
		}, e.prototype.show = function() {
			this._hideTimeout && clearTimeout(this._hideTimeout), this.el.show(), this._show = !0;
		}, e.prototype.setContent = function(e, t, n, r, i) {
			var a = this;
			U(e) && sm(""), this.el && this._zr.remove(this.el);
			var o = n.getModel("textStyle");
			this.el = new hy({
				style: {
					rich: t.richTextStyles,
					text: e,
					lineHeight: 22,
					borderWidth: 1,
					borderColor: r,
					textShadowColor: o.get("textShadowColor"),
					fill: n.get(["textStyle", "color"]),
					padding: SA(n, "richText"),
					verticalAlign: "top",
					align: "left"
				},
				z: n.get("z")
			}), R([
				"backgroundColor",
				"borderRadius",
				"shadowColor",
				"shadowBlur",
				"shadowOffsetX",
				"shadowOffsetY"
			], function(e) {
				a.el.style[e] = n.get(e);
			}), R([
				"textShadowBlur",
				"textShadowOffsetX",
				"textShadowOffsetY"
			], function(e) {
				a.el.style[e] = o.get(e) || 0;
			}), this._zr.add(this.el);
			var s = this;
			this.el.on("mouseover", function() {
				s._enterable && (clearTimeout(s._hideTimeout), s._show = !0), s._inContent = !0;
			}), this.el.on("mouseout", function() {
				s._enterable && s._show && s.hideLater(s._hideDelay), s._inContent = !1;
			});
		}, e.prototype.setEnterable = function(e) {
			this._enterable = e;
		}, e.prototype.getSize = function() {
			var e = this.el, t = this.el.getBoundingRect(), n = Al(e.style);
			return [t.width + n.left + n.right, t.height + n.top + n.bottom];
		}, e.prototype.moveTo = function(e, t) {
			var n = this.el;
			if (n) {
				var r = this._styleCoord;
				jl(r, this._zr, e, t), e = r[0], t = r[1];
				var i = n.style, a = kl(i.borderWidth || 0), o = Al(i);
				n.x = e + a + o.left, n.y = t + a + o.top, n.markRedraw();
			}
		}, e.prototype._moveIfResized = function() {
			var e = this._styleCoord[2], t = this._styleCoord[3];
			this.moveTo(e * this._zr.getWidth(), t * this._zr.getHeight());
		}, e.prototype.hide = function() {
			this.el && this.el.hide(), this._show = !1;
		}, e.prototype.hideLater = function(e) {
			this._show && !(this._inContent && this._enterable) && !this._alwaysShowContent && (e ? (this._hideDelay = e, this._show = !1, this._hideTimeout = setTimeout(K(this.hide, this), e)) : this.hide());
		}, e.prototype.isShow = function() {
			return this._show;
		}, e.prototype.dispose = function() {
			this._zr.remove(this.el);
		}, e;
	}();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/tooltip/TooltipView.js
function Pl(e, t, n) {
	var r = t.ecModel, i;
	n ? (i = new c9(n, r, r), i = new c9(t.option, i, r)) : i = t;
	for (var a = e.length - 1; a >= 0; a--) {
		var o = e[a];
		o && (o instanceof c9 && (o = o.get("tooltip", !0)), H(o) && (o = { formatter: o }), o && (i = new c9(o, i, r)));
	}
	return i;
}
function Fl(e, t) {
	return e.dispatchAction || K(t.dispatchAction, t);
}
function Il(e, t, n, r, i, a, o) {
	var s = n.getSize(), c = s[0], l = s[1];
	return a != null && (e + c + a + 2 > r ? e -= c + a : e += a), o != null && (t + l + o > i ? t -= l + o : t += o), [e, t];
}
function Ll(e, t, n, r, i) {
	var a = n.getSize(), o = a[0], s = a[1];
	return e = Math.min(e + o, r) - o, t = Math.min(t + s, i) - s, e = Math.max(e, 0), t = Math.max(t, 0), [e, t];
}
function Rl(e, t, n, r) {
	var i = n[0], a = n[1], o = Math.ceil(Math.SQRT2 * r) + 8, s = 0, c = 0, l = t.width, u = t.height;
	switch (e) {
		case "inside":
			s = t.x + l / 2 - i / 2, c = t.y + u / 2 - a / 2;
			break;
		case "top":
			s = t.x + l / 2 - i / 2, c = t.y - a - o;
			break;
		case "bottom":
			s = t.x + l / 2 - i / 2, c = t.y + u + o;
			break;
		case "left":
			s = t.x - i - o, c = t.y + u / 2 - a / 2;
			break;
		case "right": s = t.x + l + o, c = t.y + u / 2 - a / 2;
	}
	return [s, c];
}
function zl(e) {
	return e === "center" || e === "middle";
}
function Bl(e, t, n) {
	var r = ah(e).queryOptionMap, i = r.keys()[0];
	if (i && i !== "series") {
		var a = oh(t, i, r.get(i), {
			useDefault: !1,
			enableAll: !1,
			enableNone: !1
		}).models[0];
		if (a) {
			var o = n.getViewOfComponentModel(a), s;
			if (o.group.traverse(function(t) {
				var n = by(t).tooltipConfig;
				if (n && n.name === e.name) return s = t, !0;
			}), s) return {
				componentMainType: i,
				componentIndex: a.componentIndex,
				el: s
			};
		}
	}
}
var Vl, Hl, Ul = t((() => {
	M(), q(), ce(), Ol(), Nl(), ew(), X(), r7(), qo(), Sw(), l9(), Uo(), mW(), Do(), Z(), _j(), gC(), Sy(), Wc(), EO(), ej(), cM(), Vl = new ty({ shape: {
		x: -1,
		y: -1,
		width: 2,
		height: 2
	} }), Hl = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n;
		}
		return t.prototype.init = function(e, t) {
			if (!N.node && t.getDom()) {
				var n = e.getComponent("tooltip"), r = this._renderMode = function(e) {
					return e === "auto" ? N.domSupported ? "html" : "richText" : e || "html";
				}(n.get("renderMode"));
				this._tooltipContent = r === "richText" ? new Ml(t) : new Dl(t, { appendTo: n.get("appendToBody", !0) ? "body" : n.get("appendTo", !0) });
			}
		}, t.prototype.render = function(e, t, n) {
			if (!N.node && n.getDom()) {
				this.group.removeAll(), this._tooltipModel = e, this._ecModel = t, this._api = n;
				var r = this._tooltipContent;
				r.update(e), r.setEnterable(e.get("enterable")), this._initGlobalListener(), this._keepShow(), this._renderMode !== "richText" && e.get("transitionDuration") ? rM(this, "_updatePosition", 50, "fixRate") : iM(this, "_updatePosition");
			}
		}, t.prototype._initGlobalListener = function() {
			var e = this._tooltipModel.get("triggerOn");
			Fo("itemTooltip", this._api, K(function(t, n, r) {
				e !== "none" && (e.indexOf(t) >= 0 ? this._tryShow(n, r) : t === "leave" && this._hide(r));
			}, this));
		}, t.prototype._keepShow = function() {
			var e = this._tooltipModel, t = this._ecModel, n = this._api, r = e.get("triggerOn");
			if (e.get("trigger") !== "axis" && (this._lastDataByCoordSys = null, this._cbParamsList = null), this._lastX != null && this._lastY != null && r !== "none" && r !== "click") {
				var i = this;
				clearTimeout(this._refreshUpdateTimeout), this._refreshUpdateTimeout = setTimeout(function() {
					!n.isDisposed() && i.manuallyShowTip(e, t, n, {
						x: i._lastX,
						y: i._lastY,
						dataByCoordSys: i._lastDataByCoordSys
					});
				});
			}
		}, t.prototype.manuallyShowTip = function(e, t, n, r) {
			if (r.from !== this.uid && !N.node && n.getDom()) {
				var i = Fl(r, n);
				this._ticket = "";
				var a = r.dataByCoordSys, o = Bl(r, t, n);
				if (o) {
					var s = o.el.getBoundingRect().clone();
					s.applyTransform(o.el.transform), this._tryShow({
						offsetX: s.x + s.width / 2,
						offsetY: s.y + s.height / 2,
						target: o.el,
						position: r.position,
						positionDefault: "bottom"
					}, i);
				} else if (r.tooltip && r.x != null && r.y != null) {
					var c = Vl;
					c.x = r.x, c.y = r.y, c.update(), by(c).tooltipConfig = {
						name: null,
						option: r.tooltip
					}, this._tryShow({
						offsetX: r.x,
						offsetY: r.y,
						target: c
					}, i);
				} else if (a) this._tryShow({
					offsetX: r.x,
					offsetY: r.y,
					position: r.position,
					dataByCoordSys: a,
					tooltipOption: r.tooltipOption
				}, i);
				else if (r.seriesIndex != null) {
					if (this._manuallyAxisShowTip(e, t, n, r)) return;
					var l = Ko(r, t), u = l.point[0], d = l.point[1];
					u != null && d != null && this._tryShow({
						offsetX: u,
						offsetY: d,
						target: l.el,
						position: r.position,
						positionDefault: "bottom"
					}, i);
				} else r.x != null && r.y != null && (n.dispatchAction({
					type: "updateAxisPointer",
					x: r.x,
					y: r.y
				}), this._tryShow({
					offsetX: r.x,
					offsetY: r.y,
					position: r.position,
					target: n.getZr().findHover(r.x, r.y).target
				}, i));
			}
		}, t.prototype.manuallyHideTip = function(e, t, n, r) {
			var i = this._tooltipContent;
			this._tooltipModel && i.hideLater(this._tooltipModel.get("hideDelay")), this._lastX = this._lastY = this._lastDataByCoordSys = null, this._cbParamsList = null, r.from !== this.uid && this._hide(Fl(r, n));
		}, t.prototype._manuallyAxisShowTip = function(e, t, n, r) {
			var i = r.seriesIndex, a = r.dataIndex, o = t.getComponent("axisPointer").coordSysAxesInfo;
			if (i != null && a != null && o != null) {
				var s = t.getSeriesByIndex(i);
				if (s && Pl([
					s.getData().getItemModel(a),
					s,
					(s.coordinateSystem || {}).model
				], this._tooltipModel).get("trigger") === "axis") return n.dispatchAction({
					type: "updateAxisPointer",
					seriesIndex: i,
					dataIndex: a,
					position: r.position
				}), !0;
			}
		}, t.prototype._tryShow = function(e, t) {
			var n = e.target;
			if (this._tooltipModel) {
				this._lastX = e.offsetX, this._lastY = e.offsetY;
				var r = e.dataByCoordSys;
				if (r && r.length) this._showAxisTooltip(r, e);
				else if (n) {
					if (by(n).ssrType === "legend") return;
					this._lastDataByCoordSys = null, this._cbParamsList = null;
					var i, a;
					nP(n, function(e) {
						if (e.tooltipDisabled) return i = a = null, !0;
						i || a || (by(e).dataIndex == null ? by(e).tooltipConfig != null && (a = e) : i = e);
					}, !0), i ? this._showSeriesItemTooltip(e, i, t) : a ? this._showComponentItemTooltip(e, a, t) : this._hide(t);
				} else this._lastDataByCoordSys = null, this._cbParamsList = null, this._hide(t);
			}
		}, t.prototype._showOrMove = function(e, t) {
			var n = e.get("showDelay");
			t = K(t, this), clearTimeout(this._showTimout), n > 0 ? this._showTimout = setTimeout(t, n) : t();
		}, t.prototype._showAxisTooltip = function(e, t) {
			var n = this._ecModel, r = this._tooltipModel, i = [t.offsetX, t.offsetY], a = Pl([t.tooltipOption], r), o = this._renderMode, s = [], c = pA("section", {
				blocks: [],
				noHeader: !0
			}), l = [], u = new EA();
			R(e, function(e) {
				R(e.dataByAxis, function(e) {
					var t = n.getComponent(e.axisDim + "Axis", e.axisIndex), i = e.value, a = t.axis, d = a.scale.parse(i);
					if (t && i != null) {
						var f = Qa(i, a, n, e.seriesDataIndices, e.valueLabelOpt), p = pA("section", {
							header: f,
							noHeader: !gt(f),
							sortBlocks: !0,
							blocks: []
						});
						c.blocks.push(p), R(e.seriesDataIndices, function(i) {
							var a = n.getSeriesByIndex(i.seriesIndex), c = i.dataIndexInside, m = a.getDataParams(c);
							if (!(m.dataIndex < 0)) {
								m.axisDim = e.axisDim, m.axisIndex = e.axisIndex, m.axisType = e.axisType, m.axisId = e.axisId, m.axisValue = iW(t.axis, { value: d }), m.axisValueLabel = f, m.marker = u.makeTooltipMarker("item", SC(m.color), o);
								var h = CO(a.formatTooltip(c, !0, null)), g = h.frag;
								if (g) {
									var _ = Pl([a], r).get("valueFormatter");
									p.blocks.push(_ ? L({ valueFormatter: _ }, g) : g);
								}
								h.text && l.push(h.text), s.push(m);
							}
						});
					}
				});
			}), c.blocks.reverse(), l.reverse();
			var d = t.position, f = yA(c, u, o, a.get("order"), n.get("useUTC"), a.get("textStyle"));
			f && l.unshift(f);
			var p = o === "richText" ? "\n\n" : "<br/>", m = l.join(p);
			this._showOrMove(a, function() {
				this._updateContentNotChangedOnAxis(e, s) ? this._updatePosition(a, d, i[0], i[1], this._tooltipContent, s) : this._showTooltipContent(a, m, s, Math.random() + "", i[0], i[1], d, null, u);
			});
		}, t.prototype._showSeriesItemTooltip = function(e, t, n) {
			var r = this._ecModel, i = by(t), a = i.seriesIndex, o = r.getSeriesByIndex(a), s = i.dataModel || o, c = i.dataIndex, l = i.dataType, u = s.getData(l), d = this._renderMode, f = e.positionDefault, p = Pl([
				u.getItemModel(c),
				s,
				o && (o.coordinateSystem || {}).model
			], this._tooltipModel, f ? { position: f } : null), m = p.get("trigger");
			if (m == null || m === "item") {
				var h = s.getDataParams(c, l), g = new EA();
				h.marker = g.makeTooltipMarker("item", SC(h.color), d);
				var _ = CO(s.formatTooltip(c, !1, l)), v = p.get("order"), y = p.get("valueFormatter"), b = _.frag, x = b ? yA(y ? L({ valueFormatter: y }, b) : b, g, d, v, r.get("useUTC"), p.get("textStyle")) : _.text, S = "item_" + s.name + "_" + c;
				this._showOrMove(p, function() {
					this._showTooltipContent(p, x, h, S, e.offsetX, e.offsetY, e.position, e.target, g);
				}), n({
					type: "showTip",
					dataIndexInside: c,
					dataIndex: u.getRawIndex(c),
					seriesIndex: a,
					from: this.uid
				});
			}
		}, t.prototype._showComponentItemTooltip = function(e, t, n) {
			var r = this._renderMode === "html", i = by(t), a = i.tooltipConfig.option || {}, o = a.encodeHTMLContent;
			if (H(a)) {
				var s = a;
				a = {
					content: s,
					formatter: s
				}, o = !0;
			}
			o && r && a.content && (a = I(a), a.content = vr(a.content));
			var c = [a], l = this._ecModel.getComponent(i.componentMainType, i.componentIndex);
			l && c.push(l), c.push({ formatter: a.content });
			var u = e.positionDefault, d = Pl(c, this._tooltipModel, u ? { position: u } : null), f = d.get("content"), p = Math.random() + "", m = new EA();
			this._showOrMove(d, function() {
				var n = I(d.get("formatterParams") || {});
				this._showTooltipContent(d, f, n, p, e.offsetX, e.offsetY, e.position, t, m);
			}), n({
				type: "showTip",
				from: this.uid
			});
		}, t.prototype._showTooltipContent = function(e, t, n, r, i, a, o, s, c) {
			if (this._ticket = "", e.get("showContent") && e.get("show")) {
				var l = this._tooltipContent;
				l.setEnterable(e.get("enterable"));
				var u = e.get("formatter");
				o = o || e.get("position");
				var d = t, f = this._getNearestPoint([i, a], n, e.get("trigger"), e.get("borderColor"), e.get("defaultBorderColor", !0)).color;
				if (u) {
					if (H(u)) {
						var p = e.ecModel.get("useUTC"), m = B(n) ? n[0] : n, h = m && m.axisType && m.axisType.indexOf("time") >= 0;
						d = u, h && (d = pS(m.axisValue, d, p)), d = bC(d, n, !0);
					} else if (V(u)) {
						var g = K(function(t, r) {
							t === this._ticket && (l.setContent(r, c, e, f, o), this._updatePosition(e, o, i, a, l, n, s));
						}, this);
						this._ticket = r, d = u(n, r, g);
					} else d = u;
				}
				l.setContent(d, c, e, f, o), l.show(e, f), this._updatePosition(e, o, i, a, l, n, s);
			}
		}, t.prototype._getNearestPoint = function(e, t, n, r, i) {
			if (n === "axis" || B(t)) return { color: r || i };
			if (!B(t)) return { color: r || t.color || t.borderColor };
		}, t.prototype._updatePosition = function(e, t, n, r, i, a, o) {
			var s = this._api.getWidth(), c = this._api.getHeight();
			t = t || e.get("position");
			var l = i.getSize(), u = e.get("align"), d = e.get("verticalAlign"), f = o && o.getBoundingRect().clone();
			if (o && f.applyTransform(o.transform), V(t) && (t = t([n, r], a, i.el, f, {
				viewSize: [s, c],
				contentSize: l.slice()
			})), B(t)) n = nm(t[0], s), r = nm(t[1], c);
			else if (U(t)) {
				var p = t;
				p.width = l[0], p.height = l[1];
				var m = fw(p, {
					width: s,
					height: c
				});
				n = m.x, r = m.y, d = u = null;
			} else if (H(t) && o) {
				var h = Rl(t, f, l, e.get("borderWidth"));
				n = h[0], r = h[1];
			} else {
				var h = Il(n, r, i, s, c, u ? null : 20, d ? null : 20);
				n = h[0], r = h[1];
			}
			if (u && (n -= zl(u) ? l[0] / 2 : u === "right" ? l[0] : 0), d && (r -= zl(d) ? l[1] / 2 : d === "bottom" ? l[1] : 0), zc(e)) {
				var h = Ll(n, r, i, s, c);
				n = h[0], r = h[1];
			}
			i.moveTo(n, r);
		}, t.prototype._updateContentNotChangedOnAxis = function(e, t) {
			var n = this._lastDataByCoordSys, r = this._cbParamsList, i = !!n && n.length === e.length;
			return i && R(n, function(n, a) {
				var o = n.dataByAxis || [], s = (e[a] || {}).dataByAxis || [];
				(i = i && o.length === s.length) && R(o, function(e, n) {
					var a = s[n] || {}, o = e.seriesDataIndices || [], c = a.seriesDataIndices || [];
					(i = i && e.value === a.value && e.axisType === a.axisType && e.axisId === a.axisId && o.length === c.length) && R(o, function(e, t) {
						var n = c[t];
						i = i && e.seriesIndex === n.seriesIndex && e.dataIndex === n.dataIndex;
					}), r && R(e.seriesDataIndices, function(e) {
						var n = e.seriesIndex, a = t[n], o = r[n];
						a && o && o.data !== a.data && (i = !1);
					});
				});
			}), this._lastDataByCoordSys = e, this._cbParamsList = t, !!i;
		}, t.prototype._hide = function(e) {
			this._lastDataByCoordSys = null, this._cbParamsList = null, e({
				type: "hideTip",
				from: this.uid
			});
		}, t.prototype.dispose = function(e, t) {
			!N.node && t.getDom() && (iM(this, "_updatePosition"), this._tooltipContent.dispose(), Bo("itemTooltip", t), this._tooltipContent = null, this._tooltipModel = null, this._lastDataByCoordSys = null, this._cbParamsList = null);
		}, t.type = "tooltip", t;
	}(gj);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/tooltip/install.js
function Wl(e) {
	rK(Ps), e.registerComponentModel(Lc), e.registerComponentView(Hl), e.registerAction({
		type: "showTip",
		event: "showTip",
		update: "tooltip:manuallyShowTip"
	}, Ct), e.registerAction({
		type: "hideTip",
		event: "hideTip",
		update: "tooltip:manuallyHideTip"
	}, Ct);
}
var Gl = t((() => {
	Fs(), oK(), Rc(), Ul(), q();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/title/install.js
function Kl(e) {
	e.registerComponentModel(ql), e.registerComponentView(Jl);
}
var ql, Jl, Yl = t((() => {
	M(), q(), r7(), Sy(), x7(), Sw(), Ew(), _j(), ew(), rT(), ql = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n.layoutMode = {
				type: "box",
				ignoreSize: !0
			}, n;
		}
		return t.type = "title", t.defaultOption = {
			z: 6,
			show: !0,
			text: "",
			target: "blank",
			subtext: "",
			subtarget: "blank",
			left: "center",
			top: Q.size.m,
			backgroundColor: Q.color.transparent,
			borderColor: Q.color.primary,
			borderWidth: 0,
			padding: 5,
			itemGap: 10,
			textStyle: {
				fontSize: 18,
				fontWeight: "bold",
				color: Q.color.primary
			},
			subtextStyle: {
				fontSize: 12,
				color: Q.color.quaternary
			}
		}, t;
	}(Tw), Jl = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n;
		}
		return t.prototype.render = function(e, t, n) {
			if (this.group.removeAll(), e.get("show")) {
				var r = this.group, i = e.getModel("textStyle"), a = e.getModel("subtextStyle"), o = e.get("textAlign"), s = W(e.get("textBaseline"), e.get("textVerticalAlign")), c = new hy({
					style: c7(i, {
						text: e.get("text"),
						fill: i.getTextColor()
					}, { disableBox: !0 }),
					z2: 10
				}), l = c.getBoundingRect(), u = e.get("subtext"), d = new hy({
					style: c7(a, {
						text: u,
						fill: a.getTextColor(),
						y: l.height + e.get("itemGap"),
						verticalAlign: "top"
					}, { disableBox: !0 }),
					z2: 10
				}), f = e.get("link"), p = e.get("sublink"), m = e.get("triggerEvent", !0);
				c.silent = !f && !m, d.silent = !p && !m, f && c.on("click", function() {
					CC(f, "_" + e.get("target"));
				}), p && d.on("click", function() {
					CC(p, "_" + e.get("subtarget"));
				}), by(c).eventData = by(d).eventData = m ? {
					componentType: "title",
					componentIndex: e.componentIndex
				} : null, r.add(c), u && r.add(d);
				var h = r.getBoundingRect(), g = e.getBoxLayoutParams();
				g.width = h.width, g.height = h.height;
				var _ = fw(g, pw(e, n).refContainer, e.get("padding"));
				o || ((o = e.get("left") || e.get("right")) === "middle" && (o = "center"), o === "right" ? _.x += _.width : o === "center" && (_.x += _.width / 2)), s || ((s = e.get("top") || e.get("bottom")) === "center" && (s = "middle"), s === "bottom" ? _.y += _.height : s === "middle" && (_.y += _.height / 2), s = s || "top"), r.x = _.x, r.y = _.y, r.markRedraw();
				var v = {
					align: o,
					verticalAlign: s
				};
				c.setStyle(v), d.setStyle(v), h = r.getBoundingRect();
				var y = _.margin, b = e.getItemStyle(["color", "opacity"]);
				b.fill = e.get("backgroundColor");
				var x = new ty({
					shape: {
						x: h.x - y[3],
						y: h.y - y[0],
						width: h.width + y[1] + y[3],
						height: h.height + y[0] + y[2],
						r: e.get("borderRadius")
					},
					style: b,
					subPixelOptimize: !0,
					silent: !0
				});
				r.add(x);
			}
		}, t.type = "title", t;
	}(gj);
})), Xl, Zl, Ql = t((() => {
	M(), q(), l9(), Z(), Ew(), rT(), Xl = function(e, t) {
		if (t === "all") return {
			type: "all",
			title: e.getLocaleModel().get([
				"legend",
				"selector",
				"all"
			])
		};
		if (t === "inverse") return {
			type: "inverse",
			title: e.getLocaleModel().get([
				"legend",
				"selector",
				"inverse"
			])
		};
	}, Zl = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n.layoutMode = {
				type: "box",
				ignoreSize: !0
			}, n;
		}
		return t.prototype.init = function(e, t, n) {
			this.mergeDefaultAndTheme(e, n), e.selected = e.selected || {}, this._updateSelector(e);
		}, t.prototype.mergeOption = function(t, n) {
			e.prototype.mergeOption.call(this, t, n), this._updateSelector(t);
		}, t.prototype._updateSelector = function(e) {
			var t = e.selector, n = this.ecModel;
			t === !0 && (t = e.selector = ["all", "inverse"]), B(t) && R(t, function(e, r) {
				H(e) && (e = { type: e }), t[r] = ve(e, Xl(n, e.type));
			});
		}, t.prototype.optionUpdated = function() {
			this._updateData(this.ecModel);
			var e = this._data;
			if (e[0] && this.get("selectedMode") === "single") {
				for (var t = !1, n = 0; n < e.length; n++) {
					var r = e[n].get("name");
					if (this.isSelected(r)) {
						this.select(r), t = !0;
						break;
					}
				}
				!t && this.select(e[0].get("name"));
			}
		}, t.prototype._updateData = function(e) {
			var t = [], n = [];
			e.eachRawSeries(function(r) {
				var i = r.name;
				n.push(i);
				var a;
				if (r.legendVisualProvider) {
					var o = r.legendVisualProvider.getAllNames();
					e.isSeriesFiltered(r) || (n = n.concat(o)), o.length ? t = t.concat(o) : a = !0;
				} else a = !0;
				a && Em(r) && t.push(r.name);
			}), this._availableNames = n;
			var r = this.get("data") || t, i = G(), a = z(r, function(e) {
				return (H(e) || at(e)) && (e = { name: e }), i.get(e.name) ? null : (i.set(e.name, !0), new c9(e, this, this.ecModel));
			}, this);
			this._data = Ee(a, function(e) {
				return !!e;
			});
		}, t.prototype.getData = function() {
			return this._data;
		}, t.prototype.select = function(e) {
			var t = this.option.selected;
			this.get("selectedMode") === "single" && R(this._data, function(e) {
				t[e.get("name")] = !1;
			}), t[e] = !0;
		}, t.prototype.unSelect = function(e) {
			this.get("selectedMode") !== "single" && (this.option.selected[e] = !1);
		}, t.prototype.toggleSelected = function(e) {
			var t = this.option.selected;
			t.hasOwnProperty(e) || (t[e] = !0), this[t[e] ? "unSelect" : "select"](e);
		}, t.prototype.allSelect = function() {
			var e = this._data, t = this.option.selected;
			R(e, function(e) {
				t[e.get("name", !0)] = !0;
			});
		}, t.prototype.inverseSelect = function() {
			var e = this._data, t = this.option.selected;
			R(e, function(e) {
				var n = e.get("name", !0);
				t.hasOwnProperty(n) || (t[n] = !0), t[n] = !t[n];
			});
		}, t.prototype.isSelected = function(e) {
			var t = this.option.selected;
			return !(t.hasOwnProperty(e) && !t[e]) && xe(this._availableNames, e) >= 0;
		}, t.prototype.getOrient = function() {
			return this.get("orient") === "vertical" ? {
				index: 1,
				name: "vertical"
			} : {
				index: 0,
				name: "horizontal"
			};
		}, t.type = "legend.plain", t.dependencies = ["series"], t.defaultOption = {
			z: 4,
			show: !0,
			orient: "horizontal",
			left: "center",
			bottom: Q.size.m,
			align: "auto",
			backgroundColor: Q.color.transparent,
			borderColor: Q.color.border,
			borderRadius: 0,
			borderWidth: 0,
			padding: 5,
			itemGap: 8,
			itemWidth: 25,
			itemHeight: 14,
			symbolRotate: "inherit",
			symbolKeepAspect: !0,
			inactiveColor: Q.color.disabled,
			inactiveBorderColor: Q.color.disabled,
			inactiveBorderWidth: "auto",
			itemStyle: {
				color: "inherit",
				opacity: "inherit",
				borderColor: "inherit",
				borderWidth: "auto",
				borderCap: "inherit",
				borderJoin: "inherit",
				borderDashOffset: "inherit",
				borderMiterLimit: "inherit"
			},
			lineStyle: {
				width: "auto",
				color: "inherit",
				inactiveColor: Q.color.disabled,
				inactiveWidth: 2,
				opacity: "inherit",
				type: "inherit",
				cap: "inherit",
				join: "inherit",
				dashOffset: "inherit",
				miterLimit: "inherit"
			},
			textStyle: { color: Q.color.secondary },
			selectedMode: !0,
			selector: !1,
			selectorLabel: {
				show: !0,
				borderRadius: 10,
				padding: [
					3,
					5,
					3,
					5
				],
				fontSize: 12,
				fontFamily: "sans-serif",
				color: Q.color.tertiary,
				borderWidth: 1,
				borderColor: Q.color.border
			},
			emphasis: { selectorLabel: {
				show: !0,
				color: Q.color.quaternary
			} },
			selectorPosition: "auto",
			selectorItemGap: 7,
			selectorButtonGap: 10,
			tooltip: { show: !1 },
			triggerEvent: !1
		}, t;
	}(Tw);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/legend/LegendView.js
function $l(e, t, n, r, i, a, o) {
	function s(e, t) {
		e.lineWidth === "auto" && (e.lineWidth = t.lineWidth > 0 ? 2 : 0), Mu(e, function(n, r) {
			e[r] === "inherit" && (e[r] = t[r]);
		});
	}
	var c = t.getModel("itemStyle"), l = c.getItemStyle(), u = e.lastIndexOf("empty", 0) === 0 ? "fill" : "stroke", d = c.getShallow("decal");
	l.decal = !d || d === "inherit" ? r.decal : mI(d, o), l.fill === "inherit" && (l.fill = r[i]), l.stroke === "inherit" && (l.stroke = r[u]), l.opacity === "inherit" && (l.opacity = (i === "fill" ? r : n).opacity), s(l, r);
	var f = t.getModel("lineStyle"), p = f.getLineStyle();
	if (s(p, n), l.fill === "auto" && (l.fill = r.fill), l.stroke === "auto" && (l.stroke = r.fill), p.stroke === "auto" && (p.stroke = r.fill), !a) {
		var m = t.get("inactiveBorderWidth"), h = l[u];
		l.lineWidth = m === "auto" ? r.lineWidth > 0 && h ? 2 : 0 : l.lineWidth, l.fill = t.get("inactiveColor"), l.stroke = t.get("inactiveBorderColor"), p.stroke = f.get("inactiveColor"), p.lineWidth = f.get("inactiveWidth");
	}
	return {
		itemStyle: l,
		lineStyle: p
	};
}
function Du(e) {
	var t = e.icon || "roundRect", n = yP(t, 0, 0, e.itemWidth, e.itemHeight, e.itemStyle.fill, e.symbolKeepAspect);
	return n.setStyle(e.itemStyle), n.rotation = (e.iconRotate || 0) * Math.PI / 180, n.setOrigin([e.itemWidth / 2, e.itemHeight / 2]), t.indexOf("empty") > -1 && (n.style.stroke = n.style.fill, n.style.fill = Q.color.neutral00, n.style.lineWidth = 2), n;
}
function Ou(e, t, n, r) {
	Au(e, t, n, r), n.dispatchAction({
		type: "legendToggleSelect",
		name: e ?? t
	}), ku(e, t, n, r);
}
function ku(e, t, n, r) {
	n.usingTHL() || n.dispatchAction({
		type: "highlight",
		seriesName: e,
		name: t,
		excludeSeriesId: r
	});
}
function Au(e, t, n, r) {
	n.usingTHL() || n.dispatchAction({
		type: "downplay",
		seriesName: e,
		name: t,
		excludeSeriesId: r
	});
}
var ju, Mu, Nu, Pu, Fu = t((() => {
	M(), q(), Ec(), r7(), f3(), x7(), Ic(), Sw(), _j(), nF(), SI(), Sy(), rT(), ju = rt, Mu = R, Nu = hf, Pu = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n.newlineDisabled = !1, n;
		}
		return t.prototype.init = function() {
			this.group.add(this._contentGroup = new Nu()), this.group.add(this._selectorGroup = new Nu()), this._isFirstRender = !0;
		}, t.prototype.getContentGroup = function() {
			return this._contentGroup;
		}, t.prototype.getSelectorGroup = function() {
			return this._selectorGroup;
		}, t.prototype.render = function(e, t, n) {
			var r = this._isFirstRender;
			if (this._isFirstRender = !1, this.resetInner(), e.get("show", !0)) {
				var i = e.get("align"), a = e.get("orient");
				i && i !== "auto" || (i = e.get("left") === "right" && a === "vertical" ? "right" : "left");
				var o = e.get("selector", !0), s = e.get("selectorPosition", !0);
				o && (!s || s === "auto") && (s = a === "horizontal" ? "end" : "start"), this.renderInner(i, e, t, n, o, a, s);
				var c = pw(e, n).refContainer, l = e.getBoxLayoutParams(), u = e.get("padding"), d = fw(l, c, u), f = this.layoutInner(e, i, d, r, o, s), p = fw(be({
					width: f.width,
					height: f.height
				}, l), c, u);
				this.group.x = p.x - f.x, this.group.y = p.y - f.y, this.group.markRedraw(), this.group.add(this._backgroundEl = Fc(f, e));
			}
		}, t.prototype.resetInner = function() {
			this.getContentGroup().removeAll(), this._backgroundEl && this.group.remove(this._backgroundEl), this.getSelectorGroup().removeAll();
		}, t.prototype.renderInner = function(e, t, n, r, i, a, o) {
			var s = this.getContentGroup(), c = G(), l = t.get("selectedMode"), u = t.get("triggerEvent"), d = [];
			n.eachRawSeries(function(e) {
				!e.get("legendHoverLink") && d.push(e.id);
			}), Mu(t.getData(), function(i, a) {
				var o = this, f = i.get("name");
				if (!this.newlineDisabled && (f === "" || f === "\n")) {
					var p = new Nu();
					p.newline = !0, s.add(p);
				} else {
					var m = n.getSeriesByName(f)[0];
					if (!c.get(f)) {
						if (m) {
							var h = m.getData(), g = h.getVisual("legendLineStyle") || {}, _ = h.getVisual("legendIcon"), v = h.getVisual("style"), y = this._createItem(m, f, a, i, t, e, g, v, _, l, r);
							y.on("click", ju(Ou, f, null, r, d)).on("mouseover", ju(ku, m.name, null, r, d)).on("mouseout", ju(Au, m.name, null, r, d)), n.ssr && y.eachChild(function(e) {
								var t = by(e);
								t.seriesIndex = m.seriesIndex, t.dataIndex = a, t.ssrType = "legend";
							}), u && y.eachChild(function(e) {
								o.packEventData(e, t, m, a, f);
							}), c.set(f, !0);
						} else n.eachRawSeries(function(o) {
							var s = this;
							if (!c.get(f) && o.legendVisualProvider) {
								var p = o.legendVisualProvider;
								if (!p.containName(f)) return;
								var m = p.indexOfName(f), h = p.getItemVisual(m, "style"), g = p.getItemVisual(m, "legendIcon"), _ = pc(h.fill);
								_ && _[3] === 0 && (_[3] = .2, h = L(L({}, h), { fill: yc(_, "rgba") }));
								var v = this._createItem(o, f, a, i, t, e, {}, h, g, l, r);
								v.on("click", ju(Ou, null, f, r, d)).on("mouseover", ju(ku, null, f, r, d)).on("mouseout", ju(Au, null, f, r, d)), n.ssr && v.eachChild(function(e) {
									var t = by(e);
									t.seriesIndex = o.seriesIndex, t.dataIndex = a, t.ssrType = "legend";
								}), u && v.eachChild(function(e) {
									s.packEventData(e, t, o, a, f);
								}), c.set(f, !0);
							}
						}, this);
					}
				}
			}, this), i && this._createSelector(i, t, r, a, o);
		}, t.prototype.packEventData = function(e, t, n, r, i) {
			var a = {
				componentType: "legend",
				componentIndex: t.componentIndex,
				dataIndex: r,
				value: i,
				seriesIndex: n.seriesIndex
			};
			by(e).eventData = a;
		}, t.prototype._createSelector = function(e, t, n, r, i) {
			var a = this.getSelectorGroup();
			Mu(e, function(e) {
				var r = e.type, i = new hy({
					style: {
						x: 0,
						y: 0,
						align: "center",
						verticalAlign: "middle"
					},
					onclick: function() {
						n.dispatchAction({
							type: r === "all" ? "legendAllSelect" : "legendInverseSelect",
							legendId: t.id
						});
					}
				});
				a.add(i), o7(i, {
					normal: t.getModel("selectorLabel"),
					emphasis: t.getModel(["emphasis", "selectorLabel"])
				}, { defaultText: e.title }), _4(i);
			});
		}, t.prototype._createItem = function(e, t, n, r, i, a, o, s, c, l, u) {
			var d = e.visualDrawType, f = i.get("itemWidth"), p = i.get("itemHeight"), m = i.isSelected(t), h = r.get("symbolRotate"), g = r.get("symbolKeepAspect"), _ = r.get("icon");
			c = _ || c || "roundRect";
			var v = $l(c, r, o, s, d, m, u), y = new Nu(), b = r.getModel("textStyle");
			if (V(e.getLegendIcon) && (!_ || _ === "inherit")) y.add(e.getLegendIcon({
				itemWidth: f,
				itemHeight: p,
				icon: c,
				iconRotate: h,
				itemStyle: v.itemStyle,
				lineStyle: v.lineStyle,
				symbolKeepAspect: g
			}));
			else {
				var x = _ === "inherit" && e.getData().getVisual("symbol") ? h === "inherit" ? e.getData().getVisual("symbolRotate") : h : 0;
				y.add(Du({
					itemWidth: f,
					itemHeight: p,
					icon: c,
					iconRotate: x,
					itemStyle: v.itemStyle,
					lineStyle: v.lineStyle,
					symbolKeepAspect: g
				}));
			}
			var S = a === "left" ? f + 5 : -5, C = a, w = i.get("formatter"), T = t;
			H(w) && w ? T = w.replace("{name}", t ?? "") : V(w) && (T = w(t));
			var E = m ? b.getTextColor() : r.get("inactiveColor");
			y.add(new hy({ style: c7(b, {
				text: T,
				x: S,
				y: p / 2,
				fill: E,
				align: C,
				verticalAlign: "middle"
			}, { inheritColor: E }) }));
			var D = new ty({
				shape: y.getBoundingRect(),
				style: { fill: "transparent" }
			}), O = r.getModel("tooltip");
			return O.get("show") && c5({
				el: D,
				componentModel: i,
				itemName: t,
				itemTooltipOption: O.option
			}), y.add(D), y.eachChild(function(e) {
				e.silent = !0;
			}), D.silent = !l, this.getContentGroup().add(y), _4(y), y.__legendDataIndex = n, y;
		}, t.prototype.layoutInner = function(e, t, n, r, i, a) {
			var o = this.getContentGroup(), s = this.getSelectorGroup();
			bw(e.get("orient"), o, e.get("itemGap"), n.width, n.height);
			var c = o.getBoundingRect(), l = [-c.x, -c.y];
			if (s.markRedraw(), o.markRedraw(), i) {
				bw("horizontal", s, e.get("selectorItemGap", !0));
				var u = s.getBoundingRect(), d = [-u.x, -u.y], f = e.get("selectorButtonGap", !0), p = e.getOrient().index, m = p === 0 ? "width" : "height", h = p === 0 ? "height" : "width", g = p === 0 ? "y" : "x";
				a === "end" ? d[p] += c[m] + f : l[p] += u[m] + f, d[1 - p] += c[h] / 2 - u[h] / 2, s.x = d[0], s.y = d[1], o.x = l[0], o.y = l[1];
				var _ = {
					x: 0,
					y: 0
				};
				return _[m] = c[m] + f + u[m], _[h] = Math.max(c[h], u[h]), _[g] = Math.min(0, u[g] + d[1 - p]), _;
			}
			return o.x = l[0], o.y = l[1], this.group.getBoundingRect();
		}, t.prototype.remove = function() {
			this.getContentGroup().removeAll(), this._isFirstRender = !0;
		}, t.type = "legend.plain", t;
	}(gj);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/legend/legendAction.js
function Iu(e, t, n) {
	var r = e === "allSelect" || e === "inverseSelect", i = {}, a = [];
	n.eachComponent({
		mainType: "legend",
		query: t
	}, function(n) {
		r ? n[e]() : n[e](t.name), Lu(n, i), a.push(n.componentIndex);
	});
	var o = {};
	return n.eachComponent("legend", function(e) {
		R(i, function(t, n) {
			e[t ? "select" : "unSelect"](n);
		}), Lu(e, o);
	}), r ? {
		selected: o,
		legendIndex: a
	} : {
		name: t.name,
		selected: o
	};
}
function Lu(e, t) {
	var n = t || {};
	return R(e.getData(), function(t) {
		var r = t.get("name");
		if (r !== "\n" && r !== "") {
			var i = e.isSelected(r);
			n[r] = St(n, r) ? n[r] && i : i;
		}
	}), n;
}
function Ru(e) {
	e.registerAction("legendToggleSelect", "legendselectchanged", rt(Iu, "toggleSelected")), e.registerAction("legendAllSelect", "legendselectall", rt(Iu, "allSelect")), e.registerAction("legendInverseSelect", "legendinverseselect", rt(Iu, "inverseSelect")), e.registerAction("legendSelect", "legendselected", rt(Iu, "select")), e.registerAction("legendUnSelect", "legendunselected", rt(Iu, "unSelect"));
}
var zu = t((() => {
	q();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/legend/legendFilter.js
function Bu(e) {
	var t = e.findComponents({ mainType: "legend" });
	t && t.length && e.filterSeries(function(e) {
		for (var n = 0; n < t.length; n++) if (!t[n].isSelected(e.name)) return !1;
		return !0;
	});
}
var Vu, Hu = t((() => {
	Z(), Vu = wh(Bu);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/legend/installLegendPlain.js
function Uu(e) {
	e.registerComponentModel(Zl), e.registerComponentView(Pu), e.registerProcessor(e.PRIORITY.PROCESSOR.SERIES_FILTER, Vu), e.registerSubTypeDefaulter("legend", function() {
		return "plain";
	}), Ru(e);
}
var Wu = t((() => {
	Ql(), Fu(), zu(), Hu();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/legend/ScrollableLegendModel.js
function Gu(e, t, n) {
	var r = e.getOrient(), i = [1, 1];
	i[r.index] = 0, hw(t, n, {
		type: "box",
		ignoreSize: !!i
	});
}
var Ku, qu = t((() => {
	M(), Ql(), Sw(), h9(), rT(), Ku = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n;
		}
		return t.prototype.setScrollDataIndex = function(e) {
			this.option.scrollDataIndex = e;
		}, t.prototype.init = function(t, n, r) {
			var i = gw(t);
			e.prototype.init.call(this, t, n, r), Gu(this, t, i);
		}, t.prototype.mergeOption = function(t, n) {
			e.prototype.mergeOption.call(this, t, n), Gu(this, this.option, t);
		}, t.type = "legend.scroll", t.defaultOption = p9(Zl.defaultOption, {
			scrollDataIndex: 0,
			pageButtonItemGap: 5,
			pageButtonGap: null,
			pageButtonPosition: "end",
			pageFormatter: "{current}/{total}",
			pageIcons: {
				horizontal: ["M0,0L12,-10L12,10z", "M0,0L-12,-10L-12,10z"],
				vertical: ["M0,0L20,0L10,-20z", "M0,0L20,0L10,20z"]
			},
			pageIconColor: Q.color.accent50,
			pageIconInactiveColor: Q.color.accent10,
			pageIconSize: 15,
			pageTextStyle: { color: Q.color.tertiary },
			animationDurationUpdate: 800
		}), t;
	}(Zl);
})), Ju, Yu, Xu, Zu, Qu = t((() => {
	M(), q(), r7(), Sw(), Fu(), Ju = hf, Yu = ["width", "height"], Xu = ["x", "y"], Zu = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n.newlineDisabled = !0, n._currentIndex = 0, n;
		}
		return t.prototype.init = function() {
			e.prototype.init.call(this), this.group.add(this._containerGroup = new Ju()), this._containerGroup.add(this.getContentGroup()), this.group.add(this._controllerGroup = new Ju());
		}, t.prototype.resetInner = function() {
			e.prototype.resetInner.call(this), this._controllerGroup.removeAll(), this._containerGroup.removeClipPath(), this._containerGroup.__rectSize = null;
		}, t.prototype.renderInner = function(t, n, r, i, a, o, s) {
			var c = this;
			e.prototype.renderInner.call(this, t, n, r, i, a, o, s);
			var l = this._controllerGroup, u = n.get("pageIconSize", !0), d = B(u) ? u : [u, u];
			p("pagePrev", 0);
			var f = n.getModel("pageTextStyle");
			l.add(new hy({
				name: "pageText",
				style: {
					text: "xx/xx",
					fill: f.getTextColor(),
					font: f.getFont(),
					verticalAlign: "middle",
					align: "center"
				},
				silent: !0
			})), p("pageNext", 1);
			function p(e, t) {
				var r = e + "DataIndex", a = n5(n.get("pageIcons", !0)[n.getOrient().name][t], { onclick: K(c._pageGo, c, r, n, i) }, {
					x: -d[0] / 2,
					y: -d[1] / 2,
					width: d[0],
					height: d[1]
				});
				a.name = e, l.add(a);
			}
		}, t.prototype.layoutInner = function(e, t, n, r, i, a) {
			var o = this.getSelectorGroup(), s = e.getOrient().index, c = Yu[s], l = Xu[s], u = Yu[1 - s], d = Xu[1 - s];
			i && bw("horizontal", o, e.get("selectorItemGap", !0));
			var f = e.get("selectorButtonGap", !0), p = o.getBoundingRect(), m = [-p.x, -p.y], h = I(n);
			i && (h[c] = n[c] - p[c] - f);
			var g = this._layoutContentAndController(e, r, h, s, c, u, d, l);
			if (i) {
				if (a === "end") m[s] += g[c] + f;
				else {
					var _ = p[c] + f;
					m[s] -= _, g[l] -= _;
				}
				g[c] += p[c] + f, m[1 - s] += g[d] + g[u] / 2 - p[u] / 2, g[u] = Math.max(g[u], p[u]), g[d] = Math.min(g[d], p[d] + m[1 - s]), o.x = m[0], o.y = m[1], o.markRedraw();
			}
			return g;
		}, t.prototype._layoutContentAndController = function(e, t, n, r, i, a, o, s) {
			var c = this.getContentGroup(), l = this._containerGroup, u = this._controllerGroup;
			bw(e.get("orient"), c, e.get("itemGap"), r ? n.width : null, r ? null : n.height), bw("horizontal", u, e.get("pageButtonItemGap", !0));
			var d = c.getBoundingRect(), f = u.getBoundingRect(), p = this._showController = d[i] > n[i], m = [-d.x, -d.y];
			t || (m[r] = c[s]);
			var h = [0, 0], g = [-f.x, -f.y], _ = W(e.get("pageButtonGap", !0), e.get("itemGap", !0));
			p && (e.get("pageButtonPosition", !0) === "end" ? g[r] += n[i] - f[i] : h[r] += f[i] + _), g[1 - r] += d[a] / 2 - f[a] / 2, c.setPosition(m), l.setPosition(h), u.setPosition(g);
			var v = {
				x: 0,
				y: 0
			};
			if (v[i] = p ? n[i] : d[i], v[a] = Math.max(d[a], f[a]), v[o] = Math.min(0, f[o] + g[1 - r]), l.__rectSize = n[i], p) {
				var y = {
					x: 0,
					y: 0
				};
				y[i] = Math.max(n[i] - f[i] - _, 0), y[a] = v[a], l.setClipPath(new ty({ shape: y })), l.__rectSize = y[i];
			} else u.eachChild(function(e) {
				e.attr({
					invisible: !0,
					silent: !0
				});
			});
			var b = this._getPageInfo(e);
			return b.pageIndex != null && tx(c, {
				x: b.contentPosition[0],
				y: b.contentPosition[1]
			}, p ? e : null), this._updatePageInfoView(e, b), v;
		}, t.prototype._pageGo = function(e, t, n) {
			var r = this._getPageInfo(t)[e];
			r != null && n.dispatchAction({
				type: "legendScroll",
				scrollDataIndex: r,
				legendId: t.id
			});
		}, t.prototype._updatePageInfoView = function(e, t) {
			var n = this._controllerGroup;
			R(["pagePrev", "pageNext"], function(r) {
				var i = t[r + "DataIndex"] != null, a = n.childOfName(r);
				a && (a.setStyle("fill", i ? e.get("pageIconColor", !0) : e.get("pageIconInactiveColor", !0)), a.cursor = i ? "pointer" : "default");
			});
			var r = n.childOfName("pageText"), i = e.get("pageFormatter"), a = t.pageIndex, o = a == null ? 0 : a + 1, s = t.pageCount;
			r && i && r.setStyle("text", H(i) ? i.replace("{current}", o == null ? "" : o + "").replace("{total}", s == null ? "" : s + "") : i({
				current: o,
				total: s
			}));
		}, t.prototype._getPageInfo = function(e) {
			var t = e.get("scrollDataIndex", !0), n = this.getContentGroup(), r = this._containerGroup.__rectSize, i = e.getOrient().index, a = Yu[i], o = Xu[i], s = this._findTargetItemIndex(t), c = n.children(), l = c[s], u = c.length, d = +!!u, f = {
				contentPosition: [n.x, n.y],
				pageCount: d,
				pageIndex: d - 1,
				pagePrevDataIndex: null,
				pageNextDataIndex: null
			};
			if (!l) return f;
			var p = v(l);
			f.contentPosition[i] = -p.s;
			for (var m = s + 1, h = p, g = p, _ = null; m <= u; ++m) (!(_ = v(c[m])) && g.e > h.s + r || _ && !y(_, h.s)) && (h = g.i > h.i ? g : _) && (f.pageNextDataIndex ?? (f.pageNextDataIndex = h.i), ++f.pageCount), g = _;
			for (var m = s - 1, h = p, g = p, _ = null; m >= -1; --m) (!(_ = v(c[m])) || !y(g, _.s)) && h.i < g.i && (g = h, f.pagePrevDataIndex ?? (f.pagePrevDataIndex = h.i), ++f.pageCount, ++f.pageIndex), h = _;
			return f;
			function v(e) {
				if (e) {
					var t = e.getBoundingRect(), n = t[o] + e[o];
					return {
						s: n,
						e: n + t[a],
						i: e.__legendDataIndex
					};
				}
			}
			function y(e, t) {
				return e.e >= t && e.s <= t + r;
			}
		}, t.prototype._findTargetItemIndex = function(e) {
			if (!this._showController) return 0;
			var t, n = this.getContentGroup(), r;
			return n.eachChild(function(n, i) {
				var a = n.__legendDataIndex;
				r == null && a != null && (r = i), a === e && (t = i);
			}), t ?? r;
		}, t.type = "legend.scroll", t;
	}(Pu);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/legend/scrollableLegendAction.js
function $u(e) {
	e.registerAction("legendScroll", "legendscroll", function(e, t) {
		var n = e.scrollDataIndex;
		n != null && t.eachComponent({
			mainType: "legend",
			subType: "scroll",
			query: e
		}, function(e) {
			e.setScrollDataIndex(n);
		});
	});
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/legend/installLegendScroll.js
function Dd(e) {
	rK(Uu), e.registerComponentModel(Ku), e.registerComponentView(Zu), $u(e);
}
var Od = t((() => {
	oK(), Wu(), qu(), Qu();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/legend/install.js
function kd(e) {
	rK(Uu), rK(Dd);
}
var Ad = t((() => {
	oK(), Wu(), Od();
})), jd, Md = t((() => {
	M(), Zs(), h9(), jd = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n;
		}
		return t.type = "dataZoom.inside", t.defaultOption = p9(Xs.defaultOption, {
			disabled: !1,
			zoomLock: !1,
			zoomOnMouseWheel: !0,
			moveOnMouseMove: !0,
			moveOnMouseWheel: !1,
			preventDefaultMouseMove: !0
		}), t;
	}(Xs);
}));
function Nd(e, t) {
	for (var n = Bd(e).coordSysRecordMap, r = n.keys(), i = 0; i < r.length; i++) {
		var a = r[i], o = n.get(a), s = o.dataZoomInfoMap;
		if (s) {
			var c = t.uid;
			s.get(c) && (s.removeKey(c), s.keys().length || Pd(n, o));
		}
	}
}
function Pd(e, t) {
	if (t) {
		e.removeKey(t.model.uid);
		var n = t.controller;
		n && n.dispose();
	}
}
function Fd(e, t) {
	var n = {
		model: t,
		containsPoint: rt(Ld, t),
		dispatchAction: rt(Id, e),
		dataZoomInfoMap: null,
		controller: null
	}, r = n.controller = new ja(e.getZr());
	return R([
		"pan",
		"zoom",
		"scrollMove"
	], function(e) {
		r.on(e, function(t) {
			var r = [];
			n.dataZoomInfoMap.each(function(i) {
				if (t.isAvailableBehavior(i.model.option)) {
					var a = (i.getRange || {})[e], o = a && a(i.dzReferCoordSysInfo, n.model.mainType, n.controller, t);
					!i.model.get("disabled", !0) && o && r.push({
						dataZoomId: i.model.id,
						start: o[0],
						end: o[1]
					});
				}
			}), r.length && n.dispatchAction(r);
		});
	}), n;
}
function Id(e, t) {
	e.isDisposed() || e.dispatchAction({
		type: "dataZoom",
		animation: {
			easing: "cubicOut",
			duration: 100
		},
		batch: t
	});
}
function Ld(e, t, n, r) {
	return e.coordinateSystem.containPoint([n, r]);
}
function Rd(e, t, n) {
	var r, i = "type_", a = {
		type_true: 2,
		type_move: 1,
		type_false: 0,
		type_undefined: -1
	}, o = !0, s, c;
	return e.each(function(e) {
		var t = e.model, n = t.get("disabled", !0) ? !1 : !t.get("zoomLock", !0) || "move";
		a[i + n] > a[i + r] && (r = n), o = o && t.get("preventDefaultMouseMove", !0), s = W(t.get("cursorGrab", !0), s), c = W(t.get("cursorGrabbing", !0), c);
	}), {
		controlType: r,
		opt: {
			zoomOnMouseWheel: !0,
			moveOnMouseMove: !0,
			moveOnMouseWheel: !0,
			preventDefaultMouseMove: !!o,
			api: n,
			zInfo: { component: t.model },
			triggerInfo: {
				roamTrigger: null,
				isInSelf: t.containsPoint
			},
			cursorGrab: s,
			cursorGrabbing: c
		}
	};
}
function zd(e) {
	e.registerUpdateLifecycle("coordsys:aftercreate", function(e, t) {
		var n = Bd(t), r = n.coordSysRecordMap || (n.coordSysRecordMap = G());
		r.each(function(e) {
			e.dataZoomInfoMap = null;
		}), e.eachComponent({
			mainType: "dataZoom",
			subType: "inside"
		}, function(e) {
			R(Bs(e).infoList, function(n) {
				var i = n.model.uid, a = r.get(i) || r.set(i, Fd(t, n.model));
				(a.dataZoomInfoMap || (a.dataZoomInfoMap = G())).set(e.uid, {
					dzReferCoordSysInfo: n,
					model: e,
					getRange: null
				});
			});
		}), r.each(function(e) {
			var n = e.controller, i, a = e.dataZoomInfoMap;
			if (a) {
				var o = a.keys()[0];
				o != null && (i = a.get(o));
			}
			if (!i) Pd(r, e);
			else {
				var s = Rd(a, e, t);
				n.enable(s.controlType, s.opt), rM(e, "dispatchAction", i.model.get("throttle", !0), "fixRate");
			}
		});
	});
}
var Bd, Vd = t((() => {
	Na(), cM(), Z(), q(), qs(), Bd = rh();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/dataZoom/InsideZoomView.js
function Hd(e) {
	return function(t, n, r, i) {
		var a = this.range, o = a.slice(), s = t.axisModels[0];
		if (s && (Pa(e(o, s, t, n, r, i), o, [0, 100], "all"), this.range = o, a[0] !== o[0] || a[1] !== o[1])) return o;
	};
}
var Ud, Wd, Gd, Kd = t((() => {
	M(), $s(), La(), Vd(), q(), Ud = function(e) {
		j(t, e);
		function t() {
			var t = e !== null && e.apply(this, arguments) || this;
			return t.type = "dataZoom.inside", t;
		}
		return t.prototype.render = function(t, n, r) {
			e.prototype.render.apply(this, arguments), t.noTarget() ? this._clear() : (this.range = t.getPercentRange(), function(e, t, n) {
				Bd(e).coordSysRecordMap.each(function(e) {
					var r = e.dataZoomInfoMap.get(t.uid);
					r && (r.getRange = n);
				});
			}(r, t, {
				pan: K(Wd.pan, this),
				zoom: K(Wd.zoom, this),
				scrollMove: K(Wd.scrollMove, this)
			}));
		}, t.prototype.dispose = function() {
			this._clear(), e.prototype.dispose.apply(this, arguments);
		}, t.prototype._clear = function() {
			Nd(this.api, this.dataZoomModel), this.range = null;
		}, t.type = "dataZoom.inside", t;
	}(Qs), Wd = {
		zoom: function(e, t, n, r) {
			var i = this.range, a = i.slice(), o = e.axisModels[0];
			if (o) {
				var s = Gd[t](null, [r.originX, r.originY], o, n, e), c = (s.signal > 0 ? s.pixelStart + s.pixelLength - s.pixel : s.pixel - s.pixelStart) / s.pixelLength * (a[1] - a[0]) + a[0], l = Math.max(1 / r.scale, 0);
				a[0] = (a[0] - c) * l + c, a[1] = (a[1] - c) * l + c;
				var u = this.dataZoomModel.findRepresentativeAxisProxy().getMinMaxSpan();
				if (Pa(0, a, [0, 100], 0, u.minSpan, u.maxSpan), this.range = a, i[0] !== a[0] || i[1] !== a[1]) return a;
			}
		},
		pan: Hd(function(e, t, n, r, i, a) {
			var o = Gd[r]([a.oldX, a.oldY], [a.newX, a.newY], t, i, n);
			return o.signal * (e[1] - e[0]) * o.pixel / o.pixelLength;
		}),
		scrollMove: Hd(function(e, t, n, r, i, a) {
			return Gd[r]([0, 0], [a.scrollDelta, a.scrollDelta], t, i, n).signal * (e[1] - e[0]) * a.scrollDelta;
		})
	}, Gd = {
		grid: function(e, t, n, r, i) {
			var a = n.axis, o = {}, s = i.model.coordinateSystem.getRect();
			return e = e || [0, 0], a.dim === "x" ? (o.pixel = t[0] - e[0], o.pixelLength = s.width, o.pixelStart = s.x, o.signal = a.inverse ? 1 : -1) : (o.pixel = t[1] - e[1], o.pixelLength = s.height, o.pixelStart = s.y, o.signal = a.inverse ? -1 : 1), o;
		},
		polar: function(e, t, n, r, i) {
			var a = n.axis, o = {}, s = i.model.coordinateSystem, c = s.getRadiusAxis().getExtent(), l = s.getAngleAxis().getExtent();
			return e = e ? s.pointToCoord(e) : [0, 0], t = s.pointToCoord(t), n.mainType === "radiusAxis" ? (o.pixel = t[0] - e[0], o.pixelLength = c[1] - c[0], o.pixelStart = c[0], o.signal = a.inverse ? 1 : -1) : (o.pixel = t[1] - e[1], o.pixelLength = l[1] - l[0], o.pixelStart = l[0], o.signal = a.inverse ? -1 : 1), o;
		},
		singleAxis: function(e, t, n, r, i) {
			var a = n.axis, o = i.model.coordinateSystem.getRect(), s = {};
			return e = e || [0, 0], a.orient === "horizontal" ? (s.pixel = t[0] - e[0], s.pixelLength = o.width, s.pixelStart = o.x, s.signal = a.inverse ? 1 : -1) : (s.pixel = t[1] - e[1], s.pixelLength = o.height, s.pixelStart = o.y, s.signal = a.inverse ? -1 : 1), s;
		}
	};
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/dataZoom/installDataZoomInside.js
function qd(e) {
	Mc(e), e.registerComponentModel(jd), e.registerComponentView(Ud), zd(e);
}
var Jd = t((() => {
	Md(), Kd(), Vd(), Pc();
})), Yd, Xd = t((() => {
	M(), Zs(), h9(), rT(), Yd = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n;
		}
		return t.type = "dataZoom.slider", t.layoutMode = "box", t.defaultOption = p9(Xs.defaultOption, {
			show: !0,
			right: "ph",
			top: "ph",
			width: "ph",
			height: "ph",
			left: null,
			bottom: null,
			borderColor: Q.color.accent10,
			borderRadius: 0,
			backgroundColor: Q.color.transparent,
			dataBackground: {
				lineStyle: {
					color: Q.color.accent30,
					width: .5
				},
				areaStyle: {
					color: Q.color.accent20,
					opacity: .2
				}
			},
			selectedDataBackground: {
				lineStyle: {
					color: Q.color.accent40,
					width: .5
				},
				areaStyle: {
					color: Q.color.accent20,
					opacity: .3
				}
			},
			fillerColor: "rgba(135,175,274,0.2)",
			handleIcon: "path://M-9.35,34.56V42m0-40V9.5m-2,0h4a2,2,0,0,1,2,2v21a2,2,0,0,1-2,2h-4a2,2,0,0,1-2-2v-21A2,2,0,0,1-11.35,9.5Z",
			handleSize: "100%",
			handleStyle: {
				color: Q.color.neutral00,
				borderColor: Q.color.accent20
			},
			moveHandleSize: 7,
			moveHandleIcon: "path://M-320.9-50L-320.9-50c18.1,0,27.1,9,27.1,27.1V85.7c0,18.1-9,27.1-27.1,27.1l0,0c-18.1,0-27.1-9-27.1-27.1V-22.9C-348-41-339-50-320.9-50z M-212.3-50L-212.3-50c18.1,0,27.1,9,27.1,27.1V85.7c0,18.1-9,27.1-27.1,27.1l0,0c-18.1,0-27.1-9-27.1-27.1V-22.9C-239.4-41-230.4-50-212.3-50z M-103.7-50L-103.7-50c18.1,0,27.1,9,27.1,27.1V85.7c0,18.1-9,27.1-27.1,27.1l0,0c-18.1,0-27.1-9-27.1-27.1V-22.9C-130.9-41-121.8-50-103.7-50z",
			moveHandleStyle: {
				color: Q.color.accent40,
				opacity: .5
			},
			showDetail: !0,
			showDataShadow: "auto",
			realtime: !0,
			zoomLock: !1,
			textStyle: { color: Q.color.tertiary },
			brushSelect: !0,
			brushStyle: {
				color: Q.color.accent30,
				opacity: .3
			},
			emphasis: {
				handleLabel: { show: !0 },
				handleStyle: { borderColor: Q.color.accent40 },
				moveHandleStyle: { opacity: .8 }
			},
			defaultLocationEdgeGap: 15
		}), t;
	}(Xs);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/dataZoom/SliderZoomView.js
function Zd(e, t, n, r) {
	var i = e.get("labelFormatter"), a = e.get("labelPrecision");
	(a == null || a === "auto") && (a = n.valuePrecision);
	var o = n.value[t], s = o == null || isNaN(o) ? "" : _H(r) || hH(r) ? r.getLabel({ value: Math.round(o) }) : isFinite(a) ? Ef(o, a, !0) : o + "";
	return V(i) ? i(o, s) : H(i) ? i.replace("{value}", s) : s;
}
function Qd(e) {
	return {
		x: "y",
		y: "x",
		radius: "angle",
		angle: "radius"
	}[e];
}
var $d, Df, Of, kf, Af, jf, Mf, Nf, Pf, Ff, If = t((() => {
	M(), q(), ci(), r7(), cM(), $s(), X(), Sw(), La(), qs(), f3(), nF(), x7(), rT(), TH(), $d = ty, Df = 1, Of = 30, kf = 7, Af = "horizontal", jf = "vertical", Mf = 5, Nf = [
		"line",
		"bar",
		"candlestick",
		"scatter"
	], Pf = {
		easing: "cubicOut",
		duration: 100,
		delay: 0
	}, Ff = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n._displayables = {}, n;
		}
		return t.prototype.init = function(e, t) {
			this.api = t, this._onBrush = K(this._onBrush, this), this._onBrushEnd = K(this._onBrushEnd, this);
		}, t.prototype.render = function(t, n, r, i) {
			e.prototype.render.apply(this, arguments), rM(this, "_dispatchZoomAction", t.get("throttle"), "fixRate"), this._orient = t.getOrient(), t.get("show") === !1 ? this.group.removeAll() : t.noTarget() ? (this._clear(), this.group.removeAll()) : (i && i.type === "dataZoom" && i.from === this.uid || this._buildView(), this._updateView());
		}, t.prototype.dispose = function() {
			this._clear(), e.prototype.dispose.apply(this, arguments);
		}, t.prototype._clear = function() {
			iM(this, "_dispatchZoomAction");
			var e = this.api.getZr();
			e.off("mousemove", this._onBrush), e.off("mouseup", this._onBrushEnd);
		}, t.prototype._buildView = function() {
			var e = this.group;
			e.removeAll(), this._brushing = !1, this._displayables.brushRect = null, this._resetLocation(), this._resetInterval();
			var t = this._displayables.sliderGroup = new hf();
			this._renderBackground(), this._renderHandle(), this._renderDataShadow(), e.add(t), this._positionGroup();
		}, t.prototype._resetLocation = function() {
			var e = this.dataZoomModel, t = this.api, n = e.get("brushSelect") ? kf : 0, r = pw(e, t).refContainer, i = this._findCoordRect(), a = e.get("defaultLocationEdgeGap", !0) || 0, o = this._orient === Af ? {
				right: r.width - i.x - i.width,
				top: r.height - Of - a - n,
				width: i.width,
				height: Of
			} : {
				right: a,
				top: i.y,
				width: Of,
				height: i.height
			}, s = gw(e.option);
			R([
				"right",
				"top",
				"width",
				"height"
			], function(e) {
				s[e] === "ph" && (s[e] = o[e]);
			});
			var c = fw(s, r);
			this._location = {
				x: c.x,
				y: c.y
			}, this._size = [c.width, c.height], this._orient === jf && this._size.reverse();
		}, t.prototype._positionGroup = function() {
			var e = this.group, t = this._location, n = this._orient, r = this.dataZoomModel.getFirstTargetAxisModel(), i = r && r.get("inverse"), a = this._displayables.sliderGroup, o = (this._dataShadowInfo || {}).otherAxisInverse;
			a.attr(n === Af && !i ? {
				scaleY: o ? 1 : -1,
				scaleX: 1
			} : n === Af && i ? {
				scaleY: o ? 1 : -1,
				scaleX: -1
			} : n === jf && !i ? {
				scaleY: o ? -1 : 1,
				scaleX: 1,
				rotation: Math.PI / 2
			} : {
				scaleY: o ? -1 : 1,
				scaleX: -1,
				rotation: Math.PI / 2
			});
			var s = e.getBoundingRect([a]), c = isNaN(s.x) ? 0 : s.x, l = isNaN(s.y) ? 0 : s.y;
			e.x = t.x - c, e.y = t.y - l, e.markRedraw();
		}, t.prototype._getViewExtent = function() {
			return [0, this._size[0]];
		}, t.prototype._renderBackground = function() {
			var e = this.dataZoomModel, t = this._size, n = this._displayables.sliderGroup, r = e.get("brushSelect");
			n.add(new $d({
				silent: !0,
				shape: {
					x: 0,
					y: 0,
					width: t[0],
					height: t[1]
				},
				style: { fill: e.get("backgroundColor") },
				z2: -40
			}));
			var i = new $d({
				shape: {
					x: 0,
					y: 0,
					width: t[0],
					height: t[1]
				},
				style: { fill: "transparent" },
				z2: 0,
				onclick: K(this._onClickPanel, this)
			}), a = this.api.getZr();
			r ? (i.on("mousedown", this._onBrushStart, this), i.cursor = "crosshair", a.on("mousemove", this._onBrush), a.on("mouseup", this._onBrushEnd)) : (a.off("mousemove", this._onBrush), a.off("mouseup", this._onBrushEnd)), n.add(i);
		}, t.prototype._renderDataShadow = function() {
			var e = this._dataShadowInfo = this._prepareDataShadowInfo();
			if (this._displayables.dataShadowSegs = [], !e) return;
			var t = this._size, n = this._shadowSize || [], r = e.series, i = r.getRawData(), a = r.getShadowDim && r.getShadowDim(), o = a && i.getDimensionInfo(a) ? r.getShadowDim() : e.otherDim;
			if (o == null) return;
			var s = this._shadowPolygonPts, c = this._shadowPolylinePts;
			if (i !== this._shadowData || o !== this._shadowDim || t[0] !== n[0] || t[1] !== n[1]) {
				var l = i.getDataExtent(e.thisDim), u = i.getDataExtent(o), d = (u[1] - u[0]) * .3;
				u = [u[0] - d, u[1] + d];
				var f = [0, t[1]], p = [0, t[0]], m = [[t[0], 0], [0, 0]], h = [], g = p[1] / Math.max(1, i.count() - 1), _ = t[0] / (l[1] - l[0]), v = e.thisAxis.type === "time", y = -g, b = Math.round(i.count() / t[0]), x;
				i.each([e.thisDim, o], function(e, t, n) {
					if (b > 0 && n % b) v || (y += g);
					else {
						y = v ? (+e - l[0]) * _ : y + g;
						var r = t == null || isNaN(t) || t === "", i = r ? 0 : Cf(t, u, f, !0);
						r && !x && n ? (m.push([m[m.length - 1][0], 0]), h.push([h[h.length - 1][0], 0])) : !r && x && (m.push([y, 0]), h.push([y, 0])), r || (m.push([y, i]), h.push([y, i])), x = r;
					}
				}), s = this._shadowPolygonPts = m, c = this._shadowPolylinePts = h;
			}
			this._shadowData = i, this._shadowDim = o, this._shadowSize = [t[0], t[1]];
			var S = this.dataZoomModel;
			function C(e) {
				var t = S.getModel(e ? "selectedDataBackground" : "dataBackground"), n = new hf(), r = new mb({
					shape: { points: s },
					segmentIgnoreThreshold: 1,
					style: t.getModel("areaStyle").getAreaStyle(),
					silent: !0,
					z2: -20
				}), i = new _b({
					shape: { points: c },
					segmentIgnoreThreshold: 1,
					style: t.getModel("lineStyle").getLineStyle(),
					silent: !0,
					z2: -19
				});
				return n.add(r), n.add(i), n;
			}
			for (var w = 0; w < 3; w++) {
				var T = C(w === 1);
				this._displayables.sliderGroup.add(T), this._displayables.dataShadowSegs.push(T);
			}
		}, t.prototype._prepareDataShadowInfo = function() {
			var e = this.dataZoomModel, t = e.get("showDataShadow");
			if (t !== !1) {
				var n, r = this.ecModel;
				return e.eachTargetAxis(function(i, a) {
					R(e.getAxisProxy(i, a).getTargetSeriesModels(), function(e) {
						if (!n && !(t !== !0 && xe(Nf, e.get("type")) < 0)) {
							var o = r.getComponent(Rs(i), a).axis, s = Qd(i), c, l = e.coordinateSystem;
							s != null && l.getOtherAxis && (c = l.getOtherAxis(o).inverse), s = e.getData().mapDimension(s), n = {
								thisAxis: o,
								series: e,
								thisDim: e.getData().mapDimension(i),
								otherDim: s,
								otherAxisInverse: c
							};
						}
					}, this);
				}, this), n;
			}
		}, t.prototype._renderHandle = function() {
			var e = this.group, t = this._displayables, n = t.handles = [null, null], r = t.handleLabels = [null, null], i = this._displayables.sliderGroup, a = this._size, o = this.dataZoomModel, s = this.api, c = o.get("borderRadius") || 0, l = o.get("brushSelect"), u = t.filler = new $d({
				silent: l,
				style: { fill: o.get("fillerColor") },
				textConfig: { position: "inside" }
			});
			i.add(u), i.add(new $d({
				silent: !0,
				subPixelOptimize: !0,
				shape: {
					x: 0,
					y: 0,
					width: a[0],
					height: a[1],
					r: c
				},
				style: {
					stroke: o.get("dataBackgroundColor") || o.get("borderColor"),
					lineWidth: Df,
					fill: Q.color.transparent
				}
			})), R([0, 1], function(t) {
				var a = o.get("handleIcon");
				!eF[a] && a.indexOf("path://") < 0 && a.indexOf("image://") < 0 && (a = "path://" + a);
				var s = yP(a, -1, 0, 2, 2, null, !0);
				s.attr({
					cursor: this._orient === "vertical" ? "ns-resize" : "ew-resize",
					draggable: !0,
					drift: K(this._onDragMove, this, t),
					ondragend: K(this._onDragEnd, this),
					onmouseover: K(this._onOverDataInfoTriggerArea, this, !0),
					onmouseout: K(this._onOverDataInfoTriggerArea, this, !1),
					z2: 5
				});
				var c = s.getBoundingRect(), l = o.get("handleSize");
				this._handleHeight = nm(l, this._size[1]), this._handleWidth = c.width / c.height * this._handleHeight, s.setStyle(o.getModel("handleStyle").getItemStyle()), s.style.strokeNoScale = !0, s.rectHover = !0, s.ensureState("emphasis").style = o.getModel(["emphasis", "handleStyle"]).getItemStyle(), _4(s);
				var u = o.get("handleColor");
				u != null && (s.style.fill = u), i.add(n[t] = s);
				var d = o.getModel("textStyle"), f = (o.get("handleLabel") || {}).show || !1;
				e.add(r[t] = new hy({
					silent: !0,
					invisible: !f,
					style: c7(d, {
						x: 0,
						y: 0,
						text: "",
						verticalAlign: "middle",
						align: "center",
						fill: d.getTextColor(),
						font: d.getFont()
					}),
					z2: 10
				}));
			}, this);
			var d = u;
			if (l) {
				var f = nm(o.get("moveHandleSize"), a[1]), p = t.moveHandle = new ty({
					style: o.getModel("moveHandleStyle").getItemStyle(),
					silent: !0,
					shape: {
						r: [
							0,
							0,
							2,
							2
						],
						y: a[1] - .5,
						height: f
					}
				}), m = f * .8, h = t.moveHandleIcon = yP(o.get("moveHandleIcon"), -m / 2, -m / 2, m, m, Q.color.neutral00, !0);
				h.silent = !0, h.y = a[1] + f / 2 - .5, p.ensureState("emphasis").style = o.getModel(["emphasis", "moveHandleStyle"]).getItemStyle();
				var g = Math.min(a[1] / 2, Math.max(f, 10));
				(d = t.moveZone = new ty({
					invisible: !0,
					shape: {
						y: a[1] - g,
						height: f + g
					}
				})).on("mouseover", function() {
					s.enterEmphasis(p);
				}).on("mouseout", function() {
					s.leaveEmphasis(p);
				}), i.add(p), i.add(h), i.add(d);
			}
			d.attr({
				draggable: !0,
				cursor: "grab",
				drift: K(this._onActualMoveZoneDrift, this),
				ondragstart: K(this._onActualMoveZoneDragStart, this),
				ondragend: K(this._onActualMoveZoneDragEnd, this),
				onmouseover: K(this._onOverDataInfoTriggerArea, this, !0),
				onmouseout: K(this._onOverDataInfoTriggerArea, this, !1)
			});
		}, t.prototype._resetInterval = function() {
			var e = this._range = this.dataZoomModel.getPercentRange(), t = this._getViewExtent();
			this._handleEnds = [Cf(e[0], [0, 100], t, !0), Cf(e[1], [0, 100], t, !0)];
		}, t.prototype._updateInterval = function(e, t) {
			var n = this.dataZoomModel, r = this._handleEnds, i = this._getViewExtent(), a = n.findRepresentativeAxisProxy().getMinMaxSpan(), o = [0, 100];
			Pa(t, r, i, n.get("zoomLock") ? "all" : e, a.minSpan == null ? null : Cf(a.minSpan, o, i, !0), a.maxSpan == null ? null : Cf(a.maxSpan, o, i, !0));
			var s = this._range, c = this._range = ep([Cf(r[0], i, o, !0), Cf(r[1], i, o, !0)]);
			return !s || s[0] !== c[0] || s[1] !== c[1];
		}, t.prototype._updateView = function(e) {
			var t = this._displayables, n = this._handleEnds, r = ep(n.slice()), i = this._size;
			R([0, 1], function(e) {
				var r = t.handles[e], a = this._handleHeight;
				r.attr({
					scaleX: a / 2,
					scaleY: a / 2,
					x: n[e] + (e ? -1 : 1),
					y: i[1] / 2 - a / 2
				});
			}, this), t.filler.setShape({
				x: r[0],
				y: 0,
				width: r[1] - r[0],
				height: i[1]
			});
			var a = {
				x: r[0],
				width: r[1] - r[0]
			};
			t.moveHandle && (t.moveHandle.setShape(a), t.moveZone.setShape(a), t.moveZone.getBoundingRect(), t.moveHandleIcon && t.moveHandleIcon.attr("x", a.x + a.width / 2));
			for (var o = t.dataShadowSegs, s = [
				0,
				r[0],
				r[1],
				i[0]
			], c = 0; c < o.length; c++) {
				var l = o[c], u = l.getClipPath();
				u || (u = new ty(), l.setClipPath(u)), u.setShape({
					x: s[c],
					y: 0,
					width: s[c + 1] - s[c],
					height: i[1]
				});
			}
			this._updateDataInfo(e);
		}, t.prototype._updateDataInfo = function(e) {
			var t = this.dataZoomModel, n = this._displayables, r = n.handleLabels, i = this._orient, a = ["", ""];
			if (t.get("showDetail")) {
				var o = t.findRepresentativeAxisProxy(), s = o.getAxisModel().axis.scale;
				if (o) {
					var c = this._range, l;
					if (e) {
						var u = {
							start: c[0],
							end: c[1]
						}, d = Us(t, o);
						if (d) {
							var f = d.calculateDataWindow(u).percentInverted;
							u = {
								start: f[0],
								end: f[1]
							};
						}
						l = o.calculateDataWindow(u);
					} else l = o.getWindow();
					a = [Zd(t, 0, l, s), Zd(t, 1, l, s)];
				}
			}
			var p = ep(this._handleEnds.slice());
			m.call(this, 0), m.call(this, 1);
			function m(e) {
				var t = xx(n.handles[e].parent, this.group), o = Cx(e === 0 ? "right" : "left", t), s = this._handleWidth / 2 + Mf, c = Sx([p[e] + (e === 0 ? -s : s), this._size[1] / 2], t);
				r[e].setStyle({
					x: c[0],
					y: c[1],
					verticalAlign: i === Af ? "middle" : o,
					align: i === Af ? o : "center",
					text: a[e]
				});
			}
		}, t.prototype._onOverDataInfoTriggerArea = function(e) {
			this._isOverDataInfoTriggerArea = e, this._showDataInfo(e);
		}, t.prototype._showDataInfo = function(e) {
			var t = (this.dataZoomModel.get("handleLabel") || {}).show || !1, n = this.dataZoomModel.getModel(["emphasis", "handleLabel"]).get("show") || !1, r = e || this._dragging ? n : t, i = this._displayables, a = i.handleLabels;
			a[0].attr("invisible", !r), a[1].attr("invisible", !r), i.moveHandle && this.api[r ? "enterEmphasis" : "leaveEmphasis"](i.moveHandle, 1);
		}, t.prototype._onActualMoveZoneDrift = function(e, t, n) {
			this.api.getZr().setCursorStyle("grabbing"), this._onDragMove("all", e, t, n);
		}, t.prototype._onActualMoveZoneDragStart = function(e) {
			e.target.attr("cursor", "grabbing"), this._showDataInfo(!0);
		}, t.prototype._onActualMoveZoneDragEnd = function(e) {
			e.target.attr("cursor", "grab"), this._onDragEnd();
		}, t.prototype._onDragMove = function(e, t, n, r) {
			this._dragging = !0, si(r.event);
			var i = this._displayables.sliderGroup.getLocalTransform(), a = Sx([t, n], i, !0), o = this._updateInterval(e, a[0]), s = this.dataZoomModel.get("realtime");
			this._updateView(!s), o && s && this._dispatchZoomAction(!0);
		}, t.prototype._onDragEnd = function() {
			this._dragging = !1, this._isOverDataInfoTriggerArea || this._showDataInfo(!1), !this.dataZoomModel.get("realtime") && this._dispatchZoomAction(!1);
		}, t.prototype._onClickPanel = function(e) {
			var t = this._size, n = this._displayables.sliderGroup.transformCoordToLocal(e.offsetX, e.offsetY);
			if (!(n[0] < 0 || n[0] > t[0] || n[1] < 0 || n[1] > t[1])) {
				var r = this._handleEnds, i = (r[0] + r[1]) / 2, a = this._updateInterval("all", n[0] - i);
				this._updateView(), a && this._dispatchZoomAction(!1);
			}
		}, t.prototype._onBrushStart = function(e) {
			var t = e.offsetX, n = e.offsetY;
			this._brushStart = new J(t, n), this._brushing = !0, this._brushStartTime = +/* @__PURE__ */ new Date();
		}, t.prototype._onBrushEnd = function(e) {
			if (this._brushing) {
				var t = this._displayables.brushRect;
				if (this._brushing = !1, t) {
					t.attr("ignore", !0);
					var n = t.shape;
					if (!(+/* @__PURE__ */ new Date() - this._brushStartTime < 200 && Math.abs(n.width) < 5)) {
						var r = this._getViewExtent(), i = [0, 100], a = this._handleEnds = [n.x, n.x + n.width], o = this.dataZoomModel.findRepresentativeAxisProxy().getMinMaxSpan();
						Pa(0, a, r, 0, o.minSpan == null ? null : Cf(o.minSpan, i, r, !0), o.maxSpan == null ? null : Cf(o.maxSpan, i, r, !0)), this._range = ep([Cf(a[0], r, i, !0), Cf(a[1], r, i, !0)]), this._updateView(), this._dispatchZoomAction(!1);
					}
				}
			}
		}, t.prototype._onBrush = function(e) {
			this._brushing && (si(e.event), this._updateBrushRect(e.offsetX, e.offsetY));
		}, t.prototype._updateBrushRect = function(e, t) {
			var n = this._displayables, r = this.dataZoomModel, i = n.brushRect;
			i || (i = n.brushRect = new $d({
				silent: !0,
				style: r.getModel("brushStyle").getItemStyle()
			}), n.sliderGroup.add(i)), i.attr("ignore", !1);
			var a = this._brushStart, o = this._displayables.sliderGroup, s = o.transformCoordToLocal(e, t), c = o.transformCoordToLocal(a.x, a.y), l = this._size;
			s[0] = Math.max(Math.min(l[0], s[0]), 0), i.setShape({
				x: c[0],
				y: 0,
				width: s[0] - c[0],
				height: l[1]
			});
		}, t.prototype._dispatchZoomAction = function(e) {
			var t = this._range;
			this.api.dispatchAction({
				type: "dataZoom",
				from: this.uid,
				dataZoomId: this.dataZoomModel.id,
				animation: e ? Pf : null,
				start: t[0],
				end: t[1]
			});
		}, t.prototype._findCoordRect = function() {
			var e, t = Bs(this.dataZoomModel).infoList;
			if (!e && t.length) {
				var n = t[0].model.coordinateSystem;
				e = n.getRect && n.getRect();
			}
			if (!e) {
				var r = this.api.getWidth(), i = this.api.getHeight();
				e = {
					x: r * .2,
					y: i * .2,
					width: r * .6,
					height: i * .6
				};
			}
			return e;
		}, t.type = "dataZoom.slider", t;
	}(Qs);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/dataZoom/installDataZoomSlider.js
function Lf(e) {
	e.registerComponentModel(Yd), e.registerComponentView(Ff), Mc(e);
}
var Rf = t((() => {
	Xd(), If(), Pc();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/dataZoom/install.js
function zf(e) {
	rK(qd), rK(Lf);
}
var Bf = t((() => {
	oK(), Jd(), Rf();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/visual/aria.js
function Vf(e, t) {
	var n = e.getModel("aria");
	if (!n.get("enabled")) return;
	var r = Wf(e).scope || (Wf(e).scope = {}), i = I(Hf);
	ve(i.label, e.getLocaleModel().get("aria"), !1), ve(n.option, i, !1), function() {
		if (n.getModel("decal").get("show")) {
			var t = G();
			e.eachSeries(function(e) {
				e.isColorBySeries() || (Uf(e).scope = t.get(e.type) || t.set(e.type, {}));
			}), e.eachSeries(function(t) {
				if (V(t.enableAriaDecal)) {
					t.enableAriaDecal();
					return;
				}
				var n = t.getData();
				if (t.isColorBySeries()) {
					var i = ST(t.ecModel, t.name, r, e.getSeriesCount()), a = n.getVisual("decal");
					n.setVisual("decal", u(a, i));
				} else {
					var o = t.getRawData(), s = {}, c = Uf(t).scope;
					n.each(function(e) {
						var t = n.getRawIndex(e);
						s[t] = e;
					});
					var l = o.count();
					o.each(function(e) {
						var r = s[e], i = o.getName(e) || e + "", a = ST(t.ecModel, i, c, l), d = n.getItemVisual(r, "decal");
						n.setItemVisual(r, "decal", u(d, a));
					});
				}
				function u(e, t) {
					var n = e ? L(L({}, t), e) : t;
					return n.dirty = !0, n;
				}
			});
		}
	}(), function() {
		var r = t.getZr().dom;
		if (r) {
			var i = e.getLocaleModel().get("aria"), o = n.getModel("label");
			if (o.option = be(o.option, i), o.get("enabled")) {
				if (r.setAttribute("role", "img"), o.get("description")) r.setAttribute("aria-label", o.get("description"));
				else {
					var s = e.getSeriesCount(), c = o.get(["data", "maxCount"]) || 10, l = o.get(["series", "maxCount"]) || 10, u = Math.min(s, l), d;
					if (!(s < 1)) {
						var f = function() {
							var t = e.get("title");
							return t && t.length && (t = t[0]), t && t.text;
						}();
						d = f ? a(o.get(["general", "withTitle"]), { title: f }) : o.get(["general", "withoutTitle"]);
						var p = [], m = s > 1 ? o.get([
							"series",
							"multiple",
							"prefix"
						]) : o.get([
							"series",
							"single",
							"prefix"
						]);
						d += a(m, { seriesCount: s }), e.eachSeries(function(t, n) {
							if (n < u) {
								var r = void 0, i = t.get("name") ? "withName" : "withoutName";
								r = s > 1 ? o.get([
									"series",
									"multiple",
									i
								]) : o.get([
									"series",
									"single",
									i
								]), r = a(r, {
									seriesId: t.seriesIndex,
									seriesName: t.get("name"),
									seriesType: function(t) {
										var n = e.getLocaleModel().get(["series", "typeNames"]);
										return n[t] || n.chart;
									}(t.subType)
								});
								var l = t.getData();
								if (l.count() > c) {
									var d = o.get(["data", "partialData"]);
									r += a(d, { displayCnt: c });
								} else r += o.get(["data", "allData"]);
								for (var f = o.get([
									"data",
									"separator",
									"middle"
								]), m = o.get([
									"data",
									"separator",
									"end"
								]), h = o.get(["data", "excludeDimensionId"]), g = [], _ = 0; _ < l.count(); _++) if (_ < c) {
									var v = l.getName(_), y = h ? Ee(l.getValues(_), function(e, t) {
										return xe(h, t) === -1;
									}) : l.getValues(_), b = o.get(["data", v ? "withName" : "withoutName"]);
									g.push(a(b, {
										name: v,
										value: y.join(f)
									}));
								}
								r += g.join(f) + m, p.push(r);
							}
						});
						var h = o.getModel([
							"series",
							"multiple",
							"separator"
						]), g = h.get("middle"), _ = h.get("end");
						d += p.join(g) + _, r.setAttribute("aria-label", d);
					}
				}
			}
		}
	}();
	function a(e, t) {
		if (!H(e)) return e;
		var n = e;
		return R(t, function(e, t) {
			n = n.replace(RegExp("\\{\\s*" + t + "\\s*\\}", "g"), e);
		}), n;
	}
}
var Hf, Uf, Wf, Gf, Kf = t((() => {
	q(), Z(), tE(), Hf = {
		label: { enabled: !0 },
		decal: { show: !1 }
	}, Uf = rh(), Wf = rh(), Gf = wh(Vf);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/aria/preprocessor.js
function qf(e) {
	if (e && e.aria) {
		var t = e.aria;
		t.show != null && (t.enabled = t.show), t.label = t.label || {}, R([
			"description",
			"general",
			"series",
			"data"
		], function(e) {
			t[e] != null && (t.label[e] = t[e]);
		});
	}
}
var Jf = t((() => {
	q();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/aria/install.js
function Yf(e) {
	e.registerPreprocessor(qf), e.registerVisual(e.PRIORITY.VISUAL.ARIA, Gf);
}
var Xf = t((() => {
	Kf(), Jf();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/dataset/install.js
function Zf(e) {
	e.registerComponentModel(Qf), e.registerComponentView($f);
}
var Qf, $f, Dp = t((() => {
	M(), Ew(), _j(), i2(), uA(), Qf = function(e) {
		j(t, e);
		function t() {
			var t = e !== null && e.apply(this, arguments) || this;
			return t.type = "dataset", t;
		}
		return t.prototype.init = function(t, n, r) {
			e.prototype.init.call(this, t, n, r), this._sourceManager = new lA(this), oA(this);
		}, t.prototype.mergeOption = function(t, n) {
			e.prototype.mergeOption.call(this, t, n), oA(this);
		}, t.prototype.optionUpdated = function() {
			this._sourceManager.dirty();
		}, t.prototype.getSourceManager = function() {
			return this._sourceManager;
		}, t.type = "dataset", t.defaultOption = { seriesLayoutBy: r2 }, t;
	}(Tw), $f = function(e) {
		j(t, e);
		function t() {
			var t = e !== null && e.apply(this, arguments) || this;
			return t.type = "dataset", t;
		}
		return t.type = "dataset", t;
	}(gj);
})), Op = t((() => {
	Vi(), Ls(), M(), oK(), Oi(), Ya(), r7(), Do(), uQ(), Fs(), Ew(), Gn(), q(), gW(), Z(), sq(), wd(), X(), mW(), Sw(), nK(), SG(), aG(), x7(), l9(), Sy(), _j(), yV(), nq(), bQ(), SQ(), Hn(), rT(), h9(), iU(), $n(), TH(), ga(), ld(), s2(), rr(), gf(), yv(), d6(), ny(), m6(), Sb(), hb(), vb(), c6(), l8(), d8(), hv(), Ec(), dm(), Ye(), hj(), vT(), ej(), nF(), cw(), i2(), Na(), f3(), SI(), r1(), ji(), nZ(), cM(), La(), _g(), cr(), Ki(), aB(), Yi(), ew(), tS(), xi(), nH(), eU(), Tv(), Cl(), lx(), Zs(), $s(), Pc(), Ic(), yy(), ce(), tB(), ci(), pQ(), xT(), Gl(), Yl(), cV(), EO(), nY(), lk(), Ad(), Od(), Wu(), Bf(), Jd(), Rf(), Xf(), Dp();
})), kp = t((() => {
	Op();
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/canvas/Layer.js
function Ap(e, t, n) {
	var r = me.createCanvas(), i = t.getWidth(), a = t.getHeight(), o = r.style;
	return o && (o.position = "absolute", o.left = "0", o.top = "0", o.width = i + "px", o.height = a + "px", r.setAttribute("data-zr-dom-id", e)), r.width = i * n, r.height = a * n, r;
}
function jp(e) {
	return !e.__cursors.get(0);
}
function Mp(e) {
	var t = e.__cursors.get(0);
	return {
		startIdx: t ? t.startIdx : 0,
		endIdx: t ? t.endIdx : 0
	};
}
var Np, Pp = t((() => {
	M(), q(), wu(), S8(), cr(), pI(), ga(), po(), he(), Np = function(e) {
		j(t, e);
		function t(t, n, r) {
			var i = e.call(this) || this;
			i.motionBlur = !1, i.lastFrameAlpha = .7, i.dpr = 1, i.virtual = !1, i.config = {}, i.zlevel = 0, i.zlevel2 = 0, i.maxRepaintRectCount = 5, i.__dirty = !0, i.__firstTimePaint = !0, i.__prevIdx = {
				startIdx: 0,
				endIdx: 0
			};
			var a;
			r = r || yu, typeof t == "string" ? a = Ap(t, n, r) : U(t) && (a = t, t = a.id), i.id = t, i.dom = a;
			var o = a.style;
			return o && (xt(a), a.onselectstart = function() {
				return !1;
			}, o.padding = "0", o.margin = "0", o.borderWidth = "0"), i.painter = n, i.dpr = r, i;
		}
		return t.prototype.afterBrush = function() {
			this.__prevIdx = Mp(this);
		}, t.prototype.initContext = function() {
			this.ctx = this.dom.getContext("2d"), this.ctx.dpr = this.dpr;
		}, t.prototype.setUnpainted = function() {
			this.__firstTimePaint = !0;
		}, t.prototype.createBackBuffer = function() {
			var e = this.dpr;
			this.domBack = Ap("back-" + this.id, this.painter, e), this.ctxBack = this.domBack.getContext("2d"), e !== 1 && this.ctxBack.scale(e, e);
		}, t.prototype.createRepaintRects = function(e, t, n, r) {
			if (this.__firstTimePaint) return this.__firstTimePaint = !1, null;
			var i = [], a = this.maxRepaintRectCount, o = !1, s = new Y(0, 0, 0, 0);
			function c(e) {
				if (e.isFinite() && !e.isZero()) {
					if (i.length === 0) {
						var t = new Y(0, 0, 0, 0);
						t.copy(e), i.push(t);
					} else {
						for (var n = !1, r = 1e400, c = 0, l = 0; l < i.length; ++l) {
							var u = i[l];
							if (u.intersect(e)) {
								var d = new Y(0, 0, 0, 0);
								d.copy(u), d.union(e), i[l] = d, n = !0;
								break;
							}
							if (o) {
								s.copy(e), s.union(u);
								var f = e.width * e.height, p = u.width * u.height, m = s.width * s.height - f - p;
								m < r && (r = m, c = l);
							}
						}
						if (o && (i[c].union(e), n = !0), !n) {
							var t = new Y(0, 0, 0, 0);
							t.copy(e), i.push(t);
						}
						o || (o = i.length >= a);
					}
				}
			}
			for (var l = Mp(this), u = l.startIdx; u < l.endIdx; ++u) {
				var d = e[u];
				if (d) {
					var f = d.shouldBePainted(n, r, !0, !0), p = d.__isRendered && (d.__dirty & 1 || !f) ? d.getPrevPaintRect() : null;
					p && c(p);
					var m = f && (d.__dirty & 1 || !d.__isRendered) ? d.getPaintRect() : null;
					m && c(m);
				}
			}
			for (var h = this.__prevIdx, u = h.startIdx; u < h.endIdx; ++u) {
				var d = t[u], f = d && d.shouldBePainted(n, r, !0, !0);
				if (d && (!f || !d.__zr) && d.__isRendered) {
					var p = d.getPrevPaintRect();
					p && c(p);
				}
			}
			var g;
			do {
				g = !1;
				for (var u = 0; u < i.length;) if (i[u].isZero()) i.splice(u, 1);
				else {
					for (var _ = u + 1; _ < i.length;) i[u].intersect(i[_]) ? (g = !0, i[u].union(i[_]), i.splice(_, 1)) : _++;
					u++;
				}
			} while (g);
			return this._paintRects = i, i;
		}, t.prototype.debugGetPaintRects = function() {
			return (this._paintRects || []).slice();
		}, t.prototype.resize = function(e, t) {
			var n = this.dpr, r = this.dom, i = r.style, a = this.domBack;
			i && (i.width = e + "px", i.height = t + "px"), r.width = e * n, r.height = t * n, a && (a.width = e * n, a.height = t * n, n !== 1 && this.ctxBack.scale(n, n));
		}, t.prototype.clear = function(e, t, n) {
			var r = this.dom, i = this.ctx, a = r.width, o = r.height;
			t = t || this.clearColor;
			var s = this.motionBlur && !e, c = this.lastFrameAlpha, l = this.dpr, u = this;
			s && (this.domBack || this.createBackBuffer(), this.ctxBack.globalCompositeOperation = "copy", this.ctxBack.drawImage(r, 0, 0, a / l, o / l));
			var d = this.domBack;
			function f(e, n, r, a) {
				if (i.clearRect(e, n, r, a), t && t !== "transparent") {
					var o = void 0;
					lt(t) ? (o = (t.global || t.__width === r && t.__height === a) && t.__canvasGradient || oF(i, t, {
						x: 0,
						y: 0,
						width: r,
						height: a
					}), t.__canvasGradient = o, t.__width = r, t.__height = a) : t.image != null && (t.scaleX = t.scaleX || l, t.scaleY = t.scaleY || l, o = vF(i, t, { dirty: function() {
						u.setUnpainted(), u.painter.refresh();
					} })), i.save(), i.fillStyle = o || t, i.fillRect(e, n, r, a), i.restore();
				}
				s && (i.save(), i.globalAlpha = c, i.drawImage(d, e, n, r, a), i.restore());
			}
			!n || s ? f(0, 0, a, o) : n.length && R(n, function(e) {
				f(e.x * l, e.y * l, e.width * l, e.height * l);
			});
		}, t;
	}(sr);
}));
function Fp(e, t, n, r) {
	var i = new Np(e, t, t.dpr);
	return i.zlevel = n, i.zlevel2 = r, i.__builtin__ = !0, Ip(i), i;
}
function Ip(e) {
	e.__cursorStack = [], e.__cursors = G();
}
function Lp(e, t) {
	var n, r = e.__cursors, i = +t;
	return r.get(i) || (e.__cursorStack.push(i), r.set(i, (n = { key: i }, n.startIdx = n.drawIdx = n.endIdx = n.endIdxNew = 0, n.used = !1, n.first = n.last = NaN, n.notClearIdx = -1, n)));
}
function Rp(e, t) {
	for (var n = e.__cursorStack, r = 0; r < n.length; r++) t(e.__cursors.get(n[r]));
}
function zp(e, t) {
	var n = e.layers;
	return n[t] || (n[t] = [
		,
		,
		,
	]);
}
function Bp(e, t, n) {
	for (var r = e.layerStack, i = 0; i < r.length; i++) {
		var a = r[i].zl, o = r[i].zl2, s = e.layers[a][o];
		n && (n & Kp && !s.__builtin__ || n & qp && s.__builtin__ || n & Jp && s === e.hoverlayer) || t(s, a, o, i);
	}
}
var Vp, Hp, Up, Wp, Gp, Kp, qp, Jp, Yp, Xp, Zp = t((() => {
	wu(), q(), Pp(), bo(), ce(), S8(), pI(), po(), he(), Vp = 1e5, Hp = 314159, Up = void 0, Wp = 1, Gp = 2, Kp = 1, qp = 2, Jp = 4, Yp = Kp | Jp, Xp = function() {
		function e(e, t, n, r) {
			this.type = "canvas", this._prevDisplayList = [], this._layerConfig = {}, this._needsManuallyCompositing = !1, this.type = "canvas", this._i = {
				layerStack: [],
				layers: []
			};
			var i = !e.nodeName || e.nodeName.toUpperCase() === "CANVAS";
			if (this._opts = n = L({}, n || {}), this.dpr = n.devicePixelRatio || yu, this._singleCanvas = i, this.root = e, e.style && (xt(e), e.innerHTML = ""), this.storage = t, this._prevDisplayList = [], i) {
				var a = e, o = a.width, s = a.height;
				n.width != null && (o = n.width), n.height != null && (s = n.height), this.dpr = n.devicePixelRatio || 1, a.width = o * this.dpr, a.height = s * this.dpr, this._width = o, this._height = s;
				var c = Fp(a, this, Hp, 0);
				c.initContext(), this._insertLayer(c, Hp, 0, !0), this._domRoot = e;
			} else {
				this._width = lF(e, 0, n), this._height = lF(e, 1, n);
				var l = this._domRoot = function(e, t) {
					var n = document.createElement("div");
					return n.style.cssText = [
						"position:relative",
						"width:" + e + "px",
						"height:" + t + "px",
						"padding:0",
						"margin:0",
						"border-width:0"
					].join(";") + ";", n;
				}(this._width, this._height);
				e.appendChild(l);
			}
		}
		return e.prototype.getType = function() {
			return "canvas";
		}, e.prototype.isSingleCanvas = function() {
			return this._singleCanvas;
		}, e.prototype.getViewportRoot = function() {
			return this._domRoot;
		}, e.prototype.getViewportRootOffset = function() {
			var e = this.getViewportRoot();
			if (e) return {
				offsetLeft: e.offsetLeft || 0,
				offsetTop: e.offsetTop || 0
			};
		}, e.prototype.refresh = function(e) {
			var t = e && !U(e) ? { paintAll: !!e } : e || {}, n = W(t.refresh, !0), r = W(t.refreshHover, !1);
			if (r && (this._hoverLayerDirty = Gp), !n) return r && this._paintHoverList(this.storage.getDisplayList(!1)), this;
			var i = this.storage.getDisplayList(!0);
			this._updateLayerStatus(i, t.paintAll), this._redrawId = Math.random();
			var a = this._prevDisplayList;
			this._paintList(i, a, this._redrawId);
			var o = this._backgroundColor;
			return Bp(this._i, function(e, t, n, r) {
				e.refresh && e.refresh(r === 0 ? o : null);
			}, qp), this._opts.useDirtyRect && (this._prevDisplayList = i.slice()), this;
		}, e.prototype._paintHoverList = function(e) {
			var t = this._i.hoverlayer, n = this._hoverLayerDirty;
			if (this._hoverLayerDirty = Up, n !== Up && (!t && n === Gp && (t = this._i.hoverlayer = this._ensureLayer(Vp)), t)) {
				t.clear();
				for (var r = {
					inHover: !0,
					viewWidth: this._width,
					viewHeight: this._height,
					beforeBrushParam: {}
				}, i, a = 0, o = e.length; a < o; a++) {
					var s = e[a];
					if (s.__inHover) {
						i || (i = t.ctx).save();
						var c = s.__hoverStyle, l = void 0;
						c && (l = s.style, s.style = c), rI(i, s, r), c && (s.style = l);
					}
				}
				i && (iI(i, r), i.restore());
			}
		}, e.prototype.getHoverLayer = function() {
			return this._ensureLayer(Vp);
		}, e.prototype.paintOne = function(e, t) {
			nI(e, t);
		}, e.prototype._paintList = function(e, t, n) {
			if (this._redrawId === n) {
				var r = this._doPaintList(e, t);
				if (this._needsManuallyCompositing && this._compositeManually(), r) Bp(this._i, function(e) {
					e.afterBrush && e.afterBrush();
				}, Yp), this._paintHoverList(e);
				else {
					var i = this;
					yo(function() {
						i._paintList(e, t, n);
					});
				}
			}
		}, e.prototype._compositeManually = function() {
			var e = this._ensureLayer(Hp).ctx, t = this._domRoot.width, n = this._domRoot.height;
			e.clearRect(0, 0, t, n), Bp(this._i, function(r) {
				r.virtual && e.drawImage(r.dom, 0, 0, t, n);
			}, Kp);
		}, e.prototype._doPaintList = function(e, t) {
			var n = this, r = !0;
			return Bp(this._i, function(i) {
				var a = !1;
				if (Rp(i, function(e) {
					(e.drawIdx < e.endIdx || e.notClearIdx >= 0) && (a = !0);
				}), a || i.__dirty) {
					var o = n._opts.useDirtyRect && !jp(i) ? i.createRepaintRects(e, t, n._width, n._height) : null, s = n._i.layerStack[0], c = !0;
					if (i.__dirty) {
						c = !1, i.__dirty = !1;
						var l = i.zlevel === s.zl && i.zlevel2 === s.zl2 ? n._backgroundColor : null;
						i.clear(!1, l, o);
					}
					Rp(i, function(t) {
						var a = n._paintPerCursor(i, t, e, o, c);
						r = r && a;
					});
				}
			}, Yp), N.wxa && Bp(this._i, function(e) {
				e && e.ctx && e.ctx.draw && e.ctx.draw();
			}), r;
		}, e.prototype._paintPerCursor = function(e, t, n, r, i) {
			var a = e.ctx;
			if (r) {
				if (!r.length) t.drawIdx = t.endIdx;
				else for (var o = this.dpr, s = 0; s < r.length; ++s) {
					var c = r[s];
					a.save(), a.beginPath(), a.rect(c.x * o, c.y * o, c.width * o, c.height * o), a.clip(), this._paintPerCursorInRect(e, t, n, c, i), a.restore();
				}
			} else a.save(), this._paintPerCursorInRect(e, t, n, null, i), a.restore();
			return t.drawIdx >= t.endIdx;
		}, e.prototype._paintPerCursorInRect = function(e, t, n, r, i) {
			for (var a = {
				inHover: !1,
				allClipped: !1,
				prevEl: null,
				viewWidth: this._width,
				viewHeight: this._height,
				beforeBrushParam: { contentRetained: i }
			}, o = e.ctx, s = jp(e), c = s && me.getTime(), l = t.drawIdx, u = t.notClearIdx, d = u >= 0 ? Math.min(u, l) : l; d < t.endIdx; d++) {
				var f = n[d];
				if (!(d < l && !f.notClear)) {
					if (f.__inHover && (this._hoverLayerDirty = Gp), r != null) {
						var p = f.getPaintRect();
						p && p.intersect(r) && (rI(o, f, a), f.setPrevPaintRect(p));
					} else rI(o, f, a);
					if (s && me.getTime() - c > 15) {
						d++;
						break;
					}
				}
			}
			iI(o, a), t.drawIdx = Math.max(d, l);
		}, e.prototype.getLayer = function(e, t) {
			return this._ensureLayer(e, 0, t);
		}, e.prototype._ensureLayer = function(e, t, n) {
			t = t || 0;
			var r = this._singleCanvas;
			r && !this._needsManuallyCompositing && (e = Hp, t = 0);
			var i = zp(this._i, e)[t];
			return i || (i = Fp("zr_" + e + "." + t, this, e, t), this._layerConfig[e] && ve(i, this._layerConfig[e], !0), (n || r && e !== Hp) && (i.virtual = !0), this._insertLayer(i, e, t, !1), i.initContext()), i;
		}, e.prototype.insertLayer = function(e, t) {
			this._insertLayer(t, e, 0, !1);
		}, e.prototype._insertLayer = function(e, t, n, r) {
			var i = this._i, a = i.layers, o = i.layerStack, s = this._domRoot, c = null;
			if (!(a[t] && a[t][n]) && e && (e.__builtin__ || typeof e.resize == "function" && typeof e.refresh == "function")) {
				for (var l = o.length, u = 0; u < l && (o[u].zl < t || o[u].zl === t && o[u].zl2 < n);) u++;
				if (u > 0 && (c = zp(i, o[u - 1].zl)[o[u - 1].zl2]), o.splice(u, 0, {
					zl: t,
					zl2: n
				}), zp(i, t)[n] = e, !r && !e.virtual) {
					if (c) {
						var d = c.dom;
						d.nextSibling ? s.insertBefore(e.dom, d.nextSibling) : s.appendChild(e.dom);
					} else s.firstChild ? s.insertBefore(e.dom, s.firstChild) : s.appendChild(e.dom);
				}
				e.painter || (e.painter = this);
			}
		}, e.prototype.eachLayer = function(e, t) {
			return Bp(this._i, function(n, r) {
				e.call(t, n, r);
			});
		}, e.prototype.eachBuiltinLayer = function(e, t) {
			return Bp(this._i, function(n, r) {
				e.call(t, n, r);
			}, Kp);
		}, e.prototype.eachOtherLayer = function(e, t) {
			return Bp(this._i, function(n, r) {
				e.call(t, n, r);
			}, qp);
		}, e.prototype.getLayers = function() {
			var e = {};
			return Bp(this._i, function(t, n, r) {
				e[t.id] = t;
			}), e;
		}, e.prototype._updateLayerStatus = function(e, t) {
			var n = this;
			if (n._singleCanvas) for (var r = 1; r < e.length; r++) {
				var i = e[r];
				if (i.zlevel !== e[r - 1].zlevel || i.incremental) {
					n._needsManuallyCompositing = !0;
					break;
				}
			}
			Bp(n._i, function(e) {
				e.__dirty = !1, Rp(e, function(e) {
					e.used = !1, e.endIdxNew = 0, e.notClearIdx = -1;
				});
			}, Yp);
			for (var a, o = null, s = null, c = !1, l = 0, u = e.length; l < u; l++) {
				var i = e[l], d = i.zlevel, f = i.incremental, p = void 0;
				if (a !== d && (a = d, c = !1), f ? (c = !0, p = 1) : p = c ? 2 : 0, (!o || d !== o.zlevel || p !== o.zlevel2) && (o = n._ensureLayer(d, p), s = null, !o.__builtin__)) _e("ZLevel " + d + " has been used by unknown layer " + o.id);
				else {
					if ((!s || f !== s.key) && !(s = Lp(o, f)).used) {
						if (s.used = !0, !t && s.first === i.id) {
							var m = l - s.startIdx;
							s.startIdx = l, s.drawIdx += m, s.endIdx += m;
						} else o.__dirty = !0, s.first = i.id, s.startIdx = s.drawIdx = l, s.endIdx = l + 1;
					}
					s.endIdxNew = l + 1, i.__dirty & 1 && !i.__inHover && ((!f || !i.notClear && l < s.drawIdx) && (o.__dirty = !0), f && i.notClear && s.notClearIdx < 0 && (s.notClearIdx = l));
				}
			}
			Bp(n._i, function(t) {
				for (var r = t.__cursorStack, i = t.__cursors, a = r.length - 1; a >= 0; a--) {
					var o = i.get(r[a]);
					if (!o.used) t.__dirty = !0, i.removeKey(r[a]), r.splice(a, 1);
					else {
						var s = o.endIdxNew;
						(jp(t) ? s < o.drawIdx : s !== o.endIdx || !s || e[s - 1].id !== o.last) && (t.__dirty = !0), o.endIdx = o.endIdxNew, o.last = s ? e[s - 1].id : NaN;
					}
				}
				t.__dirty && (Rp(t, function(e) {
					e.drawIdx = e.startIdx;
				}), n._hoverLayerDirty === Up && (n._hoverLayerDirty = Wp));
			}, Yp);
		}, e.prototype.clear = function() {
			return Bp(this._i, function(e) {
				e.clear(), Ip(e);
			}, Kp), this;
		}, e.prototype.setBackgroundColor = function(e) {
			this._backgroundColor = e, Bp(this._i, function(e) {
				e.setUnpainted();
			});
		}, e.prototype.configLayer = function(e, t) {
			if (t) {
				var n = this._layerConfig;
				n[e] ? ve(n[e], t, !0) : n[e] = t, Bp(this._i, function(e, t) {
					ve(e, n[t], !0);
				});
			}
		}, e.prototype.delLayer = function(e) {
			for (var t = this._i.layerStack, n = this._i.layers, r = t.length - 1; r >= 0; r--) {
				var i = t[r];
				if (i.zl === e) {
					var a = n[e][i.zl2];
					if (a.__builtin__) continue;
					if (t.splice(r, 1), n[e][i.zl2] = void 0, !a.virtual) {
						var o = a.dom.parentNode;
						o && o.removeChild(a.dom);
					}
				}
			}
		}, e.prototype.resize = function(e, t) {
			if (this._domRoot.style) {
				var n = this._domRoot;
				n.style.display = "none";
				var r = this._opts, i = this.root;
				e != null && (r.width = e), t != null && (r.height = t), e = lF(i, 0, r), t = lF(i, 1, r), n.style.display = "", (this._width !== e || t !== this._height) && (n.style.width = e + "px", n.style.height = t + "px", Bp(this._i, function(n) {
					n.resize(e, t);
				}), this.refresh({ paintAll: !0 })), this._width = e, this._height = t;
			} else {
				if (e == null || t == null) return;
				this._width = e, this._height = t, this._ensureLayer(Hp).resize(e, t);
			}
			return this;
		}, e.prototype.clearLayer = function(e) {
			R(this._i.layers[e], function(e) {
				e && !e.__builtin__ && e.clear();
			});
		}, e.prototype.dispose = function() {
			this.root.innerHTML = "", this.root = this.storage = this._domRoot = this._i = null;
		}, e.prototype.getRenderedCanvas = function(e) {
			if (e = e || {}, this._singleCanvas && !this._compositeManually) return this._i.layers[Hp][0].dom;
			var t = new Np("image", this, e.pixelRatio || this.dpr);
			t.initContext(), t.clear(!1, e.backgroundColor || this._backgroundColor);
			var n = t.ctx;
			if (e.pixelRatio <= this.dpr) {
				this.refresh();
				var r = t.dom.width, i = t.dom.height;
				Bp(this._i, function(e) {
					e.__builtin__ ? n.drawImage(e.dom, 0, 0, r, i) : e.renderToCanvas && (n.save(), e.renderToCanvas(n), n.restore());
				});
			} else {
				for (var a = {
					inHover: !1,
					viewWidth: this._width,
					viewHeight: this._height,
					beforeBrushParam: {}
				}, o = this.storage.getDisplayList(!0), s = 0, c = o.length; s < c; s++) rI(n, o[s], a);
				iI(n, a);
			}
			return t.dom;
		}, e.prototype.getWidth = function() {
			return this._width;
		}, e.prototype.getHeight = function() {
			return this._height;
		}, e;
	}();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/renderer/installCanvasRenderer.js
function Qp(e) {
	e.registerPainter("canvas", Xp);
}
var $p = t((() => {
	Zp();
})), Dm = t((() => {
	el(), fv(), yv(), wd(), hv(), fF(), q(), Cr(), e_(), ld(), d0(), a8(), ws(), yy(), he(), Ec(), Sf(), $p();
})), Om = t((() => {
	Dm();
})), km = /* @__PURE__ */ n({
	init: () => nL,
	registerTheme: () => rL
}), Am = t((() => {
	hJ(), za(), kp(), Om(), rK([
		Ke,
		CX,
		Yt,
		Hi,
		Is,
		Wl,
		kd,
		Zf,
		Kl,
		zf,
		Yf,
		Qp
	]);
})), jm = /* @__PURE__ */ new Map(), Mm;
function Nm() {
	return Mm || (Mm = (async () => {
		let e = await Promise.resolve().then(() => (Am(), km));
		for (let [t, n] of jm) e.registerTheme(t, n);
		return e;
	})()).catch(() => {
		Mm = void 0;
	}), Mm;
}
function Pm(e, t) {
	jm.set(e, t);
}
var Fm = ["click"], Im = /^[a-zA-Z][a-zA-Z0-9_-]*$/;
function Lm(e, t, n) {
	let r = n === void 0 ? Fm : e.expr.value(n, t);
	if (!Array.isArray(r)) return [...Fm];
	let i = [];
	for (let e of r) {
		if (typeof e != "string") continue;
		let t = e.trim();
		t !== "" && Im.test(t) && !i.includes(t) && i.push(t);
	}
	return i;
}
function Rm(e) {
	if (typeof e != "function") {
		if (Array.isArray(e)) return e.map((e) => Rm(e) ?? null);
		if (typeof e == "object" && e) {
			let t = {};
			for (let [n, r] of Object.entries(e)) {
				let e = Rm(r);
				e !== void 0 && (t[n] = e);
			}
			return t;
		}
		return e;
	}
}
function zm(e, t, n) {
	if (n == null) return;
	let r = Rm(e.expr.value(n, t));
	if (r && typeof r == "object" && !Array.isArray(r)) return r;
}
function Bm(e) {
	if (!e) return !0;
	let t = e.dataset;
	return t == null || (Array.isArray(t) ? t : [t]).every((e) => typeof e != "object" || !e || e.source !== void 0);
}
// packages/packs/echarts/src/payload.ts
var Vm = [
	"componentType",
	"seriesType",
	"seriesIndex",
	"seriesName",
	"name",
	"data",
	"dataIndex",
	"value",
	"percent",
	"selected",
	"start",
	"end",
	"batch",
	"color"
];
function Hm(e) {
	if (!e || typeof e != "object") return {};
	let t = e, n = {};
	for (let e of Vm) e in t && (n[e] = t[e]);
	return n;
}
// packages/packs/echarts/src/theme.ts
function Um(e) {
	let t = e ?? null;
	for (; t;) {
		if (t.classList?.contains("v-theme--dark")) return !0;
		t = t.parentElement;
	}
	return !1;
}
function Wm(e) {
	let t = e ?? null;
	for (; t;) {
		let e = s(Gm(t).backgroundColor);
		if (e && e !== "transparent" && !e.startsWith("rgba(0, 0, 0, 0")) return e;
		t = t.parentElement;
	}
}
function Gm(e) {
	return typeof getComputedStyle == "function" ? getComputedStyle(e) : e.style;
}
function Km(e, t, n, r) {
	return s(e?.getPropertyValue(n)) ?? s(t[r]);
}
function qm(e, t, n) {
	let r = e ? Gm(e) : void 0, i = s(n?.background) ?? Wm(e) ?? Km(r, t, "--v-theme-background", "--bud-background"), a = Um(e) || i !== void 0 && (u(i) ?? 1) < .5, o = a ? "#e5e7eb" : "#111827", c = s(n?.text) ?? Km(r, t, "--v-theme-on-surface", "--bud-on-surface") ?? (r && s(r.color)) ?? o, l = Km(r, t, "--v-theme-surface", "--bud-surface") ?? i ?? (a ? "#1e1e1e" : "#ffffff"), d = s(n?.primary) ?? Km(r, t, "--v-theme-primary", "--bud-primary") ?? "#3b82f6", f = Km(r, t, "--v-theme-secondary", "--bud-secondary") ?? "#8b5cf6", p = Km(r, t, "--v-theme-success", "--bud-success") ?? "#16a34a", m = Km(r, t, "--v-theme-warning", "--bud-warning") ?? "#f59e0b", h = Km(r, t, "--v-theme-error", "--bud-error") ?? "#ef4444", g = Km(r, t, "--v-theme-info", "--bud-info") ?? "#0ea5e9", _ = Array.isArray(n?.palette) && n.palette.length > 0 ? n.palette.map((e) => String(e)) : [
		d,
		f,
		p,
		m,
		h,
		g
	];
	return {
		dark: a,
		primary: d,
		secondary: f,
		text: c,
		muted: a ? "rgba(229, 231, 235, 0.68)" : "rgba(17, 24, 39, 0.6)",
		background: i ?? (a ? "#121212" : "#ffffff"),
		surface: l,
		outline: a ? "rgba(255, 255, 255, 0.2)" : "rgba(15, 23, 42, 0.16)",
		grid: a ? "rgba(255, 255, 255, 0.08)" : "rgba(15, 23, 42, 0.08)",
		palette: _
	};
}
function Jm(e) {
	let t = 5381;
	for (let n = 0; n < e.length; n += 1) t = (t << 5) + t + e.charCodeAt(n) | 0;
	return Math.abs(t).toString(36);
}
// packages/packs/echarts/src/Chart.vue?vue&type=script&setup=true&lang.ts
var Ym = ["aria-label", "aria-describedby"], Xm = {
	key: 0,
	class: "bud-chart-empty"
}, Zm = [l({
	type: "chart",
	component: /* @__PURE__ */ ((e, t) => {
		let n = e.__vccOpts || e;
		for (let [e, r] of t) n[e] = r;
		return n;
	})(/* @__PURE__ */ k({
		__name: "Chart",
		props: {
			schema: {},
			node: {}
		},
		setup(e) {
			let t = e, n = h(), r = g(), i = p(), s = m({
				runtime: n,
				scope: r,
				onData: () => {
					ve = !0, xe();
				}
			}), l = b(), u = b(!1), d = /* @__PURE__ */ new Set(), _ = w(() => {
				let e = t.schema.emptyWhen;
				return e !== void 0 && o(n, r, e, {
					attribute: "emptyWhen",
					path: t.node.path,
					fallback: !0
				});
			}), v = w(() => function(e, t, n) {
				return c(e, t, n, 300) ?? "300px";
			}(n, r, t.schema.height)), k = w(() => Lm(n, r, t.schema.events)), j = w(() => zm(n, r, t.schema.option)), ae = w(() => a(n, r, t.schema.replaceOption)), M = w(() => n.expr.value(t.schema.theme ?? "auto", r)), oe = w(() => f(n, r, t.schema.emptyText) || n.t("common.empty")), se = w(() => {
				let e = n.t("chart.renderFailed");
				return e === "chart.renderFailed" ? "图表暂时无法渲染" : e;
			}), N = w(() => typeof t.schema.ariaDescribedBy == "string" ? t.schema.ariaDescribedBy : void 0), ce = w(() => {
				let e = f(n, r, t.schema.ariaLabel);
				if (e) return e;
				let i = function(e) {
					let t = e?.title, n = Array.isArray(t) ? t[0] : t;
					if (n && typeof n == "object" && typeof n.text == "string") return n.text;
				}(j.value);
				if (i) return i;
				let a = n.t("chart.label");
				return a === "chart.label" ? "图表" : a;
			}), le, P, ue = [], F, de, fe, pe = 0, me = 0, he = 0, ge = "", _e = !1, I = !1, ve = !1;
			function L(e) {
				var t;
				let r = M.value;
				if (r === "none") return {
					name: void 0,
					signature: "none"
				};
				if (typeof r == "string" && r !== "auto") {
					if (function(e) {
						return jm.get(e);
					}(r)) return {
						name: r,
						signature: `name:${r}`
					};
					I || (I = !0, n.report(/* @__PURE__ */ Error(`未注册的 ECharts 主题：${r}`), {
						path: i.path,
						type: "chart"
					}));
				}
				let a = qm(l.value, n.theme, function() {
					let e = M.value;
					return e && typeof e == "object" && !Array.isArray(e) ? e : void 0;
				}()), o = [
					a.dark ? "dark" : "light",
					a.primary,
					a.secondary,
					a.text,
					a.background,
					a.surface,
					a.palette.join(",")
				].join("|"), s = `bud-chart-${Jm(o)}`;
				return d.has(s) || (e.registerTheme(s, (t = {
					axisLine: { lineStyle: { color: a.outline } },
					axisTick: { lineStyle: { color: a.outline } },
					axisLabel: { color: a.text },
					nameTextStyle: { color: a.muted },
					splitLine: { lineStyle: { color: a.grid } },
					splitArea: { areaStyle: { color: ["transparent", a.grid] } }
				}, {
					color: a.palette,
					backgroundColor: "transparent",
					textStyle: { color: a.text },
					title: {
						textStyle: { color: a.text },
						subtextStyle: { color: a.muted }
					},
					legend: {
						textStyle: { color: a.text },
						inactiveColor: a.muted
					},
					tooltip: {
						backgroundColor: a.surface,
						borderColor: a.outline,
						textStyle: { color: a.text }
					},
					categoryAxis: t,
					valueAxis: t,
					logAxis: t,
					timeAxis: t
				})), d.add(s)), {
					name: s,
					signature: o
				};
			}
			function ye(e) {
				for (let t of ue) e.off(t);
				ue = k.value;
				for (let t of ue) e.on(t, (e) => {
					i.event.emit(t, Hm(e));
				});
			}
			function be(e) {
				let t = j.value;
				t && Bm(t) ? e.setOption(t, {
					notMerge: ae.value,
					lazyUpdate: !0
				}) : e.clear();
			}
			function xe() {
				P && (s.loading.value && !ve ? P.showLoading("default", {
					text: "",
					maskColor: "transparent"
				}) : P.hideLoading());
			}
			async function Se() {
				let e = l.value;
				if (!e || _.value || u.value || P || e.clientWidth <= 0 || e.clientHeight <= 0) return;
				let t = ++he;
				try {
					let e = await Nm();
					if (t !== he || !l.value || _.value) return;
					le = e;
					let n = L(e);
					ge = n.signature, P = e.init(l.value, n.name, { renderer: "canvas" }), ye(P), be(P), xe(), _e || (_e = !0, i.event.emit("ready", {}));
				} catch (e) {
					if (t !== he) return;
					u.value = !0, n.report(e, {
						path: i.path,
						type: "chart"
					});
				}
			}
			function Ce() {
				if (P) {
					for (let e of ue) P.off(e);
					P.dispose();
				}
				P = void 0, ue = [];
			}
			function we() {
				P && (typeof requestAnimationFrame == "function" ? (cancelAnimationFrame(me), me = requestAnimationFrame(() => {
					P && be(P);
				})) : be(P));
			}
			function R() {
				P ? typeof requestAnimationFrame == "function" ? (cancelAnimationFrame(pe), pe = requestAnimationFrame(() => P?.resize())) : P.resize() : Se();
			}
			function z() {
				if (!P || !le || !l.value) return;
				let e = L(le);
				if (e.signature === ge) return;
				let t = l.value;
				Ce(), ge = e.signature, P = le.init(t, e.name, { renderer: "canvas" }), ye(P), be(P), xe();
			}
			function Te() {
				if (typeof MutationObserver > "u" || !l.value) return;
				de = new MutationObserver(() => z());
				let e = l.value;
				for (; e;) de.observe(e, {
					attributes: !0,
					attributeFilter: ["class", "style"]
				}), e = e.parentElement;
			}
			A(() => {
				let e = l.value;
				e && typeof ResizeObserver < "u" ? (F = new ResizeObserver(R), F.observe(e)) : typeof window < "u" && window.addEventListener("resize", R), Te(), fe = n.onThemeChange?.(() => z()), Se();
			}), re(() => s.loading.value, xe), re(j, we), re(ae, we), re(k, () => {
				P && ye(P);
			}), re(_, (e) => {
				e ? Ce() : Se();
			}), re(M, z, { deep: !0 }), re(() => n.theme, z, { deep: !0 });
			let Ee = [
				i.exposeCommand("reload", (e) => s.reload(e)),
				i.exposeCommand("dispatchAction", (e) => (P?.dispatchAction(e), !0)),
				i.exposeCommand("getDataURL", (e) => P?.getDataURL(e) ?? "")
			];
			return ee(() => {
				he += 1;
				for (let e of Ee) e();
				cancelAnimationFrame(pe), cancelAnimationFrame(me), F?.disconnect(), de?.disconnect(), fe?.(), typeof window < "u" && window.removeEventListener("resize", R), Ce();
			}), (e, t) => (te(), E("div", {
				class: "bud-chart",
				style: x({ height: v.value })
			}, [ie(D("div", {
				ref_key: "host",
				ref: l,
				class: "bud-chart-canvas",
				role: "img",
				"aria-label": ce.value,
				"aria-describedby": N.value
			}, null, 8, Ym), [[y, !_.value && !u.value]]), _.value || u.value ? (te(), E("div", Xm, [_.value && !u.value ? ne(e.$slots, "empty", {}, () => [O(S(oe.value), 1)], !0, 0) : (te(), E(C, { key: 1 }, [O(S(u.value ? se.value : oe.value), 1)], 64))])) : T("", !0)], 4));
		}
	}), [["__scopeId", "data-v-9ba9b861"]]),
	slots: [{
		name: "empty",
		shape: "single",
		description: "无数据时显示的内容（覆盖 emptyText）"
	}],
	apiVersion: "1.0.0",
	stability: "stable",
	since: "0.4.0",
	triggers: [{
		name: "ready",
		when: "ECharts 实例初始化且首次 option 应用后",
		repeat: "once",
		payload: "无载荷"
	}, {
		name: "*",
		open: !0,
		when: "`props.events` 中列出的任意 ECharts 事件（默认 click）",
		payload: "裁剪后的普通字段：name / data / dataIndex / value / seriesName / seriesIndex / selected / start / end / batch"
	}],
	commands: [
		{
			name: "reload",
			description: "重新执行节点 source；参数与 source.params 浅合并",
			args: "Record<string, unknown>（可选）",
			returns: "Promise<unknown>：最近一次数据"
		},
		{
			name: "dispatchAction",
			description: "调用 ECharts dispatchAction（如 highlight / showTip / dataZoom）",
			args: "ECharts Payload",
			returns: "boolean：实例存在时返回 true"
		},
		{
			name: "getDataURL",
			description: "导出当前图表为图片",
			args: "ECharts GetDataURLOpts（可选）",
			returns: "string：data URL；实例不存在时返回空字符串"
		}
	],
	meta: {
		name: "图表",
		category: "advanced",
		icon: "mdi-chart-box-outline",
		owner: "@budding/echarts"
	}
})];
export { Nm as loadECharts, Pm as registerChartTheme, Zm as renderers, d as runtimeId };

;(function(){if(typeof document==='undefined')return;var id='budding-pack-echarts';if(document.querySelector('style[data-budding-pack="'+id+'"]'))return;var style=document.createElement('style');style.dataset.buddingPack=id;style.textContent=".bud-chart[data-v-9ba9b861]{width:100%;position:relative}.bud-chart-canvas[data-v-9ba9b861]{width:100%;height:100%}.bud-chart-empty[data-v-9ba9b861]{width:100%;height:100%;color:rgba(var(--v-theme-on-surface,17, 24, 39), .6);background:rgba(var(--v-theme-on-surface,17, 24, 39), .03);border:1px dashed rgba(var(--v-theme-on-surface,17, 24, 39), .18);border-radius:8px;justify-content:center;align-items:center;font-size:14px;display:flex}\n/*$vite$:1*/";document.head.appendChild(style)})();
