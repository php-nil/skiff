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
		function e() {
			this.firefox = !1, this.ie = !1, this.edge = !1, this.newEdge = !1, this.weChat = !1;
		}
		return e;
	}(), N = new (function() {
		function e() {
			this.browser = new se(), this.node = !1, this.wxa = !1, this.worker = !1, this.svgSupported = !1, this.touchEventsSupported = !1, this.pointerEventsSupported = !1, this.domSupported = !1, this.transformSupported = !1, this.transform3dSupported = !1, this.hasGlobalWindow = typeof window < "u";
		}
		return e;
	}())(), typeof wx == "object" && typeof wx.getSystemInfoSync == "function" ? (N.wxa = !0, N.touchEventsSupported = !0) : typeof document > "u" && typeof self < "u" ? N.worker = !0 : !N.hasGlobalWindow || "Deno" in window || typeof navigator < "u" && typeof navigator.userAgent == "string" && navigator.userAgent.indexOf("Node.js") > -1 ? (N.node = !0, N.svgSupported = !0) : oe(navigator.userAgent, N);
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
	return ut >= dt && (ut = 0), ut++;
}
function _e() {
	var e = [...arguments];
	typeof console < "u" && console.error.apply(console, e);
}
function I(e) {
	if (typeof e != "object" || !e) return e;
	var t = e, n = tt.call(e);
	if (n === "[object Array]") {
		if (!Ke(e)) {
			t = [];
			for (var r = 0, i = e.length; r < i; r++) t[r] = I(e[r]);
		}
	} else if (et[n]) {
		if (!Ke(e)) {
			var a = e.constructor;
			if (a.from) t = a.from(e);
			else {
				t = new a(e.length);
				for (var r = 0, i = e.length; r < i; r++) t[r] = e[r];
			}
		}
	} else if (!$e[n] && !Ke(e) && !Fe(e)) for (var o in t = {}, e) e.hasOwnProperty(o) && o !== lt && (t[o] = I(e[o]));
	return t;
}
function ve(e, t, n) {
	if (!U(t) || !U(e)) return n ? I(t) : e;
	for (var r in t) if (t.hasOwnProperty(r) && r !== lt) {
		var i = e[r], a = t[r];
		U(a) && U(i) && !B(a) && !B(i) && !Fe(a) && !Fe(i) && !Ne(a) && !Ne(i) && !Ke(a) && !Ke(i) ? ve(i, a, n) : (n || !(r in e)) && (e[r] = I(t[r]));
	}
	return e;
}
function L(e, t) {
	if (Object.assign) Object.assign(e, t);
	else for (var n in t) t.hasOwnProperty(n) && n !== lt && (e[n] = t[n]);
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
	for (var r = Oe(t), i = 0, a = r.length; i < a; i++) {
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
		if (e.forEach && e.forEach === rt) e.forEach(t, n);
		else if (e.length === +e.length) for (var r = 0, i = e.length; r < i; r++) t.call(n, e[r], r, e);
		else for (var a in e) e.hasOwnProperty(a) && t.call(n, e[a], a, e);
	}
}
function z(e, t, n) {
	if (!e) return [];
	if (!t) return Ve(e);
	if (e.map && e.map === ot) return e.map(t, n);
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
	if (!t) return Ve(e);
	if (e.filter && e.filter === it) return e.filter(t, n);
	for (var r = [], i = 0, a = e.length; i < a; i++) t.call(n, e[i], i, e) && r.push(e[i]);
	return r;
}
function De(e, t, n) {
	if (e && t) {
		for (var r = 0, i = e.length; r < i; r++) if (t.call(n, e[r], r, e)) return e[r];
	}
}
function Oe(e) {
	if (!e) return [];
	if (Object.keys) return Object.keys(e);
	var t = [];
	for (var n in e) e.hasOwnProperty(n) && t.push(n);
	return t;
}
function ke(e, t) {
	var n = [...arguments].slice(2);
	return function() {
		return e.apply(t, n.concat(at.call(arguments)));
	};
}
function Ae(e) {
	var t = [...arguments].slice(1);
	return function() {
		return e.apply(this, t.concat(at.call(arguments)));
	};
}
function B(e) {
	return Array.isArray ? Array.isArray(e) : tt.call(e) === "[object Array]";
}
function V(e) {
	return typeof e == "function";
}
function H(e) {
	return typeof e == "string";
}
function je(e) {
	return tt.call(e) === "[object String]";
}
function Me(e) {
	return typeof e == "number";
}
function U(e) {
	var t = typeof e;
	return t === "function" || !!e && t === "object";
}
function Ne(e) {
	return !!$e[tt.call(e)];
}
function Pe(e) {
	return !!et[tt.call(e)];
}
function Fe(e) {
	return typeof e == "object" && typeof e.nodeType == "number" && typeof e.ownerDocument == "object";
}
function Ie(e) {
	return e.colorStops != null;
}
function Le(e) {
	return e.image != null;
}
function Re(e) {
	return e !== e;
}
function ze() {
	for (var e = [...arguments], t = 0, n = e.length; t < n; t++) if (e[t] != null) return e[t];
}
function W(e, t) {
	return e ?? t;
}
function Be(e, t, n) {
	return e ?? t ?? n;
}
function Ve(e) {
	var t = [...arguments].slice(1);
	return at.apply(e, t);
}
function He(e) {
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
function Ue(e, t) {
	if (!e) throw Error(t);
}
function We(e) {
	return e == null ? null : typeof e.trim == "function" ? e.trim() : e.replace(/^[\s\uFEFF\xA0]+|[\s\uFEFF\xA0]+$/g, "");
}
function Ge(e) {
	e[ft] = !0;
}
function Ke(e) {
	return e[ft];
}
function qe() {
	return mt ? /* @__PURE__ */ new Map() : new pt();
}
function G(e) {
	return new ht(e);
}
function Je(e, t) {
	for (var n = new e.constructor(e.length + t.length), r = 0; r < e.length; r++) n[r] = e[r];
	for (var i = e.length, r = 0; r < t.length; r++) n[r + i] = t[r];
	return n;
}
function Ye(e, t) {
	var n;
	if (Object.create) n = Object.create(e);
	else {
		var r = function() {};
		r.prototype = e, n = new r();
	}
	return t && L(n, t), n;
}
function Xe(e) {
	var t = e.style;
	t.webkitUserSelect = "none", t.userSelect = "none", t.webkitTapHighlightColor = "rgba(0,0,0,0)", t["-webkit-touch-callout"] = "none";
}
function Ze(e, t) {
	return e.hasOwnProperty(t);
}
function Qe() {}
var $e, et, tt, nt, rt, it, at, ot, st, ct, lt, ut, dt, K, ft, pt, mt, ht, gt, q = t((() => {
	he(), $e = Te([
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
	}, {}), et = Te([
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
	}, {}), tt = Object.prototype.toString, nt = Array.prototype, rt = nt.forEach, it = nt.filter, at = nt.slice, ot = nt.map, st = function() {}.constructor, ct = st ? st.prototype : null, lt = "__proto__", ut = 2311, dt = 2 ** 53 - 1, me.createCanvas, K = ct && V(ct.bind) ? ct.call.bind(ct.bind) : ke, ft = "__ec_primitive__", pt = function() {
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
			return Oe(this.data);
		}, e.prototype.forEach = function(e) {
			var t = this.data;
			for (var n in t) t.hasOwnProperty(n) && e(t[n], n);
		}, e;
	}(), mt = typeof Map == "function", ht = function() {
		function e(t) {
			var n = B(t);
			this.data = qe();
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
			return mt ? Array.from(e) : e;
		}, e.prototype.removeKey = function(e) {
			this.data.delete(e);
		}, e;
	}(), gt = 180 / Math.PI;
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/core/vector.js
function _t(e, t) {
	return e ?? (e = 0), t ?? (t = 0), [e, t];
}
function vt(e) {
	return [e[0], e[1]];
}
function yt(e, t, n) {
	return e[0] = t, e[1] = n, e;
}
function bt(e, t, n) {
	return e[0] = t[0] + n[0], e[1] = t[1] + n[1], e;
}
function xt(e, t, n) {
	return e[0] = t[0] - n[0], e[1] = t[1] - n[1], e;
}
function St(e) {
	return Math.sqrt(Ct(e));
}
function Ct(e) {
	return e[0] * e[0] + e[1] * e[1];
}
function wt(e, t, n) {
	return e[0] = t[0] * n, e[1] = t[1] * n, e;
}
function Tt(e, t) {
	var n = St(t);
	return n === 0 ? (e[0] = 0, e[1] = 0) : (e[0] = t[0] / n, e[1] = t[1] / n), e;
}
function Et(e, t) {
	return Math.sqrt((e[0] - t[0]) * (e[0] - t[0]) + (e[1] - t[1]) * (e[1] - t[1]));
}
function Dt(e, t) {
	return (e[0] - t[0]) * (e[0] - t[0]) + (e[1] - t[1]) * (e[1] - t[1]);
}
function Ot(e, t, n, r) {
	return e[0] = t[0] + r * (n[0] - t[0]), e[1] = t[1] + r * (n[1] - t[1]), e;
}
function kt(e, t, n) {
	var r = t[0], i = t[1];
	return e[0] = n[0] * r + n[2] * i + n[4], e[1] = n[1] * r + n[3] * i + n[5], e;
}
function At(e, t, n) {
	return e[0] = Math.min(t[0], n[0]), e[1] = Math.min(t[1], n[1]), e;
}
function jt(e, t, n) {
	return e[0] = Math.max(t[0], n[0]), e[1] = Math.max(t[1], n[1]), e;
}
var Mt, Nt, Pt = t((() => {
	Mt = Et, Nt = Dt;
})), Ft, It, Lt = t((() => {
	Ft = function() {
		function e(e, t) {
			this.target = e, this.topTarget = t && t.topTarget;
		}
		return e;
	}(), It = function() {
		function e(e) {
			this.handler = e, e.on("mousedown", this._dragStart, this), e.on("mousemove", this._drag, this), e.on("mouseup", this._dragEnd, this);
		}
		return e.prototype._dragStart = function(e) {
			for (var t = e.target; t && !t.draggable;) t = t.parent || t.__hostTarget;
			t && (this._draggingTarget = t, t.dragging = !0, this._x = e.offsetX, this._y = e.offsetY, this.handler.dispatchToElement(new Ft(t, e), "dragstart", e.event));
		}, e.prototype._drag = function(e) {
			var t = this._draggingTarget;
			if (t) {
				var n = e.offsetX, r = e.offsetY, i = n - this._x, a = r - this._y;
				this._x = n, this._y = r, t.drift(i, a, e), this.handler.dispatchToElement(new Ft(t, e), "drag", e.event);
				var o = this.handler.findHover(n, r, t).target, s = this._dropTarget;
				this._dropTarget = o, t !== o && (s && o !== s && this.handler.dispatchToElement(new Ft(s, e), "dragleave", e.event), o && o !== s && this.handler.dispatchToElement(new Ft(o, e), "dragenter", e.event));
			}
		}, e.prototype._dragEnd = function(e) {
			var t = this._draggingTarget;
			t && (t.dragging = !1), this.handler.dispatchToElement(new Ft(t, e), "dragend", e.event), this._dropTarget && this.handler.dispatchToElement(new Ft(this._dropTarget, e), "drop", e.event), this._draggingTarget = null, this._dropTarget = null;
		}, e;
	}();
})), Rt, zt = t((() => {
	Rt = function() {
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
function Bt(e, t, n, r, i, a) {
	var o = r + "-" + i, s = e.length;
	if (a.hasOwnProperty(o)) return a[o];
	if (t === 1) {
		var c = Math.round(Math.log((1 << s) - 1 & ~i) / Ht);
		return e[n][c];
	}
	for (var l = r | 1 << n, u = n + 1; r & 1 << u;) u++;
	for (var d = 0, f = 0, p = 0; f < s; f++) {
		var m = 1 << f;
		m & i || (d += (p % 2 ? -1 : 1) * e[n][f] * Bt(e, t - 1, u, l, i | m, a), p++);
	}
	return a[o] = d, d;
}
function Vt(e, t) {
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
	], r = {}, i = Bt(n, 8, 0, 0, 0, r);
	if (i !== 0) {
		for (var a = [], o = 0; o < 8; o++) for (var s = 0; s < 8; s++) a[s] ?? (a[s] = 0), a[s] += ((o + s) % 2 ? -1 : 1) * Bt(n, 7, +(o === 0), 1 << o, 1 << s, r) / i * t[o];
		return function(e, t, n) {
			var r = t * a[6] + n * a[7] + 1;
			e[0] = (t * a[0] + n * a[1] + a[2]) / r, e[1] = (t * a[3] + n * a[4] + a[5]) / r;
		};
	}
}
var Ht, Ut = t((() => {
	Ht = Math.log(2);
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/core/dom.js
function Wt(e, t, n, r, i) {
	return Kt(Qt, t, r, i, !0) && Kt(e, n, Qt[0], Qt[1]);
}
function Gt(e, t) {
	e && n(e), t && n(t);
	function n(e) {
		var t = e[Zt];
		t && (t.clearMarkers && t.clearMarkers(), delete e[Zt]);
	}
}
function Kt(e, t, n, r, i) {
	if (t.getBoundingClientRect && N.domSupported && !Yt(t)) {
		var a = t[Zt] || (t[Zt] = {}), o = Jt(qt(t, a), a, i);
		if (o) return o(e, n, r), !0;
	}
	return !1;
}
function qt(e, t) {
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
function Jt(e, t, n) {
	for (var r = n ? "invTrans" : "trans", i = t[r], a = t.srcCoords, o = [], s = [], c = !0, l = 0; l < 4; l++) {
		var u = e[l].getBoundingClientRect(), d = 2 * l, f = u.left, p = u.top;
		o.push(f, p), c = c && a && f === a[d] && p === a[d + 1], s.push(e[l].offsetLeft, e[l].offsetTop);
	}
	return c && i ? i : (t.srcCoords = o, t[r] = n ? Vt(s, o) : Vt(o, s));
}
function Yt(e) {
	return e.nodeName.toUpperCase() === "CANVAS";
}
function Xt(e) {
	return e == null ? "" : (e + "").replace($t, function(e, t) {
		return en[t];
	});
}
var Zt, Qt, $t, en, tn = t((() => {
	ce(), Ut(), q(), Zt = "___zrEVENTSAVED", Qt = [], $t = /([&<>"'])/g, en = {
		"&": "&amp;",
		"<": "&lt;",
		">": "&gt;",
		"\"": "&quot;",
		"'": "&#39;"
	};
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/core/event.js
function nn(e, t, n, r) {
	return n = n || {}, r ? rn(e, t, n) : pn && t.layerX != null && t.layerX !== t.offsetX ? (n.zrX = t.layerX, n.zrY = t.layerY) : t.offsetX == null ? rn(e, t, n) : (n.zrX = t.offsetX, n.zrY = t.offsetY), n;
}
function rn(e, t, n) {
	if (N.domSupported && e.getBoundingClientRect) {
		var r = t.clientX, i = t.clientY;
		if (Yt(e)) {
			var a = e.getBoundingClientRect();
			n.zrX = r - a.left, n.zrY = i - a.top;
			return;
		}
		if (Kt(fn, e, r, i)) {
			n.zrX = fn[0], n.zrY = fn[1];
			return;
		}
	}
	n.zrX = n.zrY = 0;
}
function an(e) {
	return e || window.event;
}
function on(e, t, n) {
	if (t = an(t), t.zrX != null) return t;
	var r = t.type;
	if (r && r.indexOf("touch") >= 0) {
		var i = r === "touchend" ? t.changedTouches[0] : t.targetTouches[0];
		i && nn(e, i, t, n);
	} else {
		nn(e, t, t, n);
		var a = sn(t);
		t.zrDelta = a ? a / 120 : -(t.detail || 0) / 3;
	}
	var o = t.button;
	return t.which == null && o !== void 0 && dn.test(t.type) && (t.which = o & 1 ? 1 : o & 2 ? 3 : o & 4 ? 2 : 0), t;
}
function sn(e) {
	var t = e.wheelDelta;
	if (t) return t;
	var n = e.deltaX, r = e.deltaY;
	if (n == null || r == null) return t;
	var i = Math.abs(r === 0 ? n : r), a = r > 0 ? -1 : r < 0 ? 1 : n > 0 ? -1 : 1;
	return 3 * i * a;
}
function cn(e, t, n, r) {
	e.addEventListener(t, n, r);
}
function ln(e, t, n, r) {
	e.removeEventListener(t, n, r);
}
function un(e) {
	return e.which === 2 || e.which === 3;
}
var dn, fn, pn, mn, hn = t((() => {
	zt(), ce(), tn(), dn = /^(?:mouse|pointer|contextmenu|drag|drop)|click/, fn = [], pn = N.browser.firefox && +N.browser.version.split(".")[0] < 39, mn = function(e) {
		e.preventDefault(), e.stopPropagation(), e.cancelBubble = !0;
	};
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/core/GestureMgr.js
function gn(e) {
	var t = e[1][0] - e[0][0], n = e[1][1] - e[0][1];
	return Math.sqrt(t * t + n * n);
}
function _n(e) {
	return [(e[0][0] + e[1][0]) / 2, (e[0][1] + e[1][1]) / 2];
}
var vn, yn, bn = t((() => {
	hn(), vn = function() {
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
					var s = r[a], c = nn(n, s, {});
					i.points.push([c.zrX, c.zrY]), i.touches.push(s);
				}
				this._track.push(i);
			}
		}, e.prototype._recognize = function(e) {
			for (var t in yn) if (yn.hasOwnProperty(t)) {
				var n = yn[t](this._track, e);
				if (n) return n;
			}
		}, e;
	}(), yn = { pinch: function(e, t) {
		var n = e.length;
		if (n) {
			var r = (e[n - 1] || {}).points, i = (e[n - 2] || {}).points || r;
			if (i && i.length > 1 && r && r.length > 1) {
				var a = gn(r) / gn(i);
				!isFinite(a) && (a = 1), t.pinchScale = a;
				var o = _n(r);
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
function xn() {
	return [
		1,
		0,
		0,
		1,
		0,
		0
	];
}
function Sn(e) {
	return e[0] = 1, e[1] = 0, e[2] = 0, e[3] = 1, e[4] = 0, e[5] = 0, e;
}
function Cn(e, t) {
	return e[0] = t[0], e[1] = t[1], e[2] = t[2], e[3] = t[3], e[4] = t[4], e[5] = t[5], e;
}
function wn(e, t, n) {
	var r = t[0] * n[0] + t[2] * n[1], i = t[1] * n[0] + t[3] * n[1], a = t[0] * n[2] + t[2] * n[3], o = t[1] * n[2] + t[3] * n[3], s = t[0] * n[4] + t[2] * n[5] + t[4], c = t[1] * n[4] + t[3] * n[5] + t[5];
	return e[0] = r, e[1] = i, e[2] = a, e[3] = o, e[4] = s, e[5] = c, e;
}
function Tn(e, t, n) {
	return e[0] = t[0], e[1] = t[1], e[2] = t[2], e[3] = t[3], e[4] = t[4] + n[0], e[5] = t[5] + n[1], e;
}
function En(e, t, n, r) {
	r === void 0 && (r = [0, 0]);
	var i = t[0], a = t[2], o = t[4], s = t[1], c = t[3], l = t[5], u = Math.sin(n), d = Math.cos(n);
	return e[0] = i * d + s * u, e[1] = -i * u + s * d, e[2] = a * d + c * u, e[3] = -a * u + d * c, e[4] = d * (o - r[0]) + u * (l - r[1]) + r[0], e[5] = d * (l - r[1]) - u * (o - r[0]) + r[1], e;
}
function Dn(e, t, n) {
	var r = n[0], i = n[1];
	return e[0] = t[0] * r, e[1] = t[1] * i, e[2] = t[2] * r, e[3] = t[3] * i, e[4] = t[4] * r, e[5] = t[5] * i, e;
}
function On(e, t) {
	var n = t[0], r = t[2], i = t[4], a = t[1], o = t[3], s = t[5], c = n * o - a * r;
	return c ? (c = 1 / c, e[0] = o * c, e[1] = -a * c, e[2] = -r * c, e[3] = n * c, e[4] = (r * s - o * i) * c, e[5] = (a * i - n * s) * c, e) : null;
}
var J, kn = t((() => {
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
function An(e, t, n, r, i, a, o, s) {
	var c = Pn(t - n), l = Pn(r - e), u = Mn(c, l), d = Fn[i], f = Fn[1 - i], p = In[i];
	t < n || r < e ? c < l ? (a && (Un[d] = -c), s && (o[d] = t, o[p] = 0)) : (a && (Un[d] = l), s && (o[d] = e, o[p] = 0)) : (o && (o[d] = Nn(e, n), o[p] = Mn(t, r) - o[d]), a && (u < Wn[0] || Vn.useDir) && (Wn[0] = Mn(u, Wn[0]), (c < l || !Vn.bidirectional) && (Hn[d] = c, Hn[f] = 0, Vn.useDir && Vn.calcDirMTV()), (c >= l || !Vn.bidirectional) && (Hn[d] = -l, Hn[f] = 0, Vn.useDir && Vn.calcDirMTV())));
}
function jn() {
	var e = 0, t = new J(), n = new J(), r = {
		minTv: new J(),
		maxTv: new J(),
		useDir: !1,
		dirMinTv: new J(),
		touchThreshold: 0,
		bidirectional: !0,
		negativeSize: !1,
		reset: function(i, a) {
			r.touchThreshold = 0, i && i.touchThreshold != null && (r.touchThreshold = Nn(0, i.touchThreshold)), r.negativeSize = !1, a && (r.minTv.set(1e400, 1e400), r.maxTv.set(0, 0), r.useDir = !1, i && i.direction != null && (r.useDir = !0, r.dirMinTv.copy(r.minTv), n.copy(r.minTv), e = i.direction, r.bidirectional = i.bidirectional == null || !!i.bidirectional, r.bidirectional || t.set(Math.cos(e), Math.sin(e))));
		},
		calcDirMTV: function() {
			var a = r.minTv, o = r.dirMinTv, s = a.y * a.y + a.x * a.x, c = Math.sin(e), l = Math.cos(e), u = c * a.y + l * a.x;
			i(u) ? i(a.x) && i(a.y) && o.set(0, 0) : (n.x = s * l / u, n.y = s * c / u, i(n.x) && i(n.y) ? o.set(0, 0) : (r.bidirectional || t.dot(n) > 0) && n.len() < o.len() && o.copy(n));
		}
	};
	function i(e) {
		return Pn(e) < 1e-10;
	}
	return r;
}
var Mn, Nn, Pn, Fn, In, Ln, Rn, zn, Bn, Vn, Hn, Un, Wn, Y, Gn, Kn, qn, Jn, Yn, Xn, Zn = t((() => {
	Pt(), kn(), Mn = Math.min, Nn = Math.max, Pn = Math.abs, Fn = ["x", "y"], In = ["width", "height"], Ln = new J(), Rn = new J(), zn = new J(), Bn = new J(), Vn = jn(), Hn = Vn.minTv, Un = Vn.maxTv, Wn = [0, 0], Y = function() {
		function e(e, t, n, r) {
			Gn(this, e, t, n, r);
		}
		return e.set = function(e, t, n, r, i) {
			return r < 0 && (t += r, r = -r), i < 0 && (n += i, i = -i), e.x = t, e.y = n, e.width = r, e.height = i, e;
		}, e.prototype.union = function(e) {
			var t = Mn(e.x, this.x), n = Mn(e.y, this.y);
			this.width = isFinite(this.x) && isFinite(this.width) ? Nn(e.x + e.width, this.x + this.width) - t : e.width, this.height = isFinite(this.y) && isFinite(this.height) ? Nn(e.y + e.height, this.y + this.height) - n : e.height, this.x = t, this.y = n;
		}, e.prototype.applyTransform = function(t) {
			e.applyTransform(this, this, t);
		}, e.prototype.calculateTransform = function(e) {
			return qn(xn(), this, e);
		}, e.prototype.intersect = function(t, n, r) {
			return e.intersect(this, t, n, r);
		}, e.intersect = function(t, n, r, i) {
			r && J.set(r, 0, 0);
			var a = i && i.outIntersectRect || null, o = i && i.clamp;
			if (a && (a.x = a.y = a.width = a.height = NaN), !t || !n) return !1;
			t instanceof e || (t = Gn(Jn, t.x, t.y, t.width, t.height)), n instanceof e || (n = Gn(Yn, n.x, n.y, n.width, n.height));
			var s = !!r;
			Vn.reset(i, s);
			var c = Vn.touchThreshold, l = t.x + c, u = t.x + t.width - c, d = t.y + c, f = t.y + t.height - c, p = n.x + c, m = n.x + n.width - c, h = n.y + c, g = n.y + n.height - c;
			if (l > u || d > f || p > m || h > g) return !1;
			var _ = !(u < p || m < l || f < h || g < d);
			return (s || a) && (Wn[0] = 1e400, Wn[1] = 0, An(l, u, p, m, 0, s, a, o), An(d, f, h, g, 1, s, a, o), s && J.copy(r, _ ? Vn.useDir ? Vn.dirMinTv : Hn : Un)), _;
		}, e.contain = function(e, t, n) {
			return t >= e.x && t <= e.x + e.width && n >= e.y && n <= e.y + e.height;
		}, e.prototype.contain = function(t, n) {
			return e.contain(this, t, n);
		}, e.prototype.clone = function() {
			return new e(this.x, this.y, this.width, this.height);
		}, e.prototype.copy = function(e) {
			Kn(this, e);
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
			if (!n) e !== t && Kn(e, t);
			else if (n[1] < 1e-5 && n[1] > -1e-5 && n[2] < 1e-5 && n[2] > -1e-5) {
				var r = n[0], i = n[3], a = n[4], o = n[5];
				e.x = t.x * r + a, e.y = t.y * i + o, e.width = t.width * r, e.height = t.height * i, e.width < 0 && (e.x += e.width, e.width = -e.width), e.height < 0 && (e.y += e.height, e.height = -e.height);
			} else {
				Ln.x = zn.x = t.x, Ln.y = Bn.y = t.y, Rn.x = Bn.x = t.x + t.width, Rn.y = zn.y = t.y + t.height, Ln.transform(n), Bn.transform(n), Rn.transform(n), zn.transform(n), e.x = Mn(Ln.x, Rn.x, zn.x, Bn.x), e.y = Mn(Ln.y, Rn.y, zn.y, Bn.y);
				var s = Nn(Ln.x, Rn.x, zn.x, Bn.x), c = Nn(Ln.y, Rn.y, zn.y, Bn.y);
				e.width = s - e.x, e.height = c - e.y;
			}
		}, e.calculateTransform = function(e, t, n) {
			var r = n.width / t.width, i = n.height / t.height;
			return e = Sn(e || []), Tn(e, e, yt(Xn, -t.x, -t.y)), Dn(e, e, yt(Xn, r, i)), Tn(e, e, yt(Xn, n.x, n.y)), e;
		}, e;
	}(), Y.create, Gn = Y.set, Kn = Y.copy, qn = Y.calculateTransform, Y.applyTransform, Y.contain, Jn = new Y(0, 0, 0, 0), Yn = new Y(0, 0, 0, 0), Xn = [];
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/Handler.js
function Qn(e, t, n) {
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
		stop: $n
	};
}
function $n() {
	mn(this.event);
}
function er(e, t, n) {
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
		return !i || rr;
	}
	return !1;
}
function tr(e, t, n, r, i) {
	for (var a = e.length - 1; a >= 0; a--) {
		var o = e[a], s = void 0;
		if (o !== i && !o.ignore && (s = er(o, n, r)) && (!t.topTarget && (t.topTarget = o), s !== rr)) {
			t.target = o;
			break;
		}
	}
}
function nr(e, t, n) {
	var r = e.painter;
	return t < 0 || t > r.getWidth() || n < 0 || n > r.getHeight();
}
var rr, ir, ar, or, sr, cr, lr = t((() => {
	M(), q(), Pt(), Lt(), zt(), hn(), bn(), Zn(), rr = "silent", ir = function(e) {
		j(t, e);
		function t() {
			var t = e !== null && e.apply(this, arguments) || this;
			return t.handler = null, t;
		}
		return t.prototype.dispose = function() {}, t.prototype.setCursor = function() {}, t;
	}(Rt), ar = function() {
		function e(e, t) {
			this.x = e, this.y = t;
		}
		return e;
	}(), or = [
		"click",
		"dblclick",
		"mousewheel",
		"mouseout",
		"mouseup",
		"mousedown",
		"mousemove",
		"contextmenu"
	], sr = new Y(0, 0, 0, 0), cr = function(e) {
		j(t, e);
		function t(t, n, r, i, a) {
			var o = e.call(this) || this;
			return o._hovered = new ar(0, 0), o.storage = t, o.painter = n, o.painterRoot = i, o._pointerSize = a, r = r || new ir(), o.proxy = null, o.setHandlerProxy(r), o._draggingMgr = new It(o), o;
		}
		return t.prototype.setHandlerProxy = function(e) {
			this.proxy && this.proxy.dispose(), e && (R(or, function(t) {
				e.on && e.on(t, this[t], this);
			}, this), e.handler = this), this.proxy = e;
		}, t.prototype.mousemove = function(e) {
			var t = e.zrX, n = e.zrY, r = nr(this, t, n), i = this._hovered, a = i.target;
			a && !a.__zr && (i = this.findHover(i.x, i.y), a = i.target);
			var o = this._hovered = r ? new ar(t, n) : this.findHover(t, n), s = o.target, c = this.proxy;
			c.setCursor && c.setCursor(s ? s.cursor : "default"), a && s !== a && this.dispatchToElement(i, "mouseout", e), this.dispatchToElement(o, "mousemove", e), s && s !== a && this.dispatchToElement(o, "mouseover", e);
		}, t.prototype.mouseout = function(e) {
			var t = e.zrEventControl;
			t !== "only_globalout" && this.dispatchToElement(this._hovered, "mouseout", e), t !== "no_globalout" && this.trigger("globalout", {
				type: "globalout",
				event: e
			});
		}, t.prototype.resize = function() {
			this._hovered = new ar(0, 0);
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
				for (var i = "on" + t, a = Qn(t, e, n); r && (r[i] && (a.cancelBubble = !!r[i].call(r, a)), r.trigger(t, a), r = r.__hostTarget ? r.__hostTarget : r.parent, !a.cancelBubble););
				a.cancelBubble || (this.trigger(t, a), this.painter && this.painter.eachOtherLayer && this.painter.eachOtherLayer(function(e) {
					typeof e[i] == "function" && e[i].call(e, a), e.trigger && e.trigger(t, a);
				}));
			}
		}, t.prototype.findHover = function(e, t, n) {
			var r = this.storage.getDisplayList(), i = new ar(e, t);
			if (tr(r, i, e, t, n), this._pointerSize && !i.target) {
				for (var a = [], o = this._pointerSize, s = o / 2, c = new Y(e - s, t - s, o, o), l = r.length - 1; l >= 0; l--) {
					var u = r[l];
					u === n || u.ignore || u.ignoreCoarsePointer || u.parent && u.parent.ignoreCoarsePointer || (sr.copy(u.getBoundingRect()), u.transform && sr.applyTransform(u.transform), sr.intersect(c) && a.push(u));
				}
				if (a.length) {
					for (var d = 4, f = Math.PI / 12, p = Math.PI * 2, m = 0; m < s; m += d) for (var h = 0; h < p; h += f) if (tr(a, i, e + m * Math.cos(h), t + m * Math.sin(h), n), i.target) return i;
				}
			}
			return i;
		}, t.prototype.processGesture = function(e, t) {
			this._gestureMgr || (this._gestureMgr = new vn());
			var n = this._gestureMgr;
			t === "start" && n.clear();
			var r = n.recognize(e, this.findHover(e.zrX, e.zrY, null).target, this.proxy.dom);
			if (t === "end" && n.clear(), r) {
				var i = r.type;
				e.gestureEvent = i;
				var a = new ar();
				a.target = r.target, this.dispatchToElement(a, i, r.event);
			}
		}, t;
	}(Rt), R([
		"click",
		"mousedown",
		"mouseup",
		"mousewheel",
		"dblclick",
		"contextmenu"
	], function(e) {
		cr.prototype[e] = function(t) {
			var n = t.zrX, r = t.zrY, i = nr(this, n, r), a, o;
			if (e === "mouseup" && i || (a = this.findHover(n, r), o = a.target), e === "mousedown") this._downEl = o, this._downPoint = [t.zrX, t.zrY], this._upEl = o;
			else if (e === "mouseup") this._upEl = o;
			else if (e === "click") {
				if (this._downEl !== this._upEl || !this._downPoint || Mt(this._downPoint, [t.zrX, t.zrY]) > 4) return;
				this._downPoint = null;
			}
			this.dispatchToElement(a, e, t);
		};
	});
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/core/timsort.js
function ur(e) {
	for (var t = 0; e >= vr;) t |= e & 1, e >>= 1;
	return e + t;
}
function dr(e, t, n, r) {
	var i = t + 1;
	if (i === n) return 1;
	if (r(e[i++], e[t]) < 0) {
		for (; i < n && r(e[i], e[i - 1]) < 0;) i++;
		fr(e, t, i);
	} else for (; i < n && r(e[i], e[i - 1]) >= 0;) i++;
	return i - t;
}
function fr(e, t, n) {
	for (n--; t < n;) {
		var r = e[t];
		e[t++] = e[n], e[n--] = r;
	}
}
function pr(e, t, n, r, i) {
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
function mr(e, t, n, r, i, a) {
	var o = 0, s = 0, c = 1;
	if (a(e, t[n + i]) > 0) {
		for (s = r - i; c < s && a(e, t[n + i + c]) > 0;) o = c, c = (c << 1) + 1, c <= 0 && (c = s);
		c > s && (c = s), o += i, c += i;
	} else {
		for (s = i + 1; c < s && a(e, t[n + i - c]) <= 0;) o = c, c = (c << 1) + 1, c <= 0 && (c = s);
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
function hr(e, t, n, r, i, a) {
	var o = 0, s = 0, c = 1;
	if (a(e, t[n + i]) < 0) {
		for (s = i + 1; c < s && a(e, t[n + i - c]) < 0;) o = c, c = (c << 1) + 1, c <= 0 && (c = s);
		c > s && (c = s);
		var l = o;
		o = i - c, c = i - l;
	} else {
		for (s = r - i; c < s && a(e, t[n + i + c]) >= 0;) o = c, c = (c << 1) + 1, c <= 0 && (c = s);
		c > s && (c = s), o += i, c += i;
	}
	for (o++; o < c;) {
		var u = o + (c - o >>> 1);
		a(e, t[n + u]) < 0 ? c = u : o = u + 1;
	}
	return c;
}
function gr(e, t) {
	var n = yr, r, i, a = 0, o = [];
	r = [], i = [];
	function s(e, t) {
		r[a] = e, i[a] = t, a += 1;
	}
	function c() {
		for (; a > 1;) {
			var e = a - 2;
			if (e >= 1 && i[e - 1] <= i[e] + i[e + 1] || e >= 2 && i[e - 2] <= i[e] + i[e - 1]) i[e - 1] < i[e + 1] && e--;
			else if (i[e] > i[e + 1]) break;
			u(e);
		}
	}
	function l() {
		for (; a > 1;) {
			var e = a - 2;
			e > 0 && i[e - 1] < i[e + 1] && e--, u(e);
		}
	}
	function u(n) {
		var o = r[n], s = i[n], c = r[n + 1], l = i[n + 1];
		i[n] = s + l, n === a - 3 && (r[n + 1] = r[n + 2], i[n + 1] = i[n + 2]), a--;
		var u = hr(e[c], e, o, s, 0, t);
		o += u, s -= u, s !== 0 && (l = mr(e[o + s - 1], e, c, l, l - 1, t), l !== 0 && (s <= l ? d(o, s, c, l) : f(o, s, c, l)));
	}
	function d(r, i, a, s) {
		var c = 0;
		for (c = 0; c < i; c++) o[c] = e[r + c];
		var l = 0, u = a, d = r;
		if (e[d++] = e[u++], --s === 0) for (c = 0; c < i; c++) e[d + c] = o[l + c];
		else if (i === 1) {
			for (c = 0; c < s; c++) e[d + c] = e[u + c];
			e[d + s] = o[l];
		} else {
			for (var f = n, p, m, h;;) {
				p = 0, m = 0, h = !1;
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
					if (p = hr(e[u], o, l, i, 0, t), p !== 0) {
						for (c = 0; c < p; c++) e[d + c] = o[l + c];
						if (d += p, l += p, i -= p, i <= 1) {
							h = !0;
							break;
						}
					}
					if (e[d++] = e[u++], --s === 0) {
						h = !0;
						break;
					}
					if (m = mr(o[l], e, u, s, 0, t), m !== 0) {
						for (c = 0; c < m; c++) e[d + c] = e[u + c];
						if (d += m, u += m, s -= m, s === 0) {
							h = !0;
							break;
						}
					}
					if (e[d++] = o[l++], --i === 1) {
						h = !0;
						break;
					}
					f--;
				} while (p >= yr || m >= yr);
				if (h) break;
				f < 0 && (f = 0), f += 2;
			}
			if (n = f, n < 1 && (n = 1), i === 1) {
				for (c = 0; c < s; c++) e[d + c] = e[u + c];
				e[d + s] = o[l];
			} else if (i === 0) throw Error();
			else for (c = 0; c < i; c++) e[d + c] = o[l + c];
		}
	}
	function f(r, i, a, s) {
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
					if (h = i - hr(o[u], e, r, i, i - 1, t), h !== 0) {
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
					if (g = s - mr(e[l], o, 0, s, s - 1, t), g !== 0) {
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
				} while (h >= yr || g >= yr);
				if (_) break;
				m < 0 && (m = 0), m += 2;
			}
			if (n = m, n < 1 && (n = 1), s === 1) {
				for (d -= i, l -= i, p = d + 1, f = l + 1, c = i - 1; c >= 0; c--) e[p + c] = e[f + c];
				e[d] = o[u];
			} else if (s === 0) throw Error();
			else for (f = d - (s - 1), c = 0; c < s; c++) e[f + c] = o[c];
		}
	}
	return {
		mergeRuns: c,
		forceMergeRuns: l,
		pushRun: s
	};
}
function _r(e, t, n, r) {
	n || (n = 0), r || (r = e.length);
	var i = r - n;
	if (!(i < 2)) {
		var a = 0;
		if (i < vr) a = dr(e, n, r, t), pr(e, n, r, n + a, t);
		else {
			var o = gr(e, t), s = ur(i);
			do {
				if (a = dr(e, n, r, t), a < s) {
					var c = i;
					c > s && (c = s), pr(e, n, n + c, n + a, t), a = c;
				}
				o.pushRun(n, a), o.mergeRuns(), i -= a, n += a;
			} while (i !== 0);
			o.forceMergeRuns();
		}
	}
}
var vr, yr, br = t((() => {
	vr = 32, yr = 7;
})), xr = t((() => {}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/Storage.js
function Sr() {
	wr || (wr = !0, console.warn("z / z2 / zlevel of displayable is invalid, which may cause unexpected errors"));
}
function Cr(e, t) {
	return e.zlevel === t.zlevel ? e.z === t.z ? e.z2 - t.z2 : e.z - t.z : e.zlevel - t.zlevel;
}
var wr, Tr, Er = t((() => {
	q(), br(), xr(), wr = !1, Tr = function() {
		function e() {
			this._roots = [], this._displayList = [], this._displayListLen = 0, this.displayableSortFunc = Cr;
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
			n.length = this._displayListLen, _r(n, Cr);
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
					isNaN(p.z) && (Sr(), p.z = 0), isNaN(p.z2) && (Sr(), p.z2 = 0), isNaN(p.zlevel) && (Sr(), p.zlevel = 0), this._displayList[this._displayListLen++] = p;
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
})), Dr, Or = t((() => {
	ce(), Dr = N.hasGlobalWindow && (window.requestAnimationFrame && window.requestAnimationFrame.bind(window) || window.msRequestAnimationFrame && window.msRequestAnimationFrame.bind(window) || window.mozRequestAnimationFrame || window.webkitRequestAnimationFrame) || function(e) {
		return setTimeout(e, 16);
	};
})), kr, Ar = t((() => {
	kr = {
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
			return 1 - kr.bounceOut(1 - e);
		},
		bounceOut: function(e) {
			return e < 1 / 2.75 ? 7.5625 * e * e : e < 2 / 2.75 ? 7.5625 * (e -= 1.5 / 2.75) * e + .75 : e < 2.5 / 2.75 ? 7.5625 * (e -= 2.25 / 2.75) * e + .9375 : 7.5625 * (e -= 2.625 / 2.75) * e + .984375;
		},
		bounceInOut: function(e) {
			return e < .5 ? kr.bounceIn(e * 2) * .5 : kr.bounceOut(e * 2 - 1) * .5 + .5;
		}
	};
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/core/curve.js
function jr(e) {
	return e > -Yr && e < Yr;
}
function Mr(e) {
	return e > Yr || e < -Yr;
}
function Nr(e, t, n, r, i) {
	var a = 1 - i;
	return a * a * (a * e + 3 * i * t) + i * i * (i * r + 3 * a * n);
}
function Pr(e, t, n, r, i) {
	var a = 1 - i;
	return 3 * (((t - e) * a + 2 * (n - t) * i) * a + (r - n) * i * i);
}
function Fr(e, t, n, r, i, a) {
	var o = r + 3 * (t - n) - e, s = 3 * (n - t * 2 + e), c = 3 * (t - e), l = e - i, u = s * s - 3 * o * c, d = s * c - 9 * o * l, f = c * c - 3 * s * l, p = 0;
	if (jr(u) && jr(d)) {
		if (jr(s)) a[0] = 0;
		else {
			var m = -c / s;
			m >= 0 && m <= 1 && (a[p++] = m);
		}
	} else {
		var h = d * d - 4 * u * f;
		if (jr(h)) {
			var g = d / u, m = -s / o + g, _ = -g / 2;
			m >= 0 && m <= 1 && (a[p++] = m), _ >= 0 && _ <= 1 && (a[p++] = _);
		} else if (h > 0) {
			var v = Jr(h), y = u * s + 1.5 * o * (-d + v), b = u * s + 1.5 * o * (-d - v);
			y = y < 0 ? -qr(-y, Qr) : qr(y, Qr), b = b < 0 ? -qr(-b, Qr) : qr(b, Qr);
			var m = (-s - (y + b)) / (3 * o);
			m >= 0 && m <= 1 && (a[p++] = m);
		} else {
			var x = (2 * u * s - 3 * o * d) / (2 * Jr(u * u * u)), S = Math.acos(x) / 3, C = Jr(u), w = Math.cos(S), m = (-s - 2 * C * w) / (3 * o), _ = (-s + C * (w + Zr * Math.sin(S))) / (3 * o), T = (-s + C * (w - Zr * Math.sin(S))) / (3 * o);
			m >= 0 && m <= 1 && (a[p++] = m), _ >= 0 && _ <= 1 && (a[p++] = _), T >= 0 && T <= 1 && (a[p++] = T);
		}
	}
	return p;
}
function Ir(e, t, n, r, i) {
	var a = 6 * n - 12 * t + 6 * e, o = 9 * t + 3 * r - 3 * e - 9 * n, s = 3 * t - 3 * e, c = 0;
	if (jr(o)) {
		if (Mr(a)) {
			var l = -s / a;
			l >= 0 && l <= 1 && (i[c++] = l);
		}
	} else {
		var u = a * a - 4 * o * s;
		if (jr(u)) i[0] = -a / (2 * o);
		else if (u > 0) {
			var d = Jr(u), l = (-a + d) / (2 * o), f = (-a - d) / (2 * o);
			l >= 0 && l <= 1 && (i[c++] = l), f >= 0 && f <= 1 && (i[c++] = f);
		}
	}
	return c;
}
function Lr(e, t, n, r, i, a) {
	var o = (t - e) * i + e, s = (n - t) * i + t, c = (r - n) * i + n, l = (s - o) * i + o, u = (c - s) * i + s, d = (u - l) * i + l;
	a[0] = e, a[1] = o, a[2] = l, a[3] = d, a[4] = d, a[5] = u, a[6] = c, a[7] = r;
}
function Rr(e, t, n, r, i, a, o, s, c, l, u) {
	var d, f = .005, p = 1e400, m, h, g, _;
	$r[0] = c, $r[1] = l;
	for (var v = 0; v < 1; v += .05) ei[0] = Nr(e, n, i, o, v), ei[1] = Nr(t, r, a, s, v), g = Nt($r, ei), g < p && (d = v, p = g);
	p = 1e400;
	for (var y = 0; y < 32 && !(f < Xr); y++) m = d - f, h = d + f, ei[0] = Nr(e, n, i, o, m), ei[1] = Nr(t, r, a, s, m), g = Nt(ei, $r), m >= 0 && g < p ? (d = m, p = g) : (ti[0] = Nr(e, n, i, o, h), ti[1] = Nr(t, r, a, s, h), _ = Nt(ti, $r), h <= 1 && _ < p ? (d = h, p = _) : f *= .5);
	return u && (u[0] = Nr(e, n, i, o, d), u[1] = Nr(t, r, a, s, d)), Jr(p);
}
function zr(e, t, n, r, i, a, o, s, c) {
	for (var l = e, u = t, d = 0, f = 1 / c, p = 1; p <= c; p++) {
		var m = p * f, h = Nr(e, n, i, o, m), g = Nr(t, r, a, s, m), _ = h - l, v = g - u;
		d += Math.sqrt(_ * _ + v * v), l = h, u = g;
	}
	return d;
}
function Br(e, t, n, r) {
	var i = 1 - r;
	return i * (i * e + 2 * r * t) + r * r * n;
}
function Vr(e, t, n, r) {
	return 2 * ((1 - r) * (t - e) + r * (n - t));
}
function Hr(e, t, n, r, i) {
	var a = e - 2 * t + n, o = 2 * (t - e), s = e - r, c = 0;
	if (jr(a)) {
		if (Mr(o)) {
			var l = -s / o;
			l >= 0 && l <= 1 && (i[c++] = l);
		}
	} else {
		var u = o * o - 4 * a * s;
		if (jr(u)) {
			var l = -o / (2 * a);
			l >= 0 && l <= 1 && (i[c++] = l);
		} else if (u > 0) {
			var d = Jr(u), l = (-o + d) / (2 * a), f = (-o - d) / (2 * a);
			l >= 0 && l <= 1 && (i[c++] = l), f >= 0 && f <= 1 && (i[c++] = f);
		}
	}
	return c;
}
function Ur(e, t, n) {
	var r = e + n - 2 * t;
	return r === 0 ? .5 : (e - t) / r;
}
function Wr(e, t, n, r, i) {
	var a = (t - e) * r + e, o = (n - t) * r + t, s = (o - a) * r + a;
	i[0] = e, i[1] = a, i[2] = s, i[3] = s, i[4] = o, i[5] = n;
}
function Gr(e, t, n, r, i, a, o, s, c) {
	var l, u = .005, d = 1e400;
	$r[0] = o, $r[1] = s;
	for (var f = 0; f < 1; f += .05) {
		ei[0] = Br(e, n, i, f), ei[1] = Br(t, r, a, f);
		var p = Nt($r, ei);
		p < d && (l = f, d = p);
	}
	d = 1e400;
	for (var m = 0; m < 32 && !(u < Xr); m++) {
		var h = l - u, g = l + u;
		ei[0] = Br(e, n, i, h), ei[1] = Br(t, r, a, h);
		var p = Nt(ei, $r);
		if (h >= 0 && p < d) l = h, d = p;
		else {
			ti[0] = Br(e, n, i, g), ti[1] = Br(t, r, a, g);
			var _ = Nt(ti, $r);
			g <= 1 && _ < d ? (l = g, d = _) : u *= .5;
		}
	}
	return c && (c[0] = Br(e, n, i, l), c[1] = Br(t, r, a, l)), Jr(d);
}
function Kr(e, t, n, r, i, a, o) {
	for (var s = e, c = t, l = 0, u = 1 / o, d = 1; d <= o; d++) {
		var f = d * u, p = Br(e, n, i, f), m = Br(t, r, a, f), h = p - s, g = m - c;
		l += Math.sqrt(h * h + g * g), s = p, c = m;
	}
	return l;
}
var qr, Jr, Yr, Xr, Zr, Qr, $r, ei, ti, ni = t((() => {
	Pt(), qr = Math.pow, Jr = Math.sqrt, Yr = 1e-8, Xr = 1e-4, Zr = Jr(3), Qr = 1 / 3, $r = _t(), ei = _t(), ti = _t();
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/animation/cubicEasing.js
function ri(e) {
	var t = e && ii.exec(e);
	if (t) {
		var n = t[1].split(","), r = +We(n[0]), i = +We(n[1]), a = +We(n[2]), o = +We(n[3]);
		if (isNaN(r + i + a + o)) return;
		var s = [];
		return function(e) {
			return e <= 0 ? 0 : e >= 1 ? 1 : Fr(0, r, a, 1, e, s) && Nr(0, i, o, 1, s[0]);
		};
	}
}
var ii, ai = t((() => {
	ni(), q(), ii = /cubic-bezier\(([0-9,\.e ]+)\)/;
})), oi, si = t((() => {
	Ar(), q(), ai(), oi = function() {
		function e(e) {
			this._inited = !1, this._startTime = 0, this._pausedTime = 0, this._paused = !1, this._life = e.life || 1e3, this._delay = e.delay || 0, this.loop = e.loop || !1, this.onframe = e.onframe || Qe, this.ondestroy = e.ondestroy || Qe, this.onrestart = e.onrestart || Qe, e.easing && this.setEasing(e.easing);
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
			this.easing = e, this.easingFunc = V(e) ? e : kr[e] || ri(e);
		}, e;
	}();
})), ci, li, ui, di = t((() => {
	ci = function() {
		function e(e) {
			this.value = e;
		}
		return e;
	}(), li = function() {
		function e() {
			this._len = 0;
		}
		return e.prototype.insert = function(e) {
			var t = new ci(e);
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
	}(), ui = function() {
		function e(e) {
			this._list = new li(), this._maxSize = 10, this._map = {}, this._maxSize = e;
		}
		return e.prototype.put = function(e, t) {
			var n = this._list, r = this._map, i = null;
			if (r[e] == null) {
				var a = n.len(), o = this._lastRemovedEntry;
				if (a >= this._maxSize && a > 0) {
					var s = n.head;
					n.remove(s), delete r[s.key], i = s.value, this._lastRemovedEntry = s;
				}
				o ? o.value = t : o = new ci(t), o.key = e, n.insertEntry(o), r[e] = o;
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
function fi(e) {
	return e = Math.round(e), e < 0 ? 0 : e > 255 ? 255 : e;
}
function pi(e) {
	return e = Math.round(e), e < 0 ? 0 : e > 360 ? 360 : e;
}
function mi(e) {
	return e < 0 ? 0 : e > 1 ? 1 : e;
}
function hi(e) {
	var t = e;
	return t.length && t.charAt(t.length - 1) === "%" ? fi(parseFloat(t) / 100 * 255) : fi(parseInt(t, 10));
}
function gi(e) {
	var t = e;
	return t.length && t.charAt(t.length - 1) === "%" ? mi(parseFloat(t) / 100) : mi(parseFloat(t));
}
function _i(e, t, n) {
	return n < 0 ? n += 1 : n > 1 && --n, n * 6 < 1 ? e + (t - e) * n * 6 : n * 2 < 1 ? t : n * 3 < 2 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function vi(e, t, n) {
	return e + (t - e) * n;
}
function yi(e, t, n, r, i) {
	return e[0] = t, e[1] = n, e[2] = r, e[3] = i, e;
}
function bi(e, t) {
	return e[0] = t[0], e[1] = t[1], e[2] = t[2], e[3] = t[3], e;
}
function xi(e, t) {
	Ni && bi(Ni, t), Ni = Mi.put(e, Ni || t.slice());
}
function Si(e, t) {
	if (e) {
		t = t || [];
		var n = Mi.get(e);
		if (n) return bi(t, n);
		e += "";
		var r = e.replace(/ /g, "").toLowerCase();
		if (r in ji) return bi(t, ji[r]), xi(e, t), t;
		var i = r.length;
		if (r.charAt(0) === "#") {
			if (i === 4 || i === 5) {
				var a = parseInt(r.slice(1, 4), 16);
				if (!(a >= 0 && a <= 4095)) {
					yi(t, 0, 0, 0, 1);
					return;
				}
				return yi(t, (a & 3840) >> 4 | (a & 3840) >> 8, a & 240 | (a & 240) >> 4, a & 15 | (a & 15) << 4, i === 5 ? parseInt(r.slice(4), 16) / 15 : 1), xi(e, t), t;
			}
			if (i === 7 || i === 9) {
				var a = parseInt(r.slice(1, 7), 16);
				if (!(a >= 0 && a <= 0xffffff)) {
					yi(t, 0, 0, 0, 1);
					return;
				}
				return yi(t, (a & 0xff0000) >> 16, (a & 65280) >> 8, a & 255, i === 9 ? parseInt(r.slice(7), 16) / 255 : 1), xi(e, t), t;
			}
		} else {
			var o = r.indexOf("("), s = r.indexOf(")");
			if (o !== -1 && s + 1 === i) {
				var c = r.substr(0, o), l = r.substr(o + 1, s - (o + 1)).split(","), u = 1;
				switch (c) {
					case "rgba":
						if (l.length !== 4) return l.length === 3 ? yi(t, +l[0], +l[1], +l[2], 1) : yi(t, 0, 0, 0, 1);
						u = gi(l.pop());
					case "rgb":
						if (l.length >= 3) return yi(t, hi(l[0]), hi(l[1]), hi(l[2]), l.length === 3 ? u : gi(l[3])), xi(e, t), t;
						yi(t, 0, 0, 0, 1);
						return;
					case "hsla":
						if (l.length !== 4) {
							yi(t, 0, 0, 0, 1);
							return;
						}
						return l[3] = gi(l[3]), Ci(l, t), xi(e, t), t;
					case "hsl":
						if (l.length !== 3) {
							yi(t, 0, 0, 0, 1);
							return;
						}
						return Ci(l, t), xi(e, t), t;
					default: return;
				}
			}
			yi(t, 0, 0, 0, 1);
		}
	}
}
function Ci(e, t) {
	var n = (parseFloat(e[0]) % 360 + 360) % 360 / 360, r = gi(e[1]), i = gi(e[2]), a = i <= .5 ? i * (r + 1) : i + r - i * r, o = i * 2 - a;
	return t = t || [], yi(t, fi(_i(o, a, n + 1 / 3) * 255), fi(_i(o, a, n) * 255), fi(_i(o, a, n - 1 / 3) * 255), 1), e.length === 4 && (t[3] = e[3]), t;
}
function wi(e) {
	if (e) {
		var t = e[0] / 255, n = e[1] / 255, r = e[2] / 255, i = Math.min(t, n, r), a = Math.max(t, n, r), o = a - i, s = (a + i) / 2, c, l;
		if (o === 0) c = 0, l = 0;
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
function Ti(e, t) {
	var n = Si(e);
	if (n) {
		for (var r = 0; r < 3; r++) t < 0 ? n[r] = n[r] * (1 - t) | 0 : n[r] = (255 - n[r]) * t + n[r] | 0, n[r] > 255 ? n[r] = 255 : n[r] < 0 && (n[r] = 0);
		return Oi(n, n.length === 4 ? "rgba" : "rgb");
	}
}
function Ei(e, t, n) {
	if (t && t.length && e >= 0 && e <= 1) {
		var r = e * (t.length - 1), i = Math.floor(r), a = Math.ceil(r), o = Si(t[i]), s = Si(t[a]), c = r - i, l = Oi([
			fi(vi(o[0], s[0], c)),
			fi(vi(o[1], s[1], c)),
			fi(vi(o[2], s[2], c)),
			mi(vi(o[3], s[3], c))
		], "rgba");
		return n ? {
			color: l,
			leftIndex: i,
			rightIndex: a,
			value: r
		} : l;
	}
}
function Di(e, t, n, r) {
	var i = Si(e);
	if (e) return i = wi(i), t != null && (i[0] = pi(V(t) ? t(i[0]) : t)), n != null && (i[1] = gi(V(n) ? n(i[1]) : n)), r != null && (i[2] = gi(V(r) ? r(i[2]) : r)), Oi(Ci(i), "rgba");
}
function Oi(e, t) {
	if (e && e.length) {
		var n = e[0] + "," + e[1] + "," + e[2];
		return (t === "rgba" || t === "hsva" || t === "hsla") && (n += "," + e[3]), t + "(" + n + ")";
	}
}
function ki(e, t) {
	var n = Si(e);
	return n ? (.299 * n[0] + .587 * n[1] + .114 * n[2]) * n[3] / 255 + (1 - n[3]) * t : 0;
}
function Ai(e) {
	if (H(e)) {
		var t = Pi.get(e);
		return t || (t = Ti(e, -.1), Pi.put(e, t)), t;
	}
	if (Ie(e)) {
		var n = L({}, e);
		return n.colorStops = z(e.colorStops, function(e) {
			return {
				offset: e.offset,
				color: Ti(e.color, -.1)
			};
		}), n;
	}
	return e;
}
var ji, Mi, Ni, Pi, Fi = t((() => {
	di(), q(), ji = {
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
	}, Mi = new ui(20), Ni = null, Pi = new ui(100);
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/svg/helper.js
function Ii(e) {
	return e.type === "linear";
}
function Li(e) {
	return e.type === "radial";
}
var Ri = t((() => {
	(function() {
		return typeof Buffer < "u" && typeof Buffer.from == "function" ? function(e) {
			return Buffer.from(e).toString("base64");
		} : typeof btoa == "function" && typeof unescape == "function" && typeof encodeURIComponent == "function" ? function(e) {
			return btoa(unescape(encodeURIComponent(e)));
		} : function(e) {
			return null;
		};
	})();
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/animation/Animator.js
function zi(e, t, n) {
	return (t - e) * n + e;
}
function Bi(e, t, n, r) {
	for (var i = t.length, a = 0; a < i; a++) e[a] = zi(t[a], n[a], r);
	return e;
}
function Vi(e, t, n, r) {
	for (var i = t.length, a = i && t[0].length, o = 0; o < i; o++) {
		e[o] || (e[o] = []);
		for (var s = 0; s < a; s++) e[o][s] = zi(t[o][s], n[o][s], r);
	}
	return e;
}
function Hi(e, t, n, r) {
	for (var i = t.length, a = 0; a < i; a++) e[a] = t[a] + n[a] * r;
	return e;
}
function Ui(e, t, n, r) {
	for (var i = t.length, a = i && t[0].length, o = 0; o < i; o++) {
		e[o] || (e[o] = []);
		for (var s = 0; s < a; s++) e[o][s] = t[o][s] + n[o][s] * r;
	}
	return e;
}
function Wi(e, t) {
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
function Gi(e, t, n) {
	var r = e, i = t;
	if (r.push && i.push) {
		var a = r.length, o = i.length;
		if (a !== o) {
			if (a > o) r.length = o;
			else for (var s = a; s < o; s++) r.push(n === 1 ? i[s] : Zi.call(i[s]));
		}
		for (var c = r[0] && r[0].length, s = 0; s < r.length; s++) if (n === 1) isNaN(r[s]) && (r[s] = i[s]);
		else for (var l = 0; l < c; l++) isNaN(r[s][l]) && (r[s][l] = i[s][l]);
	}
}
function Ki(e) {
	if (we(e)) {
		var t = e.length;
		if (we(e[0])) {
			for (var n = [], r = 0; r < t; r++) n.push(Zi.call(e[r]));
			return n;
		}
		return Zi.call(e);
	}
	return e;
}
function qi(e) {
	return e[0] = Math.floor(e[0]) || 0, e[1] = Math.floor(e[1]) || 0, e[2] = Math.floor(e[2]) || 0, e[3] = e[3] == null ? 1 : e[3], "rgba(" + e.join(",") + ")";
}
function Ji(e) {
	return we(e && e[0]) ? 2 : 1;
}
function Yi(e) {
	return e === na || e === ra;
}
function Xi(e) {
	return e === $i || e === ea;
}
var Zi, Qi, $i, ea, ta, na, ra, ia, aa, oa, sa, ca = t((() => {
	si(), Fi(), q(), Ar(), ai(), Ri(), Zi = Array.prototype.slice, Qi = 0, $i = 1, ea = 2, ta = 3, na = 4, ra = 5, ia = 6, aa = [
		0,
		0,
		0,
		0
	], oa = function() {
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
			var r = this.keyframes, i = r.length, a = !1, o = ia, s = t;
			if (we(t)) {
				var c = Ji(t);
				o = c, (c === 1 && !Me(t[0]) || c === 2 && !Me(t[0][0])) && (a = !0);
			} else if (Me(t) && !Re(t)) o = Qi;
			else if (H(t)) {
				if (!isNaN(+t)) o = Qi;
				else {
					var l = Si(t);
					l && (s = l, o = ta);
				}
			} else if (Ie(t)) {
				var u = L({}, s);
				u.colorStops = z(t.colorStops, function(e) {
					return {
						offset: e.offset,
						color: Si(e.color)
					};
				}), Ii(t) ? o = na : Li(t) && (o = ra), s = u;
			}
			i === 0 ? this.valType = o : (o !== this.valType || o === ia) && (a = !0), this.discrete = this.discrete || a;
			var d = {
				time: e,
				value: s,
				rawValue: t,
				percent: 0
			};
			return n && (d.easing = n, d.easingFunc = V(n) ? n : kr[n] || ri(n)), r.push(d), d;
		}, e.prototype.prepare = function(e, t) {
			var n = this.keyframes;
			this._needsSort && n.sort(function(e, t) {
				return e.time - t.time;
			});
			for (var r = this.valType, i = n.length, a = n[i - 1], o = this.discrete, s = Xi(r), c = Yi(r), l = 0; l < i; l++) {
				var u = n[l], d = u.value, f = a.value;
				u.percent = u.time / e, o || (s && l !== i - 1 ? Gi(d, f, r) : c && Wi(d.colorStops, f.colorStops));
			}
			if (!o && r !== ra && t && this.needsAnimate() && t.needsAnimate() && r === t.valType && !t._finished) {
				this._additiveTrack = t;
				for (var p = n[0].value, l = 0; l < i; l++) r === Qi ? n[l].additiveValue = n[l].value - p : r === ta ? n[l].additiveValue = Hi([], n[l].value, p, -1) : Xi(r) && (n[l].additiveValue = r === $i ? Hi([], n[l].value, p, -1) : Ui([], n[l].value, p, -1));
			}
		}, e.prototype.step = function(e, t) {
			if (!this._finished) {
				this._additiveTrack && this._additiveTrack._finished && (this._additiveTrack = null);
				var n = this._additiveTrack != null, r = n ? "additiveValue" : "value", i = this.valType, a = this.keyframes, o = a.length, s = this.propName, c = i === ta, l, u = this._lastFr, d = Math.min, f, p;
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
					var g = n ? this._additiveValue : c ? aa : e[s];
					if ((Xi(i) || c) && !g && (g = this._additiveValue = []), this.discrete) e[s] = h < 1 ? f.rawValue : p.rawValue;
					else if (Xi(i)) i === $i ? Bi(g, f[r], p[r], h) : Vi(g, f[r], p[r], h);
					else if (Yi(i)) {
						var _ = f[r], v = p[r], y = i === na;
						e[s] = {
							type: y ? "linear" : "radial",
							x: zi(_.x, v.x, h),
							y: zi(_.y, v.y, h),
							colorStops: z(_.colorStops, function(e, t) {
								var n = v.colorStops[t];
								return {
									offset: zi(e.offset, n.offset, h),
									color: qi(Bi([], e.color, n.color, h))
								};
							}),
							global: v.global
						}, y ? (e[s].x2 = zi(_.x2, v.x2, h), e[s].y2 = zi(_.y2, v.y2, h)) : e[s].r = zi(_.r, v.r, h);
					} else if (c) Bi(g, f[r], p[r], h), n || (e[s] = qi(g));
					else {
						var b = zi(f[r], p[r], h);
						n ? this._additiveValue = b : e[s] = b;
					}
					n && this._addToTarget(e);
				}
			}
		}, e.prototype._addToTarget = function(e) {
			var t = this.valType, n = this.propName, r = this._additiveValue;
			t === Qi ? e[n] = e[n] + r : t === ta ? (Si(e[n], aa), Hi(aa, aa, r, 1), e[n] = qi(aa)) : t === $i ? Hi(e[n], e[n], r, 1) : t === ea && Ui(e[n], e[n], r, 1);
		}, e;
	}(), sa = function() {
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
			return this.whenWithKeys(e, t, Oe(t), n);
		}, e.prototype.whenWithKeys = function(e, t, n, r) {
			for (var i = this._tracks, a = 0; a < n.length; a++) {
				var o = n[a], s = i[o];
				if (!s) {
					s = i[o] = new oa(o);
					var c = void 0, l = this._getAdditiveTrack(o);
					if (l) {
						var u = l.keyframes, d = u[u.length - 1];
						c = d && d.value, l.valType === ta && c && (c = qi(c));
					} else c = this._target[o];
					if (c == null) continue;
					e > 0 && s.addKeyframe(0, Ki(c), r), this._trackKeys.push(o);
				}
				s.addKeyframe(e, Ki(t[o]), r);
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
					var d = new oi({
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
						s && (e[i] = Ki(s.rawValue));
					}
				}
			}
		}, e.prototype.__changeFinalValue = function(e, t) {
			t = t || Oe(e);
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
function la() {
	return (/* @__PURE__ */ new Date()).getTime();
}
var ua, da = t((() => {
	M(), zt(), Or(), ca(), ua = function(e) {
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
			for (var t = la() - this._pausedTime, n = t - this._time, r = this._head; r;) {
				var i = r.next;
				r.step(t, n) && (r.ondestroy(), this.removeClip(r)), r = i;
			}
			this._time = t, e || (this.trigger("frame", n), this.stage.update && this.stage.update());
		}, t.prototype._startLoop = function() {
			var e = this;
			this._running = !0;
			function t() {
				e._running && (Dr(t), !e._paused && e.update());
			}
			Dr(t);
		}, t.prototype.start = function() {
			this._running || (this._time = la(), this._pausedTime = 0, this._startLoop());
		}, t.prototype.stop = function() {
			this._running = !1;
		}, t.prototype.pause = function() {
			this._paused || (this._pauseStart = la(), this._paused = !0);
		}, t.prototype.resume = function() {
			this._paused && (this._pausedTime += la() - this._pauseStart, this._paused = !1);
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
			var n = new sa(e, t.loop);
			return this.addAnimator(n), n;
		}, t;
	}(Rt);
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/dom/HandlerProxy.js
function fa(e) {
	var t = e.pointerType;
	return t === "pen" || t === "touch";
}
function pa(e) {
	e.touching = !0, e.touchTimer != null && (clearTimeout(e.touchTimer), e.touchTimer = null), e.touchTimer = setTimeout(function() {
		e.touching = !1, e.touchTimer = null;
	}, 700);
}
function ma(e) {
	e && (e.zrByTouch = !0);
}
function ha(e, t) {
	return on(e.dom, new Ea(e, t), !0);
}
function ga(e, t) {
	for (var n = t, r = !1; n && n.nodeType !== 9 && !(r = n.domBelongToZr || n !== t && n === e.painterRoot);) n = n.parentNode;
	return r;
}
function _a(e, t) {
	var n = t.domHandlers;
	N.pointerEventsSupported ? R(Ca.pointer, function(r) {
		ya(t, r, function(t) {
			n[r].call(e, t);
		});
	}) : (N.touchEventsSupported && R(Ca.touch, function(r) {
		ya(t, r, function(i) {
			n[r].call(e, i), pa(t);
		});
	}), R(Ca.mouse, function(r) {
		ya(t, r, function(i) {
			i = an(i), t.touching || n[r].call(e, i);
		});
	}));
}
function va(e, t) {
	N.pointerEventsSupported ? R(wa.pointer, n) : N.touchEventsSupported || R(wa.mouse, n);
	function n(n) {
		function r(r) {
			r = an(r), ga(e, r.target) || (r = ha(e, r), t.domHandlers[n].call(e, r));
		}
		ya(t, n, r, { capture: !0 });
	}
}
function ya(e, t, n, r) {
	e.mounted[t] = n, e.listenerOpts[t] = r, cn(e.domTarget, t, n, r);
}
function ba(e) {
	var t = e.mounted;
	for (var n in t) t.hasOwnProperty(n) && ln(e.domTarget, n, t[n], e.listenerOpts[n]);
	e.mounted = {};
}
var xa, Sa, Ca, wa, Ta, Ea, Da, Oa, ka, Aa, ja = t((() => {
	M(), hn(), q(), zt(), ce(), xa = 300, Sa = N.domSupported, Ca = (function() {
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
	})(), wa = {
		mouse: ["mousemove", "mouseup"],
		pointer: ["pointermove", "pointerup"]
	}, Ta = !1, Ea = function() {
		function e(e, t) {
			this.stopPropagation = Qe, this.stopImmediatePropagation = Qe, this.preventDefault = Qe, this.type = t.type, this.target = this.currentTarget = e.dom, this.pointerType = t.pointerType, this.clientX = t.clientX, this.clientY = t.clientY;
		}
		return e;
	}(), Da = {
		mousedown: function(e) {
			e = on(this.dom, e), this.__mayPointerCapture = [e.zrX, e.zrY], this.trigger("mousedown", e);
		},
		mousemove: function(e) {
			e = on(this.dom, e);
			var t = this.__mayPointerCapture;
			t && (e.zrX !== t[0] || e.zrY !== t[1]) && this.__togglePointerCapture(!0), this.trigger("mousemove", e);
		},
		mouseup: function(e) {
			e = on(this.dom, e), this.__togglePointerCapture(!1), this.trigger("mouseup", e);
		},
		mouseout: function(e) {
			e = on(this.dom, e);
			var t = e.toElement || e.relatedTarget;
			ga(this, t) || (this.__pointerCapturing && (e.zrEventControl = "no_globalout"), this.trigger("mouseout", e));
		},
		wheel: function(e) {
			Ta = !0, e = on(this.dom, e), this.trigger("mousewheel", e);
		},
		mousewheel: function(e) {
			Ta || (e = on(this.dom, e), this.trigger("mousewheel", e));
		},
		touchstart: function(e) {
			e = on(this.dom, e), ma(e), this.__lastTouchMoment = /* @__PURE__ */ new Date(), this.handler.processGesture(e, "start"), Da.mousemove.call(this, e), Da.mousedown.call(this, e);
		},
		touchmove: function(e) {
			e = on(this.dom, e), ma(e), this.handler.processGesture(e, "change"), Da.mousemove.call(this, e);
		},
		touchend: function(e) {
			e = on(this.dom, e), ma(e), this.handler.processGesture(e, "end"), Da.mouseup.call(this, e), +/* @__PURE__ */ new Date() - this.__lastTouchMoment < xa && Da.click.call(this, e);
		},
		pointerdown: function(e) {
			Da.mousedown.call(this, e);
		},
		pointermove: function(e) {
			fa(e) || Da.mousemove.call(this, e);
		},
		pointerup: function(e) {
			Da.mouseup.call(this, e);
		},
		pointerout: function(e) {
			fa(e) || Da.mouseout.call(this, e);
		}
	}, R([
		"click",
		"dblclick",
		"contextmenu"
	], function(e) {
		Da[e] = function(t) {
			t = on(this.dom, t), this.trigger(e, t);
		};
	}), Oa = {
		pointermove: function(e) {
			fa(e) || Oa.mousemove.call(this, e);
		},
		pointerup: function(e) {
			Oa.mouseup.call(this, e);
		},
		mousemove: function(e) {
			this.trigger("mousemove", e);
		},
		mouseup: function(e) {
			var t = this.__pointerCapturing;
			this.__togglePointerCapture(!1), this.trigger("mouseup", e), t && (e.zrEventControl = "only_globalout", this.trigger("mouseout", e));
		}
	}, ka = function() {
		function e(e, t) {
			this.mounted = {}, this.listenerOpts = {}, this.touching = !1, this.domTarget = e, this.domHandlers = t;
		}
		return e;
	}(), Aa = function(e) {
		j(t, e);
		function t(t, n) {
			var r = e.call(this) || this;
			return r.__pointerCapturing = !1, r.dom = t, r.painterRoot = n, r._localHandlerScope = new ka(t, Da), Sa && (r._globalHandlerScope = new ka(document, Oa)), _a(r, r._localHandlerScope), r;
		}
		return t.prototype.dispose = function() {
			ba(this._localHandlerScope), Sa && ba(this._globalHandlerScope);
		}, t.prototype.setCursor = function(e) {
			this.dom.style && (this.dom.style.cursor = e || "default");
		}, t.prototype.__togglePointerCapture = function(e) {
			if (this.__mayPointerCapture = null, Sa && +this.__pointerCapturing ^ e) {
				this.__pointerCapturing = e;
				var t = this._globalHandlerScope;
				e ? va(this, t) : ba(t);
			}
		}, t;
	}(Rt);
})), Ma, Na, Pa, Fa, Ia, La, Ra = t((() => {
	ce(), Ma = 1, N.hasGlobalWindow && (Ma = Math.max(window.devicePixelRatio || window.screen && window.screen.deviceXDPI / window.screen.logicalXDPI || 1, 1)), Na = Ma, Pa = .4, Fa = "#333", Ia = "#ccc", La = "#eee";
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/core/Transformable.js
function za(e) {
	return e > Ha || e < -Ha;
}
function Ba(e, t) {
	return ye(e, t, Ya);
}
var Va, Ha, Ua, Wa, Ga, Ka, qa, Ja, Ya, Xa = t((() => {
	q(), Pt(), Va = Sn, Ha = 5e-5, Ua = [], Wa = [], Ga = xn(), Ka = Math.abs, qa = function() {
		function e() {}
		return e.prototype.getLocalTransform = function(e) {
			return Ja(this, e);
		}, e.prototype.setPosition = function(e) {
			this.x = e[0], this.y = e[1];
		}, e.prototype.setScale = function(e) {
			this.scaleX = e[0], this.scaleY = e[1];
		}, e.prototype.setSkew = function(e) {
			this.skewX = e[0], this.skewY = e[1];
		}, e.prototype.setOrigin = function(e) {
			this.originX = e[0], this.originY = e[1];
		}, e.prototype.needLocalTransform = function() {
			return za(this.rotation) || za(this.x) || za(this.y) || za(this.scaleX - 1) || za(this.scaleY - 1) || za(this.skewX) || za(this.skewY);
		}, e.prototype.updateTransform = function() {
			var e = this.parent && this.parent.transform, t = this.needLocalTransform(), n = this.transform;
			t || e ? (n = n || xn(), t ? this.getLocalTransform(n) : Va(n), e && (t ? wn(n, e, n) : Cn(n, e)), this.transform = n, this._resolveGlobalScaleRatio(n), this.invTransform = this.invTransform || xn(), On(this.invTransform, n)) : n && (Va(n), this.invTransform = null);
		}, e.prototype._resolveGlobalScaleRatio = function(e) {
			var t = this.globalScaleRatio;
			if (t != null && t !== 1) {
				this.getGlobalScale(Ua);
				var n = Ua[0] < 0 ? -1 : 1, r = Ua[1] < 0 ? -1 : 1, i = ((Ua[0] - n) * t + n) / Ua[0] || 0, a = ((Ua[1] - r) * t + r) / Ua[1] || 0;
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
				e && e.transform && (e.invTransform = e.invTransform || xn(), wn(Wa, e.invTransform, t), t = Wa);
				var n = this.originX, r = this.originY;
				(n || r) && (Ga[4] = n, Ga[5] = r, wn(Wa, t, Ga), Wa[4] -= n, Wa[5] -= r, t = Wa), this.setLocalTransform(t);
			}
		}, e.prototype.getGlobalScale = function(e) {
			var t = this.transform;
			return e = e || [], t ? (e[0] = Math.sqrt(t[0] * t[0] + t[1] * t[1]), e[1] = Math.sqrt(t[2] * t[2] + t[3] * t[3]), t[0] < 0 && (e[0] = -e[0]), t[3] < 0 && (e[1] = -e[1]), e) : (e[0] = 1, e[1] = 1, e);
		}, e.prototype.transformCoordToLocal = function(e, t) {
			var n = [e, t], r = this.invTransform;
			return r && kt(n, n, r), n;
		}, e.prototype.transformCoordToGlobal = function(e, t) {
			var n = [e, t], r = this.transform;
			return r && kt(n, n, r), n;
		}, e.prototype.getLineScale = function() {
			var e = this.transform;
			return e && Ka(e[0] - 1) > 1e-10 && Ka(e[3] - 1) > 1e-10 ? Math.sqrt(Ka(e[0] * e[3] - e[2] * e[1])) : 1;
		}, e.prototype.copyTransform = function(e) {
			Ba(this, e);
		}, e.getLocalTransform = function(e, t) {
			t = t || [];
			var n = e.originX || 0, r = e.originY || 0, i = e.scaleX, a = e.scaleY, o = e.anchorX, s = e.anchorY, c = e.rotation || 0, l = e.x, u = e.y, d = e.skewX ? Math.tan(e.skewX) : 0, f = e.skewY ? Math.tan(-e.skewY) : 0;
			if (n || r || o || s) {
				var p = n + o, m = r + s;
				t[4] = -p * i - d * m * a, t[5] = -m * a - f * p * i;
			} else t[4] = t[5] = 0;
			return t[0] = i, t[3] = a, t[1] = f * i, t[2] = d * a, c && En(t, t, c), t[4] += n + l, t[5] += r + u, t;
		}, e.initDefaultProps = (function() {
			var t = e.prototype;
			t.scaleX = t.scaleY = t.globalScaleRatio = 1, t.x = t.y = t.originX = t.originY = t.skewX = t.skewY = t.rotation = t.anchorX = t.anchorY = 0;
		})(), e;
	}(), Ja = qa.getLocalTransform, Ya = [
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
function Za(e) {
	co || (co = new ui(100)), e = e || "12px sans-serif";
	var t = co.get(e);
	return t || (t = {
		font: e,
		strWidthCache: new ui(500),
		asciiWidthMap: null,
		asciiWidthMapTried: !1,
		stWideCharWidth: me.measureText("国", e).width,
		asciiCharWidth: me.measureText("a", e).width
	}, co.put(e, t)), t;
}
function Qa(e) {
	if (!(lo >= uo)) {
		e = e || "12px sans-serif";
		for (var t = [], n = +/* @__PURE__ */ new Date(), r = 0; r <= 127; r++) t[r] = me.measureText(String.fromCharCode(r), e).width;
		var i = +/* @__PURE__ */ new Date() - n;
		return i > 16 ? lo = uo : i > 2 && lo++, t;
	}
}
function $a(e, t) {
	return e.asciiWidthMapTried || (e.asciiWidthMap = Qa(e.font), e.asciiWidthMapTried = !0), 0 <= t && t <= 127 ? e.asciiWidthMap == null ? e.asciiCharWidth : e.asciiWidthMap[t] : e.stWideCharWidth;
}
function eo(e, t) {
	var n = e.strWidthCache, r = n.get(t);
	return r ?? (r = me.measureText(t, e.font).width, n.put(t, r)), r;
}
function to(e, t, n, r) {
	var i = eo(Za(t), e), a = ao(t), o = ro(0, i, n), s = io(0, a, r);
	return new Y(o, s, i, a);
}
function no(e, t, n, r) {
	var i = ((e || "") + "").split("\n");
	if (i.length === 1) return to(i[0], t, n, r);
	for (var a = new Y(0, 0, 0, 0), o = 0; o < i.length; o++) {
		var s = to(i[o], t, n, r);
		o === 0 ? a.copy(s) : a.union(s);
	}
	return a;
}
function ro(e, t, n, r) {
	return n === "right" ? r ? e += t : e -= t : n === "center" && (r ? e += t / 2 : e -= t / 2), e;
}
function io(e, t, n, r) {
	return n === "middle" ? r ? e += t / 2 : e -= t / 2 : n === "bottom" && (r ? e += t : e -= t), e;
}
function ao(e) {
	return Za(e).stWideCharWidth;
}
function oo(e, t) {
	return typeof e == "string" ? e.lastIndexOf("%") >= 0 ? parseFloat(e) / 100 * t : parseFloat(e) : e;
}
function so(e, t, n) {
	var r = t.position || "inside", i = t.distance == null ? 5 : t.distance, a = n.height, o = n.width, s = a / 2, c = n.x, l = n.y, u = "left", d = "top";
	if (r instanceof Array) c += oo(r[0], n.width), l += oo(r[1], n.height), u = null, d = null;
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
var co, lo, uo, fo = t((() => {
	Zn(), di(), he(), lo = 0, uo = 5;
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/Element.js
function po(e, t, n, r, i) {
	n = n || {};
	var a = [];
	yo(e, "", e, t, n, r, a, i);
	var o = a.length, s = !1, c = n.done, l = n.aborted, u = function() {
		s = !0, o--, o <= 0 && (s ? c && c() : l && l());
	}, d = function() {
		o--, o <= 0 && (s ? c && c() : l && l());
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
function mo(e, t, n) {
	for (var r = 0; r < n; r++) e[r] = t[r];
}
function ho(e) {
	return we(e[0]);
}
function go(e, t, n) {
	if (we(t[n])) {
		if (we(e[n]) || (e[n] = []), Pe(t[n])) {
			var r = t[n].length;
			e[n].length !== r && (e[n] = new t[n].constructor(r), mo(e[n], t[n], r));
		} else {
			var i = t[n], a = e[n], o = i.length;
			if (ho(i)) for (var s = i[0].length, c = 0; c < o; c++) a[c] ? mo(a[c], i[c], s) : a[c] = Array.prototype.slice.call(i[c]);
			else mo(a, i, o);
			a.length = i.length;
		}
	} else e[n] = t[n];
}
function _o(e, t) {
	return e === t || we(e) && we(t) && vo(e, t);
}
function vo(e, t) {
	var n = e.length;
	if (n !== t.length) return !1;
	for (var r = 0; r < n; r++) if (e[r] !== t[r]) return !1;
	return !0;
}
function yo(e, t, n, r, i, a, o, s) {
	for (var c = Oe(r), l = i.duration, u = i.delay, d = i.additive, f = i.setToFinal, p = !U(a), m = e.animators, h = [], g = 0; g < c.length; g++) {
		var _ = c[g], v = r[_];
		if (v != null && n[_] != null && (p || a[_])) {
			if (U(v) && !we(v) && !Ie(v)) {
				if (t) {
					s || (n[_] = v, e.updateDuringAnimation(t));
					continue;
				}
				yo(e, _, n[_], v, i, a && a[_], o, s);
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
		return !_o(r[e], n[e]);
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
				T[_] = Ki(n[_]), go(n, r, _);
			}
		}
		var x = new sa(n, !1, !1, d ? Ee(m, function(e) {
			return e.targetName === t;
		}) : null);
		x.targetName = t, i.scope && (x.scope = i.scope), f && C && x.whenWithKeys(0, C, h), T && x.whenWithKeys(0, T, h), x.whenWithKeys(l ?? 500, s ? w : r, h).delay(u || 0), e.addAnimator(x, t), o.push(x);
	}
}
function bo(e, t, n, r) {
	return !(n && n.hoverLayer || r) || xo(e) || t && xo(t) ? 0 : 1;
}
function xo(e) {
	return e.type === "text" || e.type === "tspan";
}
function So(e, t, n) {
	return !t && !e.__inHover && n && n.duration > 0;
}
var Co, wo, To, Eo, Do, Oo, ko, Ao = t((() => {
	Xa(), ca(), Zn(), zt(), fo(), q(), Ra(), Fi(), xr(), Co = "__zr_normal__", wo = Ya.concat(["ignore"]), To = Te(Ya, function(e, t) {
		return e[t] = !0, e;
	}, { ignore: !1 }), Eo = {}, Do = new Y(0, 0, 0, 0), Oo = [], ko = function() {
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
				if ((u || l) && (d = Do, n.layoutRect ? d.copy(n.layoutRect) : d.copy(this.getBoundingRect()), r || d.applyTransform(this.transform)), l) {
					this.calculateTextPosition ? this.calculateTextPosition(Eo, n, d) : so(Eo, n, d), i.x = Eo.x, i.y = Eo.y, a = Eo.align, o = Eo.verticalAlign;
					var f = n.origin;
					if (f && n.rotation != null) {
						var p = void 0, m = void 0;
						f === "center" ? (p = d.width * .5, m = d.height * .5) : (p = oo(f[0], d.width), m = oo(f[1], d.height)), c = !0, i.originX = -i.x + p + (r ? 0 : d.x), i.originY = -i.y + m + (r ? 0 : d.y);
					}
				}
				n.rotation != null && (i.rotation = n.rotation);
				var h = n.offset;
				h && (i.x += h[0], i.y += h[1], c || (i.originX = -h[0], i.originY = -h[1]));
				var g = this._innerTextDefaultStyle || (this._innerTextDefaultStyle = {});
				if (u) {
					var _ = g.overflowRect = g.overflowRect || new Y(0, 0, 0, 0);
					i.getLocalTransform(Oo), On(Oo, Oo), Y.copy(_, d), _.applyTransform(Oo);
				} else g.overflowRect = null;
				var v = n.inside == null ? typeof n.position == "string" && n.position.indexOf("inside") >= 0 : n.inside, y = void 0, b = void 0, x = void 0;
				v && this.canBeInsideText() ? (y = n.insideFill, b = n.insideStroke, (y == null || y === "auto") && (y = this.getInsideTextFill()), (b == null || b === "auto") && (b = this.getInsideTextStroke(y), x = !0)) : (y = n.outsideFill, b = n.outsideStroke, (y == null || y === "auto") && (y = this.getOutsideFill()), (b == null || b === "auto") && (b = this.getOutsideStroke(y), x = !0)), y = y || "#000", (y !== g.fill || b !== g.stroke || x !== g.autoStroke || a !== g.align || o !== g.verticalAlign) && (s = !0, g.fill = y, g.stroke = b, g.autoStroke = x, g.align = a, g.verticalAlign = o, t.setDefaultTextStyle(g)), t.__dirty |= 1, s && t.dirtyStyle(!0);
			}
		}, e.prototype.canBeInsideText = function() {
			return !0;
		}, e.prototype.getInsideTextFill = function() {
			return "#fff";
		}, e.prototype.getInsideTextStroke = function(e) {
			return "#000";
		}, e.prototype.getOutsideFill = function() {
			return this.__zr && this.__zr.isDarkMode() ? Ia : Fa;
		}, e.prototype.getOutsideStroke = function(e) {
			var t = this.__zr && this.__zr.getBackgroundColor(), n = typeof t == "string" && Si(t);
			n || (n = [
				255,
				255,
				255,
				1
			]);
			for (var r = n[3], i = this.__zr.isDarkMode(), a = 0; a < 3; a++) n[a] = n[a] * r + (i ? 0 : 255) * (1 - r);
			return n[3] = 1, Oi(n, "rgba");
		}, e.prototype.traverse = function(e, t) {}, e.prototype.attrKV = function(e, t) {
			e === "textConfig" ? this.setTextConfig(t) : e === "textContent" ? this.setTextContent(t) : e === "clipPath" ? this.setClipPath(t) : e === "extra" ? (this.extra = this.extra || {}, L(this.extra, t)) : this[e] = t;
		}, e.prototype.hide = function() {
			this.ignore = !0, this.markRedraw();
		}, e.prototype.show = function() {
			this.ignore = !1, this.markRedraw();
		}, e.prototype.attr = function(e, t) {
			if (typeof e == "string") this.attrKV(e, t);
			else if (U(e)) for (var n = Oe(e), r = 0; r < n.length; r++) {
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
			t || (t = this._normalState = {}), e.textConfig && !t.textConfig && (t.textConfig = this.textConfig), this._savePrimaryToNormal(e, t, wo);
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
			this.useState(Co, !1, e);
		}, e.prototype.useState = function(e, t, n, r) {
			var i = e === Co;
			if (this.hasState() || !i) {
				var a = this.currentStates, o = this.stateTransition;
				if (!(xe(a, e) >= 0 && (t || a.length === 1))) {
					var s;
					if (this.stateProxy && !i && (s = this.stateProxy(e)), s || (s = this.states && this.states[e]), !s && !i) _e("State " + e + " not exists.");
					else {
						i || this.saveCurrentToNormalState(s);
						var c = this._textContent, l = bo(this, c, s, r);
						l && !this.__inHover && (this.__inHover = l), this._applyStateObj(e, s, this._normalState, t, So(this, n, o), o);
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
				var u = r[a - 1], d = this._textContent, f = bo(this, d, u, n);
				f && !this.__inHover && (this.__inHover = f);
				var p = this._mergeStates(r), m = this.stateTransition;
				this.saveCurrentToNormalState(p), this._applyStateObj(e.join(","), p, this._normalState, !1, So(this, t, m), m);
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
				for (var s = {}, c = !1, l = 0; l < wo.length; l++) {
					var u = wo[l], d = i && To[u];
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
			t !== e && (t && t !== e && this.removeTextContent(), e.innerTransformable = new qa(), this._attachComponent(e), this._textContent = e, this.markRedraw());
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
			var r = e ? this[e] : this, i = new sa(r, t, n);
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
			po(this, e, t, n);
		}, e.prototype.animateFrom = function(e, t, n) {
			po(this, e, t, n, !0);
		}, e.prototype._transitionState = function(e, t, n, r) {
			for (var i = po(this, t, n, r), a = 0; a < i.length; a++) i[a].__fromStateTransition = e;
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
	}(), Ce(ko, Rt), Ce(ko, qa);
})), jo, Mo = t((() => {
	M(), q(), Ao(), Zn(), jo = function(e) {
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
					c ? (Y.applyTransform(t, s, c), i = i || t.clone(), i.union(t)) : (i = i || s.clone(), i.union(s));
				}
			}
			return i || t;
		}, t;
	}(ko), jo.prototype.type = "group";
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/zrender.js
function No(e) {
	delete zo[e];
}
function Po(e) {
	if (!e) return !1;
	if (typeof e == "string") return ki(e, 1) < Pa;
	if (e.colorStops) {
		for (var t = e.colorStops, n = 0, r = t.length, i = 0; i < r; i++) n += ki(t[i].color, 1);
		return n /= r, n < Pa;
	}
	return !1;
}
function Fo(e, t) {
	var n = new Bo(ge(), e, t);
	return zo[n.id] = n, n;
}
function Io(e, t) {
	Ro[e] = t;
}
function Lo(e) {
	Vo = e;
}
var Ro, zo, Bo, Vo, Ho = t((() => {
	ce(), q(), lr(), Er(), da(), ja(), Fi(), Ra(), Mo(), Ro = {}, zo = {}, Bo = function() {
		function e(e, t, n) {
			var r = this;
			this._sleepAfterStill = 10, this._stillFrameAccum = 0, this._needsRefresh = !0, this._needsRefreshHover = !1, this._darkMode = !1, n = n || {}, this.dom = t, this.id = e;
			var i = new Tr(), a = n.renderer || "canvas";
			Ro[a] || (a = Oe(Ro)[0]), n.useDirtyRect = n.useDirtyRect != null && n.useDirtyRect;
			var o = new Ro[a](t, i, n, e), s = n.ssr || o.ssrOnly;
			this.storage = i, this.painter = o;
			var c = !N.node && !N.worker && !s ? new Aa(o.getViewportRoot(), o.root) : null, l = n.useCoarsePointer, u = l == null || l === "auto" ? N.touchEventsSupported : !!l, d = 44, f;
			u && (f = W(n.pointerSize, d)), this.handler = new cr(i, o, c, o.root, f), this.animation = new ua({ stage: { update: s ? null : function() {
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
			this._disposed || (this.painter.setBackgroundColor && this.painter.setBackgroundColor(e), this.refresh(), this._backgroundColor = e, this._darkMode = Po(e));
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
			var t, n = la(), r = this._needsRefresh, i = this._needsRefreshHover;
			(r || i) && (t = !0, this._refresh({
				animUpdate: e,
				refresh: r,
				refreshHover: i
			}));
			var a = la();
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
				for (var e = this.storage.getRoots(), t = 0; t < e.length; t++) e[t] instanceof jo && e[t].removeSelfFromZr(this);
				this.storage.delAllRoots(), this.painter.clear();
			}
		}, e.prototype.dispose = function() {
			this._disposed || (this.animation.stop(), this.clear(), this.storage.dispose(), this.painter.dispose(), this.handler.dispose(), this.animation = this.storage = this.painter = this.handler = null, this._disposed = !0, No(this.id));
		}, e;
	}();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/number.js
function Uo(e) {
	return e.replace(/^\s+|\s+$/g, "");
}
function Wo(e, t, n, r) {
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
function Go(e, t, n) {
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
	return Ko(e, t, n);
}
function Ko(e, t, n) {
	return H(e) ? qo(e) ? parseFloat(e) / 100 * t + (n || 0) : parseFloat(e) : e == null ? NaN : +e;
}
function qo(e) {
	return !!Uo(e).match(/%$/);
}
function Jo(e, t, n) {
	return isNaN(t) ? n ? "" + e : +e : (t = hs(gs(0, t), ms), e = (+e).toFixed(t), n ? e : +e);
}
function Yo(e) {
	return e.sort(function(e, t) {
		return e - t;
	}), e;
}
function Xo(e) {
	if (e = +e, isNaN(e)) return 0;
	if (e > 1e-14) {
		for (var t = 1, n = 0; n < 15; n++, t *= 10) if (vs(e * t) / t === e) return n;
	}
	return Zo(e);
}
function Zo(e) {
	var t = e.toString().toLowerCase(), n = t.indexOf("e"), r = n > 0 ? +t.slice(n + 1) : 0, i = n > 0 ? n : t.length, a = t.indexOf(".");
	return gs(0, (a < 0 ? 0 : i - 1 - a) - r);
}
function Qo(e, t, n) {
	var r = _s(e[1] - e[0]);
	if (!isFinite(r) || r === 0) return NaN;
	var i = Ss(2 * _s(n || 1) * _s(r)) / Cs, a = Ss(_s(t)) / Cs, o = gs(0, bs(-i + a));
	return isFinite(o) || (o = NaN), o;
}
function $o(e, t) {
	var n = Te(e, function(e, t) {
		return e + (isNaN(t) ? 0 : t);
	}, 0);
	if (n === 0) return [];
	for (var r = xs(10, t), i = z(e, function(e) {
		return (isNaN(e) ? 0 : e) / n * r * 100;
	}), a = r * 100, o = z(i, function(e) {
		return ys(e);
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
function es(e, t) {
	var n = gs(Xo(e), Xo(t)), r = e + t;
	return n > ms ? r : Jo(r, n);
}
function ts(e) {
	var t = ws * 2;
	return (e % t + t) % t;
}
function ns(e) {
	return e > -ps && e < ps;
}
function rs(e) {
	if (e instanceof Date) return e;
	if (H(e)) {
		var t = Os.exec(e);
		if (!t) return /* @__PURE__ */ new Date(NaN);
		if (t[8]) {
			var n = +t[4] || 0;
			return t[8].toUpperCase() !== "Z" && (n -= +t[8].slice(0, 3)), new Date(Date.UTC(+t[1], (t[2] || 1) - 1, +t[3] || 1, n, +(t[5] || 0), +t[6] || 0, t[7] ? +t[7].substring(0, 3) : 0));
		}
		return new Date(+t[1], (t[2] || 1) - 1, +t[3] || 1, +t[4] || 0, +(t[5] || 0), +t[6] || 0, t[7] ? +t[7].substring(0, 3) : 0);
	}
	return e == null ? /* @__PURE__ */ new Date(NaN) : new Date(vs(e));
}
function is(e) {
	return xs(10, as(e));
}
function as(e) {
	if (e === 0) return 0;
	var t = ys(Ss(e) / Cs);
	return e / xs(10, t) >= 10 && t++, t;
}
function os(e, t) {
	var n = as(e), r = xs(10, n), i = e / r;
	return e = (t === 2 ? 1 : t ? i < 1.5 ? 1 : i < 2.5 ? 2 : i < 4 ? 3 : i < 7 ? 5 : 10 : i < 1 ? 1 : i < 2 ? 2 : i < 3 ? 3 : i < 5 ? 5 : 10) * r, Jo(e, -n);
}
function ss(e) {
	var t = parseFloat(e);
	return t == e && (t !== 0 || !H(e) || e.indexOf("x") <= 0) ? t : NaN;
}
function cs(e) {
	return !isNaN(ss(e));
}
function ls() {
	return vs(Ts() * 9);
}
function us(e, t) {
	return t === 0 ? e : us(t, e % t);
}
function ds(e, t) {
	return e == null ? t : t == null ? e : e * t / us(e, t);
}
function fs(e) {
	return e != null && isFinite(e);
}
var ps, ms, hs, gs, _s, vs, ys, bs, xs, Ss, Cs, ws, Ts, Es, Ds, Os, X = t((() => {
	q(), ps = 1e-4, ms = 20, hs = Math.min, gs = Math.max, _s = Math.abs, vs = Math.round, ys = Math.floor, bs = Math.ceil, xs = Math.pow, Ss = Math.log, Cs = Math.LN10, ws = Math.PI, Ts = Math.random, Es = Go, Ds = xs(2, 53) - 1, Os = /^(?:(\d{4})(?:[-\/](\d{1,2})(?:[-\/](\d{1,2})(?:[T ](\d{1,2})(?::(\d{1,2})(?::(\d{1,2})(?:[.,](\d+))?)?)?(Z|[\+\-]\d\d:?\d\d)?)?)?)?)?$/;
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/log.js
function ks(e, t, n) {
	if (Ps) {
		if (n) {
			if (Ns[t]) return;
			Ns[t] = !0;
		}
		console[e](Ms + t);
	}
}
function As(e, t) {
	ks("error", e, t);
}
function js(e) {
	throw Error(e);
}
var Ms, Ns, Ps, Fs = t((() => {
	Ms = "[ECharts] ", Ns = {}, Ps = typeof console < "u" && console.warn && console.log;
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/model.js
function Is(e, t, n) {
	return (t - e) * n + e;
}
function Ls(e) {
	return e instanceof Array ? e : e == null ? [] : [e];
}
function Rs(e, t, n) {
	if (e) {
		e[t] = e[t] || {}, e.emphasis = e.emphasis || {}, e.emphasis[t] = e.emphasis[t] || {};
		for (var r = 0, i = n.length; r < i; r++) {
			var a = n[r];
			!e.emphasis[t].hasOwnProperty(a) && e[t].hasOwnProperty(a) && (e.emphasis[t][a] = e[t][a]);
		}
	}
}
function zs(e) {
	return U(e) && !B(e) && !(e instanceof Date) ? e.value : e;
}
function Bs(e) {
	return U(e) && !(e instanceof Array);
}
function Vs(e, t, n) {
	var r = n === "normalMerge", i = n === "replaceMerge", a = n === "replaceAll";
	e = e || [], t = (t || []).slice();
	var o = G();
	R(t, function(e, n) {
		U(e) || (t[n] = null);
	});
	var s = Hs(e, o, n);
	return (r || i) && Us(s, e, o, t), r && Ws(s, t), r || i ? Gs(s, t, i) : a && Ks(s, t), qs(s), s;
}
function Hs(e, t, n) {
	var r = [];
	if (n === "replaceAll") return r;
	for (var i = 0; i < e.length; i++) {
		var a = e[i];
		a && a.id != null && t.set(a.id, i), r.push({
			existing: n === "replaceMerge" || Qs(a) ? null : a,
			newOption: null,
			keyInfo: null,
			brandNew: null
		});
	}
	return r;
}
function Us(e, t, n, r) {
	R(r, function(i, a) {
		if (i && i.id != null) {
			var o = Ys(i.id), s = n.get(o);
			if (s != null) {
				var c = e[s];
				Ue(!c.newOption, "Duplicated option on id \"" + o + "\"."), c.newOption = i, c.existing = t[s], r[a] = null;
			}
		}
	});
}
function Ws(e, t) {
	R(t, function(n, r) {
		if (n && n.name != null) for (var i = 0; i < e.length; i++) {
			var a = e[i].existing;
			if (!e[i].newOption && a && (a.id == null || n.id == null) && !Qs(n) && !Qs(a) && Js("name", a, n)) {
				e[i].newOption = n, t[r] = null;
				return;
			}
		}
	});
}
function Gs(e, t, n) {
	R(t, function(t) {
		if (t) {
			for (var r, i = 0; (r = e[i]) && (r.newOption || Qs(r.existing) || r.existing && t.id != null && !Js("id", t, r.existing));) i++;
			r ? (r.newOption = t, r.brandNew = n) : e.push({
				newOption: t,
				brandNew: n,
				existing: null,
				keyInfo: null
			}), i++;
		}
	});
}
function Ks(e, t) {
	R(t, function(t) {
		e.push({
			newOption: t,
			brandNew: !0,
			existing: null,
			keyInfo: null
		});
	});
}
function qs(e) {
	var t = G();
	R(e, function(e) {
		var n = e.existing;
		n && t.set(n.id, e);
	}), R(e, function(e) {
		var n = e.newOption;
		Ue(!n || n.id == null || !t.get(n.id) || t.get(n.id) === e, "id duplicates: " + (n && n.id)), n && n.id != null && t.set(n.id, e), !e.keyInfo && (e.keyInfo = {});
	}), R(e, function(e, n) {
		var r = e.existing, i = e.newOption, a = e.keyInfo;
		if (U(i)) {
			if (a.name = i.name == null ? r ? r.name : Oc + n : Ys(i.name), r) a.id = Ys(r.id);
			else if (i.id != null) a.id = Ys(i.id);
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
function Js(e, t, n) {
	var r = Xs(t[e], null), i = Xs(n[e], null);
	return r != null && i != null && r === i;
}
function Ys(e) {
	return Xs(e, "");
}
function Xs(e, t) {
	return e == null ? t : H(e) ? e : Me(e) || je(e) ? e + "" : t;
}
function Zs(e) {
	var t = e.name;
	return !!(t && t.indexOf(Oc));
}
function Qs(e) {
	return e && e.id != null && Ys(e.id).indexOf(kc) === 0;
}
function $s(e, t, n) {
	R(e, function(e) {
		var r = e.newOption;
		U(r) && (e.keyInfo.mainType = t, e.keyInfo.subType = ec(t, r, e.existing, n));
	});
}
function ec(e, t, n, r) {
	return t.type ? t.type : n ? n.subType : r.determineSubType(e, t);
}
function tc(e, t) {
	if (t.dataIndexInside != null) return t.dataIndexInside;
	if (t.dataIndex != null) return B(t.dataIndex) ? z(t.dataIndex, function(t) {
		return e.indexOfRawIndex(t);
	}) : e.indexOfRawIndex(t.dataIndex);
	if (t.name != null) return B(t.name) ? z(t.name, function(t) {
		return e.indexOfName(t);
	}) : e.indexOfName(t.name);
}
function nc() {
	var e = "__ec_inner_" + jc++;
	return function(t) {
		return t[e] || (t[e] = {});
	};
}
function rc(e, t, n) {
	var r = ic(t, n), i = r.mainTypeSpecified, a = r.queryOptionMap, o = r.others, s = n ? n.defaultMainType : null;
	return !i && s && a.set(s, {}), a.each(function(t, r) {
		var i = ac(e, r, t, {
			useDefault: s === r,
			enableAll: n && n.enableAll != null ? n.enableAll : !0,
			enableNone: n && n.enableNone != null ? n.enableNone : !0
		});
		o[r + "Models"] = i.models, o[r + "Model"] = i.models[0];
	}), o;
}
function ic(e, t) {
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
function ac(e, t, n, r) {
	r = r || Mc;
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
function oc(e, t, n) {
	var r = {};
	r[t + "Id"] = e[t + "Id"], r[t + "Index"] = e[t + "Index"], r[t + "Name"] = e[t + "Name"];
	var i = {
		mainType: t,
		query: r
	};
	return n && (i.subType = n), i;
}
function sc(e, t, n) {
	e.setAttribute ? e.setAttribute(t, n) : e[t] = n;
}
function cc(e, t) {
	return e.getAttribute ? e.getAttribute(t) : e[t];
}
function lc(e) {
	return e === "auto" ? N.domSupported ? "html" : "richText" : e || "html";
}
function uc(e, t, n, r, i) {
	var a = t == null || t === "auto";
	if (r == null) return r;
	if (Me(r)) {
		var o = Is(n || 0, r, i);
		return Jo(o, a ? Math.max(Xo(n || 0), Xo(r)) : t);
	}
	if (H(r)) return i < 1 ? n : r;
	for (var s = [], c = n, l = r, u = Math.max(c ? c.length : 0, l.length), d = 0; d < u; ++d) {
		var f = e.getDimensionInfo(d);
		if (f && f.type === "ordinal") s[d] = (i < 1 && c ? c : l)[d];
		else {
			var p = c && c[d] ? c[d] : 0, m = l[d], o = Is(p, m, i);
			s[d] = Jo(o, a ? Math.max(Xo(p), Xo(m)) : t);
		}
	}
	return s;
}
function dc() {
	return [1e400, -1e400];
}
function fc(e, t) {
	gc(t) && (t < e[0] && (e[0] = t), t > e[1] && (e[1] = t));
}
function pc(e, t) {
	gc(t) && t < e[0] && (e[0] = t);
}
function mc(e, t) {
	gc(t) && t > e[1] && (e[1] = t);
}
function hc(e, t) {
	_c(t[0], t[1]) && (t[0] < e[0] && (e[0] = t[0]), t[1] > e[1] && (e[1] = t[1]));
}
function gc(e) {
	return e != null && isFinite(e);
}
function _c(e, t) {
	return gc(e) && gc(t) && e <= t;
}
function vc(e) {
	var t = e[1] - e[0];
	return isFinite(t) && t >= 0;
}
function yc(e) {
	_c(e[0], e[1]) && e[0] > e[1] && (e[0] = e[1]);
}
function bc() {
	var e = "__ec_once_" + Pc++;
	return function(t, n) {
		Ze(t, e) || (t[e] = 1, n());
	};
}
function xc(e, t, n) {
	var r = G(), i = 0;
	R(e, function(a) {
		var o = t(a), s = r.get(o) || 0;
		n && n(a, s), !s && !n && (e[i++] = a), r.set(o, s + 1);
	}), n || (e.length = i);
}
function Sc(e) {
	return e.value + "";
}
function Cc(e) {
	return e + "";
}
function wc(e, t) {
	return W(t, !0) ? e.seriesIndex + 2 : 0;
}
function Tc(e, t, n) {
	var r = e.getData().count();
	return {
		progressiveRender: n.progressiveEnabled && t.incrementalPrepareRender && r >= n.threshold,
		large: e.get("large") && r >= e.get("largeThreshold"),
		modDataCount: e.get("progressiveChunkMode") === "mod" ? e.getData().count() : null
	};
}
function Ec(e, t) {
	return {
		seriesType: e,
		overallReset: t
	};
}
function Dc(e) {
	return { overallReset: e };
}
var Oc, kc, Ac, jc, Mc, Nc, Pc, Z = t((() => {
	q(), ce(), X(), Oc = "series\0", kc = "\0_ec_\0", Ac = /* @__PURE__ */ "fontStyle.fontWeight.fontSize.fontFamily.rich.tag.color.textBorderColor.textBorderWidth.width.height.lineHeight.align.verticalAlign.baseline.shadowColor.shadowBlur.shadowOffsetX.shadowOffsetY.textShadowColor.textShadowBlur.textShadowOffsetX.textShadowOffsetY.backgroundColor.borderColor.borderWidth.borderRadius.padding".split("."), jc = ls(), Mc = {
		useDefault: !0,
		enableAll: !1,
		enableNone: !1
	}, Nc = {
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
	}(), Pc = ls();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/clazz.js
function Fc(e) {
	var t = {
		main: "",
		sub: ""
	};
	if (e) {
		var n = e.split(Gc);
		t.main = n[0] || "", t.sub = n[1] || "";
	}
	return t;
}
function Ic(e) {
	Ue(/^[a-zA-Z0-9_]+([.][a-zA-Z0-9_]+)?$/.test(e), "componentType \"" + e + "\" illegal");
}
function Lc(e) {
	return !!(e && e[qc]);
}
function Rc(e, t) {
	e.$constructor = e, e.extend = function(e) {
		var t = this, n;
		return zc(t) ? n = function(e) {
			j(t, e);
			function t() {
				return e.apply(this, arguments) || this;
			}
			return t;
		}(t) : (n = function() {
			(e.$constructor || t).apply(this, arguments);
		}, Se(n, this)), L(n.prototype, e), n[qc] = !0, n.extend = this.extend, n.superCall = Hc, n.superApply = Uc, n.superClass = t, n;
	};
}
function zc(e) {
	return V(e) && /^class\s/.test(Function.prototype.toString.call(e));
}
function Bc(e, t) {
	e.extend = t.extend;
}
function Vc(e) {
	var t = ["__\0is_clz", Jc++].join("_");
	e.prototype[t] = !0, e.isInstance = function(e) {
		return !!(e && e[t]);
	};
}
function Hc(e, t) {
	var n = [...arguments].slice(2);
	return this.superClass.prototype[t].apply(e, n);
}
function Uc(e, t, n) {
	return this.superClass.prototype[t].apply(e, n);
}
function Wc(e) {
	var t = {};
	e.registerClass = function(e) {
		var r = e.type || e.prototype.type;
		if (r) {
			Ic(r), e.prototype.type = r;
			var i = Fc(r);
			if (!i.sub) t[i.main] = e;
			else if (i.sub !== Kc) {
				var a = n(i);
				a[i.sub] = e;
			}
		}
		return e;
	}, e.getClass = function(e, n, r) {
		var i = t[e];
		if (i && i[Kc] && (i = n ? i[n] : null), r && !i) throw Error(n ? "Component " + e + "." + (n || "") + " is used but not imported." : e + ".type should be specified.");
		return i;
	}, e.getClassesByMainType = function(e) {
		var n = Fc(e), r = [], i = t[n.main];
		return i && i[Kc] ? R(i, function(e, t) {
			t !== Kc && r.push(e);
		}) : r.push(i), r;
	}, e.hasClass = function(e) {
		return !!t[Fc(e).main];
	}, e.getAllClassMainTypes = function() {
		var e = [];
		return R(t, function(t, n) {
			e.push(n);
		}), e;
	}, e.hasSubTypes = function(e) {
		var n = t[Fc(e).main];
		return n && n[Kc];
	};
	function n(e) {
		var n = t[e.main];
		return n && n[Kc] || (n = t[e.main] = {}, n[Kc] = !0), n;
	}
}
var Gc, Kc, qc, Jc, Yc = t((() => {
	M(), q(), Gc = ".", Kc = "___EC__COMPONENT__CONTAINER___", qc = "___EC__EXTENDED_CLASS___", Jc = Math.round(Math.random() * 10);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/model/mixin/makeStyleMapper.js
function Xc(e, t) {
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
var Zc = t((() => {
	q();
})), Qc, $c, el, tl = t((() => {
	Zc(), Qc = [
		["fill", "color"],
		["shadowBlur"],
		["shadowOffsetX"],
		["shadowOffsetY"],
		["opacity"],
		["shadowColor"]
	], $c = Xc(Qc), el = function() {
		function e() {}
		return e.prototype.getAreaStyle = function(e, t) {
			return $c(this, e, t);
		}, e;
	}();
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/helper/image.js
function nl(e) {
	if (typeof e == "string") {
		var t = ol.get(e);
		return t && t.image;
	}
	return e;
}
function rl(e, t, n, r, i) {
	if (!e) return t;
	if (typeof e == "string") {
		if (t && t.__zrImageSrc === e || !n) return t;
		var a = ol.get(e), o = {
			hostEl: n,
			cb: r,
			cbPayload: i
		};
		return a ? (t = a.image, !al(t) && a.pending.push(o)) : (t = me.loadImage(e, il, il), t.__zrImageSrc = e, ol.put(e, t.__cachedImgObj = {
			image: t,
			pending: [o]
		})), t;
	}
	return e;
}
function il() {
	var e = this.__cachedImgObj;
	this.onload = this.onerror = this.__cachedImgObj = null;
	for (var t = 0; t < e.pending.length; t++) {
		var n = e.pending[t], r = n.cb;
		r && r(this, n.cbPayload), n.hostEl.dirty();
	}
	e.pending.length = 0;
}
function al(e) {
	return e && e.width && e.height;
}
var ol, sl = t((() => {
	di(), he(), ol = new ui(50);
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/helper/parseText.js
function cl(e, t, n, r, i, a) {
	if (!n) e.text = "", e.isTruncated = !1;
	else {
		var o = (t + "").split("\n");
		a = ll(n, r, i, a);
		for (var s = !1, c = {}, l = 0, u = o.length; l < u; l++) ul(c, o[l], a), o[l] = c.textLine, s = s || c.isTruncated;
		e.text = o.join("\n"), e.isTruncated = s;
	}
}
function ll(e, t, n, r) {
	r = r || {};
	var i = L({}, r);
	n = W(n, "..."), i.maxIterations = W(r.maxIterations, 2);
	var a = i.minChar = W(r.minChar, 0), o = i.fontMeasureInfo = Za(t), s = o.asciiCharWidth;
	i.placeholder = W(r.placeholder, "");
	for (var c = e = Math.max(0, e - 1), l = 0; l < a && c >= s; l++) c -= s;
	var u = eo(o, n);
	return u > c && (n = "", u = 0), c = e - u, i.ellipsis = n, i.ellipsisWidth = u, i.contentWidth = c, i.containerWidth = e, i;
}
function ul(e, t, n) {
	var r = n.containerWidth, i = n.contentWidth, a = n.fontMeasureInfo;
	if (!r) e.textLine = "", e.isTruncated = !1;
	else {
		var o = eo(a, t);
		if (o <= r) e.textLine = t, e.isTruncated = !1;
		else {
			for (var s = 0;; s++) {
				if (o <= i || s >= n.maxIterations) {
					t += n.ellipsis;
					break;
				}
				var c = s === 0 ? dl(t, i, a) : o > 0 ? Math.floor(t.length * i / o) : 0;
				t = t.substr(0, c), o = eo(a, t);
			}
			t === "" && (t = n.placeholder), e.textLine = t, e.isTruncated = !0;
		}
	}
}
function dl(e, t, n) {
	for (var r = 0, i = 0, a = e.length; i < a && r < t; i++) r += $a(n, e.charCodeAt(i));
	return i;
}
function fl(e, t, n, r) {
	var i = yl(e), a = t.overflow, o = t.padding, s = o ? o[1] + o[3] : 0, c = o ? o[0] + o[2] : 0, l = t.font, u = a === "truncate", d = ao(l), f = W(t.lineHeight, d), p = t.lineOverflow === "truncate", m = !1, h = t.width;
	h == null && n != null && (h = n - s);
	var g = t.height;
	g == null && r != null && (g = r - c);
	var _ = h != null && (a === "break" || a === "breakAll") ? i ? _l(i, t.font, h, a === "breakAll", 0).lines : [] : i ? i.split("\n") : [], v = _.length * f;
	if (g ?? (g = v), v > g && p) {
		var y = Math.floor(g / f);
		m = m || _.length > y, _ = _.slice(0, y), v = _.length * f;
	}
	if (i && u && h != null) for (var b = ll(h, l, t.ellipsis, {
		minChar: t.truncateMinChar,
		placeholder: t.placeholder
	}), x = {}, S = 0; S < _.length; S++) ul(x, _[S], b), _[S] = x.textLine, m = m || x.isTruncated;
	for (var C = g, w = 0, T = Za(l), S = 0; S < _.length; S++) w = Math.max(eo(T, _[S]), w);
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
function pl(e, t, n, r, i) {
	var a = new El(), o = yl(e);
	if (!o) return a;
	var s = t.padding, c = s ? s[1] + s[3] : 0, l = s ? s[0] + s[2] : 0, u = t.width;
	u == null && n != null && (u = n - c);
	var d = t.height;
	d == null && r != null && (d = r - l);
	for (var f = t.overflow, p = (f === "break" || f === "breakAll") && u != null ? {
		width: u,
		accumWidth: 0,
		breakAll: f === "breakAll"
	} : null, m = Cl.lastIndex = 0, h; (h = Cl.exec(o)) != null;) {
		var g = h.index;
		g > m && ml(a, o.substring(m, g), t, p), ml(a, h[2], t, p, h[1]), m = Cl.lastIndex;
	}
	m < o.length && ml(a, o.substring(m, o.length), t, p);
	var _ = [], v = 0, y = 0, b = f === "truncate", x = t.lineOverflow === "truncate", S = {};
	function C(e, t, n) {
		e.width = t, e.lineHeight = n, v += n, y = Math.max(y, t);
	}
	e: for (var w = 0; w < a.lines.length; w++) {
		for (var T = a.lines[w], E = 0, D = 0, O = 0; O < T.tokens.length; O++) {
			var k = T.tokens[O], A = k.styleName && t.rich[k.styleName] || {}, ee = k.textPadding = A.padding, te = ee ? ee[1] + ee[3] : 0, ne = k.font = A.font || t.font;
			k.contentHeight = ao(ne);
			var re = W(A.height, k.contentHeight);
			if (k.innerHeight = re, ee && (re += ee[0] + ee[2]), k.height = re, k.lineHeight = Be(A.lineHeight, t.lineHeight, re), k.align = A && A.align || i, k.verticalAlign = A && A.verticalAlign || "middle", x && d != null && v + k.lineHeight > d) {
				var ie = a.lines.length;
				O > 0 ? (T.tokens = T.tokens.slice(0, O), C(T, D, E), a.lines = a.lines.slice(0, w + 1)) : a.lines = a.lines.slice(0, w), a.isTruncated = a.isTruncated || a.lines.length < ie;
				break e;
			}
			var j = A.width, ae = j == null || j === "auto";
			if (typeof j == "string" && j.charAt(j.length - 1) === "%") k.percentWidth = j, _.push(k), k.contentWidth = eo(Za(ne), k.text);
			else {
				if (ae) {
					var M = A.backgroundColor, oe = M && M.image;
					oe && (oe = nl(oe), al(oe) && (k.width = Math.max(k.width, oe.width * re / oe.height)));
				}
				var se = b && u != null ? u - D : null;
				se != null && se < k.width ? !ae || se < te ? (k.text = "", k.width = k.contentWidth = 0) : (cl(S, k.text, se - te, ne, t.ellipsis, { minChar: t.truncateMinChar }), k.text = S.text, a.isTruncated = a.isTruncated || S.isTruncated, k.width = k.contentWidth = eo(Za(ne), k.text)) : k.contentWidth = eo(Za(ne), k.text);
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
function ml(e, t, n, r, i) {
	var a = t === "", o = i && n.rich[i] || {}, s = e.lines, c = o.font || n.font, l = !1, u, d;
	if (r) {
		var f = o.padding, p = f ? f[1] + f[3] : 0;
		if (o.width != null && o.width !== "auto") {
			var m = oo(o.width, r.width) + p;
			s.length > 0 && m + r.accumWidth > r.width && (u = t.split("\n"), l = !0), r.accumWidth = m;
		} else {
			var h = _l(t, c, r.width, r.breakAll, r.accumWidth);
			r.accumWidth = h.accumWidth + p, d = h.linesWidths, u = h.lines;
		}
	}
	u || (u = t.split("\n"));
	for (var g = Za(c), _ = 0; _ < u.length; _++) {
		var v = u[_], y = new wl();
		if (y.styleName = i, y.text = v, y.isLineHolder = !v && !a, y.width = typeof o.width == "number" ? o.width : d ? d[_] : eo(g, v), !_ && !l) {
			var b = (s[s.length - 1] || (s[0] = new Tl())).tokens, x = b.length;
			x === 1 && b[0].isLineHolder ? b[0] = y : (v || !x || a) && b.push(y);
		} else s.push(new Tl([y]));
	}
}
function hl(e) {
	var t = e.charCodeAt(0);
	return t >= 32 && t <= 591 || t >= 880 && t <= 4351 || t >= 4608 && t <= 5119 || t >= 7680 && t <= 8303;
}
function gl(e) {
	return !hl(e) || !!Dl[e];
}
function _l(e, t, n, r, i) {
	for (var a = [], o = [], s = "", c = "", l = 0, u = 0, d = Za(t), f = 0; f < e.length; f++) {
		var p = e.charAt(f);
		if (p === "\n") c && (s += c, u += l), a.push(s), o.push(u), s = "", c = "", l = 0, u = 0;
		else {
			var m = $a(d, p.charCodeAt(0)), h = !r && !gl(p);
			(a.length ? u + m > n : i + u + m > n) ? u ? (s || c) && (h ? (s || (s = c, c = "", l = 0, u = l), a.push(s), o.push(u - l), c += p, l += m, s = "", u = l) : (c && (s += c, c = "", l = 0), a.push(s), o.push(u), s = p, u = m)) : h ? (a.push(c), o.push(l), c = p, l = m) : (a.push(p), o.push(m)) : (u += m, h ? (c += p, l += m) : (c && (s += c, c = "", l = 0), s += p));
		}
	}
	return c && (s += c), s && (a.push(s), o.push(u)), a.length === 1 && (u += i), {
		accumWidth: u,
		lines: a,
		linesWidths: o
	};
}
function vl(e, t, n, r, i, a) {
	if (e.baseX = n, e.baseY = r, e.outerWidth = e.outerHeight = null, t) {
		var o = t.width * 2, s = t.height * 2;
		Y.set(Ol, ro(n, o, i), io(r, s, a), o, s), Y.intersect(t, Ol, null, kl);
		var c = kl.outIntersectRect;
		e.outerWidth = c.width, e.outerHeight = c.height, e.baseX = ro(c.x, c.width, i, !0), e.baseY = io(c.y, c.height, a, !0);
	}
}
function yl(e) {
	return e == null ? e = "" : e += "";
}
function bl(e) {
	var t = yl(e.text), n = e.font;
	return xl(e, eo(Za(n), t), ao(n), null);
}
function xl(e, t, n, r) {
	var i = new Y(ro(e.x || 0, t, e.textAlign), io(e.y || 0, n, e.textBaseline), t, n), a = r ?? (Sl(e) ? e.lineWidth : 0);
	return a > 0 && (i.x -= a / 2, i.y -= a / 2, i.width += a, i.height += a), i;
}
function Sl(e) {
	var t = e.stroke;
	return t != null && t !== "none" && e.lineWidth > 0;
}
var Cl, wl, Tl, El, Dl, Ol, kl, Al = t((() => {
	sl(), q(), fo(), Zn(), Cl = /\{([a-zA-Z0-9_]+)\|([^}]*)\}/g, wl = function() {
		function e() {}
		return e;
	}(), Tl = function() {
		function e(e) {
			this.tokens = [], e && (this.tokens = e);
		}
		return e;
	}(), El = function() {
		function e() {
			this.width = 0, this.height = 0, this.contentWidth = 0, this.contentHeight = 0, this.outerWidth = 0, this.outerHeight = 0, this.lines = [], this.isTruncated = !1;
		}
		return e;
	}(), Dl = Te(",&?/;] ".split(""), function(e, t) {
		return e[t] = !0, e;
	}, {}), Ol = new Y(0, 0, 0, 0), kl = {
		outIntersectRect: {},
		clamp: !0
	};
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/Displayable.js
function jl(e, t, n) {
	return Rl.copy(e.getBoundingRect()), e.transform && Rl.applyTransform(e.transform), zl.width = t, zl.height = n, !Rl.intersect(zl);
}
var Ml, Nl, Pl, Fl, Il, Ll, Rl, zl, Bl = t((() => {
	M(), Ao(), Zn(), q(), xr(), Ml = "__zr_style_" + Math.round(Math.random() * 10), Nl = {
		shadowBlur: 0,
		shadowOffsetX: 0,
		shadowOffsetY: 0,
		shadowColor: "#000",
		opacity: 1,
		blend: "source-over"
	}, Pl = { style: {
		shadowBlur: !0,
		shadowOffsetX: !0,
		shadowOffsetY: !0,
		shadowColor: !0,
		opacity: !0
	} }, Nl[Ml] = !0, Fl = [
		"z",
		"z2",
		"invisible"
	], Il = ["invisible"], Ll = function(e) {
		j(t, e);
		function t(t) {
			return e.call(this, t) || this;
		}
		return t.prototype._init = function(t) {
			for (var n = Oe(t), r = 0; r < n.length; r++) {
				var i = n[r];
				i === "style" ? this.useStyle(t[i]) : e.prototype.attrKV.call(this, i, t[i]);
			}
			this.style || this.useStyle({});
		}, t.prototype.beforeBrush = function(e) {}, t.prototype.afterBrush = function() {}, t.prototype.innerBeforeBrush = function() {}, t.prototype.innerAfterBrush = function() {}, t.prototype.shouldBePainted = function(e, t, n, r) {
			var i = this.transform;
			if (this.ignore || this.invisible || this.style.opacity === 0 || this.culling && jl(this, e, t) || i && !i[0] && !i[3]) return !1;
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
			return Ye(Nl, e);
		}, t.prototype.useStyle = function(e) {
			e[Ml] || (e = this.createStyle(e)), this.style = e, this.dirtyStyle();
		}, t.prototype._useHoverStyle = function(e) {
			this.__hoverStyle = e;
		}, t.prototype.isStyleObject = function(e) {
			return e[Ml];
		}, t.prototype._innerSaveToNormal = function(t) {
			e.prototype._innerSaveToNormal.call(this, t);
			var n = this._normalState;
			t.style && !n.style && (n.style = this._mergeStyle(this.createStyle(), this.style)), this._savePrimaryToNormal(t, n, Fl);
		}, t.prototype._applyStateObj = function(t, n, r, i, a, o) {
			e.prototype._applyStateObj.call(this, t, n, r, i, a, o);
			var s = !(n && i), c = this.__inHover === 1, l;
			if (n && n.style ? a ? i ? l = n.style : (l = this._mergeStyle(this.createStyle(), r.style), this._mergeStyle(l, n.style)) : (l = this._mergeStyle(this.createStyle(), i ? this.style : r.style), this._mergeStyle(l, n.style)) : s && (l = r.style), l) {
				if (a) {
					var u = this.style;
					if (this.style = this.createStyle(s ? {} : u), s) for (var d = Oe(u), f = 0; f < d.length; f++) {
						var p = d[f];
						p in l && (l[p] = l[p], this.style[p] = u[p]);
					}
					for (var m = Oe(l), f = 0; f < m.length; f++) {
						var p = m[f];
						this.style[p] = this.style[p];
					}
					this._transitionState(t, { style: l }, o, this.getAnimationStyleProps());
				} else c ? this._useHoverStyle(l) : this.useStyle(l);
			}
			if (!c) for (var h = this.__inHover ? Il : Fl, f = 0; f < h.length; f++) {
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
			return Pl;
		}, t.initDefaultProps = (function() {
			var e = t.prototype;
			e.type = "displayable", e.invisible = !1, e.z = 0, e.z2 = 0, e.zlevel = 0, e.culling = !1, e.cursor = "pointer", e.rectHover = !1, e.incremental = 0, e._rect = null, e.dirtyRectTolerance = 0, e.__dirty = 3;
		})(), t;
	}(ko), Rl = new Y(0, 0, 0, 0), zl = new Y(0, 0, 0, 0);
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/core/bbox.js
function Vl(e, t, n, r, i, a) {
	i[0] = Gl(e, n), i[1] = Gl(t, r), a[0] = Kl(e, n), a[1] = Kl(t, r);
}
function Hl(e, t, n, r, i, a, o, s, c, l) {
	var u = Ir, d = Nr, f = u(e, n, i, o, $l);
	c[0] = 1e400, c[1] = 1e400, l[0] = -1e400, l[1] = -1e400;
	for (var p = 0; p < f; p++) {
		var m = d(e, n, i, o, $l[p]);
		c[0] = Gl(m, c[0]), l[0] = Kl(m, l[0]);
	}
	f = u(t, r, a, s, eu);
	for (var p = 0; p < f; p++) {
		var h = d(t, r, a, s, eu[p]);
		c[1] = Gl(h, c[1]), l[1] = Kl(h, l[1]);
	}
	c[0] = Gl(e, c[0]), l[0] = Kl(e, l[0]), c[0] = Gl(o, c[0]), l[0] = Kl(o, l[0]), c[1] = Gl(t, c[1]), l[1] = Kl(t, l[1]), c[1] = Gl(s, c[1]), l[1] = Kl(s, l[1]);
}
function Ul(e, t, n, r, i, a, o, s) {
	var c = Ur, l = Br, u = Kl(Gl(c(e, n, i), 1), 0), d = Kl(Gl(c(t, r, a), 1), 0), f = l(e, n, i, u), p = l(t, r, a, d);
	o[0] = Gl(e, i, f), o[1] = Gl(t, a, p), s[0] = Kl(e, i, f), s[1] = Kl(t, a, p);
}
function Wl(e, t, n, r, i, a, o, s, c) {
	var l = At, u = jt, d = Math.abs(i - a);
	if (d % Yl < 1e-4 && d > 1e-4) s[0] = e - n, s[1] = t - r, c[0] = e + n, c[1] = t + r;
	else {
		if (Xl[0] = Jl(i) * n + e, Xl[1] = ql(i) * r + t, Zl[0] = Jl(a) * n + e, Zl[1] = ql(a) * r + t, l(s, Xl, Zl), u(c, Xl, Zl), i %= Yl, i < 0 && (i += Yl), a %= Yl, a < 0 && (a += Yl), i > a && !o ? a += Yl : i < a && o && (i += Yl), o) {
			var f = a;
			a = i, i = f;
		}
		for (var p = 0; p < a; p += Math.PI / 2) p > i && (Ql[0] = Jl(p) * n + e, Ql[1] = ql(p) * r + t, l(s, Ql, s), u(c, Ql, c));
	}
}
var Gl, Kl, ql, Jl, Yl, Xl, Zl, Ql, $l, eu, tu = t((() => {
	Pt(), ni(), Gl = Math.min, Kl = Math.max, ql = Math.sin, Jl = Math.cos, Yl = Math.PI * 2, Xl = _t(), Zl = _t(), Ql = _t(), $l = [], eu = [];
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/core/PathProxy.js
function nu(e) {
	return Math.round(e / gu * 1e8) / 1e8 % 2 * gu;
}
function ru(e, t) {
	var n = nu(e[0]);
	n < 0 && (n += _u);
	var r = n - e[0], i = e[1];
	i += r, !t && i - n >= _u ? i = n + _u : t && n - i >= _u ? i = n - _u : !t && n > i ? i = n + (_u - nu(n - i)) : t && n < i && (i = n - (_u - nu(i - n))), e[0] = n, e[1] = i;
}
var iu, au, ou, su, cu, lu, uu, du, fu, pu, mu, hu, gu, _u, vu, yu, bu, xu = t((() => {
	Pt(), Zn(), Ra(), tu(), ni(), iu = {
		M: 1,
		L: 2,
		C: 3,
		Q: 4,
		A: 5,
		Z: 6,
		R: 7
	}, au = [], ou = [], su = [], cu = [], lu = [], uu = [], du = Math.min, fu = Math.max, pu = Math.cos, mu = Math.sin, hu = Math.abs, gu = Math.PI, _u = gu * 2, vu = typeof Float32Array < "u", yu = [], bu = function() {
		function e(e) {
			this.dpr = 1, this._xi = 0, this._yi = 0, this._x0 = 0, this._y0 = 0, this._len = 0, e && (this._saveData = !1), this._saveData && (this.data = []);
		}
		return e.prototype.increaseVersion = function() {
			this._version++;
		}, e.prototype.getVersion = function() {
			return this._version;
		}, e.prototype.setScale = function(e, t, n) {
			n = n || 0, n > 0 && (this._ux = hu(n / Na / e) || 0, this._uy = hu(n / Na / t) || 0);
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
			return this._drawPendingPt(), this.addData(iu.M, e, t), this._ctx && this._ctx.moveTo(e, t), this._x0 = e, this._y0 = t, this._xi = e, this._yi = t, this;
		}, e.prototype.lineTo = function(e, t) {
			var n = hu(e - this._xi), r = hu(t - this._yi), i = n > this._ux || r > this._uy;
			if (this.addData(iu.L, e, t), this._ctx && i && this._ctx.lineTo(e, t), i) this._xi = e, this._yi = t, this._pendingPtDist = 0;
			else {
				var a = n * n + r * r;
				a > this._pendingPtDist && (this._pendingPtX = e, this._pendingPtY = t, this._pendingPtDist = a);
			}
			return this;
		}, e.prototype.bezierCurveTo = function(e, t, n, r, i, a) {
			return this._drawPendingPt(), this.addData(iu.C, e, t, n, r, i, a), this._ctx && this._ctx.bezierCurveTo(e, t, n, r, i, a), this._xi = i, this._yi = a, this;
		}, e.prototype.quadraticCurveTo = function(e, t, n, r) {
			return this._drawPendingPt(), this.addData(iu.Q, e, t, n, r), this._ctx && this._ctx.quadraticCurveTo(e, t, n, r), this._xi = n, this._yi = r, this;
		}, e.prototype.arc = function(e, t, n, r, i, a) {
			this._drawPendingPt(), yu[0] = r, yu[1] = i, ru(yu, a), r = yu[0], i = yu[1];
			var o = i - r;
			return this.addData(iu.A, e, t, n, n, r, o, 0, +!a), this._ctx && this._ctx.arc(e, t, n, r, i, a), this._xi = pu(i) * n + e, this._yi = mu(i) * n + t, this;
		}, e.prototype.arcTo = function(e, t, n, r, i) {
			return this._drawPendingPt(), this._ctx && this._ctx.arcTo(e, t, n, r, i), this;
		}, e.prototype.rect = function(e, t, n, r) {
			return this._drawPendingPt(), this._ctx && this._ctx.rect(e, t, n, r), this.addData(iu.R, e, t, n, r), this;
		}, e.prototype.closePath = function() {
			this._drawPendingPt(), this.addData(iu.Z);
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
				!(this.data && this.data.length === t) && vu && (this.data = new Float32Array(t));
				for (var n = 0; n < t; n++) this.data[n] = e[n];
				this._len = t;
			}
		}, e.prototype.appendPath = function(e) {
			if (this._saveData) {
				e instanceof Array || (e = [e]);
				for (var t = e.length, n = 0, r = this._len, i = 0; i < t; i++) n += e[i].len();
				var a = this.data;
				if (vu && (a instanceof Float32Array || !a) && (this.data = new Float32Array(r + n), r > 0 && a)) for (var o = 0; o < r; o++) this.data[o] = a[o];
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
				e instanceof Array && (e.length = this._len, vu && this._len > 11 && (this.data = new Float32Array(e)));
			}
		}, e.prototype.getBoundingRect = function() {
			su[0] = su[1] = lu[0] = lu[1] = Number.MAX_VALUE, cu[0] = cu[1] = uu[0] = uu[1] = -Number.MAX_VALUE;
			for (var e = this.data, t = 0, n = 0, r = 0, i = 0, a = 0; a < this._len;) {
				var o = e[a++], s = a === 1;
				switch (s && (t = e[a], n = e[a + 1], r = t, i = n), o) {
					case iu.M:
						t = r = e[a++], n = i = e[a++], lu[0] = r, lu[1] = i, uu[0] = r, uu[1] = i;
						break;
					case iu.L:
						Vl(t, n, e[a], e[a + 1], lu, uu), t = e[a++], n = e[a++];
						break;
					case iu.C:
						Hl(t, n, e[a++], e[a++], e[a++], e[a++], e[a], e[a + 1], lu, uu), t = e[a++], n = e[a++];
						break;
					case iu.Q:
						Ul(t, n, e[a++], e[a++], e[a], e[a + 1], lu, uu), t = e[a++], n = e[a++];
						break;
					case iu.A:
						var c = e[a++], l = e[a++], u = e[a++], d = e[a++], f = e[a++], p = e[a++] + f;
						a += 1;
						var m = !e[a++];
						s && (r = pu(f) * u + c, i = mu(f) * d + l), Wl(c, l, u, d, f, p, m, lu, uu), t = pu(p) * u + c, n = mu(p) * d + l;
						break;
					case iu.R:
						r = t = e[a++], i = n = e[a++];
						var h = e[a++], g = e[a++];
						Vl(r, i, r + h, i + g, lu, uu);
						break;
					case iu.Z: t = r, n = i;
				}
				At(su, su, lu), jt(cu, cu, uu);
			}
			return a === 0 && (su[0] = su[1] = cu[0] = cu[1] = 0), new Y(su[0], su[1], cu[0] - su[0], cu[1] - su[1]);
		}, e.prototype._calculateLength = function() {
			var e = this.data, t = this._len, n = this._ux, r = this._uy, i = 0, a = 0, o = 0, s = 0;
			this._pathSegLen || (this._pathSegLen = []);
			for (var c = this._pathSegLen, l = 0, u = 0, d = 0; d < t;) {
				var f = e[d++], p = d === 1;
				p && (i = e[d], a = e[d + 1], o = i, s = a);
				var m = -1;
				switch (f) {
					case iu.M:
						i = o = e[d++], a = s = e[d++];
						break;
					case iu.L:
						var h = e[d++], g = e[d++], _ = h - i, v = g - a;
						(hu(_) > n || hu(v) > r || d === t - 1) && (m = Math.sqrt(_ * _ + v * v), i = h, a = g);
						break;
					case iu.C:
						var y = e[d++], b = e[d++], h = e[d++], g = e[d++], x = e[d++], S = e[d++];
						m = zr(i, a, y, b, h, g, x, S, 10), i = x, a = S;
						break;
					case iu.Q:
						var y = e[d++], b = e[d++], h = e[d++], g = e[d++];
						m = Kr(i, a, y, b, h, g, 10), i = h, a = g;
						break;
					case iu.A:
						var C = e[d++], w = e[d++], T = e[d++], E = e[d++], D = e[d++], O = e[d++], k = O + D;
						d += 1, p && (o = pu(D) * T + C, s = mu(D) * E + w), m = fu(T, E) * du(_u, Math.abs(O)), i = pu(k) * T + C, a = mu(k) * E + w;
						break;
					case iu.R:
						o = i = e[d++], s = a = e[d++];
						var A = e[d++], ee = e[d++];
						m = A * 2 + ee * 2;
						break;
					case iu.Z:
						var _ = o - i, v = s - a;
						m = Math.sqrt(_ * _ + v * v), i = o, a = s;
				}
				m >= 0 && (c[u++] = m, l += m);
			}
			return this._pathLen = l, l;
		}, e.prototype.rebuildPath = function(e, t) {
			var n = this.data, r = this._ux, i = this._uy, a = this._len, o, s, c, l, u, d, f = t < 1, p, m, h = 0, g = 0, _, v = 0, y, b;
			if (!(f && (this._pathSegLen || this._calculateLength(), p = this._pathSegLen, m = this._pathLen, _ = t * m, !_))) e: for (var x = 0; x < a;) {
				var S = n[x++], C = x === 1;
				switch (C && (c = n[x], l = n[x + 1], o = c, s = l), S !== iu.L && v > 0 && (e.lineTo(y, b), v = 0), S) {
					case iu.M:
						o = c = n[x++], s = l = n[x++], e.moveTo(c, l);
						break;
					case iu.L:
						u = n[x++], d = n[x++];
						var w = hu(u - c), T = hu(d - l);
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
					case iu.C:
						var k = n[x++], A = n[x++], ee = n[x++], te = n[x++], ne = n[x++], re = n[x++];
						if (f) {
							var E = p[g++];
							if (h + E > _) {
								var D = (_ - h) / E;
								Lr(c, k, ee, ne, D, au), Lr(l, A, te, re, D, ou), e.bezierCurveTo(au[1], ou[1], au[2], ou[2], au[3], ou[3]);
								break e;
							}
							h += E;
						}
						e.bezierCurveTo(k, A, ee, te, ne, re), c = ne, l = re;
						break;
					case iu.Q:
						var k = n[x++], A = n[x++], ee = n[x++], te = n[x++];
						if (f) {
							var E = p[g++];
							if (h + E > _) {
								var D = (_ - h) / E;
								Wr(c, k, ee, D, au), Wr(l, A, te, D, ou), e.quadraticCurveTo(au[1], ou[1], au[2], ou[2]);
								break e;
							}
							h += E;
						}
						e.quadraticCurveTo(k, A, ee, te), c = ee, l = te;
						break;
					case iu.A:
						var ie = n[x++], j = n[x++], ae = n[x++], M = n[x++], oe = n[x++], se = n[x++], N = n[x++], ce = !n[x++], le = ae > M ? ae : M, P = hu(ae - M) > .001, ue = oe + se, F = !1;
						if (f) {
							var E = p[g++];
							h + E > _ && (ue = oe + se * (_ - h) / E, F = !0), h += E;
						}
						if (P && e.ellipse ? e.ellipse(ie, j, ae, M, N, oe, ue, ce) : e.arc(ie, j, le, oe, ue, ce), F) break e;
						C && (o = pu(oe) * ae + ie, s = mu(oe) * M + j), c = pu(ue) * ae + ie, l = mu(ue) * M + j;
						break;
					case iu.R:
						o = c = n[x], s = l = n[x + 1], u = n[x++], d = n[x++];
						var de = n[x++], fe = n[x++];
						if (f) {
							var E = p[g++];
							if (h + E > _) {
								var pe = _ - h;
								e.moveTo(u, d), e.lineTo(u + du(pe, de), d), pe -= de, pe > 0 && e.lineTo(u + de, d + du(pe, fe)), pe -= fe, pe > 0 && e.lineTo(u + fu(de - pe, 0), d + fe), pe -= de, pe > 0 && e.lineTo(u, d + fu(fe - pe, 0));
								break e;
							}
							h += E;
						}
						e.rect(u, d, de, fe);
						break;
					case iu.Z:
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
		}, e.CMD = iu, e.initDefaultProps = (function() {
			var t = e.prototype;
			t._saveData = !0, t._ux = 0, t._uy = 0, t._pendingPtDist = 0, t._version = 0;
		})(), e;
	}();
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/contain/line.js
function Su(e, t, n, r, i, a, o) {
	if (i === 0) return !1;
	var s = i, c = 0, l = e;
	if (o > t + s && o > r + s || o < t - s && o < r - s || a > e + s && a > n + s || a < e - s && a < n - s) return !1;
	if (e !== n) c = (t - r) / (e - n), l = (e * r - n * t) / (e - n);
	else return Math.abs(a - e) <= s / 2;
	var u = c * a - o + l;
	return u * u / (c * c + 1) <= s / 2 * s / 2;
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/contain/cubic.js
function Cu(e, t, n, r, i, a, o, s, c, l, u) {
	if (c === 0) return !1;
	var d = c;
	return u > t + d && u > r + d && u > a + d && u > s + d || u < t - d && u < r - d && u < a - d && u < s - d || l > e + d && l > n + d && l > i + d && l > o + d || l < e - d && l < n - d && l < i - d && l < o - d ? !1 : Rr(e, t, n, r, i, a, o, s, l, u, null) <= d / 2;
}
var wu = t((() => {
	ni();
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/contain/quadratic.js
function Tu(e, t, n, r, i, a, o, s, c) {
	if (o === 0) return !1;
	var l = o;
	return c > t + l && c > r + l && c > a + l || c < t - l && c < r - l && c < a - l || s > e + l && s > n + l && s > i + l || s < e - l && s < n - l && s < i - l ? !1 : Gr(e, t, n, r, i, a, s, c, null) <= l / 2;
}
var Eu = t((() => {
	ni();
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/contain/util.js
function Du(e) {
	return e %= Ou, e < 0 && (e += Ou), e;
}
var Ou, ku = t((() => {
	Ou = Math.PI * 2;
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/contain/arc.js
function Au(e, t, n, r, i, a, o, s, c) {
	if (o === 0) return !1;
	var l = o;
	s -= e, c -= t;
	var u = Math.sqrt(s * s + c * c);
	if (u - l > n || u + l < n) return !1;
	if (Math.abs(r - i) % ju < 1e-4) return !0;
	if (a) {
		var d = r;
		r = Du(i), i = Du(d);
	} else r = Du(r), i = Du(i);
	r > i && (i += ju);
	var f = Math.atan2(c, s);
	return f < 0 && (f += ju), f >= r && f <= i || f + ju >= r && f + ju <= i;
}
var ju, Mu = t((() => {
	ku(), ju = Math.PI * 2;
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/contain/windingLine.js
function Nu(e, t, n, r, i, a) {
	if (a > t && a > r || a < t && a < r || r === t) return 0;
	var o = (a - t) / (r - t), s = r < t ? 1 : -1;
	(o === 1 || o === 0) && (s = r < t ? .5 : -.5);
	var c = o * (n - e) + e;
	return c === i ? 1e400 : c > i ? s : 0;
}
var Pu = t((() => {}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/contain/path.js
function Fu(e, t) {
	return Math.abs(e - t) < Gu;
}
function Iu() {
	var e = qu[0];
	qu[0] = qu[1], qu[1] = e;
}
function Lu(e, t, n, r, i, a, o, s, c, l) {
	if (l > t && l > r && l > a && l > s || l < t && l < r && l < a && l < s) return 0;
	var u = Fr(t, r, a, s, l, Ku);
	if (u === 0) return 0;
	for (var d = 0, f = -1, p = void 0, m = void 0, h = 0; h < u; h++) {
		var g = Ku[h], _ = g === 0 || g === 1 ? .5 : 1;
		Nr(e, n, i, o, g) < c || (f < 0 && (f = Ir(t, r, a, s, qu), qu[1] < qu[0] && f > 1 && Iu(), p = Nr(t, r, a, s, qu[0]), f > 1 && (m = Nr(t, r, a, s, qu[1]))), f === 2 ? g < qu[0] ? d += p < t ? _ : -_ : g < qu[1] ? d += m < p ? _ : -_ : d += s < m ? _ : -_ : g < qu[0] ? d += p < t ? _ : -_ : d += s < p ? _ : -_);
	}
	return d;
}
function Ru(e, t, n, r, i, a, o, s) {
	if (s > t && s > r && s > a || s < t && s < r && s < a) return 0;
	var c = Hr(t, r, a, s, Ku);
	if (c === 0) return 0;
	var l = Ur(t, r, a);
	if (l >= 0 && l <= 1) {
		for (var u = 0, d = Br(t, r, a, l), f = 0; f < c; f++) {
			var p = Ku[f] === 0 || Ku[f] === 1 ? .5 : 1, m = Br(e, n, i, Ku[f]);
			m < o || (Ku[f] < l ? u += d < t ? p : -p : u += a < d ? p : -p);
		}
		return u;
	}
	var p = Ku[0] === 0 || Ku[0] === 1 ? .5 : 1, m = Br(e, n, i, Ku[0]);
	return m < o ? 0 : a < t ? p : -p;
}
function zu(e, t, n, r, i, a, o, s) {
	if (s -= t, s > n || s < -n) return 0;
	var c = Math.sqrt(n * n - s * s);
	Ku[0] = -c, Ku[1] = c;
	var l = Math.abs(r - i);
	if (l < 1e-4) return 0;
	if (l >= Wu - 1e-4) {
		r = 0, i = Wu;
		var u = a ? 1 : -1;
		return o >= Ku[0] + e && o <= Ku[1] + e ? u : 0;
	}
	if (r > i) {
		var d = r;
		r = i, i = d;
	}
	r < 0 && (r += Wu, i += Wu);
	for (var f = 0, p = 0; p < 2; p++) {
		var m = Ku[p];
		if (m + e > o) {
			var h = Math.atan2(s, m), u = a ? 1 : -1;
			h < 0 && (h = Wu + h), (h >= r && h <= i || h + Wu >= r && h + Wu <= i) && (h > Math.PI / 2 && h < Math.PI * 1.5 && (u = -u), f += u);
		}
	}
	return f;
}
function Bu(e, t, n, r, i) {
	for (var a = e.data, o = e.len(), s = 0, c = 0, l = 0, u = 0, d = 0, f, p, m = 0; m < o;) {
		var h = a[m++], g = m === 1;
		switch (h === Uu.M && m > 1 && (n || (s += Nu(c, l, u, d, r, i))), g && (c = a[m], l = a[m + 1], u = c, d = l), h) {
			case Uu.M:
				u = a[m++], d = a[m++], c = u, l = d;
				break;
			case Uu.L:
				if (n) {
					if (Su(c, l, a[m], a[m + 1], t, r, i)) return !0;
				} else s += Nu(c, l, a[m], a[m + 1], r, i) || 0;
				c = a[m++], l = a[m++];
				break;
			case Uu.C:
				if (n) {
					if (Cu(c, l, a[m++], a[m++], a[m++], a[m++], a[m], a[m + 1], t, r, i)) return !0;
				} else s += Lu(c, l, a[m++], a[m++], a[m++], a[m++], a[m], a[m + 1], r, i) || 0;
				c = a[m++], l = a[m++];
				break;
			case Uu.Q:
				if (n) {
					if (Tu(c, l, a[m++], a[m++], a[m], a[m + 1], t, r, i)) return !0;
				} else s += Ru(c, l, a[m++], a[m++], a[m], a[m + 1], r, i) || 0;
				c = a[m++], l = a[m++];
				break;
			case Uu.A:
				var _ = a[m++], v = a[m++], y = a[m++], b = a[m++], x = a[m++], S = a[m++];
				m += 1;
				var C = !!(1 - a[m++]);
				f = Math.cos(x) * y + _, p = Math.sin(x) * b + v, g ? (u = f, d = p) : s += Nu(c, l, f, p, r, i);
				var w = (r - _) * b / y + _;
				if (n) {
					if (Au(_, v, b, x, x + S, C, t, w, i)) return !0;
				} else s += zu(_, v, b, x, x + S, C, w, i);
				c = Math.cos(x + S) * y + _, l = Math.sin(x + S) * b + v;
				break;
			case Uu.R:
				u = c = a[m++], d = l = a[m++];
				var T = a[m++], E = a[m++];
				if (f = u + T, p = d + E, n) {
					if (Su(u, d, f, d, t, r, i) || Su(f, d, f, p, t, r, i) || Su(f, p, u, p, t, r, i) || Su(u, p, u, d, t, r, i)) return !0;
				} else s += Nu(f, d, f, p, r, i), s += Nu(u, p, u, d, r, i);
				break;
			case Uu.Z:
				if (n) {
					if (Su(c, l, u, d, t, r, i)) return !0;
				} else s += Nu(c, l, u, d, r, i);
				c = u, l = d;
		}
	}
	return !n && !Fu(l, d) && (s += Nu(c, l, u, d, r, i) || 0), s !== 0;
}
function Vu(e, t, n) {
	return Bu(e, 0, !1, t, n);
}
function Hu(e, t, n, r) {
	return Bu(e, t, !0, n, r);
}
var Uu, Wu, Gu, Ku, qu, Ju = t((() => {
	xu(), wu(), Eu(), Mu(), ni(), Pu(), Uu = bu.CMD, Wu = Math.PI * 2, Gu = 1e-4, Ku = [
		-1,
		-1,
		-1
	], qu = [-1, -1];
})), Yu, Xu, Zu, Qu, $u = t((() => {
	M(), Bl(), Ao(), xu(), Ju(), q(), Fi(), Ra(), xr(), Xa(), Yu = be({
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
	}, Nl), Xu = { style: be({
		fill: !0,
		stroke: !0,
		strokePercent: !0,
		fillOpacity: !0,
		strokeOpacity: !0,
		lineDashOffset: !0,
		lineWidth: !0,
		miterLimit: !0
	}, Pl.style) }, Zu = Ya.concat([
		"invisible",
		"culling",
		"z",
		"z2",
		"zlevel",
		"parent"
	]), Qu = function(e) {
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
				for (var s = 0; s < Zu.length; ++s) i[Zu[s]] = this[Zu[s]];
				i.__dirty |= 1;
			} else this._decalEl && (this._decalEl = null);
		}, t.prototype.getDecalElement = function() {
			return this._decalEl;
		}, t.prototype._init = function(t) {
			var n = Oe(t);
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
					var t = ki(e, 0);
					return t > .5 ? Fa : t > .2 ? La : Ia;
				}
				if (e) return Ia;
			}
			return Fa;
		}, t.prototype.getInsideTextStroke = function(e) {
			var t = this.style.fill;
			if (H(t)) {
				var n = this.__zr;
				if (!!(n && n.isDarkMode()) == ki(e, 0) < .4) return t;
			}
		}, t.prototype.buildPath = function(e, t, n) {}, t.prototype.pathUpdated = function() {
			this.__dirty &= -5;
		}, t.prototype.getUpdatedPathProxy = function(e) {
			return !this.path && this.createPathProxy(), this.path.beginPath(), this.buildPath(this.path, this.shape, e), this.path;
		}, t.prototype.createPathProxy = function() {
			this.path = new bu(!1);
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
					if (s > 1e-10 && (this.hasFill() || (o = Math.max(o, this.strokeContainThreshold)), Hu(a, o / s, e, t))) return !0;
				}
				if (this.hasFill()) return Vu(a, e, t);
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
			return Ye(Yu, e);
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
						for (var l = {}, u = Oe(c), d = 0; d < u.length; d++) {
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
			return Xu;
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
	}(Ll);
})), ed, td, nd = t((() => {
	M(), Bl(), $u(), q(), he(), Al(), ed = be({
		strokeFirst: !0,
		font: ue,
		x: 0,
		y: 0,
		textAlign: "left",
		textBaseline: "top",
		miterLimit: 2
	}, Yu), td = function(e) {
		j(t, e);
		function t() {
			return e !== null && e.apply(this, arguments) || this;
		}
		return t.prototype.hasStroke = function() {
			return Sl(this.style);
		}, t.prototype.hasFill = function() {
			var e = this.style.fill;
			return e != null && e !== "none";
		}, t.prototype.createStyle = function(e) {
			return Ye(ed, e);
		}, t.prototype.setBoundingRect = function(e) {
			this._rect = e;
		}, t.prototype.getBoundingRect = function() {
			return this._rect || (this._rect = bl(this.style)), this._rect;
		}, t.initDefaultProps = (function() {
			var e = t.prototype;
			e.dirtyRectTolerance = 10;
		})(), t;
	}(Ll), td.prototype.type = "tspan";
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/Image.js
function rd(e) {
	return !!(e && typeof e != "string" && e.width && e.height);
}
var id, ad, od, sd = t((() => {
	M(), Bl(), Zn(), q(), id = be({
		x: 0,
		y: 0
	}, Nl), ad = { style: be({
		x: !0,
		y: !0,
		width: !0,
		height: !0,
		sx: !0,
		sy: !0,
		sWidth: !0,
		sHeight: !0
	}, Pl.style) }, od = function(e) {
		j(t, e);
		function t() {
			return e !== null && e.apply(this, arguments) || this;
		}
		return t.prototype.createStyle = function(e) {
			return Ye(id, e);
		}, t.prototype._getSize = function(e) {
			var t = this.style, n = t[e];
			if (n != null) return n;
			var r = rd(t.image) ? t.image : this.__image;
			if (!r) return 0;
			var i = e === "width" ? "height" : "width", a = t[i];
			return a == null ? r[e] : r[e] / r[i] * a;
		}, t.prototype.getWidth = function() {
			return this._getSize("width");
		}, t.prototype.getHeight = function() {
			return this._getSize("height");
		}, t.prototype.getAnimationStyleProps = function() {
			return ad;
		}, t.prototype.getBoundingRect = function() {
			var e = this.style;
			return this._rect || (this._rect = new Y(e.x || 0, e.y || 0, this.getWidth(), this.getHeight())), this._rect;
		}, t;
	}(Ll), od.prototype.type = "image";
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/helper/roundRect.js
function cd(e, t) {
	var n = t.x, r = t.y, i = t.width, a = t.height, o = t.r, s, c, l, u;
	i < 0 && (n += i, i = -i), a < 0 && (r += a, a = -a), typeof o == "number" ? s = c = l = u = o : o instanceof Array ? o.length === 1 ? s = c = l = u = o[0] : o.length === 2 ? (s = l = o[0], c = u = o[1]) : o.length === 3 ? (s = o[0], c = u = o[1], l = o[2]) : (s = o[0], c = o[1], l = o[2], u = o[3]) : s = c = l = u = 0;
	var d;
	s + c > i && (d = s + c, s *= i / d, c *= i / d), l + u > i && (d = l + u, l *= i / d, u *= i / d), c + l > a && (d = c + l, c *= a / d, l *= a / d), s + u > a && (d = s + u, s *= a / d, u *= a / d), e.moveTo(n + s, r), e.lineTo(n + i - c, r), c !== 0 && e.arc(n + i - c, r + c, c, -Math.PI / 2, 0), e.lineTo(n + i, r + a - l), l !== 0 && e.arc(n + i - l, r + a - l, l, 0, Math.PI / 2), e.lineTo(n + u, r + a), u !== 0 && e.arc(n + u, r + a - u, u, Math.PI / 2, Math.PI), e.lineTo(n, r + s), s !== 0 && e.arc(n + s, r + s, s, Math.PI, Math.PI * 1.5), e.closePath();
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/helper/subPixelOptimize.js
function ld(e, t, n) {
	if (t) {
		var r = t.x1, i = t.x2, a = t.y1, o = t.y2;
		e.x1 = r, e.x2 = i, e.y1 = a, e.y2 = o;
		var s = n && n.lineWidth;
		return s && (fd(r * 2) === fd(i * 2) && (e.x1 = e.x2 = dd(r, s, !0)), fd(a * 2) === fd(o * 2) && (e.y1 = e.y2 = dd(a, s, !0))), e;
	}
}
function ud(e, t, n) {
	if (t) {
		var r = t.x, i = t.y, a = t.width, o = t.height;
		e.x = r, e.y = i, e.width = a, e.height = o;
		var s = n && n.lineWidth;
		return s && (e.x = dd(r, s, !0), e.y = dd(i, s, !0), e.width = Math.max(dd(r + a, s, !1) - e.x, a === 0 ? 0 : 1), e.height = Math.max(dd(i + o, s, !1) - e.y, o === 0 ? 0 : 1)), e;
	}
}
function dd(e, t, n) {
	if (!t) return e;
	var r = fd(e * 2);
	return (r + fd(t)) % 2 == 0 ? r / 2 : (r + (n ? 1 : -1)) / 2;
}
var fd, pd = t((() => {
	fd = Math.round;
})), md, hd, gd, _d = t((() => {
	M(), $u(), pd(), md = function() {
		function e() {
			this.x = 0, this.y = 0, this.width = 0, this.height = 0;
		}
		return e;
	}(), hd = {}, gd = function(e) {
		j(t, e);
		function t(t) {
			return e.call(this, t) || this;
		}
		return t.prototype.getDefaultShape = function() {
			return new md();
		}, t.prototype.buildPath = function(e, t) {
			var n, r, i, a;
			if (this.subPixelOptimize) {
				var o = ud(hd, t, this.style);
				n = o.x, r = o.y, i = o.width, a = o.height, o.r = t.r, t = o;
			} else n = t.x, r = t.y, i = t.width, a = t.height;
			t.r ? cd(e, t) : e.rect(n, r, i, a);
		}, t.prototype.isZeroArea = function() {
			return !this.shape.width || !this.shape.height;
		}, t;
	}(Qu), gd.prototype.type = "rect";
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/Text.js
function vd(e) {
	return typeof e == "string" && (e.indexOf("px") !== -1 || e.indexOf("rem") !== -1 || e.indexOf("em") !== -1) ? e : isNaN(+e) ? "12px" : e + "px";
}
function yd(e, t) {
	for (var n = 0; n < Fd.length; n++) {
		var r = Fd[n], i = t[r];
		i != null && (e[r] = i);
	}
}
function bd(e) {
	return e.fontSize != null || e.fontFamily || e.fontWeight;
}
function xd(e) {
	return Sd(e), R(e.rich, Sd), e;
}
function Sd(e) {
	if (e) {
		e.font = Md.makeFont(e);
		var t = e.align;
		t === "middle" && (t = "center"), e.align = t == null || Nd[t] ? t : "left";
		var n = e.verticalAlign;
		n === "center" && (n = "middle"), e.verticalAlign = n == null || Pd[n] ? n : "top", e.padding && (e.padding = He(e.padding));
	}
}
function Cd(e, t) {
	return e == null || t <= 0 || e === "transparent" || e === "none" ? null : e.image || e.colorStops ? "#000" : e;
}
function wd(e) {
	return e == null || e === "none" ? null : e.image || e.colorStops ? "#000" : e;
}
function Td(e, t, n) {
	return t === "right" ? e - n[1] : t === "center" ? e + n[3] / 2 - n[1] / 2 : e + n[3];
}
function Ed(e) {
	var t = e.text;
	return t != null && (t += ""), t;
}
function Dd(e) {
	return !!(e.backgroundColor || e.lineHeight || e.borderWidth && e.borderColor);
}
var Od, kd, Ad, jd, Md, Nd, Pd, Fd, Id = t((() => {
	M(), Al(), nd(), q(), fo(), sd(), _d(), Zn(), Bl(), he(), Od = { fill: "#000" }, kd = 2, Ad = {}, jd = { style: be({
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
	}, Pl.style) }, Md = function(e) {
		j(t, e);
		function t(t) {
			var n = e.call(this) || this;
			return n.type = "text", n._children = [], n._defaultStyle = Od, n.attr(t), n;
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
			this._childCursor = 0, xd(this.style), this.style.rich ? this._updateRichTexts() : this._updatePlainTexts(), this._children.length = this._childCursor, this.styleUpdated();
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
					s ? (e.copy(o), e.applyTransform(s), r = r || e.clone(), r.union(e)) : (r = r || o.clone(), r.union(o));
				}
				this._rect = r || e;
			}
			return this._rect;
		}, t.prototype.setDefaultTextStyle = function(e) {
			this._defaultStyle = e || Od;
		}, t.prototype.setTextContent = function(e) {}, t.prototype._mergeStyle = function(e, t) {
			if (!t) return e;
			var n = t.rich, r = e.rich || n && {};
			return L(e, t), n && r ? (this._mergeRich(r, n), e.rich = r) : r && (e.rich = r), e;
		}, t.prototype._mergeRich = function(e, t) {
			for (var n = Oe(t), r = 0; r < n.length; r++) {
				var i = n[r];
				e[i] = e[i] || {}, L(e[i], t[i]);
			}
		}, t.prototype.getAnimationStyleProps = function() {
			return jd;
		}, t.prototype._getOrCreateChild = function(e) {
			var t = this._children[this._childCursor];
			return t && t instanceof e || (t = new e()), this._children[this._childCursor++] = t, t.__zr = this.__zr, t.parent = this, t;
		}, t.prototype._updatePlainTexts = function() {
			var e = this.style, t = e.font || "12px sans-serif", n = e.padding, r = this._defaultStyle, i = e.x || 0, a = e.y || 0, o = e.align || r.align || "left", s = e.verticalAlign || r.verticalAlign || "top";
			vl(Ad, r.overflowRect, i, a, o, s), i = Ad.baseX, a = Ad.baseY;
			var c = fl(Ed(e), e, Ad.outerWidth, Ad.outerHeight), l = Dd(e), u = !!e.backgroundColor, d = c.outerHeight, f = c.outerWidth, p = c.lines, m = c.lineHeight;
			this.isTruncated = !!c.isTruncated;
			var h = i, g = io(a, c.contentHeight, s);
			if (l || n) {
				var _ = ro(i, f, o), v = io(a, d, s);
				l && this._renderBackground(e, e, _, v, f, d);
			}
			g += m / 2, n && (h = Td(i, o, n), s === "top" ? g += n[0] : s === "bottom" && (g -= n[2]));
			for (var y = 0, b = !1, x = !1, S = wd("fill" in e ? e.fill : (x = !0, r.fill)), C = Cd("stroke" in e ? e.stroke : !u && (!r.autoStroke || x) ? (y = kd, b = !0, r.stroke) : null), w = e.textShadowBlur > 0, T = 0; T < p.length; T++) {
				var E = this._getOrCreateChild(td), D = E.createStyle();
				E.useStyle(D), D.text = p[T], D.x = h, D.y = g, o && (D.textAlign = o), D.textBaseline = "middle", D.opacity = e.opacity, D.strokeFirst = !0, w && (D.shadowBlur = e.textShadowBlur || 0, D.shadowColor = e.textShadowColor || "transparent", D.shadowOffsetX = e.textShadowOffsetX || 0, D.shadowOffsetY = e.textShadowOffsetY || 0), D.stroke = C, D.fill = S, C && (D.lineWidth = e.lineWidth || y, D.lineDash = e.lineDash, D.lineDashOffset = e.lineDashOffset || 0), D.font = t, yd(D, e), g += m, E.setBoundingRect(xl(D, c.contentWidth, c.calculatedLineHeight, b ? 0 : null));
			}
		}, t.prototype._updateRichTexts = function() {
			var e = this.style, t = this._defaultStyle, n = e.align || t.align, r = e.verticalAlign || t.verticalAlign, i = e.x || 0, a = e.y || 0;
			vl(Ad, t.overflowRect, i, a, n, r), i = Ad.baseX, a = Ad.baseY;
			var o = pl(Ed(e), e, Ad.outerWidth, Ad.outerHeight, n), s = o.width, c = o.outerWidth, l = o.outerHeight, u = e.padding;
			this.isTruncated = !!o.isTruncated;
			var d = ro(i, c, n), f = io(a, l, r), p = d, m = f;
			u && (p += u[3], m += u[0]);
			var h = p + s;
			Dd(e) && this._renderBackground(e, e, d, f, c, l);
			for (var g = !!e.backgroundColor, _ = 0; _ < o.lines.length; _++) {
				for (var v = o.lines[_], y = v.tokens, b = y.length, x = v.lineHeight, S = v.width, C = 0, w = p, T = h, E = b - 1, D = void 0; C < b && (D = y[C], !D.align || D.align === "left");) this._placeToken(D, e, x, m, w, "left", g), S -= D.width, w += D.width, C++;
				for (; E >= 0 && (D = y[E], D.align === "right");) this._placeToken(D, e, x, m, T, "right", g), S -= D.width, T -= D.width, E--;
				for (w += (s - (w - p) - (h - T) - S) / 2; C <= E;) D = y[C], this._placeToken(D, e, x, m, w + D.width / 2, "center", g), w += D.width, C++;
				m += x;
			}
		}, t.prototype._placeToken = function(e, t, n, r, i, a, o) {
			var s = t.rich[e.styleName] || {};
			s.text = e.text;
			var c = e.verticalAlign, l = r + n / 2;
			c === "top" ? l = r + e.height / 2 : c === "bottom" && (l = r + n - e.height / 2), !e.isLineHolder && Dd(s) && this._renderBackground(s, t, a === "right" ? i - e.width : a === "center" ? i - e.width / 2 : i, l - e.height / 2, e.width, e.height);
			var u = !!s.backgroundColor, d = e.textPadding;
			d && (i = Td(i, a, d), l -= e.height / 2 - d[0] - e.innerHeight / 2);
			var f = this._getOrCreateChild(td), p = f.createStyle();
			f.useStyle(p);
			var m = this._defaultStyle, h = !1, g = 0, _ = !1, v = wd("fill" in s ? s.fill : "fill" in t ? t.fill : (h = !0, m.fill)), y = Cd("stroke" in s ? s.stroke : "stroke" in t ? t.stroke : !u && !o && (!m.autoStroke || h) ? (g = kd, _ = !0, m.stroke) : null), b = s.textShadowBlur > 0 || t.textShadowBlur > 0;
			p.text = e.text, p.x = i, p.y = l, b && (p.shadowBlur = s.textShadowBlur || t.textShadowBlur || 0, p.shadowColor = s.textShadowColor || t.textShadowColor || "transparent", p.shadowOffsetX = s.textShadowOffsetX || t.textShadowOffsetX || 0, p.shadowOffsetY = s.textShadowOffsetY || t.textShadowOffsetY || 0), p.textAlign = a, p.textBaseline = "middle", p.font = e.font || "12px sans-serif", p.opacity = Be(s.opacity, t.opacity, 1), yd(p, s), y && (p.lineWidth = Be(s.lineWidth, t.lineWidth, g), p.lineDash = W(s.lineDash, t.lineDash), p.lineDashOffset = t.lineDashOffset || 0, p.stroke = y), v && (p.fill = v), f.setBoundingRect(xl(p, e.contentWidth, e.contentHeight, _ ? 0 : null));
		}, t.prototype._renderBackground = function(e, t, n, r, i, a) {
			var o = e.backgroundColor, s = e.borderWidth, c = e.borderColor, l = o && o.image, u = o && !l, d = e.borderRadius, f = this, p, m;
			if (u || e.lineHeight || s && c) {
				p = this._getOrCreateChild(gd), p.useStyle(p.createStyle()), p.style.fill = null;
				var h = p.shape;
				h.x = n, h.y = r, h.width = i, h.height = a, h.r = d, p.dirtyShape();
			}
			if (u) {
				var g = p.style;
				g.fill = o || null, g.fillOpacity = W(e.fillOpacity, 1);
			} else if (l) {
				m = this._getOrCreateChild(od), m.onload = function() {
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
			v.shadowBlur = e.shadowBlur || 0, v.shadowColor = e.shadowColor || "transparent", v.shadowOffsetX = e.shadowOffsetX || 0, v.shadowOffsetY = e.shadowOffsetY || 0, v.opacity = Be(e.opacity, t.opacity, 1);
		}, t.makeFont = function(e) {
			var t = "";
			return bd(e) && (t = [
				e.fontStyle,
				e.fontWeight,
				vd(e.fontSize),
				e.fontFamily || "sans-serif"
			].join(" ")), t && We(t) || e.textFont || e.font;
		}, t;
	}(Ll), Nd = {
		left: !0,
		right: 1,
		center: 1
	}, Pd = {
		top: 1,
		bottom: 1,
		middle: 1
	}, Fd = [
		"fontStyle",
		"fontWeight",
		"fontSize",
		"fontFamily"
	];
})), Ld, Rd, zd = t((() => {
	Z(), Ld = nc(), Rd = function(e, t, n, r) {
		if (r) {
			var i = Ld(r);
			i.dataIndex = n, i.dataType = t, i.seriesIndex = e, i.ssrType = "chart", r.type === "group" && r.traverse(function(r) {
				var i = Ld(r);
				i.seriesIndex = e, i.dataIndex = n, i.dataType = t, i.ssrType = "chart";
			});
		}
	};
})), Bd, Vd, Hd, Ud, Wd, Gd, Kd, qd, Jd = t((() => {
	q(), Bd = G([
		"tooltip",
		"label",
		"itemName",
		"itemId",
		"itemGroupId",
		"itemChildGroupId",
		"seriesName"
	]), Vd = "original", Hd = "arrayRows", Ud = "objectRows", Wd = "keyedColumns", Gd = "typedArray", Kd = "unknown", qd = "column";
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/core/ExtensionAPI.js
function Yd(e, t) {
	return t.mainType === "series" ? e.getViewOfSeriesModel(t) : e.getViewOfComponentModel(t);
}
var Xd, Zd, Qd = t((() => {
	q(), Jd(), Xd = [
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
	], Zd = function() {
		function e(e) {
			R(Xd, function(t) {
				this[t] = K(e[t], e);
			}, this);
		}
		return e;
	}();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/states.js
function $d(e) {
	return e != null && e !== "none";
}
function ef(e, t, n) {
	e.onHoverStateChange && (e.hoverState || 0) !== n && e.onHoverStateChange(t), e.hoverState = n;
}
function tf(e) {
	ef(e, "emphasis", 2);
}
function nf(e) {
	e.hoverState === 2 && ef(e, "normal", 0);
}
function rf(e) {
	ef(e, "blur", 1);
}
function af(e) {
	e.hoverState === 1 && ef(e, "normal", 0);
}
function of(e) {
	e.selected = !0;
}
function sf(e) {
	e.selected = !1;
}
function cf(e, t, n) {
	t(e, n);
}
function lf(e, t, n) {
	cf(e, t, n), e.isGroup && e.traverse(function(e) {
		cf(e, t, n);
	});
}
function uf(e, t) {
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
function df(e, t, n, r) {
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
function ff(e, t, n, r) {
	var i = n && xe(n, "select") >= 0, a = !1;
	if (e instanceof Qu) {
		var o = Yf(e), s = i && o.selectFill || o.normalFill, c = i && o.selectStroke || o.normalStroke;
		if ($d(s) || $d(c)) {
			r = r || {};
			var l = r.style || {};
			l.fill === "inherit" ? (a = !0, r = L({}, r), l = L({}, l), l.fill = s) : !$d(l.fill) && $d(s) ? (a = !0, r = L({}, r), l = L({}, l), l.fill = Ai(s)) : !$d(l.stroke) && $d(c) && (a || (r = L({}, r), l = L({}, l)), l.stroke = Ai(c)), r.style = l;
		}
	}
	if (r && r.z2 == null) {
		a || (r = L({}, r));
		var u = e.z2EmphasisLift;
		r.z2 = e.z2 + (u ?? 10);
	}
	return r;
}
function pf(e, t, n) {
	if (n && n.z2 == null) {
		n = L({}, n);
		var r = e.z2SelectLift;
		n.z2 = e.z2 + (r ?? 9);
	}
	return n;
}
function mf(e, t, n) {
	var r = xe(e.currentStates, t) >= 0, i = e.style.opacity, a = r ? null : df(e, ["opacity"], t, { opacity: 1 });
	n = n || {};
	var o = n.style || {};
	return o.opacity ?? (n = L({}, n), o = L({ opacity: r ? i : a.opacity * .1 }, o), n.style = o), n;
}
function hf(e, t) {
	var n = this.states[e];
	if (this.style) {
		if (e === "emphasis") return ff(this, e, t, n);
		if (e === "blur") return mf(this, e, n);
		if (e === "select") return pf(this, e, n);
	}
	return n;
}
function gf(e) {
	e.stateProxy = hf;
	var t = e.getTextContent(), n = e.getTextGuideLine();
	t && (t.stateProxy = hf), n && (n.stateProxy = hf);
}
function _f(e, t) {
	!Tf(e, t) && !e.__highByOuter && lf(e, tf);
}
function vf(e, t) {
	!Tf(e, t) && !e.__highByOuter && lf(e, nf);
}
function yf(e, t) {
	e.__highByOuter |= 1 << (t || 0), lf(e, tf);
}
function bf(e, t) {
	!(e.__highByOuter &= ~(1 << (t || 0))) && lf(e, nf);
}
function xf(e) {
	lf(e, rf);
}
function Sf(e) {
	lf(e, af);
}
function Cf(e) {
	lf(e, of);
}
function wf(e) {
	lf(e, sf);
}
function Tf(e, t) {
	return e.__highDownSilentOnTouch && t.zrByTouch;
}
function Ef(e) {
	var t = e.getModel(), n = [], r = [];
	t.eachComponent(function(t, i) {
		var a = Xf(i), o = Yd(e, i), s = t === "series";
		!s && r.push(o), a.isBlured && (o.group.traverse(function(e) {
			af(e);
		}), s && n.push(i)), a.isBlured = !1;
	}), R(r, function(e) {
		e && e.toggleBlurSeries && e.toggleBlurSeries(n, !1, t);
	});
}
function Df(e, t, n, r) {
	var i = r.getModel();
	n = n || "coordinateSystem";
	function a(e, t) {
		for (var n = 0; n < t.length; n++) {
			var r = e.getItemGraphicEl(t[n]);
			r && Sf(r);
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
					e.__highByOuter && i && t === "self" || rf(e);
				}), we(t)) a(e.getData(), t);
				else if (U(t)) for (var u = Oe(t), d = 0; d < u.length; d++) a(e.getData(u[d]), t[u[d]]);
				c.push(e), Xf(e).isBlured = !0;
			}
		}), i.eachComponent(function(e, t) {
			if (e !== "series") {
				var n = r.getViewOfComponentModel(t);
				n && n.toggleBlurSeries && n.toggleBlurSeries(c, !0, i);
			}
		});
	}
}
function Of(e, t, n) {
	if (e != null && t != null) {
		var r = n.getModel().getComponent(e, t);
		if (r) {
			Xf(r).isBlured = !0;
			var i = n.getViewOfComponentModel(r);
			i && i.focusBlurEnabled && i.group.traverse(function(e) {
				rf(e);
			});
		}
	}
}
function kf(e, t, n) {
	var r = e.seriesIndex, i = e.getData(t.dataType);
	if (i) {
		var a = tc(i, t);
		a = (B(a) ? a[0] : a) || 0;
		var o = i.getItemGraphicEl(a);
		if (!o) for (var s = i.count(), c = 0; !o && c < s;) o = i.getItemGraphicEl(c++);
		if (o) {
			var l = Ld(o);
			Df(r, l.focus, l.blurScope, n);
		} else {
			var u = e.get(["emphasis", "focus"]), d = e.get(["emphasis", "blurScope"]);
			u != null && Df(r, u, d, n);
		}
	}
}
function Af(e, t, n, r) {
	var i = {
		focusSelf: !1,
		dispatchers: null
	};
	if (e == null || e === "series" || t == null || n == null) return i;
	var a = r.getModel().getComponent(e, t);
	if (!a) return i;
	var o = r.getViewOfComponentModel(a);
	if (!o || !o.findHighDownDispatchers) return i;
	for (var s = o.findHighDownDispatchers(n), c, l = 0; l < s.length; l++) if (Ld(s[l]).focus === "self") {
		c = !0;
		break;
	}
	return {
		focusSelf: c,
		dispatchers: s
	};
}
function jf(e, t, n) {
	var r = Ld(e), i = Af(r.componentMainType, r.componentIndex, r.componentHighDownName, n), a = i.dispatchers, o = i.focusSelf;
	a ? (o && Of(r.componentMainType, r.componentIndex, n), R(a, function(e) {
		return _f(e, t);
	})) : (Df(r.seriesIndex, r.focus, r.blurScope, n), r.focus === "self" && Of(r.componentMainType, r.componentIndex, n), _f(e, t));
}
function Mf(e, t, n) {
	Ef(n);
	var r = Ld(e), i = Af(r.componentMainType, r.componentIndex, r.componentHighDownName, n).dispatchers;
	i ? R(i, function(e) {
		return vf(e, t);
	}) : vf(e, t);
}
function Nf(e, t, n) {
	if (Wf(t)) {
		var r = t.dataType, i = tc(e.getData(r), t);
		B(i) || (i = [i]), e[t.type === "toggleSelect" ? "toggleSelect" : t.type === "select" ? "select" : "unselect"](i, r);
	}
}
function Pf(e) {
	R(e.getAllData(), function(t) {
		var n = t.data, r = t.type;
		n.eachItemGraphicEl(function(t, n) {
			e.isSelected(n, r) ? Cf(t) : wf(t);
		});
	});
}
function Ff(e) {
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
function If(e, t, n) {
	Vf(e, !0), lf(e, gf), zf(e, t, n);
}
function Lf(e) {
	Vf(e, !1);
}
function Rf(e, t, n, r) {
	r ? Lf(e) : If(e, t, n);
}
function zf(e, t, n) {
	var r = Ld(e);
	t == null ? r.focus && (r.focus = null) : (r.focus = t, r.blurScope = n);
}
function Bf(e, t, n, r) {
	n = n || "itemStyle";
	for (var i = 0; i < ap.length; i++) {
		var a = ap[i], o = t.getModel([a, n]), s = e.ensureState(a);
		s.style = r ? r(o) : o[op[n]]();
	}
}
function Vf(e, t) {
	var n = t === !1, r = e;
	e.highDownSilentOnTouch && (r.__highDownSilentOnTouch = e.highDownSilentOnTouch), (!n || r.__highDownDispatcher) && (r.__highByOuter = r.__highByOuter || 0, r.__highDownDispatcher = !n);
}
function Hf(e) {
	return !!(e && e.__highDownDispatcher);
}
function Uf(e) {
	var t = Jf[e];
	return t == null && qf <= 32 && (t = Jf[e] = qf++), t;
}
function Wf(e) {
	var t = e.type;
	return t === "select" || t === "unselect" || t === "toggleSelect";
}
function Gf(e) {
	var t = e.type;
	return t === "highlight" || t === "downplay";
}
function Kf(e) {
	var t = Yf(e);
	t.normalFill = e.style.fill, t.normalStroke = e.style.stroke;
	var n = e.states.select || {};
	t.selectFill = n.style && n.style.fill || null, t.selectStroke = n.style && n.style.stroke || null;
}
var qf, Jf, Yf, Xf, Zf, Qf, $f, ep, tp, np, rp, ip, ap, op, sp = t((() => {
	q(), zd(), Fi(), Z(), $u(), Qd(), qf = 1, Jf = {}, Yf = nc(), Xf = nc(), Zf = [
		"emphasis",
		"blur",
		"select"
	], Qf = [
		"normal",
		"emphasis",
		"blur",
		"select"
	], $f = "highlight", ep = "downplay", tp = "select", np = "unselect", rp = "toggleSelect", ip = "selectchanged", ap = [
		"emphasis",
		"blur",
		"select"
	], op = {
		itemStyle: "getItemStyle",
		lineStyle: "getLineStyle",
		areaStyle: "getAreaStyle"
	};
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/tool/transformPath.js
function cp(e, t) {
	if (t) {
		var n = e.data, r = e.len(), i, a, o, s, c, l, u = lp.M, d = lp.C, f = lp.L, p = lp.R, m = lp.A, h = lp.Q;
		for (o = 0, s = 0; o < r;) {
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
					var g = t[4], _ = t[5], v = dp(t[0] * t[0] + t[1] * t[1]), y = dp(t[2] * t[2] + t[3] * t[3]), b = fp(-t[1] / y, t[0] / v);
					n[o] *= v, n[o++] += g, n[o] *= y, n[o++] += _, n[o++] *= v, n[o++] *= y, n[o++] += b, n[o++] += b, o += 2, s = o;
					break;
				case p: l[0] = n[o++], l[1] = n[o++], kt(l, l, t), n[s++] = l[0], n[s++] = l[1], l[0] += n[o++], l[1] += n[o++], kt(l, l, t), n[s++] = l[0], n[s++] = l[1];
			}
			for (c = 0; c < a; c++) {
				var x = up[c];
				x[0] = n[o++], x[1] = n[o++], kt(x, x, t), n[s++] = x[0], n[s++] = x[1];
			}
		}
		e.increaseVersion();
	}
}
var lp, up, dp, fp, pp = t((() => {
	xu(), Pt(), lp = bu.CMD, up = [
		[],
		[],
		[]
	], dp = Math.sqrt, fp = Math.atan2;
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/tool/path.js
function mp(e) {
	return Math.sqrt(e[0] * e[0] + e[1] * e[1]);
}
function hp(e, t) {
	return (e[0] * t[0] + e[1] * t[1]) / (mp(e) * mp(t));
}
function gp(e, t) {
	return (e[0] * t[1] < e[1] * t[0] ? -1 : 1) * Math.acos(hp(e, t));
}
function _p(e, t, n, r, i, a, o, s, c, l, u) {
	var d = Dp / 180 * c, f = Ep(d) * (e - n) / 2 + Tp(d) * (t - r) / 2, p = -1 * Tp(d) * (e - n) / 2 + Ep(d) * (t - r) / 2, m = f * f / (o * o) + p * p / (s * s);
	m > 1 && (o *= wp(m), s *= wp(m));
	var h = (i === a ? -1 : 1) * wp((o * o * (s * s) - o * o * (p * p) - s * s * (f * f)) / (o * o * (p * p) + s * s * (f * f))) || 0, g = h * o * p / s, _ = h * -s * f / o, v = (e + n) / 2 + Ep(d) * g - Tp(d) * _, y = (t + r) / 2 + Tp(d) * g + Ep(d) * _, b = gp([1, 0], [(f - g) / o, (p - _) / s]), x = [(f - g) / o, (p - _) / s], S = [(-1 * f - g) / o, (-1 * p - _) / s], C = gp(x, S);
	if (hp(x, S) <= -1 && (C = Dp), hp(x, S) >= 1 && (C = 0), C < 0) {
		var w = Math.round(C / Dp * 1e6) / 1e6;
		C = Dp * 2 + w % 2 * Dp;
	}
	u.addData(l, v, y, o, s, b, C, d, a);
}
function vp(e) {
	var t = new bu();
	if (!e) return t;
	var n = 0, r = 0, i = n, a = r, o, s = bu.CMD, c = e.match(Op);
	if (!c) return t;
	for (var l = 0; l < c.length; l++) {
		for (var u = c[l], d = u.charAt(0), f = void 0, p = u.match(kp) || [], m = p.length, h = 0; h < m; h++) p[h] = parseFloat(p[h]);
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
					y = p[g++], b = p[g++], x = p[g++], S = p[g++], C = p[g++], w = n, T = r, n = p[g++], r = p[g++], f = s.A, _p(w, T, n, r, S, C, y, b, x, f, t);
					break;
				case "a": y = p[g++], b = p[g++], x = p[g++], S = p[g++], C = p[g++], w = n, T = r, n += p[g++], r += p[g++], f = s.A, _p(w, T, n, r, S, C, y, b, x, f, t);
			}
		}
		(d === "z" || d === "Z") && (f = s.Z, t.addData(f), n = i, r = a), o = f;
	}
	return t.toStatic(), t;
}
function yp(e) {
	return e.setData != null;
}
function bp(e, t) {
	var n = vp(e), r = L({}, t);
	return r.buildPath = function(e) {
		var t = yp(e);
		if (t && e.canSave()) {
			e.appendPath(n);
			var r = e.getContext();
			r && e.rebuildPath(r, 1);
		} else {
			var r = t ? e.getContext() : e;
			r && n.rebuildPath(r, 1);
		}
	}, r.applyTransform = function(e) {
		cp(n, e), this.dirtyShape();
	}, r;
}
function xp(e, t) {
	return new Ap(bp(e, t));
}
function Sp(e, t) {
	var n = bp(e, t);
	return function(e) {
		j(t, e);
		function t(t) {
			var r = e.call(this, t) || this;
			return r.applyTransform = n.applyTransform, r.buildPath = n.buildPath, r;
		}
		return t;
	}(Ap);
}
function Cp(e, t) {
	for (var n = [], r = e.length, i = 0; i < r; i++) {
		var a = e[i];
		n.push(a.getUpdatedPathProxy(!0));
	}
	var o = new Qu(t);
	return o.createPathProxy(), o.buildPath = function(e) {
		if (yp(e)) {
			e.appendPath(n);
			var t = e.getContext();
			t && e.rebuildPath(t, 1);
		}
	}, o;
}
var wp, Tp, Ep, Dp, Op, kp, Ap, jp = t((() => {
	M(), $u(), xu(), pp(), q(), wp = Math.sqrt, Tp = Math.sin, Ep = Math.cos, Dp = Math.PI, Op = /([mlvhzcqtsa])([^mlvhzcqtsa]*)/gi, kp = /-?([0-9]*\.)?[0-9]+([eE]-?[0-9]+)?/g, Ap = function(e) {
		j(t, e);
		function t() {
			return e !== null && e.apply(this, arguments) || this;
		}
		return t.prototype.applyTransform = function(e) {}, t;
	}(Qu);
})), Mp, Np, Pp = t((() => {
	M(), $u(), Mp = function() {
		function e() {
			this.cx = 0, this.cy = 0, this.r = 0;
		}
		return e;
	}(), Np = function(e) {
		j(t, e);
		function t(t) {
			return e.call(this, t) || this;
		}
		return t.prototype.getDefaultShape = function() {
			return new Mp();
		}, t.prototype.buildPath = function(e, t) {
			e.moveTo(t.cx + t.r, t.cy), e.arc(t.cx, t.cy, t.r, 0, Math.PI * 2);
		}, t;
	}(Qu), Np.prototype.type = "circle";
})), Fp, Ip, Lp = t((() => {
	M(), $u(), Fp = function() {
		function e() {
			this.cx = 0, this.cy = 0, this.rx = 0, this.ry = 0;
		}
		return e;
	}(), Ip = function(e) {
		j(t, e);
		function t(t) {
			return e.call(this, t) || this;
		}
		return t.prototype.getDefaultShape = function() {
			return new Fp();
		}, t.prototype.buildPath = function(e, t) {
			var n = .5522848, r = t.cx, i = t.cy, a = t.rx, o = t.ry, s = a * n, c = o * n;
			e.moveTo(r - a, i), e.bezierCurveTo(r - a, i - c, r - s, i - o, r, i - o), e.bezierCurveTo(r + s, i - o, r + a, i - c, r + a, i), e.bezierCurveTo(r + a, i + c, r + s, i + o, r, i + o), e.bezierCurveTo(r - s, i + o, r - a, i + c, r - a, i), e.closePath();
		}, t;
	}(Qu), Ip.prototype.type = "ellipse";
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/helper/roundSector.js
function Rp(e, t, n, r, i, a, o, s) {
	var c = n - e, l = r - t, u = o - i, d = s - a, f = d * c - u * l;
	if (!(f * f < Qp)) return f = (u * (t - a) - d * (e - i)) / f, [e + f * c, t + f * l];
}
function zp(e, t, n, r, i, a, o) {
	var s = e - n, c = t - r, l = (o ? a : -a) / Yp(s * s + c * c), u = l * c, d = -l * s, f = e + u, p = t + d, m = n + u, h = r + d, g = (f + m) / 2, _ = (p + h) / 2, v = m - f, y = h - p, b = v * v + y * y, x = i - a, S = f * h - m * p, C = (y < 0 ? -1 : 1) * Yp(Xp(0, x * x * b - S * S)), w = (S * y - v * C) / b, T = (-S * v - y * C) / b, E = (S * y + v * C) / b, D = (-S * v + y * C) / b, O = w - g, k = T - _, A = E - g, ee = D - _;
	return O * O + k * k > A * A + ee * ee && (w = E, T = D), {
		cx: w,
		cy: T,
		x0: -u,
		y0: -d,
		x1: w * (i / x - 1),
		y1: T * (i / x - 1)
	};
}
function Bp(e) {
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
function Vp(e, t) {
	var n, r = Xp(t.r, 0), i = Xp(t.r0 || 0, 0), a = r > 0;
	if (a || i > 0) {
		if (a || (r = i, i = 0), i > r) {
			var o = r;
			r = i, i = o;
		}
		var s = t.startAngle, c = t.endAngle;
		if (!(isNaN(s) || isNaN(c))) {
			var l = t.cx, u = t.cy, d = !!t.clockwise, f = Jp(c - s), p = f > Up && f % Up;
			if (p > Qp && (f = p), !(r > Qp)) e.moveTo(l, u);
			else if (f > Up - Qp) e.moveTo(l + r * Gp(s), u + r * Wp(s)), e.arc(l, u, r, s, c, !d), i > Qp && (e.moveTo(l + i * Gp(c), u + i * Wp(c)), e.arc(l, u, i, c, s, d));
			else {
				var m = void 0, h = void 0, g = void 0, _ = void 0, v = void 0, y = void 0, b = void 0, x = void 0, S = void 0, C = void 0, w = void 0, T = void 0, E = void 0, D = void 0, O = void 0, k = void 0, A = r * Gp(s), ee = r * Wp(s), te = i * Gp(c), ne = i * Wp(c), re = f > Qp;
				if (re) {
					var ie = t.cornerRadius;
					ie && (n = Bp(ie), m = n[0], h = n[1], g = n[2], _ = n[3]);
					var j = Jp(r - i) / 2;
					if (v = Zp(j, g), y = Zp(j, _), b = Zp(j, m), x = Zp(j, h), w = S = Xp(v, y), T = C = Xp(b, x), (S > Qp || C > Qp) && (E = r * Gp(c), D = r * Wp(c), O = i * Gp(s), k = i * Wp(s), f < Hp)) {
						var ae = Rp(A, ee, O, k, E, D, te, ne);
						if (ae) {
							var M = A - ae[0], oe = ee - ae[1], se = E - ae[0], N = D - ae[1], ce = 1 / Wp(Kp((M * se + oe * N) / (Yp(M * M + oe * oe) * Yp(se * se + N * N))) / 2), le = Yp(ae[0] * ae[0] + ae[1] * ae[1]);
							w = Zp(S, (r - le) / (ce + 1)), T = Zp(C, (i - le) / (ce - 1));
						}
					}
				}
				if (!re) e.moveTo(l + A, u + ee);
				else if (w > Qp) {
					var P = Zp(g, w), ue = Zp(_, w), F = zp(O, k, A, ee, r, P, d), de = zp(E, D, te, ne, r, ue, d);
					e.moveTo(l + F.cx + F.x0, u + F.cy + F.y0), w < S && P === ue ? e.arc(l + F.cx, u + F.cy, w, qp(F.y0, F.x0), qp(de.y0, de.x0), !d) : (P > 0 && e.arc(l + F.cx, u + F.cy, P, qp(F.y0, F.x0), qp(F.y1, F.x1), !d), e.arc(l, u, r, qp(F.cy + F.y1, F.cx + F.x1), qp(de.cy + de.y1, de.cx + de.x1), !d), ue > 0 && e.arc(l + de.cx, u + de.cy, ue, qp(de.y1, de.x1), qp(de.y0, de.x0), !d));
				} else e.moveTo(l + A, u + ee), e.arc(l, u, r, s, c, !d);
				if (!(i > Qp) || !re) e.lineTo(l + te, u + ne);
				else if (T > Qp) {
					var P = Zp(m, T), ue = Zp(h, T), F = zp(te, ne, E, D, i, -ue, d), de = zp(A, ee, O, k, i, -P, d);
					e.lineTo(l + F.cx + F.x0, u + F.cy + F.y0), T < C && P === ue ? e.arc(l + F.cx, u + F.cy, T, qp(F.y0, F.x0), qp(de.y0, de.x0), !d) : (ue > 0 && e.arc(l + F.cx, u + F.cy, ue, qp(F.y0, F.x0), qp(F.y1, F.x1), !d), e.arc(l, u, i, qp(F.cy + F.y1, F.cx + F.x1), qp(de.cy + de.y1, de.cx + de.x1), d), P > 0 && e.arc(l + de.cx, u + de.cy, P, qp(de.y1, de.x1), qp(de.y0, de.x0), !d));
				} else e.lineTo(l + te, u + ne), e.arc(l, u, i, c, s, d);
			}
			e.closePath();
		}
	}
}
var Hp, Up, Wp, Gp, Kp, qp, Jp, Yp, Xp, Zp, Qp, $p = t((() => {
	q(), Hp = Math.PI, Up = Hp * 2, Wp = Math.sin, Gp = Math.cos, Kp = Math.acos, qp = Math.atan2, Jp = Math.abs, Yp = Math.sqrt, Xp = Math.max, Zp = Math.min, Qp = 1e-4;
})), em, tm, nm = t((() => {
	M(), $u(), $p(), em = function() {
		function e() {
			this.cx = 0, this.cy = 0, this.r0 = 0, this.r = 0, this.startAngle = 0, this.endAngle = Math.PI * 2, this.clockwise = !0, this.cornerRadius = 0;
		}
		return e;
	}(), tm = function(e) {
		j(t, e);
		function t(t) {
			return e.call(this, t) || this;
		}
		return t.prototype.getDefaultShape = function() {
			return new em();
		}, t.prototype.buildPath = function(e, t) {
			Vp(e, t);
		}, t.prototype.isZeroArea = function() {
			return this.shape.startAngle === this.shape.endAngle || this.shape.r === this.shape.r0;
		}, t;
	}(Qu), tm.prototype.type = "sector";
})), rm, im, am = t((() => {
	M(), $u(), rm = function() {
		function e() {
			this.cx = 0, this.cy = 0, this.r = 0, this.r0 = 0;
		}
		return e;
	}(), im = function(e) {
		j(t, e);
		function t(t) {
			return e.call(this, t) || this;
		}
		return t.prototype.getDefaultShape = function() {
			return new rm();
		}, t.prototype.buildPath = function(e, t) {
			var n = t.cx, r = t.cy, i = Math.PI * 2;
			e.moveTo(n + t.r, r), e.arc(n, r, t.r, 0, i, !1), e.moveTo(n + t.r0, r), e.arc(n, r, t.r0, 0, i, !0);
		}, t;
	}(Qu), im.prototype.type = "ring";
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/helper/smoothBezier.js
function om(e, t, n, r) {
	var i = [], a = [], o = [], s = [], c, l, u, d;
	if (r) {
		u = [1e400, 1e400], d = [-1e400, -1e400];
		for (var f = 0, p = e.length; f < p; f++) At(u, u, e[f]), jt(d, d, e[f]);
		At(u, u, r[0]), jt(d, d, r[1]);
	}
	for (var f = 0, p = e.length; f < p; f++) {
		var m = e[f];
		if (n) c = e[f ? f - 1 : p - 1], l = e[(f + 1) % p];
		else if (f === 0 || f === p - 1) {
			i.push(vt(e[f]));
			continue;
		} else c = e[f - 1], l = e[f + 1];
		xt(a, l, c), wt(a, a, t);
		var h = Et(m, c), g = Et(m, l), _ = h + g;
		_ !== 0 && (h /= _, g /= _), wt(o, a, -h), wt(s, a, g);
		var v = bt([], m, o), y = bt([], m, s);
		r && (jt(v, v, u), At(v, v, d), jt(y, y, u), At(y, y, d)), i.push(v), i.push(y);
	}
	return n && i.push(i.shift()), i;
}
var sm = t((() => {
	Pt();
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/helper/poly.js
function cm(e, t, n) {
	var r = t.smooth, i = t.points;
	if (i && i.length >= 2) {
		if (r) {
			var a = om(i, r, n, t.smoothConstraint);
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
var lm = t((() => {
	sm();
})), um, dm, fm = t((() => {
	M(), $u(), lm(), um = function() {
		function e() {
			this.points = null, this.smooth = 0, this.smoothConstraint = null;
		}
		return e;
	}(), dm = function(e) {
		j(t, e);
		function t(t) {
			return e.call(this, t) || this;
		}
		return t.prototype.getDefaultShape = function() {
			return new um();
		}, t.prototype.buildPath = function(e, t) {
			cm(e, t, !0);
		}, t;
	}(Qu), dm.prototype.type = "polygon";
})), pm, mm, hm = t((() => {
	M(), $u(), lm(), pm = function() {
		function e() {
			this.points = null, this.percent = 1, this.smooth = 0, this.smoothConstraint = null;
		}
		return e;
	}(), mm = function(e) {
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
			return new pm();
		}, t.prototype.buildPath = function(e, t) {
			cm(e, t, !1);
		}, t;
	}(Qu), mm.prototype.type = "polyline";
})), gm, _m, vm, ym = t((() => {
	M(), $u(), pd(), gm = {}, _m = function() {
		function e() {
			this.x1 = 0, this.y1 = 0, this.x2 = 0, this.y2 = 0, this.percent = 1;
		}
		return e;
	}(), vm = function(e) {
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
			return new _m();
		}, t.prototype.buildPath = function(e, t) {
			var n, r, i, a;
			if (this.subPixelOptimize) {
				var o = ld(gm, t, this.style);
				n = o.x1, r = o.y1, i = o.x2, a = o.y2;
			} else n = t.x1, r = t.y1, i = t.x2, a = t.y2;
			var s = t.percent;
			s !== 0 && (e.moveTo(n, r), s < 1 && (i = n * (1 - s) + i * s, a = r * (1 - s) + a * s), e.lineTo(i, a));
		}, t.prototype.pointAt = function(e) {
			var t = this.shape;
			return [t.x1 * (1 - e) + t.x2 * e, t.y1 * (1 - e) + t.y2 * e];
		}, t;
	}(Qu), vm.prototype.type = "line";
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/graphic/shape/BezierCurve.js
function bm(e, t, n) {
	var r = e.cpx2, i = e.cpy2;
	return r != null || i != null ? [(n ? Pr : Nr)(e.x1, e.cpx1, e.cpx2, e.x2, t), (n ? Pr : Nr)(e.y1, e.cpy1, e.cpy2, e.y2, t)] : [(n ? Vr : Br)(e.x1, e.cpx1, e.x2, t), (n ? Vr : Br)(e.y1, e.cpy1, e.y2, t)];
}
var xm, Sm, Cm, wm = t((() => {
	M(), $u(), Pt(), ni(), xm = [], Sm = function() {
		function e() {
			this.x1 = 0, this.y1 = 0, this.x2 = 0, this.y2 = 0, this.cpx1 = 0, this.cpy1 = 0, this.percent = 1;
		}
		return e;
	}(), Cm = function(e) {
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
			return new Sm();
		}, t.prototype.buildPath = function(e, t) {
			var n = t.x1, r = t.y1, i = t.x2, a = t.y2, o = t.cpx1, s = t.cpy1, c = t.cpx2, l = t.cpy2, u = t.percent;
			u !== 0 && (e.moveTo(n, r), c == null || l == null ? (u < 1 && (Wr(n, o, i, u, xm), o = xm[1], i = xm[2], Wr(r, s, a, u, xm), s = xm[1], a = xm[2]), e.quadraticCurveTo(o, s, i, a)) : (u < 1 && (Lr(n, o, c, i, u, xm), o = xm[1], c = xm[2], i = xm[3], Lr(r, s, l, a, u, xm), s = xm[1], l = xm[2], a = xm[3]), e.bezierCurveTo(o, s, c, l, i, a)));
		}, t.prototype.pointAt = function(e) {
			return bm(this.shape, e, !1);
		}, t.prototype.tangentAt = function(e) {
			var t = bm(this.shape, e, !0);
			return Tt(t, t);
		}, t;
	}(Qu), Cm.prototype.type = "bezier-curve";
})), Tm, Em, Dm = t((() => {
	M(), $u(), Tm = function() {
		function e() {
			this.cx = 0, this.cy = 0, this.r = 0, this.startAngle = 0, this.endAngle = Math.PI * 2, this.clockwise = !0;
		}
		return e;
	}(), Em = function(e) {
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
			return new Tm();
		}, t.prototype.buildPath = function(e, t) {
			var n = t.cx, r = t.cy, i = Math.max(t.r, 0), a = t.startAngle, o = t.endAngle, s = t.clockwise, c = Math.cos(a), l = Math.sin(a);
			e.moveTo(c * i + n, l * i + r), e.arc(n, r, i, a, o, !s);
		}, t;
	}(Qu), Em.prototype.type = "arc";
})), Om, km = t((() => {
	M(), $u(), Om = function(e) {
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
			return this._updatePathDirty.call(this), Qu.prototype.getBoundingRect.call(this);
		}, t;
	}(Qu);
})), Am, jm = t((() => {
	Am = function() {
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
})), Mm, Nm = t((() => {
	M(), jm(), Mm = function(e) {
		j(t, e);
		function t(t, n, r, i, a, o) {
			var s = e.call(this, a) || this;
			return s.x = t ?? 0, s.y = n ?? 0, s.x2 = r ?? 1, s.y2 = i ?? 0, s.type = "linear", s.global = o || !1, s;
		}
		return t;
	}(Am);
})), Pm, Fm = t((() => {
	M(), jm(), Pm = function(e) {
		j(t, e);
		function t(t, n, r, i, a) {
			var o = e.call(this, i) || this;
			return o.x = t ?? .5, o.y = n ?? .5, o.r = r ?? .5, o.type = "radial", o.global = a || !1, o;
		}
		return t;
	}(Am);
})), Im, Lm, Rm, zm, Bm, Vm, Hm, Um, Wm, Gm = t((() => {
	kn(), Zn(), Im = Math.min, Lm = Math.max, Rm = Math.abs, zm = [0, 0], Bm = [0, 0], Vm = jn(), Hm = Vm.minTv, Um = Vm.maxTv, Wm = function() {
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
			return t && J.set(t, 0, 0), Vm.reset(n, !i), !this._intersectCheckOneSide(this, e, i, 1) && (r = !1, i) || !this._intersectCheckOneSide(e, this, i, -1) && (r = !1, i) || !i && !Vm.negativeSize && J.copy(t, r ? Vm.useDir ? Vm.dirMinTv : Hm : Um), r;
		}, e.prototype._intersectCheckOneSide = function(e, t, n, r) {
			for (var i = !0, a = 0; a < 2; a++) {
				var o = e._axes[a];
				if (e._getProjMinMaxOnAxis(a, e._corners, zm), e._getProjMinMaxOnAxis(a, t._corners, Bm), Vm.negativeSize || zm[1] < Bm[0] || zm[0] > Bm[1]) {
					if (i = !1, Vm.negativeSize || n) return i;
					var s = Rm(Bm[0] - zm[1]), c = Rm(zm[0] - Bm[1]);
					Im(s, c) > Um.len() && (s < c ? J.scale(Um, o, -s * r) : J.scale(Um, o, c * r));
				} else if (!n) {
					var s = Rm(Bm[0] - zm[1]), c = Rm(zm[0] - Bm[1]);
					(Vm.useDir || Im(s, c) < Hm.len()) && ((s < c || !Vm.bidirectional) && (J.scale(Hm, o, s * r), Vm.useDir && Vm.calcDirMTV()), (s >= c || !Vm.bidirectional) && (J.scale(Hm, o, -c * r), Vm.useDir && Vm.calcDirMTV()));
				}
			}
			return i;
		}, e.prototype._getProjMinMaxOnAxis = function(e, t, n) {
			for (var r = this._axes[e], i = this._origin, a = t[0].dot(r) + i[e], o = a, s = a, c = 1; c < t.length; c++) {
				var l = t[c].dot(r) + i[e];
				o = Im(l, o), s = Lm(l, s);
			}
			n[0] = o + Vm.touchThreshold, n[1] = s - Vm.touchThreshold, Vm.negativeSize = n[1] < n[0];
		}, e;
	}();
})), Km = t((() => {})), qm, Jm, Ym = t((() => {
	M(), Bl(), Zn(), Km(), qm = [], Jm = function(e) {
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
					n.needLocalTransform() && r.applyTransform(n.getLocalTransform(qm)), e.union(r);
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
	}(Ll);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/animation/basicTransition.js
function Xm(e, t, n, r, i) {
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
function Zm(e, t, n, r, i, a, o) {
	var s = !1, c;
	V(i) ? (o = a, a = i, i = null) : U(i) && (a = i.cb, o = i.during, s = i.isFrom, c = i.removeOpt, i = i.dataIndex);
	var l = e === "leave";
	l || t.stopAnimation("leave");
	var u = Xm(e, r, i, l ? c || {} : null, r && r.getAnimationDelayParams ? r.getAnimationDelayParams(t, i) : null);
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
function Qm(e, t, n, r, i, a) {
	Zm("update", e, t, n, r, i, a);
}
function $m(e, t, n, r, i, a) {
	Zm("enter", e, t, n, r, i, a);
}
function eh(e) {
	if (!e.__zr) return !0;
	for (var t = 0; t < e.animators.length; t++) if (e.animators[t].scope === "leave") return !0;
	return !1;
}
function th(e, t, n, r, i, a) {
	eh(e) || Zm("leave", e, t, n, r, i, a);
}
function nh(e, t, n, r) {
	e.removeTextContent(), e.removeTextGuideLine(), th(e, { style: { opacity: 0 } }, t, n, r);
}
function rh(e, t, n) {
	function r() {
		e.parent && e.parent.remove(e);
	}
	e.isGroup ? e.traverse(function(e) {
		e.isGroup || nh(e, t, n, r);
	}) : nh(e, t, n, r);
}
function ih(e) {
	ah(e).oldStyle = e.style;
}
var ah, oh = t((() => {
	q(), Z(), ah = nc();
})), sh = /* @__PURE__ */ n({
	Arc: () => Em,
	BezierCurve: () => Cm,
	BoundingRect: () => Y,
	Circle: () => Np,
	CompoundPath: () => Om,
	Ellipse: () => Ip,
	Group: () => jo,
	HOVER_LAYER_FOR_INCREMENTAL: () => 2,
	HOVER_LAYER_FROM_THRESHOLD: () => 1,
	HOVER_LAYER_NO: () => 0,
	Image: () => od,
	IncrementalDisplayable: () => Jm,
	Line: () => vm,
	LinearGradient: () => Mm,
	OrientedBoundingRect: () => Wm,
	Path: () => Qu,
	Point: () => J,
	Polygon: () => dm,
	Polyline: () => mm,
	RadialGradient: () => Pm,
	Rect: () => gd,
	Ring: () => im,
	Sector: () => tm,
	Text: () => Md,
	WH: () => Jh,
	XY: () => qh,
	applyTransform: () => yh,
	calcZ2Range: () => Bh,
	clipPointsByRect: () => wh,
	clipRectByRect: () => Th,
	createIcon: () => Eh,
	decomposeTransform: () => Wh,
	ensureCopyRect: () => Lh,
	ensureCopyTransform: () => Rh,
	expandOrShrinkRect: () => jh,
	extendPath: () => lh,
	extendShape: () => ch,
	getCurrentCanvasPainter: () => Gh,
	getShapeClass: () => dh,
	getTransform: () => vh,
	groupTransition: () => Ch,
	initProps: () => $m,
	isBoundingRectAxisAligned: () => Ih,
	isElementRemoved: () => eh,
	lineLineIntersect: () => Oh,
	linePolygonIntersect: () => Dh,
	makeImage: () => ph,
	makePath: () => fh,
	mergePath: () => Xh,
	payloadDisableAnimation: () => Uh,
	registerShape: () => uh,
	removeElement: () => th,
	removeElementWithFadeOut: () => rh,
	resizePath: () => hh,
	retrieveZInfo: () => zh,
	setTooltipConfig: () => Nh,
	subPixelOptimize: () => Zh,
	subPixelOptimizeLine: () => gh,
	subPixelOptimizeRect: () => _h,
	transformDirection: () => bh,
	traverseElements: () => Fh,
	traverseUpdateZ: () => Vh,
	updateProps: () => Qm
});
function ch(e) {
	return Qu.extend(e);
}
function lh(e, t) {
	return Yh(e, t);
}
function uh(e, t) {
	Kh[e] = t;
}
function dh(e) {
	if (Kh.hasOwnProperty(e)) return Kh[e];
}
function fh(e, t, n, r) {
	var i = xp(e, t);
	return n && (r === "center" && (n = mh(n, i.getBoundingRect())), hh(i, n)), i;
}
function ph(e, t, n) {
	var r = new od({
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
				r.setStyle(mh(t, i));
			}
		}
	});
	return r;
}
function mh(e, t) {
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
function hh(e, t) {
	if (e.applyTransform) {
		var n = e.getBoundingRect().calculateTransform(t);
		e.applyTransform(n);
	}
}
function gh(e, t) {
	return ld(e, e, { lineWidth: t }), e;
}
function _h(e, t) {
	return ud(e, e, t), e;
}
function vh(e, t) {
	for (var n = Sn([]); e && e !== t;) wn(n, e.getLocalTransform(), n), e = e.parent;
	return n;
}
function yh(e, t, n) {
	return t && !we(t) && (t = qa.getLocalTransform(t)), n && (t = On([], t)), kt([], e, t);
}
function bh(e, t, n) {
	var r = t[4] === 0 || t[5] === 0 || t[0] === 0 ? 1 : _s(2 * t[4] / t[0]), i = t[4] === 0 || t[5] === 0 || t[2] === 0 ? 1 : _s(2 * t[4] / t[2]), a = [e === "left" ? -r : e === "right" ? r : 0, e === "top" ? -i : e === "bottom" ? i : 0];
	return a = yh(a, t, n), _s(a[0]) > _s(a[1]) ? a[0] > 0 ? "right" : "left" : a[1] > 0 ? "bottom" : "top";
}
function xh(e) {
	return !e.isGroup;
}
function Sh(e) {
	return e.shape != null;
}
function Ch(e, t, n) {
	if (!e || !t) return;
	function r(e) {
		var t = {};
		return e.traverse(function(e) {
			xh(e) && e.anid && (t[e.anid] = e);
		}), t;
	}
	function i(e) {
		var t = {
			x: e.x,
			y: e.y,
			rotation: e.rotation
		};
		return Sh(e) && (t.shape = I(e.shape)), t;
	}
	var a = r(e);
	t.traverse(function(e) {
		if (xh(e) && e.anid) {
			var t = a[e.anid];
			if (t) {
				var r = i(e);
				e.attr(i(t)), Qm(e, r, n, Ld(e).dataIndex);
			}
		}
	});
}
function wh(e, t) {
	return z(e, function(e) {
		var n = e[0];
		n = gs(n, t.x), n = hs(n, t.x + t.width);
		var r = e[1];
		return r = gs(r, t.y), r = hs(r, t.y + t.height), [n, r];
	});
}
function Th(e, t) {
	var n = gs(e.x, t.x), r = hs(e.x + e.width, t.x + t.width), i = gs(e.y, t.y), a = hs(e.y + e.height, t.y + t.height);
	if (r >= n && a >= i) return {
		x: n,
		y: i,
		width: r - n,
		height: a - i
	};
}
function Eh(e, t, n) {
	var r = L({ rectHover: !0 }, t), i = r.style = { strokeNoScale: !0 };
	if (n = n || {
		x: -1,
		y: -1,
		width: 2,
		height: 2
	}, e) return e.indexOf("image://") === 0 ? (i.image = e.slice(8), be(i, n), new od(r)) : fh(e.replace("path://", ""), r, n, "center");
}
function Dh(e, t, n, r, i) {
	for (var a = 0, o = i[i.length - 1]; a < i.length; a++) {
		var s = i[a];
		if (Oh(e, t, n, r, s[0], s[1], o[0], o[1])) return !0;
		o = s;
	}
}
function Oh(e, t, n, r, i, a, o, s) {
	var c = n - e, l = r - t, u = o - i, d = s - a, f = kh(u, d, c, l);
	if (Ah(f)) return !1;
	var p = e - i, m = t - a, h = kh(p, m, c, l) / f;
	if (h < 0 || h > 1) return !1;
	var g = kh(p, m, u, d) / f;
	return !(g < 0 || g > 1);
}
function kh(e, t, n, r) {
	return e * r - n * t;
}
function Ah(e) {
	return e <= 1e-6 && e >= -1e-6;
}
function jh(e, t, n, r, i) {
	return t == null || (Me(t) ? Qh[0] = Qh[1] = Qh[2] = Qh[3] = t : (Qh[0] = t[0], Qh[1] = t[1], Qh[2] = t[2], Qh[3] = t[3]), r && (Qh[0] = gs(0, Qh[0]), Qh[1] = gs(0, Qh[1]), Qh[2] = gs(0, Qh[2]), Qh[3] = gs(0, Qh[3])), n && (Qh[0] = -Qh[0], Qh[1] = -Qh[1], Qh[2] = -Qh[2], Qh[3] = -Qh[3]), Mh(e, Qh, "x", "width", 3, 1, i && i[0] || 0), Mh(e, Qh, "y", "height", 0, 2, i && i[1] || 0)), e;
}
function Mh(e, t, n, r, i, a, o) {
	var s = t[a] + t[i], c = e[r];
	e[r] += s, o = gs(0, hs(o, c)), e[r] < o ? (e[r] = o, e[n] += t[i] >= 0 ? -t[i] : t[a] >= 0 ? c + t[a] : _s(s) > 1e-8 ? (c - o) * t[i] / s : 0) : e[n] -= t[i];
}
function Nh(e) {
	var t = e.itemTooltipOption, n = e.componentModel, r = e.itemName, i = H(t) ? { formatter: t } : t, a = n.mainType, o = n.componentIndex, s = {
		componentType: a,
		name: r,
		$vars: ["name"]
	};
	s[a + "Index"] = o;
	var c = e.formatterParamsExtra;
	c && R(Oe(c), function(e) {
		Ze(s, e) || (s[e] = c[e], s.$vars.push(e));
	});
	var l = Ld(e.el);
	l.componentMainType = a, l.componentIndex = o, l.tooltipConfig = {
		name: r,
		option: be({
			content: r,
			encodeHTMLContent: !0,
			formatterParams: s
		}, i)
	};
}
function Ph(e, t) {
	var n;
	e.isGroup && (n = t(e)), n || e.traverse(t);
}
function Fh(e, t) {
	if (e) {
		if (B(e)) for (var n = 0; n < e.length; n++) Ph(e[n], t);
		else Ph(e, t);
	}
}
function Ih(e) {
	return !e || _s(e[1]) < $h && _s(e[2]) < $h || _s(e[0]) < $h && _s(e[3]) < $h;
}
function Lh(e, t) {
	return e ? Y.copy(e, t) : t.clone();
}
function Rh(e, t) {
	return t ? Cn(e || xn(), t) : void 0;
}
function zh(e) {
	return {
		z: e.get("z") || 0,
		zlevel: e.get("zlevel") || 0
	};
}
function Bh(e) {
	var t = -1e400, n = 1e400;
	Ph(e, function(e) {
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
function Vh(e, t, n) {
	Hh(e, t, n, -1e400);
}
function Hh(e, t, n, r) {
	if (e.ignoreModelZ) return r;
	var i = e.getTextContent(), a = e.getTextGuideLine();
	if (e.isGroup) for (var o = e.childrenRef(), s = 0; s < o.length; s++) r = gs(Hh(o[s], t, n, r), r);
	else e.z = t, e.zlevel = n, r = gs(e.z2 || 0, r);
	if (i && (i.z = t, i.zlevel = n, isFinite(r) && (i.z2 = r + 2)), a) {
		var c = e.textGuideLineConfig;
		a.z = t, a.zlevel = n, isFinite(r) && (a.z2 = r + (c && c.showAbove ? 1 : -1));
	}
	return r;
}
function Uh(e) {
	return e.animation = { duration: 0 }, e;
}
function Wh(e, t) {
	return t ? Cn(eg.transform, t) : Sn(eg.transform), eg.decomposeTransform(), Ba(e, eg), e;
}
function Gh(e) {
	var t = e.getZr().painter;
	return t.getType() === "canvas" ? t : null;
}
var Kh, qh, Jh, Yh, Xh, Zh, Qh, $h, eg, tg = t((() => {
	jp(), Pt(), $u(), Xa(), sd(), Mo(), Id(), Pp(), Lp(), nm(), am(), fm(), hm(), _d(), ym(), wm(), Dm(), km(), Nm(), Fm(), Zn(), Gm(), kn(), Ym(), pd(), q(), zd(), oh(), X(), Kh = {}, qh = ["x", "y"], Jh = ["width", "height"], Yh = Sp, Xh = Cp, Zh = dd, Qh = [
		0,
		0,
		0,
		0
	], $h = 1e-5, eg = new qa(), eg.transform = xn(), uh("circle", Np), uh("ellipse", Ip), uh("sector", tm), uh("ring", im), uh("polygon", dm), uh("polyline", mm), uh("rect", gd), uh("line", vm), uh("bezierCurve", Cm), uh("arc", Em);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/label/labelStyle.js
function ng(e, t) {
	for (var n = 0; n < Zf.length; n++) {
		var r = Zf[n], i = t[r], a = e.ensureState(r);
		a.style = a.style || {}, a.style.text = i;
	}
	var o = e.currentStates.slice();
	e.clearStates(!0), e.setStyle({ text: t.normal }), e.useStates(o, !0);
}
function rg(e, t, n) {
	var r = e.labelFetcher, i = e.labelDataIndex, a = e.labelDimIndex, o = t.normal, s;
	r && (s = r.getFormattedLabel(i, "normal", null, a, o && o.get("formatter"), n == null ? null : { interpolatedValue: n })), s ?? (s = V(e.defaultText) ? e.defaultText(i, e, n) : e.defaultText);
	for (var c = { normal: s }, l = 0; l < Zf.length; l++) {
		var u = Zf[l], d = t[u];
		c[u] = W(r ? r.getFormattedLabel(i, u, null, a, d && d.get("formatter")) : null, s);
	}
	return c;
}
function ig(e, t, n, r) {
	n = n || pg;
	for (var i = e instanceof Md, a = !1, o = 0; o < Qf.length; o++) {
		var s = t[Qf[o]];
		if (s && s.getShallow("show")) {
			a = !0;
			break;
		}
	}
	var c = i ? e : e.getTextContent();
	if (a) {
		i || (c || (c = new Md(), e.setTextContent(c)), e.stateProxy && (c.stateProxy = e.stateProxy));
		var l = rg(n, t), u = t.normal, d = !!u.getShallow("show"), f = og(u, r && r.normal, n, !1, !i);
		f.text = l.normal, i || e.setTextConfig(sg(u, n, !1));
		for (var o = 0; o < Zf.length; o++) {
			var p = Zf[o], s = t[p];
			if (s) {
				var m = c.ensureState(p), h = !!W(s.getShallow("show"), d);
				if (h !== d && (m.ignore = !h), m.style = og(s, r && r[p], n, !0, !i), m.style.text = l[p], !i) {
					var g = e.ensureState(p);
					g.textConfig = sg(s, n, !0);
				}
			}
		}
		c.silent = !!u.getShallow("silent"), c.style.x != null && (f.x = c.style.x), c.style.y != null && (f.y = c.style.y), c.ignore = !d, c.useStyle(f), c.dirty(), n.enableTextSetter && (_g(c).setLabelText = function(e) {
			var r = rg(n, t, e);
			ng(c, r);
		});
	} else c && (c.ignore = !0);
	e.dirty();
}
function ag(e, t) {
	t = t || "label";
	for (var n = { normal: e.getModel(t) }, r = 0; r < Zf.length; r++) {
		var i = Zf[r];
		n[i] = e.getModel([i, t]);
	}
	return n;
}
function og(e, t, n, r, i) {
	var a = {};
	return cg(a, e, n, r, i), t && L(a, t), a;
}
function sg(e, t, n) {
	t = t || {};
	var r = {}, i, a = e.getShallow("rotate"), o = W(e.getShallow("distance"), n ? null : 5), s = e.getShallow("offset");
	return i = e.getShallow("position") || (n ? null : "inside"), i === "outside" && (i = t.defaultOutsidePosition || "top"), i != null && (r.position = i), s != null && (r.offset = s), a != null && (a *= Math.PI / 180, r.rotation = a), o != null && (r.distance = o), r.outsideFill = e.get("color") === "inherit" ? t.inheritColor || null : "auto", t.autoOverflowArea != null && (r.autoOverflowArea = t.autoOverflowArea), t.layoutRect != null && (r.layoutRect = t.layoutRect), r;
}
function cg(e, t, n, r, i) {
	n = n || pg;
	var a = t.ecModel, o = a && a.option.textStyle, s = lg(t), c;
	if (s) {
		c = {};
		var l = "richInheritPlainLabel", u = W(t.get(l), a ? a.get(l) : void 0);
		for (var d in s) if (s.hasOwnProperty(d)) {
			var f = t.getModel(["rich", d]);
			ug(c[d] = {}, f, o, t, u, n, r, i, !1, !0);
		}
	}
	c && (e.rich = c);
	var p = t.get("overflow");
	p && (e.overflow = p);
	var m = t.get("lineOverflow");
	m && (e.lineOverflow = m);
	var h = e, g = t.get("minMargin");
	if (g != null) g = Me(g) ? g / 2 : 0, h.margin = [
		g,
		g,
		g,
		g
	], h.__marginType = vg.minMargin;
	else {
		var _ = t.get("textMargin");
		_ != null && (h.margin = He(_), h.__marginType = vg.textMargin);
	}
	ug(e, t, o, null, null, n, r, i, !0, !1);
}
function lg(e) {
	for (var t; e && e !== e.ecModel;) {
		var n = (e.option || pg).rich;
		if (n) {
			t = t || {};
			for (var r = Oe(n), i = 0; i < r.length; i++) {
				var a = r[i];
				t[a] = 1;
			}
		}
		e = e.parentModel;
	}
	return t;
}
function ug(e, t, n, r, i, a, o, s, c, l) {
	n = !o && n || pg;
	var u = a && a.inheritColor, d = t.getShallow("color"), f = t.getShallow("textBorderColor"), p = W(t.getShallow("opacity"), n.opacity);
	(d === "inherit" || d === "auto") && (d = u || null), (f === "inherit" || f === "auto") && (f = u || null), s || (d = d || n.color, f = f || n.textBorderColor), d != null && (e.fill = d), f != null && (e.stroke = f);
	var m = W(t.getShallow("textBorderWidth"), n.textBorderWidth);
	m != null && (e.lineWidth = m);
	var h = W(t.getShallow("textBorderType"), n.textBorderType);
	h != null && (e.lineDash = h);
	var g = W(t.getShallow("textBorderDashOffset"), n.textBorderDashOffset);
	g != null && (e.lineDashOffset = g), !o && p == null && !l && (p = a && a.defaultOpacity), p != null && (e.opacity = p), !o && !s && e.fill == null && a.inheritColor && (e.fill = a.inheritColor);
	for (var _ = 0; _ < mg.length; _++) {
		var v = mg[_], y = i !== !1 && r ? Be(t.getShallow(v), r.getShallow(v), n[v]) : W(t.getShallow(v), n[v]);
		y != null && (e[v] = y);
	}
	for (var _ = 0; _ < hg.length; _++) {
		var v = hg[_], y = t.getShallow(v);
		y != null && (e[v] = y);
	}
	if (e.verticalAlign == null) {
		var b = t.getShallow("baseline");
		b != null && (e.verticalAlign = b);
	}
	if (!c || !a.disableBox) {
		for (var _ = 0; _ < gg.length; _++) {
			var v = gg[_], y = t.getShallow(v);
			y != null && (e[v] = y);
		}
		var x = t.getShallow("borderType");
		x != null && (e.borderDash = x), (e.backgroundColor === "auto" || e.backgroundColor === "inherit") && u && (e.backgroundColor = u), (e.borderColor === "auto" || e.borderColor === "inherit") && u && (e.borderColor = u);
	}
}
function dg(e, t) {
	var n = t && t.getModel("textStyle");
	return We([
		e.fontStyle || n && n.getShallow("fontStyle") || "",
		e.fontWeight || n && n.getShallow("fontWeight") || "",
		(e.fontSize || n && n.getShallow("fontSize") || 12) + "px",
		e.fontFamily || n && n.getShallow("fontFamily") || "sans-serif"
	].join(" "));
}
function fg(e, t, n, r) {
	if (e) {
		var i = _g(e);
		i.prevValue = i.value, i.value = n;
		var a = t.normal;
		i.valueAnimation = a.get("valueAnimation"), i.valueAnimation && (i.precision = a.get("precision"), i.defaultInterpolatedText = r, i.statesModels = t);
	}
}
var pg, mg, hg, gg, _g, vg, yg = t((() => {
	Id(), q(), sp(), Z(), pg = {}, mg = [
		"fontStyle",
		"fontWeight",
		"fontSize",
		"fontFamily",
		"textShadowColor",
		"textShadowBlur",
		"textShadowOffsetX",
		"textShadowOffsetY"
	], hg = [
		"align",
		"lineHeight",
		"width",
		"height",
		"tag",
		"verticalAlign",
		"ellipsis"
	], gg = [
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
	], _g = nc(), vg = {
		minMargin: 1,
		textMargin: 2
	};
})), bg, xg, Sg, Cg, wg = t((() => {
	yg(), Id(), bg = ["textStyle", "color"], xg = [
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
	], Sg = new Md(), Cg = function() {
		function e() {}
		return e.prototype.getTextColor = function(e) {
			var t = this.ecModel;
			return this.getShallow("color") || (!e && t ? t.get(bg) : null);
		}, e.prototype.getFont = function() {
			return dg({
				fontStyle: this.getShallow("fontStyle"),
				fontWeight: this.getShallow("fontWeight"),
				fontSize: this.getShallow("fontSize"),
				fontFamily: this.getShallow("fontFamily")
			}, this.ecModel);
		}, e.prototype.getTextRect = function(e) {
			for (var t = {
				text: e,
				verticalAlign: this.getShallow("verticalAlign") || this.getShallow("baseline")
			}, n = 0; n < xg.length; n++) t[xg[n]] = this.getShallow(xg[n]);
			return Sg.useStyle(t), Sg.update(), Sg.getBoundingRect();
		}, e;
	}();
})), Tg, Eg, Dg, Og = t((() => {
	Zc(), Tg = [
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
	], Eg = Xc(Tg), Dg = function() {
		function e() {}
		return e.prototype.getLineStyle = function(e) {
			return Eg(this, e);
		}, e;
	}();
})), kg, Ag, jg, Mg = t((() => {
	Zc(), kg = [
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
	], Ag = Xc(kg), jg = function() {
		function e() {}
		return e.prototype.getItemStyle = function(e, t) {
			return Ag(this, e, t);
		}, e;
	}();
})), Ng, Pg = t((() => {
	ce(), Yc(), tl(), wg(), Og(), Mg(), q(), Ng = function() {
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
			for (var r = 0; r < e.length && !(e[r] && (n = n && typeof n == "object" ? n[e[r]] : null, n == null)); r++);
			return n == null && t && (n = t._doGet(this.resolveParentPath(e), t.parentModel)), n;
		}, e;
	}(), Rc(Ng), Vc(Ng), Ce(Ng, Dg), Ce(Ng, jg), Ce(Ng, el), Ce(Ng, Cg);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/component.js
function Fg(e) {
	return [e || "", zg++].join("_");
}
function Ig(e) {
	var t = {};
	e.registerSubTypeDefaulter = function(e, n) {
		var r = Fc(e);
		t[r.main] = n;
	}, e.determineSubType = function(n, r) {
		var i = r.type;
		if (!i) {
			var a = Fc(n).main;
			e.hasSubTypes(n) && t[a] && (i = t[a](r));
		}
		return i;
	};
}
function Lg(e, t) {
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
		var n = {}, a = [];
		return R(e, function(o) {
			var s = r(n, o), c = i(s.originalDeps = t(o), e);
			s.entryCount = c.length, s.entryCount === 0 && a.push(o), R(c, function(e) {
				xe(s.predecessor, e) < 0 && s.predecessor.push(e);
				var t = r(n, e);
				xe(t.successor, e) < 0 && t.successor.push(o);
			});
		}), {
			graph: n,
			noEntryList: a
		};
	}
	function r(e, t) {
		return e[t] || (e[t] = {
			predecessor: [],
			successor: []
		}), e[t];
	}
	function i(e, t) {
		var n = [];
		return R(e, function(e) {
			xe(t, e) >= 0 && n.push(e);
		}), n;
	}
}
function Rg(e, t) {
	return ve(ve({}, e, !0), t, !0);
}
var zg, Bg = t((() => {
	q(), Yc(), zg = Math.round(Math.random() * 10);
})), Vg, Hg = t((() => {
	Vg = {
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
})), Ug, Wg = t((() => {
	Ug = {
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
function Gg(e, t) {
	e = e.toUpperCase(), $g[e] = new Ng(t), Qg[e] = t;
}
function Kg(e) {
	if (H(e)) {
		var t = Qg[e.toUpperCase()] || {};
		return e === Yg || e === Xg ? I(t) : ve(I(t), I(Qg[Zg]), !1);
	}
	return ve(I(e), I(Qg[Zg]), !1);
}
function qg(e) {
	return $g[e];
}
function Jg() {
	return $g[Zg];
}
var Yg, Xg, Zg, Qg, $g, e_, t_ = t((() => {
	Pg(), ce(), Hg(), Wg(), q(), Yg = "ZH", Xg = "EN", Zg = Xg, Qg = {}, $g = {}, e_ = N.domSupported ? function() {
		return (document.documentElement.lang || navigator.language || navigator.browserLanguage || Zg).toUpperCase().indexOf(Yg) > -1 ? Yg : Zg;
	}() : Zg, Gg(Xg, Vg), Gg(Yg, Ug);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/scale/break.js
function n_() {
	return o_;
}
function r_(e, t) {
	var n = n_(), r = t.breakOption, i = t.breakParsed;
	return !i && n && (i = n.parseAxisBreakOption(r, e)), i;
}
function i_(e) {
	var t = e.brk;
	return t ? t.breaks : [];
}
function a_(e) {
	var t = e.brk;
	return t ? t.hasBreaks() : !1;
}
var o_, s_ = t((() => {
	o_ = null;
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/time.js
function c_(e) {
	return !H(e) && !V(e) ? l_(e) : e;
}
function l_(e) {
	e = e || {};
	var t = {}, n = !0;
	return R(H_, function(t) {
		n && (n = e[t] == null);
	}), R(H_, function(r, i) {
		var a = e[r];
		t[r] = {};
		for (var o = null, s = i; s >= 0; s--) {
			var c = H_[s], l = U(a) && !B(a) ? a[c] : a, u = void 0;
			B(l) ? (u = l.slice(), o = u[0] || "") : H(l) ? (o = l, u = [o]) : (o == null ? o = R_[r] : L_[c].test(o) || (o = t[c][c][0] + " " + o), u = [o], n && (u[1] = "{primary|" + o + "}")), t[r][c] = u;
		}
	}), t;
}
function u_(e, t) {
	return e += "", "0000".substr(0, t - e.length) + e;
}
function d_(e) {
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
function f_(e) {
	return e === d_(e);
}
function p_(e) {
	switch (e) {
		case "year":
		case "month": return "day";
		case "millisecond": return "millisecond";
		default: return "second";
	}
}
function m_(e, t, n, r) {
	var i = rs(e), a = i[v_(n)](), o = i[y_(n)]() + 1, s = Math.floor((o - 1) / 3) + 1, c = i[b_(n)](), l = i["get" + (n ? "UTC" : "") + "Day"](), u = i[x_(n)](), d = (u - 1) % 12 + 1, f = i[S_(n)](), p = i[C_(n)](), m = i[w_(n)](), h = u >= 12 ? "pm" : "am", g = h.toUpperCase(), _ = (r instanceof Ng ? r : qg(r || e_) || Jg()).getModel("time"), v = _.get("month"), y = _.get("monthAbbr"), b = _.get("dayOfWeek"), x = _.get("dayOfWeekAbbr");
	return (t || "").replace(/{a}/g, h + "").replace(/{A}/g, g + "").replace(/{yyyy}/g, a + "").replace(/{yy}/g, u_(a % 100 + "", 2)).replace(/{Q}/g, s + "").replace(/{MMMM}/g, v[o - 1]).replace(/{MMM}/g, y[o - 1]).replace(/{MM}/g, u_(o, 2)).replace(/{M}/g, o + "").replace(/{dd}/g, u_(c, 2)).replace(/{d}/g, c + "").replace(/{eeee}/g, b[l]).replace(/{ee}/g, x[l]).replace(/{e}/g, l + "").replace(/{HH}/g, u_(u, 2)).replace(/{H}/g, u + "").replace(/{hh}/g, u_(d + "", 2)).replace(/{h}/g, d + "").replace(/{mm}/g, u_(f, 2)).replace(/{m}/g, f + "").replace(/{ss}/g, u_(p, 2)).replace(/{s}/g, p + "").replace(/{SSS}/g, u_(m, 3)).replace(/{S}/g, m + "");
}
function h_(e, t, n, r, i) {
	var a = null;
	if (H(n)) a = n;
	else if (V(n)) {
		var o = {
			time: e.time,
			level: e.time ? e.time.level : 0
		}, s = n_();
		s && s.makeAxisLabelFormatterParamBreak(o, e.break), a = n(e.value, t, o);
	} else {
		var c = e.time;
		if (c) {
			var l = n[c.lowerTimeUnit][c.upperTimeUnit];
			a = l[Math.min(c.level, l.length - 1)] || "";
		} else {
			var u = g_(e.value, i);
			a = n[u][u][0];
		}
	}
	return m_(new Date(e.value), a, i, r);
}
function g_(e, t) {
	var n = rs(e), r = n[y_(t)]() + 1, i = n[b_(t)](), a = n[x_(t)](), o = n[S_(t)](), s = n[C_(t)](), c = n[w_(t)]() === 0, l = c && s === 0, u = l && o === 0, d = u && a === 0, f = d && i === 1;
	return f && r === 1 ? "year" : f ? "month" : d ? "day" : u ? "hour" : l ? "minute" : c ? "second" : "millisecond";
}
function __(e, t, n) {
	switch (t) {
		case "year": e[E_(n)](0);
		case "month": e[D_(n)](1);
		case "day": e[O_(n)](0);
		case "hour": e[k_(n)](0);
		case "minute": e[A_(n)](0);
		case "second": e[j_(n)](0);
	}
	return e;
}
function v_(e) {
	return e ? "getUTCFullYear" : "getFullYear";
}
function y_(e) {
	return e ? "getUTCMonth" : "getMonth";
}
function b_(e) {
	return e ? "getUTCDate" : "getDate";
}
function x_(e) {
	return e ? "getUTCHours" : "getHours";
}
function S_(e) {
	return e ? "getUTCMinutes" : "getMinutes";
}
function C_(e) {
	return e ? "getUTCSeconds" : "getSeconds";
}
function w_(e) {
	return e ? "getUTCMilliseconds" : "getMilliseconds";
}
function T_(e) {
	return e ? "setUTCFullYear" : "setFullYear";
}
function E_(e) {
	return e ? "setUTCMonth" : "setMonth";
}
function D_(e) {
	return e ? "setUTCDate" : "setDate";
}
function O_(e) {
	return e ? "setUTCHours" : "setHours";
}
function k_(e) {
	return e ? "setUTCMinutes" : "setMinutes";
}
function A_(e) {
	return e ? "setUTCSeconds" : "setSeconds";
}
function j_(e) {
	return e ? "setUTCMilliseconds" : "setMilliseconds";
}
var M_, N_, P_, F_, I_, L_, R_, z_, B_, V_, H_, U_, W_ = t((() => {
	q(), X(), t_(), Pg(), s_(), M_ = 1e3, N_ = M_ * 60, P_ = N_ * 60, F_ = P_ * 24, I_ = F_ * 365, L_ = {
		year: /({yyyy}|{yy})/,
		month: /({MMMM}|{MMM}|{MM}|{M})/,
		day: /({dd}|{d})/,
		hour: /({HH}|{H}|{hh}|{h})/,
		minute: /({mm}|{m})/,
		second: /({ss}|{s})/,
		millisecond: /({SSS}|{S})/
	}, R_ = {
		year: "{yyyy}",
		month: "{MMM}",
		day: "{d}",
		hour: "{HH}:{mm}",
		minute: "{HH}:{mm}",
		second: "{HH}:{mm}:{ss}",
		millisecond: "{HH}:{mm}:{ss} {SSS}"
	}, z_ = "{yyyy}-{MM}-{dd} {HH}:{mm}:{ss} {SSS}", B_ = "{yyyy}-{MM}-{dd}", V_ = {
		year: "{yyyy}",
		month: "{yyyy}-{MM}",
		day: B_,
		hour: B_ + " " + R_.hour,
		minute: B_ + " " + R_.minute,
		second: B_ + " " + R_.second,
		millisecond: z_
	}, H_ = [
		"year",
		"month",
		"day",
		"hour",
		"minute",
		"second",
		"millisecond"
	], U_ = [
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
function G_(e) {
	if (!cs(e)) return H(e) ? e : "-";
	var t = (e + "").split(".");
	return t[0].replace(/(\d{1,3})(?=(?:\d{3})+(?!\d))/g, "$1,") + (t.length > 1 ? "." + t[1] : "");
}
function K_(e, t) {
	return e = (e || "").toLowerCase().replace(/-(.)/g, function(e, t) {
		return t.toUpperCase();
	}), t && e && (e = e.charAt(0).toUpperCase() + e.slice(1)), e;
}
function q_(e, t, n) {
	var r = "{yyyy}-{MM}-{dd} {HH}:{mm}:{ss}";
	function i(e) {
		return e && We(e) ? e : "-";
	}
	function a(e) {
		return fs(e);
	}
	var o = t === "time", s = e instanceof Date;
	if (o || s) {
		var c = o ? rs(e) : e;
		if (!isNaN(+c)) return m_(c, r, n);
		if (s) return "-";
	}
	if (t === "ordinal") return je(e) ? i(e) : Me(e) && a(e) ? e + "" : "-";
	var l = ss(e);
	return a(l) ? G_(l) : je(e) ? i(e) : typeof e == "boolean" ? e + "" : "-";
}
function J_(e, t, n) {
	B(t) || (t = [t]);
	var r = t.length;
	if (!r) return "";
	for (var i = t[0].$vars || [], a = 0; a < i.length; a++) {
		var o = $_[a];
		e = e.replace(e1(o), e1(o, 0));
	}
	for (var s = 0; s < r; s++) for (var c = 0; c < i.length; c++) {
		var l = t[s][i[c]];
		e = e.replace(e1($_[c], s), n ? Xt(l) : l);
	}
	return e;
}
function Y_(e, t) {
	var n = H(e) ? {
		color: e,
		extraCssText: t
	} : e || {}, r = n.color, i = n.type;
	t = n.extraCssText;
	var a = n.renderMode || "html";
	return r ? a === "html" ? i === "subItem" ? "<span style=\"display:inline-block;vertical-align:middle;margin-right:8px;margin-left:3px;border-radius:4px;width:4px;height:4px;background-color:" + Xt(r) + ";" + (t || "") + "\"></span>" : "<span style=\"display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:" + Xt(r) + ";" + (t || "") + "\"></span>" : {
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
function X_(e, t) {
	return t = t || "transparent", H(e) ? e : U(e) && e.colorStops && (e.colorStops[0] || {}).color || t;
}
function Z_(e, t) {
	if (t === "_blank" || t === "blank") {
		var n = window.open();
		n.opener = null, n.location.href = e;
	} else window.open(e, t);
}
var Q_, $_, e1, t1 = t((() => {
	q(), tn(), X(), W_(), Al(), tg(), Q_ = He, $_ = [
		"a",
		"b",
		"c",
		"d",
		"e",
		"f",
		"g"
	], e1 = function(e, t) {
		return "{" + e + (t ?? "") + "}";
	};
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/core/CoordinateSystem.js
function n1(e) {
	return !!s1[e];
}
function r1(e) {
	u1.set(e.fullType, { getCoord2: void 0 }).getCoord2 = e.getCoord2;
}
function i1(e) {
	var t = e.getShallow("coord", !0), n = 1;
	if (t == null) {
		var r = u1.get(e.type);
		r && r.getCoord2 && (n = 2, t = r.getCoord2(e));
	}
	return {
		coord: t,
		from: n
	};
}
function a1(e, t) {
	var n = e.getShallow("coordinateSystem"), r = e.getShallow("coordinateSystemUsage", !0), i = 0;
	if (n) {
		var a = e.mainType === "series";
		r ?? (r = a ? "data" : "box"), r === "data" ? (i = 1, a || (i = 0)) : r === "box" && (i = 2, !a && !n1(n) && (i = 0));
	}
	return {
		coordSysType: n,
		kind: i
	};
}
function o1(e) {
	var t = e.targetModel, n = e.coordSysType, r = e.coordSysProvider, i = e.isDefaultDataCoordSys;
	e.allowNotFound;
	var a = a1(t, !0), o = a.kind, s = a.coordSysType;
	if (i && o !== 1 && (o = 1, s = n), o === 0 || s !== n) return 0;
	var c = r(n, t);
	return c ? (o === 1 ? t.coordinateSystem = c : t.boxCoordinateSystem = c, o) : 0;
}
var s1, c1, l1, u1, d1 = t((() => {
	q(), s1 = {}, c1 = {}, l1 = function() {
		function e() {
			this._normalMasterList = [], this._nonSeriesBoxMasterList = [];
		}
		return e.prototype.create = function(e, t) {
			this._nonSeriesBoxMasterList = n(s1, !0), this._normalMasterList = n(c1, !1);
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
			e === "matrix" || e === "calendar" ? s1[e] = t : c1[e] = t;
		}, e.get = function(e) {
			return c1[e] || s1[e];
		}, e;
	}(), u1 = G();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/layout.js
function f1(e, t, n, r, i) {
	var a = 0, o = 0;
	r ?? (r = 1e400), i ?? (i = 1e400);
	var s = 0;
	t.eachChild(function(c, l) {
		var u = c.getBoundingRect(), d = t.childAt(l + 1), f = d && d.getBoundingRect(), p, m;
		if (e === "horizontal") {
			var h = u.width + (f ? -f.x + u.x : 0);
			p = a + h, p > r || c.newline ? (a = 0, p = h, o += s + n, s = u.height) : s = Math.max(s, u.height);
		} else {
			var g = u.height + (f ? -f.y + u.y : 0);
			m = o + g, m > i || c.newline ? (a += s + n, o = 0, m = g, s = u.width) : s = Math.max(s, u.width);
		}
		c.newline || (c.x = a, c.y = o, c.markRedraw(), e === "horizontal" ? a = p + n : o = m + n);
	});
}
function p1(e, t) {
	return {
		left: e.getShallow("left", t),
		top: e.getShallow("top", t),
		right: e.getShallow("right", t),
		bottom: e.getShallow("bottom", t),
		width: e.getShallow("width", t),
		height: e.getShallow("height", t)
	};
}
function m1(e, t) {
	var n = _1(e, t, { enableLayoutOnlyByCenter: !0 }), r = e.getBoxLayoutParams(), i, a;
	if (n.type === E1.point) a = n.refPoint, i = g1(r, {
		width: t.getWidth(),
		height: t.getHeight()
	});
	else {
		var o = e.get("center"), s = B(o) ? o : [o, o];
		i = g1(r, n.refContainer), a = n.boxCoordFrom === 2 ? n.refPoint : [Es(s[0], i.width) + i.x, Es(s[1], i.height) + i.y];
	}
	return {
		viewRect: i,
		center: a
	};
}
function h1(e, t) {
	var n = m1(e, t), r = n.viewRect, i = n.center, a = e.get("radius");
	B(a) || (a = [0, a]);
	var o = Es(r.width, t.getWidth()), s = Es(r.height, t.getHeight()), c = Math.min(o, s), l = Es(a[0], c / 2), u = Es(a[1], c / 2);
	return {
		cx: i[0],
		cy: i[1],
		r0: l,
		r: u,
		viewRect: r
	};
}
function g1(e, t, n) {
	n = Q_(n || 0);
	var r = t.width, i = t.height, a = Es(e.left, r), o = Es(e.top, i), s = Es(e.right, r), c = Es(e.bottom, i), l = Es(e.width, r), u = Es(e.height, i), d = n[2] + n[0], f = n[1] + n[3], p = e.aspect;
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
function _1(e, t, n) {
	var r, i, a, o = e.boxCoordinateSystem, s;
	if (o) {
		var c = i1(e), l = c.coord, u = c.from;
		if (o.dataToLayout) {
			a = E1.rect, s = u;
			var d = o.dataToLayout(l);
			r = d.contentRect || d.rect;
		} else n && n.enableLayoutOnlyByCenter && o.dataToPoint && (a = E1.point, s = u, i = o.dataToPoint(l));
	}
	return a ?? (a = E1.rect), a === E1.rect && (r || (r = {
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
function v1(e) {
	var t = e.layoutMode || e.constructor.layoutMode;
	return U(t) ? t : t ? { type: t } : null;
}
function y1(e, t, n) {
	var r = n && n.ignoreSize;
	!B(r) && (r = [r, r]);
	var i = o(w1[0], 0), a = o(w1[1], 1);
	c(w1[0], e, i), c(w1[1], e, a);
	function o(n, i) {
		var a = {}, o = 0, c = {}, l = 0, u = 2;
		if (S1(n, function(t) {
			c[t] = e[t];
		}), S1(n, function(e) {
			Ze(t, e) && (a[e] = c[e] = t[e]), s(a, e) && o++, s(c, e) && l++;
		}), r[i]) return s(t, n[1]) ? c[n[2]] = null : s(t, n[2]) && (c[n[1]] = null), c;
		if (l === u || !o) return c;
		if (o >= u) return a;
		for (var d = 0; d < n.length; d++) {
			var f = n[d];
			if (!Ze(a, f) && Ze(e, f)) {
				a[f] = e[f];
				break;
			}
		}
		return a;
	}
	function s(e, t) {
		return e[t] != null && e[t] !== "auto";
	}
	function c(e, t, n) {
		S1(e, function(e) {
			t[e] = n[e];
		});
	}
}
function b1(e) {
	return x1({}, e);
}
function x1(e, t) {
	return t && e && S1(C1, function(n) {
		Ze(t, n) && (e[n] = t[n]);
	}), e;
}
var S1, C1, w1, T1, E1, D1 = t((() => {
	q(), Zn(), X(), t1(), d1(), S1 = R, C1 = [
		"left",
		"right",
		"top",
		"bottom",
		"width",
		"height"
	], w1 = [[
		"width",
		"left",
		"right"
	], [
		"height",
		"top",
		"bottom"
	]], T1 = f1, Ae(f1, "vertical"), Ae(f1, "horizontal"), E1 = {
		rect: 1,
		point: 2
	};
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/model/Component.js
function O1(e) {
	var t = [];
	return R(A1.getClassesByMainType(e), function(e) {
		t = t.concat(e.dependencies || e.prototype.dependencies || []);
	}), t = z(t, function(e) {
		return Fc(e).main;
	}), e !== "dataset" && xe(t, "dataset") <= 0 && t.unshift("dataset"), t;
}
var k1, A1, j1 = t((() => {
	M(), q(), Pg(), Bg(), Yc(), Z(), D1(), k1 = nc(), A1 = function(e) {
		j(t, e);
		function t(t, n, r) {
			var i = e.call(this, t, n, r) || this;
			return i.uid = Fg("ec_cpt_model"), i;
		}
		return t.prototype.init = function(e, t, n) {
			this.mergeDefaultAndTheme(e, n);
		}, t.prototype.mergeDefaultAndTheme = function(e, t) {
			var n = v1(this), r = n ? b1(e) : {};
			ve(e, t.getTheme().get(this.mainType)), ve(e, this.getDefaultOption()), n && y1(e, r, n);
		}, t.prototype.mergeOption = function(e, t) {
			ve(this.option, e, !0);
			var n = v1(this);
			n && y1(this.option, e, n);
		}, t.prototype.optionUpdated = function(e, t) {}, t.prototype.getDefaultOption = function() {
			var e = this.constructor;
			if (!Lc(e)) return e.defaultOption;
			var t = k1(this);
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
			return ac(this.ecModel, e, {
				index: this.get(n, !0),
				id: this.get(r, !0)
			}, t);
		}, t.prototype.getBoxLayoutParams = function() {
			return p1(this, !1);
		}, t.prototype.getZLevelKey = function() {
			return "";
		}, t.prototype.setZLevel = function(e) {
			this.option.zlevel = e;
		}, t.protoInitialize = function() {
			var e = t.prototype;
			e.type = "component", e.id = "", e.name = "", e.mainType = "", e.subType = "", e.componentIndex = 0;
		}(), t;
	}(Ng), Bc(A1, Ng), Wc(A1), Ig(A1), Lg(A1, O1);
})), Q, M1, N1, P1, F1 = t((() => {
	for (N1 in q(), Fi(), Q = {
		color: {},
		darkColor: {},
		size: {}
	}, M1 = Q.color = {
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
	}, L(M1, {
		primary: M1.neutral80,
		secondary: M1.neutral70,
		tertiary: M1.neutral60,
		quaternary: M1.neutral50,
		disabled: M1.neutral20,
		border: M1.neutral30,
		borderTint: M1.neutral20,
		borderShade: M1.neutral40,
		background: M1.neutral05,
		backgroundTint: "rgba(234,237,245,0.5)",
		backgroundTransparent: "rgba(255,255,255,0)",
		backgroundShade: M1.neutral10,
		shadow: "rgba(0,0,0,0.2)",
		shadowTint: "rgba(129,130,136,0.2)",
		axisLine: M1.neutral70,
		axisLineTint: M1.neutral40,
		axisTick: M1.neutral70,
		axisTickMinor: M1.neutral60,
		axisLabel: M1.neutral70,
		axisSplitLine: M1.neutral15,
		axisMinorSplitLine: M1.neutral05
	}), M1) M1.hasOwnProperty(N1) && (P1 = M1[N1], N1 === "theme" ? Q.darkColor.theme = M1.theme.slice() : N1 === "highlight" ? Q.darkColor.highlight = "rgba(255,231,130,0.4)" : N1.indexOf("accent") === 0 ? Q.darkColor[N1] = Di(P1, null, function(e) {
		return e * .5;
	}, function(e) {
		return Math.min(1, 1.3 - e);
	}) : Q.darkColor[N1] = Di(P1, null, function(e) {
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
})), I1, L1, R1, z1, B1, V1 = t((() => {
	Fi(), F1(), I1 = "", typeof navigator < "u" && (I1 = navigator.platform || ""), L1 = "rgba(0, 0, 0, 0.2)", R1 = Q.color.theme[0], z1 = Di(R1, null, null, .9), B1 = {
		darkMode: "auto",
		colorBy: "series",
		color: Q.color.theme,
		gradientColor: [z1, R1],
		aria: { decal: { decals: [
			{
				color: L1,
				dashArrayX: [1, 0],
				dashArrayY: [2, 5],
				symbolSize: 1,
				rotation: Math.PI / 6
			},
			{
				color: L1,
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
				color: L1,
				dashArrayX: [1, 0],
				dashArrayY: [4, 3],
				rotation: -Math.PI / 4
			},
			{
				color: L1,
				dashArrayX: [[6, 6], [
					0,
					6,
					6,
					0
				]],
				dashArrayY: [6, 0]
			},
			{
				color: L1,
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
				color: L1,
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
			fontFamily: I1.match(/^Win/) ? "Microsoft YaHei" : "sans-serif",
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
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/helper/sourceHelper.js
function H1(e) {
	X1(e).datasetMap = G();
}
function U1(e, t, n) {
	var r = {}, i = G1(t);
	if (!i || !e) return r;
	var a = [], o = [], s = X1(t.ecModel).datasetMap, c = i.uid + "_" + n.seriesLayoutBy, l, u;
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
function W1(e, t, n) {
	var r = {};
	if (!G1(e)) return r;
	var i = t.sourceFormat, a = t.dimensionsDefine, o;
	(i === "objectRows" || i === "keyedColumns") && R(a, function(e, t) {
		(U(e) ? e.name : e) === "name" && (o = t);
	});
	var s = function() {
		for (var e = {}, r = {}, s = [], c = 0, l = Math.min(5, n); c < l; c++) {
			var u = J1(t.data, i, t.seriesLayoutBy, a, t.startIndex, c);
			s.push(u);
			var d = u === Y1.Not;
			if (d && e.v == null && c !== o && (e.v = c), (e.n == null || e.n === e.v || !d && s[e.n] === Y1.Not) && (e.n = c), f(e) && s[e.n] !== Y1.Not) return e;
			d || (u === Y1.Might && r.v == null && c !== o && (r.v = c), (r.n == null || r.n === r.v) && (r.n = c));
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
function G1(e) {
	if (!e.get("data", !0)) return ac(e.ecModel, "dataset", {
		index: e.get("datasetIndex", !0),
		id: e.get("datasetId", !0)
	}, Mc).models[0];
}
function K1(e) {
	return !e.get("transform", !0) && !e.get("fromTransformResult", !0) ? [] : ac(e.ecModel, "dataset", {
		index: e.get("fromDatasetIndex", !0),
		id: e.get("fromDatasetId", !0)
	}, Mc).models;
}
function q1(e, t) {
	return J1(e.data, e.sourceFormat, e.seriesLayoutBy, e.dimensionsDefine, e.startIndex, t);
}
function J1(e, t, n, r, i, a) {
	var o, s = 5;
	if (Pe(e)) return Y1.Not;
	var c, l;
	if (r) {
		var u = r[a];
		U(u) ? (c = u.name, l = u.type) : H(u) && (c = u);
	}
	if (l != null) return l === "ordinal" ? Y1.Must : Y1.Not;
	if (t === "arrayRows") {
		var d = e;
		if (n === "row") {
			for (var f = d[a], p = 0; p < (f || []).length && p < s; p++) if ((o = b(f[i + p])) != null) return o;
		} else for (var p = 0; p < d.length && p < s; p++) {
			var m = d[i + p];
			if (m && (o = b(m[a])) != null) return o;
		}
	} else if (t === "objectRows") {
		var h = e;
		if (!c) return Y1.Not;
		for (var p = 0; p < h.length && p < s; p++) {
			var g = h[p];
			if (g && (o = b(g[c])) != null) return o;
		}
	} else if (t === "keyedColumns") {
		var _ = e;
		if (!c) return Y1.Not;
		var f = _[c];
		if (!f || Pe(f)) return Y1.Not;
		for (var p = 0; p < f.length && p < s; p++) if ((o = b(f[p])) != null) return o;
	} else if (t === "original") for (var v = e, p = 0; p < v.length && p < s; p++) {
		var g = v[p], y = zs(g);
		if (!B(y)) return Y1.Not;
		if ((o = b(y[a])) != null) return o;
	}
	function b(e) {
		var t = H(e);
		if (e != null && isFinite(Number(e)) && e !== "") return t ? Y1.Might : Y1.Not;
		if (t && e !== "-") return Y1.Must;
	}
	return Y1.Not;
}
var Y1, X1, Z1 = t((() => {
	Z(), q(), Jd(), Y1 = {
		Must: 1,
		Might: 2,
		Not: 3
	}, X1 = nc();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/model/internalComponentCreator.js
function Q1(e, t, n) {
	var r = $1.get(t);
	if (!r) return n;
	var i = r(e);
	return i ? n.concat(i) : n;
}
var $1, e0 = t((() => {
	q(), $1 = G();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/model/mixin/palette.js
function t0(e, t, n, r) {
	return r0(e, o0, Ls(e.get([
		"aria",
		"decal",
		"decals"
	])), null, t, n, r);
}
function n0(e, t) {
	for (var n = e.length, r = 0; r < n; r++) if (e[r].length > t) return e[r];
	return e[n - 1];
}
function r0(e, t, n, r, i, a, o) {
	a = a || e;
	var s = t(a), c = s.paletteIdx || 0, l = s.paletteNameMap = s.paletteNameMap || {};
	if (l.hasOwnProperty(i)) return l[i];
	var u = o == null || !r ? n : n0(r, o);
	if (u = u || n, u && u.length) {
		var d = u[c];
		return i && (l[i] = d), s.paletteIdx = (c + 1) % u.length, d;
	}
}
function i0(e, t) {
	t(e).paletteIdx = 0, t(e).paletteNameMap = {};
}
var a0, o0, s0, c0 = t((() => {
	Z(), a0 = nc(), o0 = nc(), s0 = function() {
		function e() {}
		return e.prototype.getColorFromPalette = function(e, t, n) {
			var r = Ls(this.get("color", !0)), i = this.get("colorLayer", !0);
			return r0(this, a0, r, i, e, t, n);
		}, e.prototype.clearColorPalette = function() {
			i0(this, a0);
		}, e;
	}();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/model/Global.js
function l0(e, t) {
	if (t) {
		var n = t.seriesIndex, r = t.seriesId, i = t.seriesName;
		return n != null && e.componentIndex !== n || r != null && e.id !== r || i != null && e.name !== i;
	}
}
function u0(e, t) {
	var n = e.color && !e.colorLayer;
	R(t, function(t, r) {
		r === "colorLayer" && n || r === "color" && e.color || A1.hasClass(r) || (typeof t == "object" ? e[r] = e[r] ? ve(e[r], t, !1) : I(t) : e[r] ?? (e[r] = t));
	});
}
function d0(e, t, n) {
	if (B(t)) {
		var r = G();
		return R(t, function(e) {
			e != null && Xs(e, null) != null && r.set(e, !0);
		}), Ee(n, function(t) {
			return t && r.get(t[e]);
		});
	}
	var i = Xs(t, null);
	return Ee(n, function(t) {
		return t && i != null && t[e] === i;
	});
}
function f0(e, t) {
	return t.hasOwnProperty("subType") ? Ee(e, function(e) {
		return e && e.subType === t.subType;
	}) : e;
}
function p0(e) {
	var t = G();
	return e && R(Ls(e.replaceMerge), function(e) {
		t.set(e, !0);
	}), { replaceMergeMainTypeMap: t };
}
var m0, h0, g0, _0, v0, y0, b0 = t((() => {
	M(), q(), Z(), Pg(), j1(), V1(), Z1(), e0(), c0(), _0 = "\0_ec_inner", v0 = 1, y0 = function(e) {
		j(t, e);
		function t() {
			return e !== null && e.apply(this, arguments) || this;
		}
		return t.prototype.init = function(e, t, n, r, i, a) {
			r = r || {}, this.option = null, this._theme = new Ng(r), this._locale = new Ng(i), this._optionManager = a;
		}, t.prototype.setOption = function(e, t, n) {
			var r = p0(t);
			this._optionManager.setOption(e, n, r), this._resetOption(null, r);
		}, t.prototype.resetOption = function(e, t) {
			return this._resetOption(e, p0(t));
		}, t.prototype._resetOption = function(e, t) {
			var n = !1, r = this._optionManager;
			if (!e || e === "recreate") {
				var i = r.mountOption(e === "recreate");
				!this.option || e === "recreate" ? g0(this, i) : (this.restoreData(), this._mergeOption(i, t)), n = !0;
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
			H1(this), R(e, function(e, t) {
				e != null && (A1.hasClass(t) ? t && (a.push(t), o.set(t, !0)) : n[t] = n[t] == null ? I(e) : ve(n[t], e, !0));
			}), s && s.each(function(e, t) {
				A1.hasClass(t) && !o.get(t) && (a.push(t), o.set(t, !0));
			}), A1.topologicalTravel(a, A1.getAllClassMainTypes(), c, this);
			function c(t) {
				var a = Q1(this, t, Ls(e[t])), o = r.get(t), c = Vs(o, a, o ? s && s.get(t) ? "replaceMerge" : "normalMerge" : "replaceAll");
				$s(c, t, A1), n[t] = null, r.set(t, null), i.set(t, 0);
				var l = [], u = [], d = 0, f;
				R(c, function(e, n) {
					var r = e.existing, i = e.newOption;
					if (!i) r && (r.mergeOption({}, this), r.optionUpdated({}, !1));
					else {
						var a = t === "series", o = A1.getClass(t, e.keyInfo.subType, !a);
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
				}, this), n[t] = l, r.set(t, u), i.set(t, d), t === "series" && m0(this);
			}
			this._seriesIndices || m0(this);
		}, t.prototype.getOption = function() {
			var e = I(this.option);
			return R(e, function(t, n) {
				if (A1.hasClass(n)) {
					for (var r = Ls(t), i = r.length, a = !1, o = i - 1; o >= 0; o--) r[o] && !Qs(r[o]) ? a = !0 : (r[o] = null, !a && i--);
					r.length = i, e[n] = r;
				}
			}), delete e[_0], e;
		}, t.prototype.setTheme = function(e) {
			this._theme = new Ng(e), this._resetOption("recreate", null);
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
			}) : d0("name", i, a) : d0("id", r, a) : (o = [], R(Ls(n), function(e) {
				a[e] && o.push(a[e]);
			})), f0(o, e);
		}, t.prototype.findComponents = function(e) {
			var t = e.query, n = e.mainType, r = i(t);
			return a(f0(r ? this.queryComponents(r) : Ee(this._componentsMap.get(n), function(e) {
				return !!e;
			}), e));
			function i(e) {
				var t = n + "Index", r = n + "Id", i = n + "Name";
				return e && (e[t] != null || e[r] != null || e[i] != null) ? {
					mainType: n,
					index: e[t],
					id: e[r],
					name: e[i]
				} : null;
			}
			function a(t) {
				return e.filter ? Ee(t, e.filter) : t;
			}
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
			var t = Xs(e, null);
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
			h0(this), R(this._seriesIndices, function(n) {
				var r = this._componentsMap.get("series")[n];
				e.call(t, r, n);
			}, this);
		}, t.prototype.eachRawSeries = function(e, t) {
			R(this._componentsMap.get("series"), function(n) {
				n && e.call(t, n, n.componentIndex);
			});
		}, t.prototype.eachSeriesByType = function(e, t, n) {
			h0(this), R(this._seriesIndices, function(r) {
				var i = this._componentsMap.get("series")[r];
				i.subType === e && t.call(n, i, r);
			}, this);
		}, t.prototype.eachRawSeriesByType = function(e, t, n) {
			return R(this.getSeriesByType(e), t, n);
		}, t.prototype.isSeriesFiltered = function(e) {
			return h0(this), this._seriesIndicesMap.get(e.componentIndex) == null;
		}, t.prototype.getCurrentSeriesIndices = function() {
			return (this._seriesIndices || []).slice();
		}, t.prototype.filterSeries = function(e, t) {
			h0(this);
			var n = [];
			R(this._seriesIndices, function(r) {
				var i = this._componentsMap.get("series")[r];
				e.call(t, i, r) && n.push(r);
			}, this), this._seriesIndices = n, this._seriesIndicesMap = G(n);
		}, t.prototype.restoreData = function(e) {
			m0(this);
			var t = this._componentsMap, n = [];
			t.each(function(e, t) {
				A1.hasClass(t) && n.push(t);
			}), A1.topologicalTravel(n, A1.getAllClassMainTypes(), function(n) {
				R(t.get(n), function(t) {
					t && (n !== "series" || !l0(t, e)) && t.restoreData();
				});
			});
		}, t.internalField = function() {
			m0 = function(e) {
				var t = e._seriesIndices = [];
				R(e._componentsMap.get("series"), function(e) {
					e && t.push(e.componentIndex);
				}), e._seriesIndicesMap = G(t);
			}, h0 = function(e) {}, g0 = function(e, t) {
				e.option = {}, e.option[_0] = v0, e._componentsMap = G({ series: [] }), e._componentsCount = G();
				var n = t.aria;
				U(n) && n.enabled == null && (n.enabled = !0), u0(t, e._theme.option), ve(t, B1, !1), e._mergeOption(t, null);
			};
		}(), t;
	}(Ng), Ce(y0, s0);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/model/OptionManager.js
function x0(e, t, n) {
	var r = [], i, a, o = e.baseOption, s = e.timeline, c = e.options, l = e.media, u = !!e.media, d = !!(c || s || o && o.timeline);
	o ? (a = o, a.timeline || (a.timeline = s)) : ((d || u) && (e.options = e.media = null), a = e), u && B(l) && R(l, function(e) {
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
function S0(e, t, n) {
	var r = {
		width: t,
		height: n,
		aspectratio: t / n
	}, i = !0;
	return R(e, function(e, t) {
		var n = t.match(T0);
		if (n && n[1] && n[2]) {
			var a = n[1];
			C0(r[n[2].toLowerCase()], e, a) || (i = !1);
		}
	}), i;
}
function C0(e, t, n) {
	return n === "min" ? e >= t : n === "max" ? e <= t : e === t;
}
function w0(e, t) {
	return e.join(",") === t.join(",");
}
var T0, E0, D0 = t((() => {
	Z(), q(), T0 = /^(min|max)?(.+)$/, E0 = function() {
		function e(e) {
			this._timelineOptions = [], this._mediaList = [], this._currentMediaIndices = [], this._api = e;
		}
		return e.prototype.setOption = function(e, t, n) {
			e && (R(Ls(e.series), function(e) {
				e && e.data && Pe(e.data) && Ge(e.data);
			}), R(Ls(e.dataset), function(e) {
				e && e.source && Pe(e.source) && Ge(e.source);
			})), e = I(e);
			var r = this._optionBackup, i = x0(e, t, !r);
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
			for (var s = 0, c = r.length; s < c; s++) S0(r[s].query, t, n) && a.push(s);
			return !a.length && i && (a = [-1]), a.length && !w0(a, this._currentMediaIndices) && (o = z(a, function(e) {
				return I(e === -1 ? i.option : r[e].option);
			})), this._currentMediaIndices = a, o;
		}, e;
	}();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/preprocessor/helper/compatStyle.js
function O0(e) {
	var t = e && e.itemStyle;
	if (t) for (var n = 0, r = z0.length; n < r; n++) {
		var i = z0[n], a = t.normal, o = t.emphasis;
		a && a[i] && (e[i] = e[i] || {}, e[i].normal ? ve(e[i].normal, a[i]) : e[i].normal = a[i], a[i] = null), o && o[i] && (e[i] = e[i] || {}, e[i].emphasis ? ve(e[i].emphasis, o[i]) : e[i].emphasis = o[i], o[i] = null);
	}
}
function k0(e, t, n) {
	if (e && e[t] && (e[t].normal || e[t].emphasis)) {
		var r = e[t].normal, i = e[t].emphasis;
		r && (n ? (e[t].normal = e[t].emphasis = null, be(e[t], r)) : e[t] = r), i && (e.emphasis = e.emphasis || {}, e.emphasis[t] = i, i.focus && (e.emphasis.focus = i.focus), i.blurScope && (e.emphasis.blurScope = i.blurScope));
	}
}
function A0(e) {
	k0(e, "itemStyle"), k0(e, "lineStyle"), k0(e, "areaStyle"), k0(e, "label"), k0(e, "labelLine"), k0(e, "upperLabel"), k0(e, "edgeLabel");
}
function j0(e, t) {
	var n = R0(e) && e[t], r = R0(n) && n.textStyle;
	if (r) for (var i = 0, a = Ac.length; i < a; i++) {
		var o = Ac[i];
		r.hasOwnProperty(o) && (n[o] = r[o]);
	}
}
function M0(e) {
	e && (A0(e), j0(e, "label"), e.emphasis && j0(e.emphasis, "label"));
}
function N0(e) {
	if (R0(e)) {
		O0(e), A0(e), j0(e, "label"), j0(e, "upperLabel"), j0(e, "edgeLabel"), e.emphasis && (j0(e.emphasis, "label"), j0(e.emphasis, "upperLabel"), j0(e.emphasis, "edgeLabel"));
		var t = e.markPoint;
		t && (O0(t), M0(t));
		var n = e.markLine;
		n && (O0(n), M0(n));
		var r = e.markArea;
		r && M0(r);
		var i = e.data;
		if (e.type === "graph") {
			i = i || e.nodes;
			var a = e.links || e.edges;
			if (a && !Pe(a)) for (var o = 0; o < a.length; o++) M0(a[o]);
			R(e.categories, function(e) {
				A0(e);
			});
		}
		if (i && !Pe(i)) for (var o = 0; o < i.length; o++) M0(i[o]);
		if (t = e.markPoint, t && t.data) for (var s = t.data, o = 0; o < s.length; o++) M0(s[o]);
		if (n = e.markLine, n && n.data) for (var c = n.data, o = 0; o < c.length; o++) B(c[o]) ? (M0(c[o][0]), M0(c[o][1])) : M0(c[o]);
		e.type === "gauge" ? (j0(e, "axisLabel"), j0(e, "title"), j0(e, "detail")) : e.type === "treemap" ? (k0(e.breadcrumb, "itemStyle"), R(e.levels, function(e) {
			A0(e);
		})) : e.type === "tree" && A0(e.leaves);
	}
}
function P0(e) {
	return B(e) ? e : e ? [e] : [];
}
function F0(e) {
	return (B(e) ? e[0] : e) || {};
}
function I0(e, t) {
	L0(P0(e.series), function(e) {
		R0(e) && N0(e);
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
	t && n.push("valueAxis", "categoryAxis", "logAxis", "timeAxis"), L0(n, function(t) {
		L0(P0(e[t]), function(e) {
			e && (j0(e, "axisLabel"), j0(e.axisPointer, "label"));
		});
	}), L0(P0(e.parallel), function(e) {
		var t = e && e.parallelAxisDefault;
		j0(t, "axisLabel"), j0(t && t.axisPointer, "label");
	}), L0(P0(e.calendar), function(e) {
		k0(e, "itemStyle"), j0(e, "dayLabel"), j0(e, "monthLabel"), j0(e, "yearLabel");
	}), L0(P0(e.radar), function(e) {
		j0(e, "name"), e.name && e.axisName == null && (e.axisName = e.name, delete e.name), e.nameGap != null && e.axisNameGap == null && (e.axisNameGap = e.nameGap, delete e.nameGap);
	}), L0(P0(e.geo), function(e) {
		R0(e) && (M0(e), L0(P0(e.regions), function(e) {
			M0(e);
		}));
	}), L0(P0(e.timeline), function(e) {
		M0(e), k0(e, "label"), k0(e, "itemStyle"), k0(e, "controlStyle", !0);
		var t = e.data;
		B(t) && R(t, function(e) {
			U(e) && (k0(e, "label"), k0(e, "itemStyle"));
		});
	}), L0(P0(e.toolbox), function(e) {
		k0(e, "iconStyle"), L0(e.feature, function(e) {
			k0(e, "iconStyle");
		});
	}), j0(F0(e.axisPointer), "label"), j0(F0(e.tooltip).axisPointer, "label");
}
var L0, R0, z0, B0 = t((() => {
	q(), Z(), L0 = R, R0 = U, z0 = [
		"areaStyle",
		"lineStyle",
		"nodeStyle",
		"linkStyle",
		"chordStyle",
		"label",
		"labelLine"
	];
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/preprocessor/backwardCompat.js
function V0(e, t) {
	for (var n = t.split(","), r = e, i = 0; i < n.length && (r = r && r[n[i]], r != null); i++);
	return r;
}
function H0(e, t, n, r) {
	for (var i = t.split(","), a = e, o, s = 0; s < i.length - 1; s++) o = i[s], a[o] ?? (a[o] = {}), a = a[o];
	(r || a[i[s]] == null) && (a[i[s]] = n);
}
function U0(e) {
	e && R(X0, function(t) {
		t[0] in e && !(t[1] in e) && (e[t[1]] = e[t[0]]);
	});
}
function W0(e) {
	var t = e && e.itemStyle;
	if (t) for (var n = 0; n < Q0.length; n++) {
		var r = Q0[n][1], i = Q0[n][0];
		t[r] != null && (t[i] = t[r]);
	}
}
function G0(e) {
	e && e.alignTo === "edge" && e.margin != null && e.edgeDistance == null && (e.edgeDistance = e.margin);
}
function K0(e) {
	e && e.downplay && !e.blur && (e.blur = e.downplay);
}
function q0(e) {
	e && e.focusNodeAdjacency != null && (e.emphasis = e.emphasis || {}, e.emphasis.focus ?? (e.emphasis.focus = "adjacency"));
}
function J0(e, t) {
	if (e) for (var n = 0; n < e.length; n++) t(e[n]), e[n] && J0(e[n].children, t);
}
function Y0(e, t) {
	I0(e, t), e.series = Ls(e.series), R(e.series, function(e) {
		if (U(e)) {
			var t = e.type;
			if (t === "line") e.clipOverflow != null && (e.clip = e.clipOverflow);
			else if (t === "pie" || t === "gauge") {
				e.clockWise != null && (e.clockwise = e.clockWise), G0(e.label);
				var n = e.data;
				if (n && !Pe(n)) for (var r = 0; r < n.length; r++) G0(n[r]);
				e.hoverOffset != null && (e.emphasis = e.emphasis || {}, (e.emphasis.scaleSize = null) && (e.emphasis.scaleSize = e.hoverOffset));
			} else if (t === "gauge") {
				var i = V0(e, "pointer.color");
				i != null && H0(e, "itemStyle.color", i);
			} else if (t === "bar") {
				W0(e), W0(e.backgroundStyle), W0(e.emphasis);
				var n = e.data;
				if (n && !Pe(n)) for (var r = 0; r < n.length; r++) typeof n[r] == "object" && (W0(n[r]), W0(n[r] && n[r].emphasis));
			} else if (t === "sunburst") {
				var a = e.highlightPolicy;
				a && (e.emphasis = e.emphasis || {}, e.emphasis.focus || (e.emphasis.focus = a)), K0(e), J0(e.data, K0);
			} else t === "graph" || t === "sankey" ? q0(e) : t === "map" && (e.mapType && !e.map && (e.map = e.mapType), e.mapLocation && be(e, e.mapLocation));
			e.hoverAnimation != null && (e.emphasis = e.emphasis || {}, e.emphasis && e.emphasis.scale == null && (e.emphasis.scale = e.hoverAnimation)), U0(e);
		}
	}), e.dataRange && (e.visualMap = e.dataRange), R(Z0, function(t) {
		var n = e[t];
		n && (B(n) || (n = [n]), R(n, function(e) {
			U0(e);
		}));
	});
}
var X0, Z0, Q0, $0 = t((() => {
	q(), B0(), Z(), X0 = [
		["x", "left"],
		["y", "top"],
		["x2", "right"],
		["y2", "bottom"]
	], Z0 = [
		"grid",
		"geo",
		"parallel",
		"legend",
		"toolbox",
		"title",
		"visualMap",
		"dataZoom",
		"timeline"
	], Q0 = [
		["borderRadius", "barBorderRadius"],
		["borderColor", "barBorderColor"],
		["borderWidth", "barBorderWidth"]
	];
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/processor/dataStack.js
function ev(e) {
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
		}), tv(e));
	});
}
function tv(e) {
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
						d = es(d, _), m = _;
						break;
					}
				}
			}
			return r[0] = d, r[1] = m, r;
		});
	});
}
var nv, rv = t((() => {
	q(), X(), Z(), nv = Dc(ev);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/Source.js
function iv(e) {
	return e instanceof mv;
}
function av(e, t, n) {
	n = n || cv(e);
	var r = t.seriesLayoutBy, i = lv(e, n, r, t.sourceHeader, t.dimensions);
	return new mv({
		data: e,
		sourceFormat: n,
		seriesLayoutBy: r,
		dimensionsDefine: i.dimensionsDefine,
		startIndex: i.startIndex,
		dimensionsDetectedCount: i.dimensionsDetectedCount,
		metaRawOption: I(t)
	});
}
function ov(e) {
	return new mv({
		data: e,
		sourceFormat: Pe(e) ? Gd : Vd
	});
}
function sv(e) {
	return new mv({
		data: e.data,
		sourceFormat: e.sourceFormat,
		seriesLayoutBy: e.seriesLayoutBy,
		dimensionsDefine: I(e.dimensionsDefine),
		startIndex: e.startIndex,
		dimensionsDetectedCount: e.dimensionsDetectedCount
	});
}
function cv(e) {
	var t = Kd;
	if (Pe(e)) t = Gd;
	else if (B(e)) {
		e.length === 0 && (t = Hd);
		for (var n = 0, r = e.length; n < r; n++) {
			var i = e[n];
			if (i != null) {
				if (B(i) || Pe(i)) {
					t = Hd;
					break;
				}
				if (U(i)) {
					t = Ud;
					break;
				}
			}
		}
	} else if (U(e)) {
		for (var a in e) if (Ze(e, a) && we(e[a])) {
			t = Wd;
			break;
		}
	}
	return t;
}
function lv(e, t, n, r, i) {
	var a, o;
	if (!e) return {
		dimensionsDefine: dv(i),
		startIndex: o,
		dimensionsDetectedCount: a
	};
	if (t === "arrayRows") {
		var s = e;
		r === "auto" || r == null ? fv(function(e) {
			e != null && e !== "-" && (H(e) ? o ?? (o = 1) : o = 0);
		}, n, s, 10) : o = Me(r) ? r : +!!r, !i && o === 1 && (i = [], fv(function(e, t) {
			i[t] = e == null ? "" : e + "";
		}, n, s, 1e400)), a = i ? i.length : n === "row" ? s.length : s[0] ? s[0].length : null;
	} else if (t === "objectRows") i || (i = uv(e));
	else if (t === "keyedColumns") i || (i = [], R(e, function(e, t) {
		i.push(t);
	}));
	else if (t === "original") {
		var c = zs(e[0]);
		a = B(c) && c.length || 1;
	}
	return {
		startIndex: o,
		dimensionsDefine: dv(i),
		dimensionsDetectedCount: a
	};
}
function uv(e) {
	for (var t = 0, n; t < e.length && !(n = e[t++]););
	if (n) return Oe(n);
}
function dv(e) {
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
function fv(e, t, n, r) {
	if (t === "row") for (var i = 0; i < n.length && i < r; i++) e(n[i] ? n[i][0] : null, i);
	else for (var a = n[0] || [], i = 0; i < a.length && i < r; i++) e(a[i], i);
}
function pv(e) {
	var t = e.sourceFormat;
	return t === "objectRows" || t === "keyedColumns";
}
var mv, hv = t((() => {
	q(), Jd(), Z(), Z1(), mv = function() {
		function e(e) {
			this.data = e.data || (e.sourceFormat === "keyedColumns" ? {} : []), this.sourceFormat = e.sourceFormat || "unknown", this.seriesLayoutBy = e.seriesLayoutBy || "column", this.startIndex = e.startIndex || 0, this.dimensionsDetectedCount = e.dimensionsDetectedCount, this.metaRawOption = e.metaRawOption;
			var t = this.dimensionsDefine = e.dimensionsDefine;
			if (t) for (var n = 0; n < t.length; n++) {
				var r = t[n];
				r.type == null && q1(this, n) === Y1.Must && (r.type = "ordinal");
			}
		}
		return e;
	}();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/helper/dataProvider.js
function gv(e, t) {
	return Av[yv(e, t)];
}
function _v(e, t) {
	return Mv[yv(e, t)];
}
function vv(e) {
	return Pv[e];
}
function yv(e, t) {
	return e === "arrayRows" ? e + "_" + t : e;
}
function bv(e, t, n) {
	if (e) {
		var r = e.getRawDataItem(t);
		if (r != null) {
			var i = e.getStore(), a = i.getSource().sourceFormat;
			if (n != null) {
				var o = e.getDimensionIndex(n), s = i.getDimensionProperty(o);
				return vv(a)(r, o, s);
			}
			var c = r;
			return a === "original" && (c = zs(r)), c;
		}
	}
}
var xv, Sv, Cv, wv, Tv, Ev, Dv, Ov, kv, Av, jv, Mv, Nv, Pv, Fv = t((() => {
	q(), Z(), hv(), Jd(), Fs(), Dv = function() {
		function e(e, t) {
			var n = iv(e) ? e : ov(e);
			this._source = n;
			var r = this._data = n.data, i = n.sourceFormat;
			n.seriesLayoutBy, i === "typedArray" && (this._offset = 0, this._dimSize = t, this._data = r), Ev(this, r, n);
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
			Ev = function(e, i, a) {
				var o = a.sourceFormat, s = a.seriesLayoutBy, c = a.startIndex, l = a.dimensionsDefine;
				if (L(e, Tv[yv(o, s)]), o === "typedArray") e.getItem = t, e.count = r, e.fillStorage = n;
				else {
					var u = gv(o, s);
					e.getItem = K(u, null, i, c, l);
					var d = _v(o, s);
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
			Tv = (e = {}, e[Hd + "_" + qd] = {
				pure: !0,
				appendData: i
			}, e[Hd + "_row"] = {
				pure: !0,
				appendData: function() {
					throw Error("Do not support appendData when set seriesLayoutBy: \"row\".");
				}
			}, e[Ud] = {
				pure: !0,
				appendData: i
			}, e[Wd] = {
				pure: !0,
				appendData: function(e) {
					var t = this._data;
					R(e, function(e, n) {
						for (var r = t[n] || (t[n] = []), i = 0; i < (e || []).length; i++) r.push(e[i]);
					});
				}
			}, e[Vd] = { appendData: i }, e[Gd] = {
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
	}(), Ov = function(e) {
		B(e) || As("series.data or dataset.source must be an array.");
	}, xv = {}, xv[Hd + "_" + qd] = Ov, xv[Hd + "_row"] = Ov, xv[Ud] = Ov, xv[Wd] = function(e, t) {
		for (var n = 0; n < t.length; n++) t[n].name ?? As("dimension name must not be null/undefined.");
	}, xv[Vd] = Ov, kv = function(e, t, n, r) {
		return e[r];
	}, Av = (Sv = {}, Sv[Hd + "_" + qd] = function(e, t, n, r) {
		return e[r + t];
	}, Sv[Hd + "_row"] = function(e, t, n, r, i) {
		r += t;
		for (var a = i || [], o = e, s = 0; s < o.length; s++) {
			var c = o[s];
			a[s] = c ? c[r] : null;
		}
		return a;
	}, Sv[Ud] = kv, Sv[Wd] = function(e, t, n, r, i) {
		for (var a = i || [], o = 0; o < n.length; o++) {
			var s = n[o].name, c = s == null ? null : e[s];
			a[o] = c ? c[r] : null;
		}
		return a;
	}, Sv[Vd] = kv, Sv), jv = function(e, t, n) {
		return e.length;
	}, Mv = (Cv = {}, Cv[Hd + "_" + qd] = function(e, t, n) {
		return Math.max(0, e.length - t);
	}, Cv[Hd + "_row"] = function(e, t, n) {
		var r = e[0];
		return r ? Math.max(0, r.length - t) : 0;
	}, Cv[Ud] = jv, Cv[Wd] = function(e, t, n) {
		var r = n[0].name, i = r == null ? null : e[r];
		return i ? i.length : 0;
	}, Cv[Vd] = jv, Cv), Nv = function(e, t, n) {
		return e[t];
	}, Pv = (wv = {}, wv[Hd] = Nv, wv[Ud] = function(e, t, n) {
		return e[n];
	}, wv[Wd] = Nv, wv[Vd] = function(e, t, n) {
		var r = zs(e);
		return r instanceof Array ? r[t] : r;
	}, wv[Gd] = Nv, wv);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/model/mixin/dataFormat.js
function Iv(e) {
	var t, n;
	return U(e) ? e.type && (n = e) : t = e, {
		text: t,
		frag: n
	};
}
var Lv, Rv, zv = t((() => {
	q(), Fv(), t1(), Lv = /\{@(.+?)\}/g, Rv = function() {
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
			if (H(i)) return J_(i, s).replace(Lv, function(t, n) {
				var r = n.length, i = n;
				i.charAt(0) === "[" && i.charAt(r - 1) === "]" && (i = +i.slice(1, r - 1));
				var s = bv(o, e, i);
				if (a && B(a.interpolatedValue)) {
					var c = o.getDimensionIndex(i);
					c >= 0 && (s = a.interpolatedValue[c]);
				}
				return s == null ? "" : s + "";
			});
		}, e.prototype.getRawValue = function(e, t) {
			return bv(this.getData(t), e);
		}, e.prototype.formatTooltip = function(e, t, n) {}, e;
	}();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/core/task.js
function Bv(e) {
	return new Vv(e);
}
var Vv, Hv, Uv = t((() => {
	q(), Vv = function() {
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
			Hv.reset(t, n, r, i), this._callingProgress = e, this._callingProgress({
				start: t,
				end: n,
				count: n - t,
				next: Hv.next
			}, this.context);
		}, e.prototype._doReset = function(e) {
			this._dueIndex = this._outputDueEnd = this._dueEnd = 0, this._settedOutputEnd = null;
			var t, n;
			!e && this._reset && (t = this._reset(this.context), t && t.progress && (n = t.forceFirstProgress, t = t.progress), B(t) && !t.length && (t = null)), this._progress = t, this._modBy = this._modDataCount = null;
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
	}(), Hv = function() {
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
function Wv(e, t) {
	var n = t && t.type;
	return n === "ordinal" ? e : (n === "time" && !Me(e) && e != null && e !== "-" && (e = +rs(e)), e == null || e === "" ? NaN : Number(e));
}
function Gv(e) {
	var t = "", n = -1e400, r = -1e400, i = 1e400, a = 1e400;
	return e && (e.g != null && (t += "G" + e.g, n = e.g), e.ge != null && (t += "GE" + e.ge, r = e.ge), e.l != null && (t += "L" + e.l, i = e.l), e.le != null && (t += "LE" + e.le, a = e.le)), {
		key: t,
		g: n,
		ge: r,
		l: i,
		le: a
	};
}
function Kv(e, t) {
	return t > e.g && t >= e.ge && t < e.l && t <= e.le;
}
var qv, Jv, Yv = t((() => {
	X(), q(), Fs(), G({
		number: function(e) {
			return parseFloat(e);
		},
		time: function(e) {
			return +rs(e);
		},
		trim: function(e) {
			return H(e) ? We(e) : e;
		}
	}), qv = {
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
			Me(t) || js(""), this._opFn = qv[e], this._rvalFloat = ss(t);
		}
		return e.prototype.evaluate = function(e) {
			return Me(e) ? this._opFn(e, this._rvalFloat) : this._opFn(ss(e), this._rvalFloat);
		}, e;
	}(), Jv = function() {
		function e(e, t) {
			var n = e === "desc";
			this._resultLT = n ? 1 : -1, t ?? (t = n ? "min" : "max"), this._incomparable = t === "min" ? -1e400 : 1e400;
		}
		return e.prototype.evaluate = function(e, t) {
			var n = Me(e) ? e : ss(e), r = Me(t) ? t : ss(t), i = isNaN(n), a = isNaN(r);
			if (i && (n = this._incomparable), a && (r = this._incomparable), i && a) {
				var o = H(e), s = H(t);
				o && (n = s ? e : 0), s && (r = o ? t : 0);
			}
			return n < r ? this._resultLT : n > r ? -this._resultLT : 0;
		}, e;
	}(), function() {
		function e(e, t) {
			this._rval = t, this._isEQ = e, this._rvalTypeof = typeof t, this._rvalFloat = ss(t);
		}
		return e.prototype.evaluate = function(e) {
			var t = e === this._rval;
			if (!t) {
				var n = typeof e;
				n !== this._rvalTypeof && (n === "number" || this._rvalTypeof === "number") && (t = ss(e) === this._rvalFloat);
			}
			return this._isEQ ? t : !t;
		}, e;
	}();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/helper/transform.js
function Xv(e, t) {
	var n = new ay(), r = e.data, i = n.sourceFormat = e.sourceFormat, a = e.startIndex;
	e.seriesLayoutBy !== "column" && js("");
	var o = [], s = {}, c = e.dimensionsDefine;
	if (c) R(c, function(e, t) {
		var n = e.name, r = {
			index: t,
			name: n,
			displayName: e.displayName
		};
		o.push(r), n != null && (Ze(s, n) && js(""), s[n] = r);
	});
	else for (var l = 0; l < e.dimensionsDetectedCount; l++) o.push({ index: l });
	var u = gv(i, qd);
	t.__isBuiltIn && (n.getRawDataItem = function(e) {
		return u(r, a, o, e);
	}, n.getRawData = K(Zv, null, e)), n.cloneRawData = K(Qv, null, e);
	var d = _v(i, qd);
	n.count = K(d, null, r, a, o);
	var f = vv(i);
	n.retrieveValue = function(e, t) {
		return p(u(r, a, o, e), t);
	};
	var p = n.retrieveValueFromItem = function(e, t) {
		if (e != null) {
			var n = o[t];
			if (n) return f(e, t, n.name);
		}
	};
	return n.getDimensionInfo = K($v, null, o, s), n.cloneAllDimensionInfo = K(ey, null, o), n;
}
function Zv(e) {
	return iy(e.sourceFormat) || js(""), e.data;
}
function Qv(e) {
	var t = e.sourceFormat, n = e.data;
	if (iy(t) || js(""), t === "arrayRows") {
		for (var r = [], i = 0, a = n.length; i < a; i++) r.push(n[i].slice());
		return r;
	}
	if (t === "objectRows") {
		for (var r = [], i = 0, a = n.length; i < a; i++) r.push(L({}, n[i]));
		return r;
	}
}
function $v(e, t, n) {
	if (n != null) {
		if (Me(n) || !isNaN(n) && !Ze(t, n)) return e[n];
		if (Ze(t, n)) return t[n];
	}
}
function ey(e) {
	return I(e);
}
function ty(e) {
	e = I(e);
	var t = e.type, n = "";
	t || js(n);
	var r = t.split(":");
	r.length !== 2 && js(n);
	var i = !1;
	r[0] === "echarts" && (t = r[1], i = !0), e.__isBuiltIn = i, oy.set(t, e);
}
function ny(e, t, n) {
	var r = Ls(e), i = r.length;
	i || js("");
	for (var a = 0, o = i; a < o; a++) t = ry(r[a], t, n, i === 1 ? null : a), a !== o - 1 && (t.length = Math.max(t.length, 1));
	return t;
}
function ry(e, t, n, r) {
	var i = "";
	t.length || js(i), U(e) || js(i);
	var a = e.type, o = oy.get(a);
	o || js(i);
	var s = z(t, function(e) {
		return Xv(e, o);
	});
	return z(Ls(o.transform({
		upstream: s[0],
		upstreamList: s,
		config: I(e.config)
	})), function(e, n) {
		var r = "";
		U(e) || js(r), e.data || js(r), iy(cv(e.data)) || js(r);
		var i, a = t[0];
		if (a && n === 0 && !e.dimensions) {
			var o = a.startIndex;
			o && (e.data = a.data.slice(0, o).concat(e.data)), i = {
				seriesLayoutBy: qd,
				sourceHeader: o,
				dimensions: a.metaRawOption.dimensions
			};
		} else i = {
			seriesLayoutBy: qd,
			sourceHeader: 0,
			dimensions: e.dimensions
		};
		return av(e.data, i, null);
	});
}
function iy(e) {
	return e === "arrayRows" || e === "objectRows";
}
var ay, oy, sy = t((() => {
	Jd(), Z(), q(), Fv(), Yv(), Fs(), hv(), ay = function() {
		function e() {}
		return e.prototype.getRawData = function() {
			throw Error("not supported");
		}, e.prototype.getRawDataItem = function(e) {
			throw Error("not supported");
		}, e.prototype.cloneRawData = function() {}, e.prototype.getDimensionInfo = function(e) {}, e.prototype.cloneAllDimensionInfo = function() {}, e.prototype.count = function() {}, e.prototype.retrieveValue = function(e, t) {}, e.prototype.retrieveValueFromItem = function(e, t) {}, e.prototype.convertValue = function(e, t) {
			return Wv(e, t);
		}, e;
	}(), oy = G();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/DataStore.js
function cy(e) {
	return e > 65535 ? dy : fy;
}
function ly(e) {
	var t = e.constructor;
	return t === Array ? e.slice() : new t(e);
}
function uy(e, t, n, r, i) {
	var a = hy[n || "float"];
	if (i) {
		var o = e[t], s = o && o.length;
		if (s !== r) {
			for (var c = new a(r), l = 0; l < s; l++) c[l] = o[l];
			e[t] = c;
		}
	} else e[t] = new a(r);
}
var dy, fy, py, my, hy, gy, _y, vy = t((() => {
	q(), Jd(), Yv(), hv(), Z(), X(), dy = typeof Uint32Array > "u" ? Array : Uint32Array, fy = typeof Uint16Array > "u" ? Array : Uint16Array, py = typeof Int32Array > "u" ? Array : Int32Array, my = typeof Float64Array > "u" ? Array : Float64Array, hy = {
		float: my,
		int: py,
		ordinal: Array,
		number: Array,
		time: my
	}, _y = function() {
		function e() {
			this._chunks = [], this._rawExtent = [], this._extent = [], this._count = 0, this._rawCount = 0, this._calcDimNameToIdx = G();
		}
		return e.prototype.initData = function(e, t, n) {
			this._provider = e, this._chunks = [], this._indices = null, this.getRawIndex = this._getRawIdxIdentity;
			var r = e.getSource(), i = this.defaultDimValueGetter = gy[r.sourceFormat];
			this._dimValueGetter = n || i, this._rawExtent = [], pv(r), this._dimensions = z(t, function(e) {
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
			return r[i] = { type: t }, n.set(e, i), this._chunks[i] = new hy[t || "float"](this._rawCount), this._rawExtent[i] = dc(), i;
		}, e.prototype.collectOrdinalMeta = function(e, t) {
			var n = this._chunks[e], r = this._dimensions[e], i = this._rawExtent, a = r.ordinalOffset || 0, o = n.length;
			a === 0 && (i[e] = dc());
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
				uy(n, c, l.type, s, !0);
			}
			for (var u = [], d = o; d < s; d++) for (var f = d - o, p = 0; p < i; p++) {
				var l = r[p], m = gy.arrayRows.call(this, e[f] || u, l.property, f, p);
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
				s[l] || (s[l] = dc()), uy(i, l, u.type, t, n);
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
			}), Yo(t);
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
				var n = cy(this._rawCount);
				e = new n(this.count());
				for (var i = 0; i < e.length; i++) e[i] = i;
			}
			return e;
		}, e.prototype.filter = function(e, t) {
			if (!this._count) return this;
			for (var n = this.clone(), r = n.count(), i = new (cy(n._rawCount))(r), a = [], o = e.length, s = 0, c = e[0], l = n._chunks, u = 0; u < r; u++) {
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
			var r = Oe(e), i = r.length;
			if (!i) return this;
			var a = t.count(), o = new (cy(t._rawCount))(a), s = 0, c = r[0], l = e[c][0], u = e[c][1], d = t._chunks, f = !1;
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
			for (var r = e._chunks, i = [], a = t.length, o = e.count(), s = [], c = e._rawExtent, l = 0; l < t.length; l++) c[t[l]] = dc();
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
			var n = this.clone([e], !0), r = n._chunks[e], i = this.count(), a = 0, o = Math.floor(1 / t), s = this.getRawIndex(0), c, l, u, d = new (cy(this._rawCount))(Math.min((Math.ceil(i / o) + 2) * 2, i));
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
					isNaN(y) ? (T++, w < 0 && (w = v)) : (l = Math.abs((S - h) * (y - C) - (S - _) * (g - C)), l > c && (c = l, u = v));
				}
				T > 0 && T < x - b && (d[a++] = Math.min(w, u), u = Math.max(w, u)), d[a++] = u, s = u;
			}
			return d[a++] = this.getRawIndex(i - 1), n._count = a, n._indices = d, n.getRawIndex = this._getRawIdx, n;
		}, e.prototype.minmaxDownSample = function(e, t) {
			for (var n = this.clone([e], !0), r = n._chunks, i = Math.floor(1 / t), a = r[e], o = this.count(), s = new (cy(this._rawCount))(Math.ceil(o / i) * 2), c = 0, l = 0; l < o; l += i) {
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
			for (var i = this.clone([e], !0), a = i._chunks, o = [], s = Math.floor(1 / t), c = a[e], l = this.count(), u = i._rawExtent[e] = dc(), d = new (cy(this._rawCount))(Math.ceil(l / s)), f = 0, p = 0; p < l; p += s) {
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
			var n = this._chunks[e], r = dc();
			if (!n) return r;
			var i = this.count();
			if (!this._indices && !t) return this._rawExtent[e].slice();
			var a = this._extent, o = a[e] || (a[e] = {}), s = Gv(t), c = s.key, l = o[c];
			if (l) return l.slice();
			for (var u = r[0], d = r[1], f = 0; f < i; f++) {
				var p = n[this.getRawIndex(f)];
				(!t || Kv(s, p)) && (p < u && (u = p), p > d && (d = p));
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
			if (a) for (var o = 0; o < i.length; o++) r._chunks[o] = a[o] ? ly(i[o]) : i[o];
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
				return Wv(e[r], this._dimensions[r]);
			}
			gy = {
				arrayRows: e,
				objectRows: function(e, t, n, r) {
					return Wv(e[t], this._dimensions[r]);
				},
				keyedColumns: e,
				original: function(e, t, n, r) {
					var i = e && (e.value == null ? e : e.value);
					return Wv(i instanceof Array ? i[r] : i, this._dimensions[r]);
				},
				typedArray: function(e, t, n, r) {
					return e[r];
				}
			};
		}(), e;
	}();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/helper/sourceManager.js
function yy(e) {
	e.option.transform && Ge(e.option.transform);
}
function by(e) {
	return e.mainType === "series";
}
function xy(e) {
	throw Error(e);
}
var Sy, Cy = t((() => {
	q(), hv(), Jd(), Z1(), sy(), vy(), Fv(), Sy = function() {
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
			if (by(e)) {
				var a = e, o = void 0, s = void 0, c = void 0;
				if (n) {
					var l = t[0];
					l.prepareSource(), c = l.getSource(), o = c.data, s = c.sourceFormat, i = [l._getVersionSign()];
				} else o = a.get("data", !0), s = Pe(o) ? Gd : Vd, i = [];
				var u = this._getSourceMetaRawOption() || {}, d = c && c.metaRawOption || {}, f = W(u.seriesLayoutBy, d.seriesLayoutBy) || null, p = W(u.sourceHeader, d.sourceHeader), m = W(u.dimensions, d.dimensions);
				r = f !== d.seriesLayoutBy || !!p != !!d.sourceHeader || m ? [av(o, {
					seriesLayoutBy: f,
					sourceHeader: p,
					dimensions: m
				}, s)] : [];
			} else {
				var h = e;
				if (n) {
					var g = this._applyTransform(t);
					r = g.sourceList, i = g.upstreamSignList;
				} else r = [av(h.get("source", !0), this._getSourceMetaRawOption(), null)], i = [];
			}
			this._setLocalSource(r, i);
		}, e.prototype._applyTransform = function(e) {
			var t = this._sourceHost, n = t.get("transform", !0), r = t.get("fromTransformResult", !0);
			r != null && e.length !== 1 && xy("");
			var i, a = [], o = [];
			return R(e, function(e) {
				e.prepareSource();
				var t = e.getSource(r || 0);
				r != null && !t && xy(""), a.push(t), o.push(e._getVersionSign());
			}), n ? i = ny(n, a, { datasetIndex: t.componentIndex }) : r != null && (i = [sv(a[0])]), {
				sourceList: i,
				upstreamSignList: o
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
			var r = 0, i = this._storeList, a = i[r];
			a || (a = i[r] = {});
			var o = a[n];
			if (!o) {
				var s = this._getUpstreamSourceManagers()[0];
				by(this._sourceHost) && s ? o = s._innerGetDataStore(e, t, n) : (o = new _y(), o.initData(new Dv(t, e.length), e)), a[n] = o;
			}
			return o;
		}, e.prototype._getUpstreamSourceManagers = function() {
			var e = this._sourceHost;
			if (by(e)) {
				var t = G1(e);
				return t ? [t.getSourceManager()] : [];
			}
			return z(K1(e), function(e) {
				return e.getSourceManager();
			});
		}, e.prototype._getSourceMetaRawOption = function() {
			var e = this._sourceHost, t, n, r;
			if (by(e)) t = e.get("seriesLayoutBy", !0), n = e.get("sourceHeader", !0), r = e.get("dimensions", !0);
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
function wy(e) {
	var t = e.lineHeight;
	return t == null ? Vy : "line-height:" + Xt(t + "") + "px";
}
function Ty(e, t) {
	var n = e.color || Q.color.tertiary, r = e.fontSize || 12, i = e.fontWeight || "400", a = e.color || Q.color.secondary, o = e.fontSize || 14, s = e.fontWeight || "900";
	return t === "html" ? {
		nameStyle: "font-size:" + Xt(r + "") + "px;color:" + Xt(n) + ";font-weight:" + Xt(i + ""),
		valueStyle: "font-size:" + Xt(o + "") + "px;color:" + Xt(a) + ";font-weight:" + Xt(s + "")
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
function Ey(e, t) {
	return t.type = e, t;
}
function Dy(e) {
	return e.type === "section";
}
function Oy(e) {
	return Dy(e) ? Ay : jy;
}
function ky(e) {
	if (Dy(e)) {
		var t = 0, n = e.blocks.length, r = n > 1 || n > 0 && !e.noHeader;
		return R(e.blocks, function(e) {
			var n = ky(e);
			n >= t && (t = n + +(r && (!n || Dy(e) && !e.noHeader)));
		}), t;
	}
	return 0;
}
function Ay(e, t, n, r) {
	var i = t.noHeader, a = Ny(ky(t)), o = [], s = t.blocks || [];
	Ue(!s || B(s)), s = s || [];
	var c = e.orderMode;
	if (t.sortBlocks && c) {
		s = s.slice();
		var l = {
			valueAsc: "asc",
			valueDesc: "desc"
		};
		if (Ze(l, c)) {
			var u = new Jv(l[c], null);
			s.sort(function(e, t) {
				return u.evaluate(e.sortParam, t.sortParam);
			});
		} else c === "seriesDesc" && s.reverse();
	}
	R(s, function(n, i) {
		var s = t.valueFormatter, c = Oy(n)(s ? L(L({}, e), { valueFormatter: s }) : e, n, i > 0 ? a.html : 0, r);
		c != null && o.push(c);
	});
	var d = e.renderMode === "richText" ? o.join(a.richText) : Py(r, o.join(""), i ? n : a.html);
	if (i) return d;
	var f = q_(t.header, "ordinal", e.useUTC), p = Ty(r, e.renderMode).nameStyle, m = wy(r);
	return e.renderMode === "richText" ? Ly(e, f, p) + a.richText + d : Py(r, "<div style=\"" + p + ";" + m + ";\">" + Xt(f) + "</div>" + d, n);
}
function jy(e, t, n, r) {
	var i = e.renderMode, a = t.noName, o = t.noValue, s = !t.markerType, c = t.name, l = e.useUTC, u = t.valueFormatter || e.valueFormatter || function(e) {
		return e = B(e) ? e : [e], z(e, function(e, t) {
			return q_(e, B(p) ? p[t] : p, l);
		});
	};
	if (!(a && o)) {
		var d = s ? "" : e.markupStyleCreator.makeTooltipMarker(t.markerType, t.markerColor || Q.color.secondary, i), f = a ? "" : q_(c, "ordinal", l), p = t.valueType, m = o ? [] : u(t.value, t.rawDataIndex), h = !s || !a, g = !s && a, _ = Ty(r, i), v = _.nameStyle, y = _.valueStyle;
		return i === "richText" ? (s ? "" : d) + (a ? "" : Ly(e, f, v)) + (o ? "" : Ry(e, m, h, g, y)) : Py(r, (s ? "" : d) + (a ? "" : Fy(f, !s, v)) + (o ? "" : Iy(m, h, g, y)), n);
	}
}
function My(e, t, n, r, i, a) {
	if (e) return Oy(e)({
		useUTC: i,
		renderMode: n,
		orderMode: r,
		markupStyleCreator: t,
		valueFormatter: e.valueFormatter
	}, e, 0, a);
}
function Ny(e) {
	return {
		html: Hy[e],
		richText: Uy[e]
	};
}
function Py(e, t, n) {
	var r = "<div style=\"clear:both\"></div>", i = "margin: " + n + "px 0 0", a = wy(e);
	return "<div style=\"" + i + ";" + a + ";\">" + t + r + "</div>";
}
function Fy(e, t, n) {
	var r = t ? "margin-left:2px" : "";
	return "<span style=\"" + n + ";" + r + "\">" + Xt(e) + "</span>";
}
function Iy(e, t, n, r) {
	var i = t ? "float:right;margin-left:" + (n ? "10px" : "20px") : "";
	return e = B(e) ? e : [e], "<span style=\"" + i + ";" + r + "\">" + z(e, function(e) {
		return Xt(e);
	}).join("&nbsp;&nbsp;") + "</span>";
}
function Ly(e, t, n) {
	return e.markupStyleCreator.wrapRichTextStyle(t, n);
}
function Ry(e, t, n, r, i) {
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
}
function zy(e, t) {
	return X_(e.getData().getItemVisual(t, "style")[e.visualDrawType]);
}
function By(e, t) {
	return e.get("padding") ?? (t === "richText" ? [8, 10] : 10);
}
var Vy, Hy, Uy, Wy, Gy = t((() => {
	t1(), q(), Yv(), X(), F1(), Vy = "line-height:1", Hy = [
		0,
		10,
		20,
		30
	], Uy = [
		"",
		"\n",
		"\n\n",
		"\n\n\n"
	], Wy = function() {
		function e() {
			this.richTextStyles = {}, this._nextStyleNameId = ls();
		}
		return e.prototype._generateStyleName = function() {
			return "__EC_aUTo_" + this._nextStyleNameId++;
		}, e.prototype.makeTooltipMarker = function(e, t, n) {
			var r = n === "richText" ? this._generateStyleName() : null, i = Y_({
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
function Ky(e) {
	var t = e.series, n = e.dataIndex, r = e.multipleSeries, i = t.getData(), a = i.mapDimensionsAll("defaultedTooltip"), o = a.length, s = t.getRawValue(n), c = B(s), l = zy(t, n), u, d, f, p;
	if (o > 1 || c && !o) {
		var m = qy(s, t, n, a, l);
		u = m.inlineValues, d = m.inlineValueTypes, f = m.blocks, p = m.inlineValues[0];
	} else if (o) {
		var h = i.getDimensionInfo(a[0]);
		p = u = bv(i, n, a[0]), d = h.type;
	} else p = u = c ? s[0] : s;
	var g = Zs(t), _ = g && t.name || "", v = i.getName(n), y = r ? _ : v;
	return Ey("section", {
		header: _,
		noHeader: r || !g,
		sortParam: p,
		blocks: [Ey("nameValue", {
			markerType: "item",
			markerColor: l,
			name: y,
			noName: !We(y),
			value: u,
			valueType: d,
			rawDataIndex: i.getRawIndex(n)
		})].concat(f || [])
	});
}
function qy(e, t, n, r, i) {
	var a = t.getData(), o = Te(e, function(e, t, n) {
		var r = a.getDimensionInfo(n);
		return e = e || r && r.tooltip !== !1 && r.displayName != null;
	}, !1), s = [], c = [], l = [];
	r.length ? R(r, function(e) {
		u(bv(a, n, e), e);
	}) : R(e, u);
	function u(e, t) {
		var n = a.getDimensionInfo(t);
		n && n.otherDims.tooltip !== !1 && (o ? l.push(Ey("nameValue", {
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
var Jy = t((() => {
	q(), Gy(), Fv(), Z();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/model/Series.js
function Yy(e, t) {
	return e.getName(t) || e.getId(t);
}
function Xy(e) {
	var t = e.name;
	Zs(e) || (e.name = Zy(e) || t);
}
function Zy(e) {
	var t = e.getRawData(), n = t.mapDimensionsAll("seriesName"), r = [];
	return R(n, function(e) {
		var n = t.getDimensionInfo(e);
		n.displayName && r.push(n.displayName);
	}), r.join(" ");
}
function Qy(e) {
	return e.model.getRawData().count();
}
function $y(e) {
	var t = e.model;
	return t.setData(t.getRawData().cloneShallow()), e2;
}
function e2(e, t) {
	t.outputData && e.end > t.outputData.count() && t.model.getRawData().cloneShallow(t.outputData);
}
function t2(e, t) {
	R(Je(e.CHANGABLE_METHODS, e.DOWNSAMPLE_METHODS), function(n) {
		e.wrapMethod(n, Ae(n2, t));
	});
}
function n2(e, t) {
	var n = r2(e);
	return n && n.setOutputEnd((t || this).count()), t;
}
function r2(e) {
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
var i2, a2, o2 = t((() => {
	M(), q(), ce(), Z(), j1(), c0(), zv(), D1(), Uv(), Yc(), Cy(), Jy(), i2 = nc(), a2 = function(e) {
		j(t, e);
		function t() {
			var t = e !== null && e.apply(this, arguments) || this;
			return t._selectedDataIndicesMap = {}, t;
		}
		return t.prototype.init = function(e, t, n) {
			this.seriesIndex = this.componentIndex, this.dataTask = Bv({
				count: Qy,
				reset: $y
			}), this.dataTask.context = { model: this }, this.mergeDefaultAndTheme(e, n), (i2(this).sourceManager = new Sy(this)).prepareSource();
			var r = this.getInitialData(e, n);
			t2(r, this), this.dataTask.context.data = r, i2(this).dataBeforeProcessed = r, Xy(this), this._initSelectedMapFromData(r);
		}, t.prototype.mergeDefaultAndTheme = function(e, t) {
			var n = v1(this), r = n ? b1(e) : {}, i = this.subType;
			A1.hasClass(i) && (i += "Series"), ve(e, t.getTheme().get(this.subType)), ve(e, this.getDefaultOption()), Rs(e, "label", ["show"]), this.fillDataTextStyle(e.data), n && y1(e, r, n);
		}, t.prototype.mergeOption = function(e, t) {
			e = ve(this.option, e, !0), this.fillDataTextStyle(e.data);
			var n = v1(this);
			n && y1(this.option, e, n);
			var r = i2(this).sourceManager;
			r.dirty(), r.prepareSource();
			var i = this.getInitialData(e, t);
			t2(i, this), this.dataTask.dirty(), this.dataTask.context.data = i, i2(this).dataBeforeProcessed = i, Xy(this), this._initSelectedMapFromData(i);
		}, t.prototype.fillDataTextStyle = function(e) {
			if (e && !Pe(e)) for (var t = ["show"], n = 0; n < e.length; n++) e[n] && e[n].label && Rs(e[n], "label", t);
		}, t.prototype.getInitialData = function(e, t) {}, t.prototype.appendData = function(e) {
			this.getRawData().appendData(e.data);
		}, t.prototype.getData = function(e) {
			var t = r2(this);
			if (t) {
				var n = t.context.data;
				return e == null || !n.getLinkedData ? n : n.getLinkedData(e);
			}
			return i2(this).data;
		}, t.prototype.getAllData = function() {
			var e = this.getData();
			return e && e.getLinkedDataAll ? e.getLinkedDataAll() : [{ data: e }];
		}, t.prototype.setData = function(e) {
			var t = r2(this);
			if (t) {
				var n = t.context;
				n.outputData = e, t !== this.dataTask && (n.data = e);
			}
			i2(this).data = e;
		}, t.prototype.getEncode = function() {
			var e = this.get("encode", !0);
			if (e) return G(e);
		}, t.prototype.getSourceManager = function() {
			return i2(this).sourceManager;
		}, t.prototype.getSource = function() {
			return this.getSourceManager().getSource();
		}, t.prototype.getRawData = function() {
			return i2(this).dataBeforeProcessed;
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
			return Ky({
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
			var r = this.ecModel, i = s0.prototype.getColorFromPalette.call(this, e, t, n);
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
					var o = Yy(i, e[a]);
					n[o] = !1, this._selectedDataIndicesMap[o] = -1;
				}
			}
		}, t.prototype.toggleSelect = function(e, t) {
			for (var n = [], r = 0; r < e.length; r++) n[0] = e[r], this.isSelected(e[r], t) ? this.unselect(n, t) : this.select(n, t);
		}, t.prototype.getSelectedDataIndices = function() {
			if (this.option.selectedMap === "all") return [].slice.call(this.getData().getIndices());
			for (var e = this._selectedDataIndicesMap, t = Oe(e), n = [], r = 0; r < t.length; r++) {
				var i = e[t[r]];
				i >= 0 && n.push(i);
			}
			return n;
		}, t.prototype.isSelected = function(e, t) {
			var n = this.option.selectedMap;
			if (!n) return !1;
			var r = this.getData(t);
			return (n === "all" || n[Yy(r, e)]) && !r.getItemModel(e).get(["select", "disabled"]);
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
						var l = t[c], u = Yy(e, l);
						s[u] = !0, this._selectedDataIndicesMap[u] = e.getRawIndex(l);
					}
				} else if (a === "single" || a === !0) {
					var d = t[o - 1], u = Yy(e, d);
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
			return A1.registerClass(e);
		}, t.protoInitialize = function() {
			var e = t.prototype;
			e.type = "series.__base__", e.seriesIndex = 0, e.ignoreStyleOnData = !1, e.hasSymbolVisual = !1, e.defaultSymbol = "circle", e.visualStyleAccessPath = "itemStyle", e.visualDrawType = "fill";
		}(), t;
	}(A1), Ce(a2, Rv), Ce(a2, s0), Bc(a2, A1);
})), s2, c2 = t((() => {
	Mo(), Bg(), Yc(), s2 = function() {
		function e() {
			this.group = new jo(), this.uid = Fg("viewComponent");
		}
		return e.prototype.init = function(e, t) {}, e.prototype.render = function(e, t, n, r) {}, e.prototype.dispose = function(e, t) {}, e.prototype.updateView = function(e, t, n, r) {}, e.prototype.updateLayout = function(e, t, n, r) {}, e.prototype.updateVisual = function(e, t, n, r) {}, e.prototype.toggleBlurSeries = function(e, t, n) {}, e.prototype.eachRendered = function(e) {
			var t = this.group;
			t && t.traverse(e);
		}, e;
	}(), Rc(s2), Wc(s2);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/helper/createRenderPlanner.js
function l2() {
	var e = nc();
	return function(t) {
		var n = e(t), r = t.pipelineContext, i = !!n.large, a = !!n.progressiveRender, o = n.large = !!(r && r.large), s = n.progressiveRender = !!(r && r.progressiveRender);
		return (i !== o || a !== s) && "reset";
	};
}
var u2 = t((() => {
	Z();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/view/Chart.js
function d2(e, t, n) {
	e && Hf(e) && (t === "emphasis" ? yf : bf)(e, n);
}
function f2(e, t, n) {
	var r = tc(e, t), i = t && t.highlightKey != null ? Uf(t.highlightKey) : null;
	r == null ? e.eachItemGraphicEl(function(e) {
		d2(e, n, i);
	}) : R(Ls(r), function(t) {
		d2(e.getItemGraphicEl(t), n, i);
	});
}
function p2(e) {
	return g2(e.model);
}
function m2(e) {
	var t = e.model, n = e.ecModel, r = e.api, i = e.payload, a = t.pipelineContext.progressiveRender, o = e.view, s = i && h2(i).updateMethod, c = a ? "incrementalPrepareRender" : s && o[s] ? s : "render";
	return c !== "render" && o[c](t, n, r, i), v2[c];
}
var h2, g2, _2, v2, y2 = t((() => {
	q(), Mo(), Bg(), Yc(), Z(), sp(), Uv(), u2(), tg(), h2 = nc(), g2 = l2(), _2 = function() {
		function e() {
			this.group = new jo(), this.uid = Fg("viewChart"), this.renderTask = Bv({
				plan: p2,
				reset: m2
			}), this.renderTask.context = { view: this };
		}
		return e.prototype.init = function(e, t) {}, e.prototype.render = function(e, t, n, r) {}, e.prototype.highlight = function(e, t, n, r) {
			var i = e.getData(r && r.dataType);
			i && f2(i, r, "emphasis");
		}, e.prototype.downplay = function(e, t, n, r) {
			var i = e.getData(r && r.dataType);
			i && f2(i, r, "normal");
		}, e.prototype.remove = function(e, t) {
			this.group.removeAll();
		}, e.prototype.dispose = function(e, t) {}, e.prototype.updateView = function(e, t, n, r) {
			this.render(e, t, n, r);
		}, e.prototype.updateVisual = function(e, t, n, r) {
			this.render(e, t, n, r);
		}, e.prototype.eachRendered = function(e) {
			Fh(this.group, e);
		}, e.markUpdateMethod = function(e, t) {
			h2(e).updateMethod = t;
		}, e.protoInitialize = function() {
			var t = e.prototype;
			t.type = "chart";
		}(), e;
	}(), Rc(_2, ["dispose"]), Wc(_2), v2 = {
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
function b2(e, t, n) {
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
function x2(e, t, n, r) {
	var i = e[t];
	if (i) {
		var a = i[C2] || i, o = i[T2];
		if (i[w2] !== n || o !== r) {
			if (n == null || !r) return e[t] = a;
			i = e[t] = b2(a, n, r === "debounce"), i[C2] = a, i[T2] = r, i[w2] = n;
		}
		return i;
	}
}
function S2(e, t) {
	var n = e[t];
	n && n[C2] && (n.clear && n.clear(), e[t] = n[C2]);
}
var C2, w2, T2, E2 = t((() => {
	C2 = "\0__throttleOriginMethod", w2 = "\0__throttleRate", T2 = "\0__throttleType";
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/visual/style.js
function D2(e, t) {
	return e.visualStyleMapper || A2[t] || (console.warn("Unknown style type '" + t + "'."), A2.itemStyle);
}
function O2(e, t) {
	return e.visualDrawType || j2[t] || (console.warn("Unknown style type '" + t + "'."), "fill");
}
var k2, A2, j2, M2, N2, P2, F2, I2 = t((() => {
	q(), Zc(), Mg(), Og(), Pg(), Z(), k2 = nc(), A2 = {
		itemStyle: Xc(kg, !0),
		lineStyle: Xc(Tg, !0)
	}, j2 = {
		lineStyle: "stroke",
		itemStyle: "fill"
	}, M2 = {
		createOnAllSeries: !0,
		performRawSeries: !0,
		reset: function(e, t) {
			var n = e.getData(), r = e.visualStyleAccessPath || "itemStyle", i = e.getModel(r), a = D2(e, r)(i), o = i.getShallow("decal");
			o && (n.setVisual("decal", o), o.dirty = !0);
			var s = O2(e, r), c = a[s], l = V(c) ? c : null, u = a.fill === "auto" || a.stroke === "auto";
			if (!a[s] || l || u) {
				var d = e.getColorFromPalette(e.name, null, t.getSeriesCount());
				a[s] || (a[s] = d, n.setVisual("colorFromPalette", !0)), a.fill = a.fill === "auto" || V(a.fill) ? d : a.fill, a.stroke = a.stroke === "auto" || V(a.stroke) ? d : a.stroke;
			}
			if (n.setVisual("style", a), n.setVisual("drawType", s), !t.isSeriesFiltered(e) && l) return n.setVisual("colorFromPalette", !1), { dataEach: function(t, n) {
				var r = e.getDataParams(n), i = L({}, a);
				i[s] = l(r), t.setItemVisual(n, "style", i);
			} };
		}
	}, N2 = new Ng(), P2 = {
		createOnAllSeries: !0,
		reset: function(e, t) {
			if (!e.ignoreStyleOnData) {
				var n = e.getData(), r = e.visualStyleAccessPath || "itemStyle", i = D2(e, r), a = n.getVisual("drawType");
				return { dataEach: n.hasItemOption ? function(e, t) {
					var n = e.getRawDataItem(t);
					if (n && n[r]) {
						N2.option = n[r];
						var o = i(N2);
						L(e.ensureUniqueItemVisual(t, "style"), o), N2.option.decal && (e.setItemVisual(t, "decal", N2.option.decal), N2.option.decal.dirty = !0), a in o && e.setItemVisual(t, "colorFromPalette", !1);
					}
				} : null };
			}
		}
	}, F2 = {
		performRawSeries: !0,
		overallReset: function(e) {
			var t = G();
			e.eachSeries(function(e) {
				if (!e.isColorBySeries()) {
					var n = e.type + "-" + e.getColorBy();
					k2(e).scope = t.get(n) || t.set(n, {});
				}
			}), e.eachSeries(function(e) {
				if (!e.isColorBySeries()) {
					var t = e.getRawData(), n = {}, r = e.getData(), i = k2(e).scope, a = O2(e, e.visualStyleAccessPath || "itemStyle");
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
function L2(e, t) {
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
	var n = new jo(), r = new gd({
		style: { fill: t.maskColor },
		zlevel: t.zlevel,
		z: 1e4
	});
	n.add(r);
	var i = new Md({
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
	}), a = new gd({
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
	return t.showSpinner && (o = new Em({
		shape: {
			startAngle: -R2 / 2,
			endAngle: -R2 / 2 + .1,
			r: t.spinnerRadius
		},
		style: {
			stroke: t.color,
			lineCap: "round",
			lineWidth: t.lineWidth
		},
		zlevel: t.zlevel,
		z: 10001
	}), o.animateShape(!0).when(1e3, { endAngle: R2 * 3 / 2 }).start("circularInOut"), o.animateShape(!0).when(1e3, { startAngle: R2 * 3 / 2 }).delay(300).start("circularInOut"), n.add(o)), n.resize = function() {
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
var R2, z2 = t((() => {
	q(), tg(), F1(), R2 = Math.PI;
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/core/Scheduler.js
function B2(e) {
	e.overallReset(e.ecModel, e.api, e.payload);
}
function V2(e) {
	return e.dirtyOnOverallProgress && H2;
}
function H2() {
	this.agent.dirty(), this.getDownstream().dirty();
}
function U2() {
	this.agent && this.agent.dirty();
}
function W2(e) {
	return e.plan ? e.plan(e.model, e.ecModel, e.api, e.payload) : null;
}
function G2(e) {
	e.useClearVisual && e.data.clearAllVisual();
	var t = e.resetDefines = Ls(e.reset(e.model, e.ecModel, e.api, e.payload));
	return t.length > 1 ? z(t, function(e, t) {
		return K2(t);
	}) : Z2;
}
function K2(e) {
	return function(t, n) {
		var r = n.data, i = n.resetDefines[e];
		if (i && i.dataEach) for (var a = t.start; a < t.end; a++) i.dataEach(r, a);
		else i && i.progress && i.progress(t, r);
	};
}
function q2(e) {
	return e.data.count();
}
function J2(e) {
	e4 = null;
	try {
		e(Q2, $2);
	} catch {}
	return e4;
}
function Y2(e, t) {
	for (var n in t.prototype) e[n] = Qe;
}
var X2, Z2, Q2, $2, e4, t4 = t((() => {
	q(), Uv(), Bg(), b0(), Qd(), Z(), X2 = function() {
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
			e.pipelineContext = n.context = e.__preparePipelineContext ? e.__preparePipelineContext(t, n) : Tc(e, t, n);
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
				Ue(!(r.reset && r.overallReset), ""), r.reset && this._createSeriesStageTask(r, i, t, n), r.overallReset && this._createOverallStageTask(r, i, t, n);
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
				var s = t.uid, c = o.set(s, a && a.get(s) || Bv({
					plan: W2,
					reset: G2,
					count: q2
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
			var i = this, a = t.overallTask = t.overallTask || Bv({ reset: B2 });
			a.context = {
				ecModel: n,
				api: r,
				overallReset: e.overallReset,
				scheduler: i
			};
			var o = a.agentStubMap, s = a.agentStubMap = G(), c = e.seriesType, l = e.getTargetSeries, u = e.dirtyOnOverallProgress, d = !1;
			Ue(!e.createOnAllSeries, ""), c ? n.eachRawSeriesByType(c, f) : l ? l(n, r).each(f) : R(n.getSeries(), f);
			function f(e) {
				var t = e.uid, n = s.set(t, o && o.get(t) || (d = !0, Bv({
					reset: V2,
					onDirty: U2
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
				seriesType: J2(e)
			}), e.uid = Fg("stageHandler"), t && (e.visualType = t), e;
		}, e;
	}(), Z2 = K2(0), Q2 = {}, $2 = {}, Y2(Q2, y0), Y2($2, Zd), Q2.eachSeriesByType = Q2.eachRawSeriesByType = function(e) {
		e4 = e;
	}, Q2.eachComponent = function(e) {
		e.mainType === "series" && e.subType && (e4 = e.subType);
	};
})), $, n4, r4, i4, a4, o4 = t((() => {
	F1(), $ = Q.darkColor, n4 = $.background, r4 = function() {
		return {
			axisLine: { lineStyle: { color: $.axisLine } },
			splitLine: { lineStyle: { color: $.axisSplitLine } },
			splitArea: { areaStyle: { color: [$.backgroundTint, $.backgroundTransparent] } },
			minorSplitLine: { lineStyle: { color: $.axisMinorSplitLine } },
			axisLabel: { color: $.axisLabel },
			axisName: {}
		};
	}, i4 = {
		label: { color: $.secondary },
		itemStyle: { borderColor: $.borderTint },
		dividerLineStyle: { color: $.border }
	}, a4 = {
		darkMode: !0,
		color: $.theme,
		backgroundColor: n4,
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
				backgroundColor: n4,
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
			x: i4,
			y: i4,
			backgroundColor: { borderColor: $.axisLine },
			body: { itemStyle: { borderColor: $.borderTint } }
		},
		timeAxis: r4(),
		logAxis: r4(),
		valueAxis: r4(),
		categoryAxis: r4(),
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
			var e = r4();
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
	}, a4.categoryAxis.splitLine.show = !1;
})), s4, c4 = t((() => {
	q(), Yc(), s4 = function() {
		function e() {}
		return e.prototype.normalizeQuery = function(e) {
			var t = {}, n = {}, r = {};
			if (H(e)) {
				var i = Fc(e);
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
})), l4, u4, d4, f4, p4 = t((() => {
	q(), l4 = [
		"symbol",
		"symbolSize",
		"symbolRotate",
		"symbolOffset"
	], u4 = l4.concat(["symbolKeepAspect"]), d4 = {
		createOnAllSeries: !0,
		performRawSeries: !0,
		reset: function(e, t) {
			var n = e.getData();
			if (e.legendIcon && n.setVisual("legendIcon", e.legendIcon), !e.hasSymbolVisual) return;
			for (var r = {}, i = {}, a = !1, o = 0; o < l4.length; o++) {
				var s = l4[o], c = e.get(s);
				V(c) ? (a = !0, i[s] = c) : r[s] = c;
			}
			if (r.symbol = r.symbol || e.defaultSymbol, n.setVisual(L({
				legendIcon: e.legendIcon || r.symbol,
				symbolKeepAspect: e.get("symbolKeepAspect")
			}, r)), t.isSeriesFiltered(e)) return;
			var l = Oe(i);
			function u(t, n) {
				for (var r = e.getRawValue(n), a = e.getDataParams(n), o = 0; o < l.length; o++) {
					var s = l[o];
					t.setItemVisual(n, s, i[s](r, a));
				}
			}
			return { dataEach: a ? u : null };
		}
	}, f4 = {
		createOnAllSeries: !0,
		performRawSeries: !0,
		reset: function(e, t) {
			if (!e.hasSymbolVisual || t.isSeriesFiltered(e)) return;
			var n = e.getData();
			function r(e, t) {
				for (var n = e.getItemModel(t), r = 0; r < u4.length; r++) {
					var i = u4[r], a = n.getShallow(i, !0);
					a != null && e.setItemVisual(t, i, a);
				}
			}
			return { dataEach: n.hasItemOption ? r : null };
		}
	};
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/visual/helper.js
function m4(e, t, n) {
	switch (n) {
		case "color": return e.getItemVisual(t, "style")[e.getVisual("drawType")];
		case "opacity": return e.getItemVisual(t, "style").opacity;
		case "symbol":
		case "symbolSize":
		case "liftZ": return e.getItemVisual(t, n);
	}
}
function h4(e, t) {
	switch (t) {
		case "color": return e.getVisual("style")[e.getVisual("drawType")];
		case "opacity": return e.getVisual("style").opacity;
		case "symbol":
		case "symbolSize":
		case "liftZ": return e.getVisual(t);
	}
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/legacy/dataSelectAction.js
function g4(e, t) {
	function n(t, n) {
		var r = [];
		return t.eachComponent({
			mainType: "series",
			subType: e,
			query: n
		}, function(e) {
			r.push(e.seriesIndex);
		}), r;
	}
	R([
		[e + "ToggleSelect", "toggleSelect"],
		[e + "Select", "select"],
		[e + "UnSelect", "unselect"]
	], function(e) {
		t(e[0], function(t, r, i) {
			t = L({}, t), i.dispatchAction(L(t, {
				type: e[1],
				seriesIndex: n(r, t)
			}));
		});
	});
}
function _4(e, t, n, r, i) {
	var a = e + t;
	n.isSilent(a) || r.eachComponent({
		mainType: "series",
		subType: "pie"
	}, function(e) {
		for (var t = e.seriesIndex, r = e.option.selectedMap, o = i.selected, s = 0; s < o.length; s++) if (o[s].seriesIndex === t) {
			var c = e.getData(), l = tc(c, i.fromActionPayload);
			n.trigger(a, {
				type: a,
				seriesId: e.id,
				name: B(l) ? c.getName(l[0]) : c.getName(l),
				selected: H(r) ? r : L({}, r)
			});
		}
	});
}
function v4(e, t, n) {
	e.on("selectchanged", function(e) {
		var r = n.getModel();
		e.isFromClick ? (_4("map", "selectchanged", t, r, e), _4("pie", "selectchanged", t, r, e)) : e.fromAction === "select" ? (_4("map", "selected", t, r, e), _4("pie", "selected", t, r, e)) : e.fromAction === "unselect" && (_4("map", "unselected", t, r, e), _4("pie", "unselected", t, r, e));
	});
}
var y4 = t((() => {
	q(), Z();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/event.js
function b4(e, t, n) {
	for (var r; e && !(t(e) && (r = e, n));) e = e.__hostTarget || e.parent;
	return r;
}
var x4, S4 = t((() => {
	zt(), x4 = new Rt();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/core/impl.js
function C4(e, t) {
	T4[e] = t;
}
function w4(e) {
	return T4[e];
}
var T4, E4 = t((() => {
	T4 = {};
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/custom/customSeriesRegister.js
function D4(e, t) {
	O4[e] = t;
}
var O4, k4 = t((() => {
	O4 = {};
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/cycleCache.js
function A4(e) {
	P4(e).prepare = {};
}
function j4(e) {
	P4(e).fullUpdate = {};
}
function M4(e) {
	return P4(e).prepare;
}
function N4(e) {
	return P4(e).fullUpdate;
}
var P4, F4 = t((() => {
	Z(), P4 = nc();
})), I4, L4, R4, z4 = t((() => {
	I4 = Math.round(Math.random() * 9), L4 = typeof Object.defineProperty == "function", R4 = function() {
		function e() {
			this._id = "__ec_inner_" + I4++;
		}
		return e.prototype.get = function(e) {
			return this._guard(e)[this._id];
		}, e.prototype.set = function(e, t) {
			var n = this._guard(e);
			return L4 ? Object.defineProperty(n, this._id, {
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
function B4(e, t) {
	if (this.type !== "image") {
		var n = this.style;
		this.__isEmptyBrush ? (n.stroke = e, n.fill = t || Q.color.neutral00, n.lineWidth = 2) : this.shape.symbolType === "line" ? n.stroke = e : n.fill = e, this.markRedraw();
	}
}
function V4(e, t, n, r, i, a, o) {
	var s = e.indexOf("empty") === 0;
	s && (e = e.substr(5, 1).toLowerCase() + e.substr(6));
	var c = e.indexOf("image://") === 0 ? ph(e.slice(8), new Y(t, n, r, i), o ? "center" : "cover") : e.indexOf("path://") === 0 ? fh(e.slice(7), {}, new Y(t, n, r, i), o ? "center" : "cover") : new Z4({ shape: {
		symbolType: e,
		x: t,
		y: n,
		width: r,
		height: i
	} });
	return c.__isEmptyBrush = s, c.setColor = B4, a && c.setColor(a), c;
}
function H4(e) {
	return B(e) || (e = [+e, +e]), [e[0] || 0, e[1] || 0];
}
function U4(e, t) {
	if (e != null) return B(e) || (e = [e, e]), [Es(e[0], t[0]) || 0, Es(W(e[1], e[0]), t[1]) || 0];
}
var W4, G4, K4, q4, J4, Y4, X4, Z4, Q4 = t((() => {
	q(), tg(), Zn(), fo(), X(), F1(), W4 = Qu.extend({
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
	}), G4 = Qu.extend({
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
	}), K4 = Qu.extend({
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
	}), q4 = Qu.extend({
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
	}), J4 = {
		line: vm,
		rect: gd,
		roundRect: gd,
		square: gd,
		circle: Np,
		diamond: G4,
		pin: K4,
		arrow: q4,
		triangle: W4
	}, Y4 = {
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
	}, X4 = {}, R(J4, function(e, t) {
		X4[t] = new e();
	}), Z4 = Qu.extend({
		type: "symbol",
		shape: {
			symbolType: "",
			x: 0,
			y: 0,
			width: 0,
			height: 0
		},
		calculateTextPosition: function(e, t, n) {
			var r = so(e, t, n), i = this.shape;
			return i && i.symbolType === "pin" && t.position === "inside" && (r.y = n.y + n.height * .4), r;
		},
		buildPath: function(e, t, n) {
			var r = t.symbolType;
			if (r !== "none") {
				var i = X4[r];
				i || (r = "rect", i = X4[r]), Y4[r](t.x, t.y, t.width, t.height, i.shape), i.buildPath(e, i.shape, n);
			}
		}
	});
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/canvas/helper.js
function $4(e) {
	return isFinite(e);
}
function e3(e, t, n) {
	var r = t.x == null ? 0 : t.x, i = t.x2 == null ? 1 : t.x2, a = t.y == null ? 0 : t.y, o = t.y2 == null ? 0 : t.y2;
	return t.global || (r = r * n.width + n.x, i = i * n.width + n.x, a = a * n.height + n.y, o = o * n.height + n.y), r = $4(r) ? r : 0, i = $4(i) ? i : 1, a = $4(a) ? a : 0, o = $4(o) ? o : 0, e.createLinearGradient(r, a, i, o);
}
function t3(e, t, n) {
	var r = n.width, i = n.height, a = Math.min(r, i), o = t.x == null ? .5 : t.x, s = t.y == null ? .5 : t.y, c = t.r == null ? .5 : t.r;
	return t.global || (o = o * r + n.x, s = s * i + n.y, c *= a), o = $4(o) ? o : .5, s = $4(s) ? s : .5, c = c >= 0 && $4(c) ? c : .5, e.createRadialGradient(o, s, 0, o, s, c);
}
function n3(e, t, n) {
	for (var r = t.type === "radial" ? t3(e, t, n) : e3(e, t, n), i = t.colorStops, a = 0; a < i.length; a++) r.addColorStop(i[a].offset, i[a].color);
	return r;
}
function r3(e, t) {
	if (e === t || !e && !t) return !1;
	if (!e || !t || e.length !== t.length) return !0;
	for (var n = 0; n < e.length; n++) if (e[n] !== t[n]) return !0;
	return !1;
}
function i3(e) {
	return parseInt(e, 10);
}
function a3(e, t, n) {
	var r = ["width", "height"][t], i = ["clientWidth", "clientHeight"][t], a = ["paddingLeft", "paddingTop"][t], o = ["paddingRight", "paddingBottom"][t];
	if (n[r] != null && n[r] !== "auto") return parseFloat(n[r]);
	var s = document.defaultView.getComputedStyle(e);
	return (e[i] || i3(s[r]) || i3(e.style[r])) - (i3(s[a]) || 0) - (i3(s[o]) || 0) || 0;
}
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/canvas/dashStyle.js
function o3(e, t) {
	return !e || e === "solid" || !(t > 0) ? null : e === "dashed" ? [4 * t, 2 * t] : e === "dotted" ? [t] : Me(e) ? [e] : B(e) ? e : null;
}
function s3(e) {
	var t = e.style, n = t.lineDash && t.lineWidth > 0 && o3(t.lineDash, t.lineWidth), r = t.lineDashOffset;
	if (n) {
		var i = t.strokeNoScale && e.getLineScale ? e.getLineScale() : 1;
		i && i !== 1 && (n = z(n, function(e) {
			return e / i;
		}), r /= i);
	}
	return [n, r];
}
var c3 = t((() => {
	q();
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/canvas/graphic.js
function l3(e) {
	var t = e.stroke;
	return !(t == null || t === "none" || !(e.lineWidth > 0));
}
function u3(e) {
	return typeof e == "string" && e !== "none";
}
function d3(e) {
	var t = e.fill;
	return t != null && t !== "none";
}
function f3(e, t) {
	if (t.fillOpacity != null && t.fillOpacity !== 1) {
		var n = e.globalAlpha;
		e.globalAlpha = t.fillOpacity * t.opacity, e.fill(), e.globalAlpha = n;
	} else e.fill();
}
function p3(e, t) {
	if (t.strokeOpacity != null && t.strokeOpacity !== 1) {
		var n = e.globalAlpha;
		e.globalAlpha = t.strokeOpacity * t.opacity, e.stroke(), e.globalAlpha = n;
	} else e.stroke();
}
function m3(e, t, n) {
	var r = rl(t.image, t.__image, n);
	if (al(r)) {
		var i = e.createPattern(r, t.repeat || "repeat");
		if (typeof DOMMatrix == "function" && i && i.setTransform) {
			var a = new DOMMatrix();
			a.translateSelf(t.x || 0, t.y || 0), a.rotateSelf(0, 0, (t.rotation || 0) * gt), a.scaleSelf(t.scaleX || 1, t.scaleY || 1), i.setTransform(a);
		}
		return i;
	}
}
function h3(e, t, n, r, i) {
	var a, o = l3(n), s = d3(n), c = n.strokePercent, l = c < 1, u = !t.path;
	(!t.silent || l) && u && t.createPathProxy();
	var d = t.path || A3, f = t.__dirty;
	if (!r) {
		var p = n.fill, m = n.stroke, h = s && !!p.colorStops, g = o && !!m.colorStops, _ = s && !!p.image, v = o && !!m.image, y = void 0, b = void 0, x = void 0, S = void 0, C = void 0;
		(h || g) && (C = t.getBoundingRect()), h && (y = f ? n3(e, p, C) : t.__canvasFillGradient, t.__canvasFillGradient = y), g && (b = f ? n3(e, m, C) : t.__canvasStrokeGradient, t.__canvasStrokeGradient = b), _ && (x = f || !t.__canvasFillPattern ? m3(e, p, t) : t.__canvasFillPattern, t.__canvasFillPattern = x), v && (S = f || !t.__canvasStrokePattern ? m3(e, m, t) : t.__canvasStrokePattern, t.__canvasStrokePattern = S), h ? e.fillStyle = y : _ && (x ? e.fillStyle = x : s = !1), g ? e.strokeStyle = b : v && (S ? e.strokeStyle = S : o = !1);
	}
	var w = t.getGlobalScale();
	d.setScale(w[0], w[1], t.segmentIgnoreThreshold);
	var T, E;
	e.setLineDash && n.lineDash && (a = s3(t), T = a[0], E = a[1]);
	var D = !0;
	(u || f & 4) && (d.setDPR(e.dpr), l ? d.setContext(null) : (d.setContext(e), D = !1), d.reset(), t.buildPath(d, t.shape, r), d.toStatic(), t.pathUpdated()), D && d.rebuildPath(e, l ? c : 1), T && (e.setLineDash(T), e.lineDashOffset = E), r ? (i.batchFill = s, i.batchStroke = o) : n.strokeFirst ? (o && p3(e, n), s && f3(e, n)) : (s && f3(e, n), o && p3(e, n)), T && e.setLineDash([]);
}
function g3(e, t, n) {
	var r = t.__image = rl(n.image, t.__image, t, t.onload);
	if (r && al(r)) {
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
function _3(e, t, n) {
	var r, i = n.text;
	if (i != null && (i += ""), i) {
		e.font = n.font || "12px sans-serif", e.textAlign = n.textAlign, e.textBaseline = n.textBaseline;
		var a = void 0, o = void 0;
		e.setLineDash && n.lineDash && (r = s3(t), a = r[0], o = r[1]), a && (e.setLineDash(a), e.lineDashOffset = o), n.strokeFirst ? (l3(n) && e.strokeText(i, n.x, n.y), d3(n) && e.fillText(i, n.x, n.y)) : (d3(n) && e.fillText(i, n.x, n.y), l3(n) && e.strokeText(i, n.x, n.y)), a && e.setLineDash([]);
	}
}
function v3(e, t, n, r, i) {
	var a = !1;
	if (!r && (n = n || {}, t === n)) return !1;
	if (r || t.opacity !== n.opacity) {
		T3(e, i), a = !0;
		var o = Math.max(Math.min(t.opacity, 1), 0);
		e.globalAlpha = isNaN(o) ? Nl.opacity : o;
	}
	(r || t.blend !== n.blend) && (a || (T3(e, i), a = !0), e.globalCompositeOperation = t.blend || Nl.blend);
	for (var s = 0; s < j3.length; s++) {
		var c = j3[s];
		(r || t[c] !== n[c]) && (a || (T3(e, i), a = !0), e[c] = e.dpr * (t[c] || 0));
	}
	return (r || t.shadowColor !== n.shadowColor) && (a || (T3(e, i), a = !0), e.shadowColor = t.shadowColor || Nl.shadowColor), a;
}
function y3(e, t, n, r, i) {
	var a = t.style, o = r ? null : n && n.style || {};
	if (a === o) return !1;
	var s = v3(e, a, o, r, i);
	if ((r || a.fill !== o.fill) && (s || (T3(e, i), s = !0), u3(a.fill) && (e.fillStyle = a.fill)), (r || a.stroke !== o.stroke) && (s || (T3(e, i), s = !0), u3(a.stroke) && (e.strokeStyle = a.stroke)), (r || a.opacity !== o.opacity) && (s || (T3(e, i), s = !0), e.globalAlpha = a.opacity == null ? 1 : a.opacity), t.hasStroke()) {
		var c = a.lineWidth / (a.strokeNoScale && t.getLineScale ? t.getLineScale() : 1);
		e.lineWidth !== c && (s || (T3(e, i), s = !0), e.lineWidth = c);
	}
	for (var l = 0; l < M3.length; l++) {
		var u = M3[l], d = u[0];
		(r || a[d] !== o[d]) && (s || (T3(e, i), s = !0), e[d] = a[d] || u[1]);
	}
	return s;
}
function b3(e, t, n, r, i) {
	return v3(e, t.style, n && n.style, r, i);
}
function x3(e, t) {
	var n = t.transform, r = e.dpr || 1;
	n ? e.setTransform(r * n[0], r * n[1], r * n[2], r * n[3], r * n[4], r * n[5]) : e.setTransform(r, 0, 0, r, 0, 0);
}
function S3(e, t, n) {
	for (var r = !1, i = 0; i < e.length; i++) {
		var a = e[i];
		r = r || a.isZeroArea(), x3(t, a), t.beginPath(), a.buildPath(t, a.shape), t.clip();
	}
	n.allClipped = r;
}
function C3(e, t) {
	return e && t ? e[0] !== t[0] || e[1] !== t[1] || e[2] !== t[2] || e[3] !== t[3] || e[4] !== t[4] || e[5] !== t[5] : !(!e && !t);
}
function w3(e) {
	var t = d3(e), n = l3(e);
	return !(e.lineDash || !(+t ^ n) || t && typeof e.fill != "string" || n && typeof e.stroke != "string" || e.strokePercent < 1 || e.strokeOpacity < 1 || e.fillOpacity < 1);
}
function T3(e, t) {
	t.batchFill && (t.batchFill = !1, e.fill()), t.batchStroke && (t.batchStroke = !1, e.stroke());
}
function E3(e, t) {
	var n = {
		inHover: !1,
		viewWidth: 0,
		viewHeight: 0,
		beforeBrushParam: {}
	};
	D3(e, t, n), O3(e, n);
}
function D3(e, t, n) {
	var r = t.transform;
	if (!t.shouldBePainted(n.viewWidth, n.viewHeight, !1, !1)) t.__dirty &= -2, t.__isRendered = !1;
	else {
		var i = t.__clipPaths, a = n.prevElClipPaths, o = t.style, s = !1, c = !1;
		if ((!a || r3(i, a)) && (a && (T3(e, n), e.restore(), c = s = !0, n.prevElClipPaths = null, n.allClipped = !1, n.prevEl = null), i && i.length && (T3(e, n), e.save(), S3(i, e, n), s = !0, n.prevElClipPaths = i)), n.allClipped) t.__dirty &= -2, t.__isRendered = !1;
		else {
			t.beforeBrush && t.beforeBrush(n.beforeBrushParam), t.innerBeforeBrush();
			var l = n.prevEl;
			l || (c = s = !0);
			var u = t instanceof Qu && t.autoBatch && w3(o);
			s || C3(r, l.transform) ? (T3(e, n), x3(e, t)) : u || T3(e, n), t instanceof Qu ? (n.lastDrawType !== N3 && (c = !0, n.lastDrawType = N3), y3(e, t, l, c, n), u && (n.batchFill || n.batchStroke) || e.beginPath(), h3(e, t, o, u, n)) : t instanceof td ? (n.lastDrawType !== F3 && (c = !0, n.lastDrawType = F3), y3(e, t, l, c, n), _3(e, t, o)) : t instanceof od ? (n.lastDrawType !== P3 && (c = !0, n.lastDrawType = P3), b3(e, t, l, c, n), g3(e, t, o)) : t.getTemporalDisplayables && (n.lastDrawType !== I3 && (c = !0, n.lastDrawType = I3), k3(e, t, n)), t.innerAfterBrush(), t.afterBrush && (u && T3(e, n), t.afterBrush()), n.prevEl = t, t.__dirty = 0, t.__isRendered = !0;
		}
	}
}
function O3(e, t) {
	T3(e, t), t.prevElClipPaths && e.restore();
}
function k3(e, t, n) {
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
		c.beforeBrush && c.beforeBrush(n.beforeBrushParam), c.innerBeforeBrush(), D3(e, c, a), c.innerAfterBrush(), c.afterBrush && c.afterBrush(), a.prevEl = c;
	}
	O3(e, a);
	for (var l = 0, u = i.length; l < u; l++) {
		var c = i[l];
		c.beforeBrush && c.beforeBrush(n.beforeBrushParam), c.innerBeforeBrush(), D3(e, c, a), c.innerAfterBrush(), c.afterBrush && c.afterBrush(), a.prevEl = c;
	}
	O3(e, a), t.clearTemporalDisplayables(), t.notClear = !0, e.restore();
}
var A3, j3, M3, N3, P3, F3, I3, L3 = t((() => {
	Bl(), xu(), sl(), $u(), sd(), nd(), q(), c3(), xr(), he(), A3 = new bu(!0), j3 = [
		"shadowBlur",
		"shadowOffsetX",
		"shadowOffsetY"
	], M3 = [
		["lineCap", "butt"],
		["lineJoin", "miter"],
		["miterLimit", 10]
	], N3 = 1, P3 = 2, F3 = 3, I3 = 4;
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/decal.js
function R3(e, t) {
	if (e === "none") return null;
	var n = t.getDevicePixelRatio(), r = t.getZr(), i = r.painter.type === "svg";
	e.dirty && W3.delete(e);
	var a = W3.get(e);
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
	return c(s), s.rotation = o.rotation, s.scaleX = s.scaleY = i ? 1 : 1 / n, W3.set(e, s), e.dirty = !1, s;
	function c(e) {
		for (var t = [n], a = !0, s = 0; s < K3.length; ++s) {
			var c = o[K3[s]];
			if (c != null && !B(c) && !H(c) && !Me(c) && typeof c != "boolean") {
				a = !1;
				break;
			}
			t.push(c);
		}
		var l;
		if (a) {
			l = t.join(",") + (i ? "-svg" : "");
			var u = G3.get(l);
			u && (i ? e.svgElement = u : e.image = u);
		}
		var d = B3(o.dashArrayX), f = V3(o.dashArrayY), p = z3(o.symbol), m = H3(d), h = U3(f), g = !i && me.createCanvas(), _ = i && {
			tag: "g",
			attrs: {},
			key: "dcl",
			children: []
		}, v = b(), y;
		g && (g.width = v.width * n, g.height = v.height * n, y = g.getContext("2d")), x(), a && G3.put(l, g || _), e.image = g, e.svgElement = _, e.svgWidth = v.width, e.svgHeight = v.height;
		function b() {
			for (var e = 1, t = 0, n = m.length; t < n; ++t) e = ds(e, m[t]);
			for (var r = 1, t = 0, n = p.length; t < n; ++t) r = ds(r, p[t].length);
			e *= r;
			var i = h * m.length * p.length;
			return {
				width: Math.max(1, Math.min(e, o.maxTileWidth)),
				height: Math.max(1, Math.min(i, o.maxTileHeight))
			};
		}
		function x() {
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
						m += d[l][b], ++x, ++b, b === d[l].length && (b = 0);
					}
					++l, l === d.length && (l = 0);
				}
				a += f[s], ++c, ++s, s === f.length && (s = 0);
			}
			function k(e, t, a, s, c) {
				var l = i ? 1 : n, u = V4(c, e * l, t * l, a * l, s * l, o.color, o.symbolKeepAspect);
				if (i) {
					var d = r.painter.renderOneToVNode(u);
					d && _.children.push(d);
				} else E3(y, u);
			}
		}
	}
}
function z3(e) {
	if (!e || e.length === 0) return [["rect"]];
	if (H(e)) return [[e]];
	for (var t = !0, n = 0; n < e.length; ++n) if (!H(e[n])) {
		t = !1;
		break;
	}
	if (t) return z3([e]);
	for (var r = [], n = 0; n < e.length; ++n) H(e[n]) ? r.push([e[n]]) : r.push(e[n]);
	return r;
}
function B3(e) {
	if (!e || e.length === 0) return [[0, 0]];
	if (Me(e)) {
		var t = Math.ceil(e);
		return [[t, t]];
	}
	for (var n = !0, r = 0; r < e.length; ++r) if (!Me(e[r])) {
		n = !1;
		break;
	}
	if (n) return B3([e]);
	for (var i = [], r = 0; r < e.length; ++r) if (Me(e[r])) {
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
function V3(e) {
	if (!e || typeof e == "object" && e.length === 0) return [0, 0];
	if (Me(e)) {
		var t = Math.ceil(e);
		return [t, t];
	}
	var n = z(e, function(e) {
		return Math.ceil(e);
	});
	return e.length % 2 ? n.concat(n) : n;
}
function H3(e) {
	return z(e, function(e) {
		return U3(e);
	});
}
function U3(e) {
	for (var t = 0, n = 0; n < e.length; ++n) t += e[n];
	return e.length % 2 == 1 ? t * 2 : t;
}
var W3, G3, K3, q3 = t((() => {
	z4(), di(), q(), X(), Q4(), L3(), he(), W3 = new R4(), G3 = new ui(100), K3 = [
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
function J3(e, t) {
	e.eachRawSeries(function(n) {
		if (!e.isSeriesFiltered(n)) {
			var r = n.getData();
			r.hasItemVisual() && r.each(function(e) {
				var n = r.getItemVisual(e, "decal");
				if (n) {
					var i = r.ensureUniqueItemVisual(e, "style");
					i.decal = R3(n, t);
				}
			});
			var i = r.getVisual("decal");
			if (i) {
				var a = r.getVisual("style");
				a.decal = R3(i, t);
			}
		}
	});
}
var Y3, X3 = t((() => {
	q3(), Z(), Y3 = Dc(J3);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/core/echarts.js
function Z3(e) {
	return function() {
		var t = [...arguments];
		if (this.isDisposed()) this.id;
		else return $3(this, e, t);
	};
}
function Q3(e) {
	return function() {
		var t = [...arguments];
		return $3(this, e, t);
	};
}
function $3(e, t, n) {
	return n[0] = n[0] && n[0].toLowerCase(), Rt.prototype[t].apply(e, n);
}
function e6(e, t, n) {
	var r = !(n && n.ssr);
	if (r) {
		var i = t6(e);
		if (i) return i;
	}
	var a = new ub(e, t, n);
	return a.id = "ec_" + Cb++, xb[a.id] = a, r && sc(e, wb, a.id), ob(a), x4.trigger("afterinit", a), a;
}
function t6(e) {
	return xb[cc(e, wb)];
}
function n6(e, t) {
	yb[e] = t;
}
function r6(e) {
	xe(_b, e) < 0 && _b.push(e);
}
function i6(e, t) {
	f6(gb, e, t, x6);
}
function a6(e) {
	s6("afterinit", e);
}
function o6(e) {
	s6("afterupdate", e);
}
function s6(e, t) {
	x4.on(e, t);
}
function c6(e, t, n) {
	var r, i, a, o, s;
	V(t) && (n = t, t = ""), U(e) ? (r = e.type, i = e.event, o = e.update, s = e.publishNonRefinedEvent, n || (n = e.action), a = e.refineEvent) : (r = e, i = t);
	function c(e) {
		return e.toLowerCase();
	}
	i = c(i || r);
	var l = a ? c(r) : i;
	pb[r] || (Ue(R6.test(r) && R6.test(i)), a && Ue(i !== r), pb[r] = {
		actionType: r,
		refinedEventType: i,
		nonRefinedEventType: l,
		update: o,
		action: n,
		refineEvent: a
	}, hb[i] = 1, a && s && (hb[l] = 1), mb[l] = r);
}
function l6(e, t) {
	l1.register(e, t);
}
function u6(e, t) {
	f6(vb, e, t, C6, "layout", !0);
}
function d6(e, t) {
	f6(vb, e, t, E6, "visual", !0);
}
function f6(e, t, n, r, i, a) {
	if ((V(t) || U(t)) && (n = t, t = r), !(xe(Tb, n) >= 0)) {
		Tb.push(n);
		var o = X2.wrapStageHandler(n, i);
		o.__prio = t, o.__raw = n, e.push(o);
	}
}
function p6(e, t) {
	bb[e] = t;
}
function m6(e, t, n) {
	var r = w4("registerMap");
	r && r(e, t, n);
}
function h6(e, t, n, r) {
	return { eventContent: {
		selected: Ff(n),
		isFromClick: t.isFromClick || !1
	} };
}
var g6, _6, v6, y6, b6, x6, S6, C6, w6, T6, E6, D6, O6, k6, A6, j6, M6, N6, P6, F6, I6, L6, R6, z6, B6, V6, H6, U6, W6, G6, K6, q6, J6, Y6, X6, Z6, Q6, $6, eb, tb, nb, rb, ib, ab, ob, sb, cb, lb, ub, db, fb, pb, mb, hb, gb, _b, vb, yb, bb, xb, Sb, Cb, wb, Tb, Eb, Db = t((() => {
	M(), Ho(), q(), ce(), br(), zt(), b0(), Qd(), d1(), D0(), $0(), rv(), o2(), c2(), y2(), tg(), zd(), sp(), Z(), E2(), I2(), z2(), t4(), o4(), Yc(), c4(), Jd(), p4(), Fs(), y4(), sy(), t_(), S4(), he(), E4(), F4(), V1(), X3(), g6 = 1, _6 = 800, v6 = 900, y6 = 920, b6 = 1e3, x6 = 2e3, S6 = 5e3, C6 = 1e3, w6 = 1100, T6 = 2e3, E6 = 3e3, D6 = 4e3, O6 = 4500, k6 = 4600, A6 = 5e3, j6 = 6e3, M6 = 7e3, N6 = {
		PROCESSOR: {
			SERIES_FILTER: _6,
			AXIS_STATISTICS: y6,
			FILTER: b6,
			STATISTIC: S6,
			STATISTICS: S6
		},
		VISUAL: {
			LAYOUT: C6,
			PROGRESSIVE_LAYOUT: w6,
			GLOBAL: T6,
			CHART: E6,
			POST_CHART_LAYOUT: k6,
			COMPONENT: D6,
			BRUSH: A6,
			CHART_ITEM: O6,
			ARIA: j6,
			DECAL: M6
		}
	}, P6 = "__flagInMainProcess", F6 = "__mainProcessVersion", I6 = "__pendingUpdate", L6 = "__needsUpdateStatus", R6 = /^[a-zA-Z0-9_]+$/, z6 = "__connectUpdateStatus", B6 = 0, V6 = 1, H6 = 2, U6 = function(e) {
		j(t, e);
		function t() {
			return e !== null && e.apply(this, arguments) || this;
		}
		return t;
	}(Rt), W6 = U6.prototype, W6.on = Q3("on"), W6.off = Q3("off"), ub = function(e) {
		j(t, e);
		function t(t, n, r) {
			var i = e.call(this, new s4()) || this;
			i._chartsViews = [], i._chartsMap = {}, i._componentsViews = [], i._componentsMap = {}, i._pendingActions = [], r = r || {}, i.__v_skip = !0, i._dom = t;
			var a = "canvas", o = "auto", s = !1;
			i[F6] = 1, r.ssr && Lo(function(e) {
				var t = Ld(e), n = t.dataIndex;
				if (n != null) {
					var r = G();
					return r.set("series_index", t.seriesIndex), r.set("data_index", n), t.ssrType && r.set("ssr_type", t.ssrType), r;
				}
			});
			var c = i._zr = Fo(t, {
				renderer: r.renderer || a,
				devicePixelRatio: r.devicePixelRatio,
				width: r.width,
				height: r.height,
				ssr: r.ssr,
				useDirtyRect: W(r.useDirtyRect, s),
				useCoarsePointer: W(r.useCoarsePointer, o),
				pointerSize: r.pointerSize
			});
			i._ssr = r.ssr, i._throttledZrFlush = b2(K(c.flush, c), 17), i._updateTheme(n), i._locale = Kg(r.locale || e_), i._coordSysMgr = new l1();
			var l = i._api = ab(i);
			function u(e, t) {
				return e.__prio - t.__prio;
			}
			return _r(vb, u), _r(gb, u), i._scheduler = new X2(i, l, gb, vb), i._messageCenter = new U6(), i._initEvents(), i.resize = K(i.resize, i), c.animation.on("frame", i._onframe, i), eb(c, i), tb(c, i), Ge(i), i;
		}
		return t.prototype._onframe = function() {
			if (!this._disposed) {
				var e = this._scheduler, t = this._model, n = this._api;
				if (cb(this), this[I6]) {
					var r = this[I6].silent;
					this[P6] = !0, lb(this);
					try {
						G6(this), J6.update.call(this, null, this[I6].updateParams);
					} catch (e) {
						throw this[P6] = !1, this[I6] = null, e;
					}
					this._zr.flush(), this[P6] = !1, this[I6] = null, Q6.call(this, r), $6.call(this, r);
				} else if (e.unfinished) {
					var i = g6;
					do {
						e.unfinished = !1;
						var a = me.getTime();
						e.performSeriesTasks(t), e.performDataProcessorTasks(t), X6(this, t), e.performVisualTasks(t), ib(this, this._model, n, "remain", {}), i -= me.getTime() - a;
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
			if (!this[P6]) {
				if (this._disposed) this.id;
				else {
					var r, i, a;
					if (U(t) && (n = t.lazyUpdate, r = t.silent, i = t.replaceMerge, a = t.transition, t = t.notMerge), this[P6] = !0, lb(this), !this._model || t) {
						var o = new E0(this._api), s = this._theme, c = this._model = new y0();
						c.scheduler = this._scheduler, c.ssr = this._ssr, c.init(null, null, null, s, this._locale, o);
					}
					this._model.setOption(e, { replaceMerge: i }, _b);
					var l = {
						seriesTransition: a,
						optionChanged: !0
					};
					if (n) this[I6] = {
						silent: r,
						updateParams: l
					}, this[P6] = !1, this.getZr().wakeUp();
					else {
						try {
							G6(this), J6.update.call(this, null, l);
						} catch (e) {
							throw this[I6] = null, this[P6] = !1, e;
						}
						this._ssr || this._zr.flush(), this[I6] = null, this[P6] = !1, Q6.call(this, r), $6.call(this, r);
					}
				}
			}
		}, t.prototype.setTheme = function(e, t) {
			if (!this[P6]) {
				if (this._disposed) this.id;
				else {
					var n = this._model;
					if (n) {
						var r = t && t.silent, i = null;
						this[I6] && (r ?? (r = this[I6].silent), i = this[I6].updateParams, this[I6] = null), this[P6] = !0, lb(this);
						try {
							this._updateTheme(e), n.setTheme(this._theme), G6(this), J6.update.call(this, { type: "setTheme" }, i);
						} catch (e) {
							throw this[P6] = !1, e;
						}
						this[P6] = !1, Q6.call(this, r), $6.call(this, r);
					}
				}
			}
		}, t.prototype._updateTheme = function(e) {
			H(e) && (e = yb[e]), e && (e = I(e), e && Y0(e, !0), this._theme = e);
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
				if (Sb[n]) {
					var o = a, s = a, c = -a, l = -a, u = [], d = e && e.pixelRatio || this.getDevicePixelRatio();
					R(xb, function(a, d) {
						if (a.group === n) {
							var f = t ? a.getZr().painter.getSvgDom().innerHTML : a.renderToCanvas(I(e)), p = a.getDom().getBoundingClientRect();
							o = r(p.left, o), s = r(p.top, s), c = i(p.right, c), l = i(p.bottom, l), u.push({
								dom: f,
								left: p.left,
								top: p.top
							});
						}
					}), o *= d, s *= d, c *= d, l *= d;
					var f = c - o, p = l - s, m = me.createCanvas(), h = Fo(m, { renderer: t ? "svg" : "canvas" });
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
					return e.connectedBackgroundColor && h.add(new gd({
						shape: {
							x: 0,
							y: 0,
							width: f,
							height: p
						},
						style: { fill: e.connectedBackgroundColor }
					})), R(u, function(e) {
						var t = new od({ style: {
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
			return Y6(this, "convertToPixel", e, t, n);
		}, t.prototype.convertToLayout = function(e, t, n) {
			return Y6(this, "convertToLayout", e, t, n);
		}, t.prototype.convertFromPixel = function(e, t, n) {
			return Y6(this, "convertFromPixel", e, t, n);
		}, t.prototype.containPixel = function(e, t) {
			if (this._disposed) this.id;
			else {
				var n = this._model, r;
				return R(rc(n, e), function(e, n) {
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
			var n = rc(this._model, e, { defaultMainType: "series" }), r = n.seriesModel.getData(), i = n.hasOwnProperty("dataIndexInside") ? n.dataIndexInside : n.hasOwnProperty("dataIndex") ? r.indexOfRawIndex(n.dataIndex) : null;
			return i == null ? h4(r, t) : m4(r, i, t);
		}, t.prototype.getViewOfComponentModel = function(e) {
			return this._componentsMap[e.__viewId];
		}, t.prototype.getViewOfSeriesModel = function(e) {
			return this._chartsMap[e.__viewId];
		}, t.prototype._initEvents = function() {
			var e = this;
			R(fb, function(t) {
				var n = function(n) {
					var r = e.getModel(), i = n.target, a;
					if (t === "globalout" ? a = {} : i && b4(i, function(e) {
						var t = Ld(e);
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
			R(hb, function(n, r) {
				t.on(r, function(t) {
					e.trigger(r, t);
				});
			}), v4(t, this, this._api);
		}, t.prototype.isDisposed = function() {
			return this._disposed;
		}, t.prototype.clear = function() {
			this._disposed ? this.id : this.setOption({ series: [] }, !0);
		}, t.prototype.dispose = function() {
			if (this._disposed) this.id;
			else {
				this._disposed = !0, this.getDom() && sc(this.getDom(), wb, "");
				var e = this, t = e._api, n = e._model;
				R(e._componentsViews, function(e) {
					e.dispose(n, t);
				}), R(e._chartsViews, function(e) {
					e.dispose(n, t);
				}), e._zr.dispose(), e._dom = e._model = e._chartsMap = e._componentsMap = e._chartsViews = e._componentsViews = e._scheduler = e._api = e._zr = e._throttledZrFlush = e._theme = e._coordSysMgr = e._messageCenter = null, delete xb[e.id];
			}
		}, t.prototype.resize = function(e) {
			if (!this[P6]) {
				if (this._disposed) this.id;
				else {
					this._zr.resize(e);
					var t = this._model;
					if (this._loadingFX && this._loadingFX.resize(), t) {
						var n = t.resetOption("media"), r = e && e.silent;
						this[I6] && (r ?? (r = this[I6].silent), n = !0, this[I6] = null), this[P6] = !0, lb(this);
						try {
							n && G6(this), J6.update.call(this, {
								type: "resize",
								animation: L({ duration: 0 }, e && e.animation)
							});
						} catch (e) {
							throw this[P6] = !1, e;
						}
						this[P6] = !1, Q6.call(this, r), $6.call(this, r);
					}
				}
			}
		}, t.prototype.showLoading = function(e, t) {
			if (this._disposed) this.id;
			else if (U(e) && (t = e, e = ""), e = e || "default", this.hideLoading(), bb[e]) {
				var n = bb[e](this._api, t), r = this._zr;
				this._loadingFX = n, r.add(n);
			}
		}, t.prototype.hideLoading = function() {
			this._disposed ? this.id : (this._loadingFX && this._zr.remove(this._loadingFX), this._loadingFX = null);
		}, t.prototype.makeActionFromEvent = function(e) {
			var t = L({}, e);
			return t.type = mb[e.type], t;
		}, t.prototype.dispatchAction = function(e, t) {
			if (this._disposed) this.id;
			else if (U(t) || (t = { silent: !!t }), pb[e.type] && this._model) {
				if (this[P6]) this._pendingActions.push(e);
				else {
					var n = t.silent;
					Z6.call(this, e, n);
					var r = t.flush;
					r ? this._zr.flush() : r !== !1 && N.browser.weChat && this._throttledZrFlush(), Q6.call(this, n), $6.call(this, n);
				}
			}
		}, t.prototype.updateLabelLayout = function() {
			x4.trigger("series:layoutlabels", this._model, this._api, { updatedSeries: [] });
		}, t.prototype.appendData = function(e) {
			if (this._disposed) this.id;
			else {
				var t = e.seriesIndex;
				this.getModel().getSeriesByIndex(t).appendData(e), this._scheduler.unfinished = !0, this.getZr().wakeUp();
			}
		}, t.internalField = function() {
			G6 = function(e) {
				A4(e._model);
				var t = e._scheduler;
				t.restorePipelines(e._zr, e._model), t.prepareStageTasks(), K6(e, !0), K6(e, !1), t.plan();
			}, K6 = function(e, t) {
				for (var n = e._model, r = e._scheduler, i = t ? e._componentsViews : e._chartsViews, a = t ? e._componentsMap : e._chartsMap, o = e._zr, s = e._api, c = 0; c < i.length; c++) i[c].__alive = !1;
				t ? n.eachComponent(function(e, t) {
					e !== "series" && l(t);
				}) : n.eachSeries(l);
				function l(e) {
					var c = e.__requireNewView;
					e.__requireNewView = !1;
					var l = "_ec_" + e.id + "_" + e.type, u = !c && a[l];
					if (!u) {
						var d = Fc(e.type);
						u = new (t ? s2.getClass(d.main, d.sub) : _2.getClass(d.sub))(), u.init(n, s), a[l] = u, i.push(u), o.add(u.group);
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
			}, q6 = function(e, t, n, r, i) {
				var a = e._model;
				if (a.setUpdatePayload(n), !r) {
					R([].concat(e._componentsViews).concat(e._chartsViews), l);
					return;
				}
				var o = oc(n, r, i), s = n.excludeSeriesId, c;
				s != null && (c = G(), R(Ls(s), function(e) {
					var t = Xs(e, null);
					t != null && c.set(t, !0);
				})), a && a.eachComponent(o, function(t) {
					if (!(c && c.get(t.id) != null)) {
						if (Gf(n)) {
							if (t instanceof a2) n.type === "highlight" && !n.notBlur && !t.get(["emphasis", "disabled"]) && kf(t, n, e._api);
							else {
								var r = Af(t.mainType, t.componentIndex, n.name, e._api), i = r.focusSelf, a = r.dispatchers;
								n.type === "highlight" && i && !n.notBlur && Of(t.mainType, t.componentIndex, e._api), a && R(a, function(e) {
									n.type === "highlight" ? yf(e) : bf(e);
								});
							}
						} else Wf(n) && t instanceof a2 && (Nf(t, n, e._api), Pf(t), sb(e));
					}
				}, e), a && a.eachComponent(o, function(t) {
					c && c.get(t.id) != null || l(e[r === "series" ? "_chartsMap" : "_componentsMap"][t.__viewId]);
				}, e);
				function l(r) {
					r && r.__alive && r[t] && r[t](r.__model, a, e._api, n);
				}
			}, J6 = {
				prepareAndUpdate: function(e) {
					G6(this), J6.update.call(this, e, e && { optionChanged: e.newOption != null });
				},
				update: function(t, n) {
					var r = this._model, i = this._api, a = this._zr, o = this._coordSysMgr, s = this._scheduler;
					if (r) {
						j4(r), r.setUpdatePayload(t), s.restoreData(r, t), s.performSeriesTasks(r), o.create(r, i), x4.trigger("coordsys:aftercreate", r, i), s.performDataProcessorTasks(r, t), X6(this, r), o.update(r, i), e(r), s.performVisualTasks(r, t);
						var c = r.get("backgroundColor") || "transparent";
						a.setBackgroundColor(c);
						var l = r.get("darkMode");
						l != null && l !== "auto" && a.setDarkMode(l), nb(this, r, i, t, n), x4.trigger("afterupdate", r, i);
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
						}), ib(t, n, r, e, {}, a), x4.trigger("afterupdate", n, r);
					}
				},
				updateView: function(t) {
					var n = this._model;
					n && (n.setUpdatePayload(t), _2.markUpdateMethod(t, "updateView"), e(n), this._scheduler.performVisualTasks(n, t, { setDirty: !0 }), nb(this, n, this._api, t, {}), x4.trigger("afterupdate", n, this._api));
				},
				updateVisual: function(t) {
					var n = this, r = this._model;
					r && (r.setUpdatePayload(t), r.eachSeries(function(e) {
						e.getData().clearAllVisual();
					}), _2.markUpdateMethod(t, "updateVisual"), e(r), this._scheduler.performVisualTasks(r, t, {
						visualType: "visual",
						setDirty: !0
					}), r.eachComponent(function(e, i) {
						if (e !== "series") {
							var a = n.getViewOfComponentModel(i);
							a && a.__alive && a.updateVisual(i, r, n._api, t);
						}
					}), r.eachSeries(function(e) {
						n._chartsMap[e.__viewId].updateVisual(e, r, n._api, t);
					}), x4.trigger("afterupdate", r, this._api));
				},
				updateLayout: function(e) {
					J6.update.call(this, e);
				}
			}, Y6 = function(e, t, n, r, i) {
				if (e._disposed) e.id;
				else for (var a = e._model, o = e._coordSysMgr.getCoordinateSystems(), s, c = rc(a, n), l = 0; l < o.length; l++) {
					var u = o[l];
					if (u[t] && (s = u[t](a, c, r, i)) != null) return s;
				}
			}, X6 = function(e, t) {
				var n = e._chartsMap, r = e._scheduler;
				t.eachSeries(function(e) {
					r.updateStreamModes(e, n[e.__viewId]);
				});
			}, Z6 = function(e, t) {
				var n = this, r = this.getModel(), i = e.type, a = e.escapeConnect, o = pb[i], s = (o.update || "update").split(":"), c = s.pop(), l = s[0] != null && Fc(s[0]);
				this[P6] = !0, lb(this);
				var u = [e], d = !1;
				e.batch && (d = !0, u = z(e.batch, function(t) {
					return t = be(L({}, t), e), t.batch = null, t;
				}));
				var f = [], p, m = [], h = o.nonRefinedEventType, g = Wf(e), _ = Gf(e);
				if (_ && Ef(this._api), R(u, function(t) {
					var i = o.action(t, r, n._api);
					if (o.refineEvent ? m.push(i) : p = i, p = p || L({}, t), p.type = h, f.push(p), _) {
						var a = ic(e), s = a.queryOptionMap, u = a.mainTypeSpecified ? s.keys()[0] : "series";
						q6(n, c, t, u), sb(n);
					} else g ? (q6(n, c, t, "series"), sb(n)) : l && q6(n, c, t, l.main, l.sub);
				}), c !== "none" && !_ && !g && !l) try {
					this[I6] ? (G6(this), J6.update.call(this, e), this[I6] = null) : J6[c].call(this, e);
				} catch (e) {
					throw this[P6] = !1, e;
				}
				if (p = d ? {
					type: h,
					escapeConnect: a,
					batch: f
				} : f[0], this[P6] = !1, !t) {
					var v = void 0;
					if (o.refineEvent) {
						var y = o.refineEvent(m, e, r, this._api).eventContent;
						Ue(U(y)), v = be({ type: o.refinedEventType }, y), v.fromAction = e.type, v.fromActionPayload = e, v.escapeConnect = !0;
					}
					var b = this._messageCenter;
					b.trigger(p.type, p), v && b.trigger(v.type, v);
				}
			}, Q6 = function(e) {
				for (var t = this._pendingActions; t.length;) {
					var n = t.shift();
					Z6.call(this, n, e);
				}
			}, $6 = function(e) {
				!e && this.trigger("updated");
			}, eb = function(e, t) {
				e.on("rendered", function(n) {
					t.trigger("rendered", n), e.animation.isFinished() && !t[I6] && !t._scheduler.unfinished && !t._pendingActions.length ? t.trigger("finished") : e.refresh();
				});
			}, tb = function(e, t) {
				e.on("mouseover", function(e) {
					var n = b4(e.target, Hf);
					n && (jf(n, e, t._api), sb(t));
				}).on("mouseout", function(e) {
					var n = b4(e.target, Hf);
					n && (Mf(n, e, t._api), sb(t));
				}).on("click", function(e) {
					var n = b4(e.target, function(e) {
						return Ld(e).dataIndex != null;
					}, !0);
					if (n) {
						var r = n.selected ? "unselect" : "select", i = Ld(n);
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
					_r(i, function(e, t) {
						return e.zlevel === t.zlevel ? e.z - t.z : e.zlevel - t.zlevel;
					}), R(i, function(t) {
						var n = e.getComponent(t.type, t.idx), r = t.zlevel, i = t.key;
						a != null && (r = Math.max(a, r)), i ? (r === a && i !== o && r++, o = i) : o && (r === a && r++, o = ""), a = r, n.setZLevel(r);
					});
				}
			}
			nb = function(e, n, r, i, a) {
				t(n), rb(e, n, r, i, a), R(e._chartsViews, function(e) {
					e.__alive = !1;
				}), ib(e, n, r, i, a), R(e._chartsViews, function(e) {
					e.__alive || e.remove(n, r);
				});
			}, rb = function(e, t, n, r, i, c) {
				R(c || e._componentsViews, function(e) {
					var i = e.__model;
					o(i, e), e.render(i, t, n, r), a(i, e), s(i, e);
				});
			}, ib = function(e, t, n, c, l, u) {
				var d = e._scheduler;
				l = L(l || {}, { updatedSeries: t.getSeries() }), x4.trigger("series:beforeupdate", t, n, l);
				var f = !1;
				t.eachSeries(function(t) {
					var n = e._chartsMap[t.__viewId];
					n.__alive = !0;
					var r = n.renderTask;
					d.updatePayload(r, c), o(t, n), u && u.get(t.uid) && r.dirty(), r.perform(d.getPerformArgs(r)) && (f = !0), n.group.silent = !!t.get("silent"), i(t, n), Pf(t);
				}), d.unfinished = f || d.unfinished, x4.trigger("series:layoutlabels", t, n, l), x4.trigger("series:transition", t, n, l), t.eachSeries(function(t) {
					var n = e._chartsMap[t.__viewId];
					a(t, n), s(t, n);
				}), r(e, t), x4.trigger("series:afterupdate", t, n, l);
			}, sb = function(e) {
				e[L6] = !0, e.getZr().wakeUp();
			}, lb = function(e) {
				e[F6] = (e[F6] + 1) % 1e6;
			}, cb = function(e) {
				e[L6] && (e.getZr().storage.traverse(function(e) {
					eh(e) || n(e);
				}), e[L6] = !1);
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
					var a = i > W(t.get("hoverLayerThreshold"), B1.hoverLayerThreshold) && !N.node && !N.worker;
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
				var n = e.get("blendMode") || null;
				t.eachRendered(function(e) {
					e.isGroup || (e.style.blend = n);
				});
			}
			function a(e, t) {
				if (!e.preventAutoZ) {
					var n = zh(e);
					t.eachRendered(function(e) {
						return Vh(e, n.z, n.zlevel), !0;
					});
				}
			}
			function o(e, t) {
				t.eachRendered(function(e) {
					if (!eh(e)) {
						var t = e.getTextContent(), n = e.getTextGuideLine();
						e.stateTransition && (e.stateTransition = null), t && t.stateTransition && (t.stateTransition = null), n && n.stateTransition && (n.stateTransition = null), e.hasState() ? (e.prevStates = e.currentStates, e.clearStates()) : e.prevStates && (e.prevStates = null);
					}
				});
			}
			function s(e, t) {
				var r = e.getModel("stateAnimation"), i = e.isAnimationEnabled(), a = r.get("duration"), o = a > 0 ? {
					duration: a,
					delay: r.get("delay"),
					easing: r.get("easing")
				} : null;
				t.eachRendered(function(e) {
					if (e.states && e.states.emphasis) {
						if (eh(e)) return;
						if (e instanceof Qu && Kf(e), e.__dirty) {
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
			ab = function(e) {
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
						yf(t, n), sb(e);
					}, n.prototype.leaveEmphasis = function(t, n) {
						bf(t, n), sb(e);
					}, n.prototype.enterBlur = function(t) {
						xf(t), sb(e);
					}, n.prototype.leaveBlur = function(t) {
						Sf(t), sb(e);
					}, n.prototype.enterSelect = function(t) {
						Cf(t), sb(e);
					}, n.prototype.leaveSelect = function(t) {
						wf(t), sb(e);
					}, n.prototype.getModel = function() {
						return e.getModel();
					}, n.prototype.getViewOfComponentModel = function(t) {
						return e.getViewOfComponentModel(t);
					}, n.prototype.getViewOfSeriesModel = function(t) {
						return e.getViewOfSeriesModel(t);
					}, n.prototype.getECUpdateCycleVersion = function() {
						return e[F6];
					}, n.prototype.usingTHL = function() {
						return e._usingTHL;
					}, n;
				}(Zd))(e);
			}, ob = function(e) {
				function t(e, t) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r[z6] = t;
					}
				}
				R(mb, function(n, r) {
					e._messageCenter.on(r, function(n) {
						if (Sb[e.group] && e[z6] !== B6) {
							if (n && n.escapeConnect) return;
							var r = e.makeActionFromEvent(n), i = [];
							R(xb, function(t) {
								t !== e && t.group === e.group && i.push(t);
							}), t(i, B6), R(i, function(e) {
								e[z6] !== V6 && e.dispatchAction(r);
							}), t(i, H6);
						}
					});
				});
			};
		}(), t;
	}(Rt), db = ub.prototype, db.on = Z3("on"), db.off = Z3("off"), db.one = function(e, t, n) {
		var r = this;
		function i() {
			var n = [...arguments];
			t && t.apply && t.apply(this, n), r.off(e, i);
		}
		this.on.call(this, e, i, n);
	}, fb = [
		"click",
		"dblclick",
		"mouseover",
		"mouseout",
		"mousemove",
		"mousedown",
		"mouseup",
		"globalout",
		"contextmenu"
	], pb = {}, mb = {}, hb = {}, gb = [], _b = [], vb = [], yb = {}, bb = {}, xb = {}, Sb = {}, Cb = +/* @__PURE__ */ new Date(), +/* @__PURE__ */ new Date(), wb = "_echarts_instance_", Tb = [], Eb = ty, d6(T6, M2), d6(O6, P2), d6(O6, F2), d6(T6, d4), d6(O6, f4), d6(M6, Y3), r6(Y0), i6(v6, nv), p6("default", L2), c6({
		type: $f,
		event: $f,
		update: $f
	}, Qe), c6({
		type: ep,
		event: ep,
		update: ep
	}, Qe), c6({
		type: tp,
		event: ip,
		update: tp,
		action: Qe,
		refineEvent: h6,
		publishNonRefinedEvent: !0
	}), c6({
		type: np,
		event: ip,
		update: np,
		action: Qe,
		refineEvent: h6,
		publishNonRefinedEvent: !0
	}), c6({
		type: rp,
		event: ip,
		update: rp,
		action: Qe,
		refineEvent: h6,
		publishNonRefinedEvent: !0
	}), n6("default", {}), n6("dark", a4);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/DataDiffer.js
function Ob(e) {
	return e == null ? 0 : e.length || 1;
}
function kb(e) {
	return e;
}
var Ab, jb = t((() => {
	Ab = function() {
		function e(e, t, n, r, i, a) {
			this._old = e, this._new = t, this._oldKeyGetter = n || kb, this._newKeyGetter = r || kb, this.context = i, this._diffModeMultiple = a === "multiple";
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
				var o = r[a], s = n[o], c = Ob(s);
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
				var s = i[o], c = n[s], l = r[s], u = Ob(c), d = Ob(l);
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
				var r = e[n], i = t[r], a = Ob(i);
				if (a > 1) for (var o = 0; o < a; o++) this._add && this._add(i[o]);
				else a === 1 && this._add && this._add(i);
				t[r] = null;
			}
		}, e.prototype._initIndexMap = function(e, t, n, r) {
			for (var i = this._diffModeMultiple, a = 0; a < e.length; a++) {
				var o = "_ec_" + this[r](e[a], a);
				if (i || (n[a] = o), t) {
					var s = t[o], c = Ob(s);
					c === 0 ? (t[o] = a, i && n.push(o)) : c === 1 ? t[o] = [s, a] : s.push(a);
				}
			}
		}, e;
	}();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/helper/dimensionHelper.js
function Mb(e, t) {
	var n = {}, r = n.encode = {}, i = G(), a = [], o = [], s = {};
	R(e.dimensions, function(t) {
		var n = e.getDimensionInfo(t), c = n.coordDim;
		if (c) {
			var l = n.coordDimIndex;
			Nb(r, c)[l] = t, n.isExtraCoord || (i.set(c, 1), Fb(n.type) && (a[0] = t), Nb(s, c)[l] = e.getDimensionIndex(n.name)), n.defaultTooltip && o.push(t);
		}
		Bd.each(function(e, t) {
			var i = Nb(r, t), a = n.otherDims[t];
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
	return d && d.length ? o = d.slice() : o.length || (o = a.slice()), r.defaultedLabel = a, r.defaultedTooltip = o, n.userOutput = new Ib(s, t), n;
}
function Nb(e, t) {
	return e.hasOwnProperty(t) || (e[t] = []), e[t];
}
function Pb(e) {
	return e === "category" ? "ordinal" : e === "time" ? "time" : "float";
}
function Fb(e) {
	return e !== "ordinal" && e !== "time";
}
var Ib, Lb = t((() => {
	q(), Jd(), Ib = function() {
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
})), Rb, zb = t((() => {
	q(), Rb = function() {
		function e(e) {
			this.otherDims = {}, e != null && L(this, e);
		}
		return e;
	}();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/helper/SeriesDataSchema.js
function Bb(e) {
	return e instanceof Kb;
}
function Vb(e) {
	for (var t = G(), n = 0; n < (e || []).length; n++) {
		var r = e[n], i = U(r) ? r.name : r;
		i != null && t.get(i) == null && t.set(i, n);
	}
	return t;
}
function Hb(e) {
	var t = Wb(e);
	return t.dimNameMap || (t.dimNameMap = Vb(e.dimensionsDefine));
}
function Ub(e) {
	return e > 30;
}
var Wb, Gb, Kb, qb = t((() => {
	q(), Z(), hv(), Wb = nc(), Gb = {
		float: "f",
		int: "i",
		ordinal: "o",
		number: "n",
		time: "t"
	}, Kb = function() {
		function e(e) {
			this.dimensions = e.dimensions, this._dimOmitted = e.dimensionOmitted, this.source = e.source, this._fullDimCount = e.fullDimensionCount, this._updateDimOmitted(e.dimensionOmitted);
		}
		return e.prototype.isDimensionOmitted = function() {
			return this._dimOmitted;
		}, e.prototype._updateDimOmitted = function(e) {
			this._dimOmitted = e, e && (this._dimNameMap || (this._dimNameMap = Hb(this.source)));
		}, e.prototype.getSourceDimensionIndex = function(e) {
			return W(this._dimNameMap.get(e), -1);
		}, e.prototype.getSourceDimension = function(e) {
			var t = this.source.dimensionsDefine;
			if (t) return t[e];
		}, e.prototype.makeStoreSchema = function() {
			for (var e = this._fullDimCount, t = pv(this.source), n = !Ub(e), r = "", i = [], a = 0, o = 0; a < e; a++) {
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
				}), !t || s == null || u && u.isCalculationCoord || (r += n ? s.replace(/\`/g, "`1").replace(/\$/g, "`2") : s), r += "$", r += Gb[c] || "f", l && (r += l.uid), r += "$";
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
})), Jb, Yb, Xb, Zb, Qb, $b, e8, t8, n8, r8, i8, a8, o8, s8, c8, l8 = t((() => {
	q(), Pg(), jb(), Fv(), Lb(), zb(), Jd(), Z(), zd(), hv(), vy(), qb(), Jb = U, Yb = z, Xb = typeof Int32Array > "u" ? Array : Int32Array, Zb = "e\0\0", Qb = -1, $b = [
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
	], e8 = ["_approximateExtent"], c8 = function() {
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
			Bb(e) ? (n = e.dimensions, this._dimOmitted = e.isDimensionOmitted(), this._schema = e) : (r = !0, n = e), n = n || ["x", "y"];
			for (var i = {}, a = [], o = {}, s = !1, c = {}, l = 0; l < n.length; l++) {
				var u = n[l], d = H(u) ? new Rb({ name: u }) : u instanceof Rb ? u : new Rb(u), f = d.name;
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
			if (Me(e) || e != null && !isNaN(e) && !this._getDimInfo(e) && (!this._dimOmitted || this._schema.getSourceDimensionIndex(e) < 0)) return +e;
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
			if (e instanceof _y && (i = e), !i) {
				var a = this.dimensions, o = iv(e) || we(e) ? new Dv(e, a.length) : e;
				i = new _y();
				var s = Yb(a, function(e) {
					return {
						type: r._dimInfos[e].type,
						property: e
					};
				});
				i.initData(o, s, n);
			}
			this._store = i, this._nameList = (t || []).slice(), this._idList = [], this._nameRepeatCount = {}, this._doInit(0, i.count()), this._dimSummary = Mb(this, this._schema), this.userOutput = this._dimSummary.userOutput;
		}, e.prototype.appendData = function(e) {
			var t = this._store.appendData(e);
			this._doInit(t[0], t[1]);
		}, e.prototype.appendValues = function(e, t) {
			var n = this._store.appendValues(e, t && t.length), r = n.start, i = n.end, a = this._shouldMakeIdFromName();
			if (this._updateOrdinalMeta(), t) for (var o = r; o < i; o++) {
				var s = o - r;
				this._nameList[o] = t[s], a && s8(this, o);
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
					if (!this.hasItemOption && Bs(s) && (this.hasItemOption = !0), s) {
						var c = s.name;
						r[o] == null && c != null && (r[o] = Xs(c, null));
						var l = s.id;
						i[o] == null && l != null && (i[o] = Xs(l, null));
					}
				}
				if (this._shouldMakeIdFromName()) for (var o = e; o < t; o++) s8(this, o);
				t8(this);
			}
		}, e.prototype.getApproximateExtent = function(e, t) {
			return this._approximateExtent[e] || this._store.getDataExtent(this._getStoreDimIndex(e), t);
		}, e.prototype.setApproximateExtent = function(e, t) {
			t = this.getDimension(t), this._approximateExtent[t] = e.slice();
		}, e.prototype.getCalculationInfo = function(e) {
			return this._calculationInfo[e];
		}, e.prototype.setCalculationInfo = function(e, t) {
			Jb(e) ? L(this._calculationInfo, e) : this._calculationInfo[e] = t;
		}, e.prototype.getName = function(e) {
			var t = this.getRawIndex(e), n = this._nameList[t];
			return n == null && this._nameDimIdx != null && (n = r8(this, this._nameDimIdx, t)), n ?? (n = ""), n;
		}, e.prototype._getCategory = function(e, t) {
			var n = this._store.get(e, t), r = this._store.getOrdinalMeta(e);
			return r ? r.categories[n] : n;
		}, e.prototype.getId = function(e) {
			return n8(this, this.getRawIndex(e));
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
			return B(e) ? r.getValues(Yb(e, function(e) {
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
			return r == null || isNaN(r) ? Qb : r;
		}, e.prototype.each = function(e, t, n) {
			V(e) && (n = t, t = e, e = []);
			var r = n || this, i = Yb(i8(e), this._getStoreDimIndex, this);
			this._store.each(i, r ? K(t, r) : t);
		}, e.prototype.filterSelf = function(e, t, n) {
			V(e) && (n = t, t = e, e = []);
			var r = n || this, i = Yb(i8(e), this._getStoreDimIndex, this);
			return this._store = this._store.filter(i, r ? K(t, r) : t), this;
		}, e.prototype.selectRange = function(e) {
			var t = this, n = {}, r = Oe(e), i = [];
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
			var i = n || r || this, a = Yb(i8(e), this._getStoreDimIndex, this), o = o8(this);
			return o._store = this._store.map(a, i ? K(t, i) : t), o;
		}, e.prototype.modify = function(e, t, n, r) {
			var i = n || r || this, a = Yb(i8(e), this._getStoreDimIndex, this);
			this._store.modify(a, i ? K(t, i) : t);
		}, e.prototype.downSample = function(e, t, n, r) {
			var i = o8(this);
			return i._store = this._store.downSample(this._getStoreDimIndex(e), t, n, r), i;
		}, e.prototype.minmaxDownSample = function(e, t) {
			var n = o8(this);
			return n._store = this._store.minmaxDownSample(this._getStoreDimIndex(e), t), n;
		}, e.prototype.lttbDownSample = function(e, t) {
			var n = o8(this);
			return n._store = this._store.lttbDownSample(this._getStoreDimIndex(e), t), n;
		}, e.prototype.getRawDataItem = function(e) {
			return this._store.getRawDataItem(e);
		}, e.prototype.getItemModel = function(e) {
			var t = this.hostModel, n = this.getRawDataItem(e);
			return new Ng(n, t, t && t.ecModel);
		}, e.prototype.diff = function(e) {
			var t = this;
			return new Ab(e ? e.getStore().getIndices() : [], this.getStore().getIndices(), function(t) {
				return n8(e, t);
			}, function(e) {
				return n8(t, e);
			});
		}, e.prototype.getVisual = function(e) {
			var t = this._visual;
			return t && t[e];
		}, e.prototype.setVisual = function(e, t) {
			this._visual = this._visual || {}, Jb(e) ? L(this._visual, e) : this._visual[e] = t;
		}, e.prototype.getItemVisual = function(e, t) {
			var n = this._itemVisuals[e];
			return (n && n[t]) ?? this.getVisual(t);
		}, e.prototype.hasItemVisual = function() {
			return this._itemVisuals.length > 0;
		}, e.prototype.ensureUniqueItemVisual = function(e, t) {
			var n = this._itemVisuals, r = n[e];
			r || (r = n[e] = {});
			var i = r[t];
			return i ?? (i = this.getVisual(t), B(i) ? i = i.slice() : Jb(i) && (i = L({}, i)), r[t] = i), i;
		}, e.prototype.setItemVisual = function(e, t, n) {
			var r = this._itemVisuals[e] || {};
			this._itemVisuals[e] = r, Jb(t) ? L(r, t) : r[t] = n;
		}, e.prototype.clearAllVisual = function() {
			this._visual = {}, this._itemVisuals = [];
		}, e.prototype.setLayout = function(e, t) {
			Jb(e) ? L(this._layout, e) : this._layout[e] = t;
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
			Rd(n, this.dataType, e, t), this._graphicEls[e] = t;
		}, e.prototype.getItemGraphicEl = function(e) {
			return this._graphicEls[e];
		}, e.prototype.eachItemGraphicEl = function(e, t) {
			R(this._graphicEls, function(n, r) {
				n && e && e.call(t, n, r);
			});
		}, e.prototype.cloneShallow = function(t) {
			return t || (t = new e(this._schema ? this._schema : Yb(this.dimensions, this._getDimInfo, this), this.hostModel)), a8(t, this), t._store = this._store, t;
		}, e.prototype.wrapMethod = function(e, t) {
			var n = this[e];
			V(n) && (this.__wrappedMethods = this.__wrappedMethods || [], this.__wrappedMethods.push(e), this[e] = function() {
				var e = n.apply(this, arguments);
				return t.apply(this, [e].concat(Ve(arguments)));
			});
		}, e.internalField = function() {
			t8 = function(e) {
				var t = e._invertedIndicesMap;
				R(t, function(n, r) {
					var i = e._dimInfos[r], a = i.ordinalMeta, o = e._store;
					if (a) {
						n = t[r] = new Xb(a.categories.length);
						for (var s = 0; s < n.length; s++) n[s] = Qb;
						for (var s = 0; s < o.count(); s++) n[o.get(i.storeDimIndex, s)] = s;
					}
				});
			}, r8 = function(e, t, n) {
				return Xs(e._getCategory(t, n), null);
			}, n8 = function(e, t) {
				var n = e._idList[t];
				return n == null && e._idDimIdx != null && (n = r8(e, e._idDimIdx, t)), n ?? (n = Zb + t), n;
			}, i8 = function(e) {
				return B(e) || (e = e == null ? [] : [e]), e;
			}, o8 = function(t) {
				var n = new e(t._schema ? t._schema : Yb(t.dimensions, t._getDimInfo, t), t.hostModel);
				return a8(n, t), n;
			}, a8 = function(e, t) {
				R($b.concat(t.__wrappedMethods || []), function(n) {
					t.hasOwnProperty(n) && (e[n] = t[n]);
				}), e.__wrappedMethods = t.__wrappedMethods, R(e8, function(n) {
					e[n] = I(t[n]);
				}), e._calculationInfo = L({}, t._calculationInfo);
			}, s8 = function(e, t) {
				var n = e._nameList, r = e._idList, i = e._nameDimIdx, a = e._idDimIdx, o = n[t], s = r[t];
				if (o == null && i != null && (n[t] = o = r8(e, i, t)), s == null && a != null && (r[t] = s = r8(e, a, t)), s == null && o != null) {
					var c = e._nameRepeatCount, l = c[o] = (c[o] || 0) + 1;
					s = o, l > 1 && (s += "__ec__" + l), r[t] = s;
				}
			};
		}(), e;
	}();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/helper/createDimensions.js
function u8(e, t) {
	iv(e) || (e = ov(e)), t = t || {};
	var n = t.coordDimensions || [], r = t.dimensionsDefine || e.dimensionsDefine || [], i = G(), a = [], o = d8(e, n, r, t.dimensionsCount), s = t.canOmitUnusedDimensions && Ub(o), c = r === e.dimensionsDefine, l = c ? Hb(e) : Vb(r), u = t.encodeDefine;
	!u && t.encodeDefaulter && (u = t.encodeDefaulter(e, o));
	for (var d = G(u), f = new py(o), p = 0; p < f.length; p++) f[p] = -1;
	function m(e) {
		var t = f[e];
		if (t < 0) {
			var n = r[e], i = U(n) ? n : { name: n }, o = new Rb(), s = i.name;
			return s != null && l.get(s) != null && (o.name = o.displayName = s), i.type != null && (o.type = i.type), i.displayName != null && (o.displayName = i.displayName), f[e] = a.length, o.storeDimIndex = e, a.push(o), o;
		}
		return a[t];
	}
	if (!s) for (var p = 0; p < o; p++) m(p);
	d.each(function(e, t) {
		var n = Ls(e).slice();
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
			if (s = Ls(s), !s.length) for (var l = 0; l < (n && n.length || 1); l++) {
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
		Bd.get(t) == null ? (e.coordDim = t, e.coordDimIndex = n, i.set(t, !0)) : e.otherDims[t] = n;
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
		C.coordDim ?? (C.coordDim = f8(b, i, y), C.coordDimIndex = 0, (!_ || v <= 0) && (C.isExtraCoord = !0), v--), x(C), C.type == null && (q1(e, S) === Y1.Must || C.isExtraCoord && (C.otherDims.itemName != null || C.otherDims.seriesName != null)) && (C.type = "ordinal");
	}
	return xc(a, function(e) {
		return e.name;
	}, function(e, t) {
		t > 0 && (e.name += t - 1);
	}), new Kb({
		source: e,
		dimensions: a,
		fullDimensionCount: o,
		dimensionOmitted: s
	});
}
function d8(e, t, n, r) {
	var i = Math.max(e.dimensionsDetectedCount || 1, t.length, n.length, r || 0);
	return R(t, function(e) {
		var t;
		U(e) && (t = e.dimsDef) && (i = Math.max(i, t.length));
	}), i;
}
function f8(e, t, n) {
	if (n || t.hasKey(e)) {
		for (var r = 0; t.hasKey(e + r);) r++;
		e += r;
	}
	return t.set(e, !0), e;
}
var p8 = t((() => {
	Jd(), zb(), q(), hv(), vy(), Z(), Z1(), qb();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/model/referHelper.js
function m8(e) {
	var t = e.get("coordinateSystem"), n = new g8(t), r = _8[t];
	if (r) return r(e, n, n.axisMap, n.categoryAxisMap), n;
}
function h8(e) {
	return e.get("type") === "category";
}
var g8, _8, v8 = t((() => {
	q(), Z(), g8 = function() {
		function e(e) {
			this.coordSysDims = [], this.axisMap = G(), this.categoryAxisMap = G(), this.coordSysName = e;
		}
		return e;
	}(), _8 = {
		cartesian2d: function(e, t, n, r) {
			var i = e.getReferringComponents("xAxis", Mc).models[0], a = e.getReferringComponents("yAxis", Mc).models[0];
			t.coordSysDims = ["x", "y"], n.set("x", i), n.set("y", a), h8(i) && (r.set("x", i), t.firstCategoryDimIndex = 0), h8(a) && (r.set("y", a), t.firstCategoryDimIndex ?? (t.firstCategoryDimIndex = 1));
		},
		singleAxis: function(e, t, n, r) {
			var i = e.getReferringComponents("singleAxis", Mc).models[0];
			t.coordSysDims = ["single"], n.set("single", i), h8(i) && (r.set("single", i), t.firstCategoryDimIndex = 0);
		},
		polar: function(e, t, n, r) {
			var i = e.getReferringComponents("polar", Mc).models[0], a = i.findAxisModel("radiusAxis"), o = i.findAxisModel("angleAxis");
			t.coordSysDims = ["radius", "angle"], n.set("radius", a), n.set("angle", o), h8(a) && (r.set("radius", a), t.firstCategoryDimIndex = 0), h8(o) && (r.set("angle", o), t.firstCategoryDimIndex ?? (t.firstCategoryDimIndex = 1));
		},
		geo: function(e, t, n, r) {
			t.coordSysDims = ["lng", "lat"];
		},
		parallel: function(e, t, n, r) {
			var i = e.ecModel, a = i.getComponent("parallel", e.get("parallelIndex")), o = t.coordSysDims = a.dimensions.slice();
			R(a.parallelAxisIndex, function(e, a) {
				var s = i.getComponent("parallelAxis", e), c = o[a];
				n.set(c, s), h8(s) && (r.set(c, s), t.firstCategoryDimIndex ?? (t.firstCategoryDimIndex = a));
			});
		},
		matrix: function(e, t, n, r) {
			var i = e.getReferringComponents("matrix", Mc).models[0];
			t.coordSysDims = ["x", "y"];
			var a = i.getDimensionModel("x"), o = i.getDimensionModel("y");
			n.set("x", a), n.set("y", o), r.set("x", a), r.set("y", o);
		}
	};
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/helper/dataStackHelper.js
function y8(e, t, n) {
	n = n || {};
	var r = n.byIndex, i = n.stackedCoordDimension, a, o, s;
	b8(t) ? a = t : (o = t.schema, a = o.dimensions, s = t.store);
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
function b8(e) {
	return !Bb(e.schema);
}
function x8(e, t) {
	return !!t && t === e.getCalculationInfo("stackedDimension");
}
function S8(e, t) {
	return x8(e, t) ? e.getCalculationInfo("stackResultDimension") : t;
}
var C8 = t((() => {
	q(), qb();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/helper/createSeriesData.js
function w8(e, t) {
	var n = e.get("coordinateSystem"), r = l1.get(n), i;
	return t && t.coordSysDims && (i = z(t.coordSysDims, function(e) {
		var n = { name: e }, r = t.axisMap.get(e);
		return r && (n.type = Pb(r.get("type"))), n;
	})), i || (i = r && (r.getDimensionsInfo ? r.getDimensionsInfo() : r.dimensions.slice()) || ["x", "y"]), i;
}
function T8(e, t, n) {
	var r, i;
	return n && R(e, function(e, a) {
		var o = e.coordDim, s = n.categoryAxisMap.get(o);
		s && (r ?? (r = a), e.ordinalMeta = s.getOrdinalMeta(), t && (e.createInvertedIndices = !0)), e.otherDims.itemName != null && (i = !0);
	}), !i && r != null && (e[r].otherDims.itemName = 0), r;
}
function E8(e, t, n) {
	n = n || {};
	var r = t.getSourceManager(), i, a = !1;
	e ? (a = !0, i = ov(e)) : (i = r.getSource(), a = i.sourceFormat === Vd);
	var o = m8(t), s = w8(t, o), c = n.useEncodeDefaulter, l = V(c) ? c : c ? Ae(U1, s, t) : null, u = {
		coordDimensions: s,
		generateCoord: n.generateCoord,
		encodeDefine: t.getEncode(),
		encodeDefaulter: l,
		canOmitUnusedDimensions: !a
	}, d = u8(i, u), f = T8(d.dimensions, n.createInvertedIndices, o), p = a ? null : r.getSharedDataStore(d), m = y8(t, {
		schema: d,
		store: p
	}), h = new c8(d, t);
	h.setCalculationInfo(m);
	var g = f != null && D8(i) ? function(e, t, n, r) {
		return r === f ? n : this.defaultDimValueGetter(e, t, n, r);
	} : null;
	return h.hasItemOption = !1, h.initData(a ? i : p, null, g), h;
}
function D8(e) {
	if (e.sourceFormat === "original") return !B(zs(O8(e.data || [])));
}
function O8(e) {
	for (var t = 0; t < e.length && e[t] == null;) t++;
	return e[t];
}
var k8 = t((() => {
	q(), l8(), p8(), Lb(), Z(), d1(), v8(), hv(), C8(), Z1(), Jd();
})), A8, j8 = t((() => {
	Yc(), A8 = function() {
		function e() {}
		return e.prototype.isBlank = function() {
			return this._isBlank;
		}, e.prototype.setBlank = function(e) {
			this._isBlank = e;
		}, e;
	}(), Wc(A8);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/data/OrdinalMeta.js
function M8(e) {
	return U(e) && e.value != null ? e.value : e + "";
}
var N8, P8, F8 = t((() => {
	q(), N8 = 0, P8 = function() {
		function e(e) {
			this.categories = e.categories || [], this._needCollect = e.needCollect, this._deduplication = e.deduplication, this.uid = ++N8, this._onCollect = e.onCollect;
		}
		return e.createByAxisModel = function(t) {
			var n = t.option, r = n.data, i = r && z(r, M8);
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
			return t = r.get(e), t ?? (n ? (t = this.categories.length, this.categories[t] = e, r.set(e, t), this._onCollect && this._onCollect(e, t)) : t = NaN), t;
		}, e.prototype._getOrCreateMap = function() {
			return this._map || (this._map = G(this.categories));
		}, e;
	}();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/scale/scaleMapper.js
function I8(e, t, n) {
	var r;
	e = e || {};
	var i = n_();
	if (i) {
		var a = i.createBreakScaleMapper(t, n);
		a.hasBreaks() && (R(G8, function(t) {
			a[t] && (e[t] = K(a[t], a));
		}), r = a);
	}
	return r ?? U8(e, n), {
		brk: r,
		mapper: e
	};
}
function L8(e, t) {
	R(G8, function(n) {
		e[n] = t[n];
	});
}
function R8(e, t) {
	e.freeze = Qe;
}
function z8(e) {
	return e.getExtentUnsafe(0, 2);
}
function B8(e, t) {
	return e.getExtentUnsafe(1, t) || e.getExtentUnsafe(0, t);
}
function V8(e) {
	var t = B8(e, 3);
	return t[1] - t[0];
}
function H8(e) {
	var t = e.getExtentUnsafe(0, 3);
	return t[1] - t[0];
}
function U8(e, t) {
	var n = e || {}, r = [];
	return n._extents = r, r[0] = t ? t.slice() : dc(), L(n, K8), n;
}
function W8(e, t, n, r) {
	_c(n, r) && (e[t][0] = n, e[t][1] = r);
}
var G8, K8, q8 = t((() => {
	q(), Z(), s_(), G8 = Oe({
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
	}), K8 = {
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
			var t = B8(this, null);
			return e >= t[0] && e <= t[1];
		},
		getExtent: function() {
			return this._extents[0].slice();
		},
		getExtentUnsafe: function(e) {
			return this._extents[e];
		},
		setExtent: function(e, t) {
			W8(this._extents, 0, e, t);
		},
		setExtent2: function(e, t, n) {
			var r = this._extents;
			r[e] || (r[e] = r[0].slice()), W8(r, e, t, n);
		},
		freeze: function() {}
	};
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/scale/helper.js
function J8(e) {
	return Y8(e) || Z8(e);
}
function Y8(e) {
	return e.type === "interval";
}
function X8(e) {
	return e.type === "time";
}
function Z8(e) {
	return e.type === "log";
}
function Q8(e) {
	return e.type === "ordinal";
}
function $8(e) {
	var t = as(e), n = xs(10, t), r = vs(e / n);
	return r ? r === 2 ? r = 3 : r === 3 ? r = 5 : r *= 2 : r = 1, Jo(r * n, -t);
}
function ex(e) {
	return Xo(e) + 2;
}
function tx(e, t) {
	return Ss(e) / Ss(t);
}
function nx(e, t, n) {
	var r = n && n.lookup;
	if (r) {
		for (var i = 0; i < r.from.length; i++) if (e === r.from[i]) return r.to[i];
	}
	return xs(t, e);
}
function rx(e, t, n) {
	var r = e.slice();
	if (r[0] === r[1]) {
		var i = n && n.ctnShp;
		if (r[0] !== 0) {
			var a = _s(r[0]);
			t[1] || (r[1] += a / 2), r[0] -= a / 2;
		} else i && (r[0] = -1), r[1] = 1;
	}
	return gc(r[0]) && gc(r[1]) || (r[0] = 0, r[1] = 1), r[1] < r[0] && r.reverse(), r;
}
function ix(e, t) {
	return [e[0] !== t[0], e[1] !== t[1]];
}
function ax(e, t) {
	return e = e || t, vs(gs(e, 1));
}
function ox(e, t, n) {
	var r = z8(e), i = r[0], a = e.count(), o = Math.max((t || 0) + 1, 1);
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
var sx = t((() => {
	X(), Z(), q8();
})), cx, lx = t((() => {
	M(), j8(), F8(), q(), X(), q8(), sx(), cx = function(e) {
		j(t, e);
		function t(n) {
			var r = e.call(this) || this;
			r.type = "ordinal", r.parse = t.parse, L8(r, t.decoratedMethods);
			var i = n.ordinalMeta;
			i || (i = new P8({})), B(i) && (i = new P8({ categories: z(i, function(e) {
				return U(e) ? e.value : e;
			}) })), r._ordinalMeta = i;
			var a = I8(null, null, n.extent || [0, i.categories.length - 1]);
			return r._mapper = a.mapper, R8(r, a.mapper), r;
		}
		return t.parse = function(e) {
			return e == null ? e = NaN : H(e) ? (e = this._ordinalMeta.getOrdinal(e), e ?? (e = NaN)) : e = vs(e), e;
		}, t.prototype.getTicks = function() {
			var e = [];
			return ox(this, 0, function(t) {
				e.push(t);
			}), e;
		}, t.prototype.getMinorTicks = function(e) {}, t.prototype.setSortInfo = function(e) {
			if (e == null) this._ordinalNumbersByTick = this._ticksByOrdinalNumber = null;
			else {
				for (var t = e.ordinalNumbers, n = this._ordinalNumbersByTick = [], r = this._ticksByOrdinalNumber = [], i = 0, a = this._ordinalMeta.categories.length, o = hs(a, t.length); i < o; ++i) {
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
			var e = z8(this._mapper);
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
				return this.getRawOrdinalNumber(vs(this._mapper.scale(e)));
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
	}(A8), A8.registerClass(cx);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/scale/minorTicks.js
function ux(e, t, n, r) {
	for (var i = e.getTicks({ expandToNicedExtent: !0 }), a = [], o = e.getExtent(), s = 1; s < i.length; s++) {
		var c = i[s], l = i[s - 1];
		if (!(l.break || c.break)) {
			for (var u = 0, d = [], f = (c.value - l.value) / t, p = ex(f); u < t - 1;) {
				var m = Jo(l.value + (u + 1) * f, p);
				m > o[0] && m < o[1] && d.push(m), u++;
			}
			var h = n_();
			h && h.pruneTicksByBreak("auto", d, n, function(e) {
				return e;
			}, r, o), a.push(d);
		}
	}
	return a;
}
var dx = t((() => {
	X(), s_(), sx();
})), fx, px = t((() => {
	M(), X(), t1(), j8(), sx(), s_(), q(), dx(), q8(), fx = function(e) {
		j(t, e);
		function t(n) {
			var r = e.call(this) || this;
			return r.type = "interval", r.parse = t.parse, n = n || {}, r.brk = I8(r, r_(r, n), null).brk, r._cfg = {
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
			var t = z8(this);
			this._cfg = e = I(e), e.niceExtent ?? (e.niceExtent = t.slice()), e.intervalPrecision ?? (e.intervalPrecision = ex(e.interval));
		}, t.prototype.getTicks = function(e) {
			e = e || {};
			var t = this._cfg, n = t.interval, r = z8(this), i = t.niceExtent, a = t.intervalPrecision, o = n_(), s = this.brk, c = o && s, l = [];
			if (!n) return l;
			if (e.breakTicks === "only_break" && c) return o.addBreaksToTicks(l, s.breaks, r), l;
			var u = 3e3;
			r[0] < i[0] && l.push({ value: e.expandToNicedExtent ? Jo(i[0] - n, a) : r[0] });
			for (var d = function(e, t) {
				return vs((t - e) / n);
			}, f = t.intervalCount, p = i[0], m = 0;; m++) {
				if (f == null) {
					if (p > i[1] || !isFinite(p) || !isFinite(i[1])) break;
				} else {
					if (m > f) break;
					p = hs(p, i[1]), m === f && (p = i[1]);
				}
				if (l.push({ value: p }), p = Jo(p + n, a), s) {
					var h = s.calcNiceTickMultiple(p, d);
					h >= 0 && (p = Jo(p + h * n, a));
				}
				if (l.length > 0 && p === l[l.length - 1].value) break;
				if (l.length > u) return [];
			}
			var g = l.length ? l[l.length - 1].value : i[1];
			return r[1] > g && l.push({ value: e.expandToNicedExtent ? Jo(g + n, a) : r[1] }), c && o.pruneTicksByBreak(e.pruneByBreak, l, s.breaks, function(e) {
				return e.value;
			}, t.interval, r), c && e.breakTicks !== "none" && o.addBreaksToTicks(l, s.breaks, r), l;
		}, t.prototype.getMinorTicks = function(e) {
			return ux(this, e, i_(this), this._cfg.interval);
		}, t.prototype.getLabel = function(e, t) {
			if (e == null) return "";
			var n = t && t.precision;
			return n == null ? n = Xo(e.value) || 0 : n === "auto" && (n = this._cfg.intervalPrecision), G_(Jo(e.value, n, !0));
		}, t.type = "interval", t;
	}(A8), A8.registerClass(fx);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/scale/Time.js
function mx(e, t, n, r) {
	return __(new Date(t), e, r).getTime() === __(new Date(n), e, r).getTime();
}
function hx(e, t) {
	return e /= F_, e > 16 ? 16 : e > 7.5 ? 7 : e > 3.5 ? 4 : e > 1.5 ? 2 : 1;
}
function gx(e) {
	var t = 30 * F_;
	return e /= t, e > 6 ? 6 : e > 3 ? 3 : e > 2 ? 2 : 1;
}
function _x(e) {
	return e /= P_, e > 12 ? 12 : e > 6 ? 6 : e > 3.5 ? 4 : e > 2 ? 2 : 1;
}
function vx(e, t) {
	return e /= t ? N_ : M_, e > 30 ? 30 : e > 20 ? 20 : e > 15 ? 15 : e > 10 ? 10 : e > 5 ? 5 : e > 2 ? 2 : 1;
}
function yx(e) {
	return gs(os(e, !0), 1);
}
function bx(e, t, n) {
	var r = Math.max(0, xe(H_, t) - 1);
	return __(new Date(e), H_[r], n).getTime();
}
function xx(e, t) {
	var n = /* @__PURE__ */ new Date(0);
	n[e](1);
	var r = n.getTime();
	n[e](1 + t);
	var i = n.getTime() - r;
	return function(e, t) {
		return Math.max(0, Math.round((t - e) / i));
	};
}
function Sx(e, t, n, r, i, a) {
	var o = U_, s = 0;
	function c(e, t, n, i, o, c, l) {
		for (var u = xx(o, e), d = t, f = new Date(d); d < n && d <= r[1] && (l.push({ value: d }), !(s++ > 3e3));) if (f[o](f[i]() + e), d = f.getTime(), a) {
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
		if (!mx(d_(e), r[0], r[1], n)) {
			s && (i = [{ value: bx(r[0], e, n) }, { value: r[1] }]);
			for (var l = 0; l < i.length - 1; l++) {
				var u = i[l].value, d = i[l + 1].value;
				if (u !== d) {
					var f = void 0, p = void 0, m = void 0, h = !1;
					switch (e) {
						case "year":
							f = Math.max(1, Math.round(t / F_ / 365)), p = v_(n), m = T_(n);
							break;
						case "half-year":
						case "quarter":
						case "month":
							f = gx(t), p = y_(n), m = E_(n);
							break;
						case "week":
						case "half-week":
						case "day":
							f = hx(t, 31), p = b_(n), m = D_(n), h = !0;
							break;
						case "half-day":
						case "quarter-day":
						case "hour":
							f = _x(t), p = x_(n), m = O_(n);
							break;
						case "minute":
							f = vx(t, !0), p = S_(n), m = k_(n);
							break;
						case "second":
							f = vx(t, !1), p = C_(n), m = A_(n);
							break;
						case "millisecond": f = yx(t), p = w_(n), m = j_(n);
					}
					d >= r[0] && u <= r[1] && c(f, u, d, p, m, h, o), e === "year" && a.length > 1 && l === 0 && a.unshift({ value: a[0].value - f });
				}
			}
			for (var l = 0; l < o.length; l++) a.push(o[l]);
		}
	}
	for (var u = [], d = [], f = 0, p = 0, m = 0; m < o.length; ++m) {
		var h = d_(o[m]);
		if (f_(o[m]) && (l(o[m], u[u.length - 1] || [], d), h !== (o[m + 1] ? d_(o[m + 1]) : null))) {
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
		var T = g_(C[w].value, n);
		S.push({
			value: C[w].value,
			time: {
				level: x - m,
				upperTimeUnit: T,
				lowerTimeUnit: T
			}
		});
	}
	xc(S, Sc, null), S.sort(function(e, t) {
		return e.value - t.value;
	});
	var E = S[0], D = S[S.length - 1], O = g_(r[0], n), k = g_(r[1], n);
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
var Cx, Tx, Ex, Dx, Ox = t((() => {
	M(), X(), W_(), sx(), j8(), q(), s_(), dx(), q8(), Z(), Cx = function(e, t, n, r) {
		for (; n < r;) {
			var i = n + r >>> 1;
			e[i][1] < t ? n = i + 1 : r = i;
		}
		return n;
	}, Tx = function(e) {
		j(t, e);
		function t(n) {
			var r = e.call(this) || this;
			return r.type = "time", r.parse = t.parse, r._locale = n.locale, r._useUTC = n.useUTC, r._interval = 0, r.brk = I8(r, r_(r, n), null).brk, r;
		}
		return t.prototype.getLabel = function(e) {
			return m_(e.value, V_[p_(d_(this._minLevelUnit))] || V_.second, this._useUTC, this._locale);
		}, t.prototype.getFormattedLabel = function(e, t, n) {
			return h_(e, t, n, this._locale, this._useUTC);
		}, t.prototype.getTicks = function(e) {
			e = e || {};
			var t = this._interval, n = z8(this), r = n_(), i = this.brk, a = r && i, o = [];
			if (!t) return o;
			var s = this._useUTC;
			if (a && e.breakTicks === "only_break") return n_().addBreaksToTicks(o, i.breaks, n), o;
			o = Sx(this._minLevelUnit, this._approxInterval, s, n, H8(this), i);
			var c = H_.length - 1, l = 0;
			return R(o, function(e) {
				e.time && (c = Math.min(c, xe(H_, e.time.upperTimeUnit)), l = Math.max(l, e.time.level));
			}), a && n_().pruneTicksByBreak(e.pruneByBreak, o, i.breaks, function(e) {
				return e.value;
			}, this._approxInterval, n), a && e.breakTicks !== "none" && n_().addBreaksToTicks(o, i.breaks, n, function(e) {
				for (var t = Math.max(xe(H_, g_(e.vmin, s)), xe(H_, g_(e.vmax, s))), n = 0, r = 0; r < H_.length; r++) if (!mx(H_[r], e.vmin, e.vmax, s)) {
					n = r;
					break;
				}
				var i = Math.min(n, c);
				return {
					level: l,
					lowerTimeUnit: H_[Math.max(i, t)],
					upperTimeUnit: H_[i]
				};
			}), o;
		}, t.prototype.getMinorTicks = function(e) {
			return ux(this, e, i_(this), this._interval);
		}, t.prototype.setTimeInterval = function(e) {
			this._interval = e.interval, this._approxInterval = e.approxInterval, this._minLevelUnit = e.minLevelUnit;
		}, t.parse = function(e) {
			return Me(e) ? Math.round(e) : +rs(e);
		}, t.type = "time", t;
	}(A8), Ex = [
		["second", M_],
		["minute", N_],
		["hour", P_],
		["quarter-day", P_ * 6],
		["half-day", P_ * 12],
		["day", F_ * 1.2],
		["half-week", F_ * 3.5],
		["week", F_ * 7],
		["month", F_ * 31],
		["quarter", F_ * 95],
		["half-year", I_ / 2],
		["year", I_]
	], Dx = function(e, t) {
		var n = e.getExtent();
		if (n[0] === n[1] && (n[0] -= F_, n[1] += F_), n[1] === -1e400 && n[0] === 1e400) {
			var r = /* @__PURE__ */ new Date();
			n[1] = +new Date(r.getFullYear(), r.getMonth(), r.getDate()), n[0] = n[1] - F_;
		}
		e.setExtent(n[0], n[1]);
		var i = ax(t.splitNumber, 10), a = H8(e) / i, o = t.minInterval, s = t.maxInterval;
		o != null && a < o && (a = o), s != null && a > s && (a = s);
		var c = Ex.length, l = Math.min(Cx(Ex, a, 0, c), c - 1), u = Ex[l][1], d = Ex[Math.max(l - 1, 0)][0];
		e.setTimeInterval({
			approxInterval: a,
			interval: u,
			minLevelUnit: d
		});
	}, A8.registerClass(Tx);
})), kx, Ax, jx, Mx, Nx, Px, Fx, Ix = t((() => {
	M(), j8(), px(), sx(), s_(), dx(), q8(), q(), Z(), X(), kx = 0, Ax = 1, jx = 2, Mx = function(e) {
		j(t, e);
		function t(n) {
			var r = e.call(this) || this;
			r.type = "log", r.parse = fx.parse, r.base = n.logBase || 10;
			var i = [], a = [], o = r._lookup = {
				from: i,
				to: a
			};
			i[kx] = i[Ax] = a[kx] = a[Ax] = NaN, L8(r, t.mapperMethods);
			var s = n_(), c = n.breakOption, l = { lookup: o };
			return s && s.parseAxisBreakOptionInwardTransform(c, r, { noNegative: !0 }, jx, l), r.powStub = new fx({ breakParsed: l.original }), r.intervalStub = new fx({ breakParsed: l.transformed }), R8(r, r.intervalStub), r;
		}
		return t.prototype.getTicks = function(e) {
			var t = this.base, n = this.powStub, r = n_(), i = this.intervalStub, a = { lookup: {
				from: i.getExtent(),
				to: n.getExtent()
			} };
			return z(i.getTicks(e || {}), function(e) {
				var i = nx(e.value, t, a), o;
				if (r) {
					var s = r.getTicksBreakOutwardTransform(this, e, i_(n), this._lookup);
					s && (o = s.vBreak, i = s.tickVal);
				}
				return {
					value: i,
					break: o
				};
			}, this);
		}, t.prototype.getMinorTicks = function(e) {
			return ux(this, e, i_(this.powStub), this.intervalStub.getConfig().interval);
		}, t.prototype.getLabel = function(e, t) {
			return this.intervalStub.getLabel(e, t);
		}, t.type = "log", t.mapperMethods = {
			needTransform: function() {
				return !0;
			},
			normalize: function(e) {
				return this.intervalStub.normalize(tx(e, this.base));
			},
			scale: function(e) {
				return nx(this.intervalStub.scale(e), this.base, null);
			},
			transformIn: function(e, t) {
				return e = tx(e, this.base), t && t.depth === 2 ? e : this.intervalStub.transformIn(e, t);
			},
			transformOut: function(e, t) {
				var n = t ? t.depth : null;
				return Nx.depth = n, Px.lookup = this._lookup, nx(n === 2 ? e : this.intervalStub.transformOut(e, Nx), this.base, Px);
			},
			contain: function(e) {
				return this.powStub.contain(e);
			},
			setExtent: function(e, t) {
				this.setExtent2(0, e, t);
			},
			setExtent2: function(e, t, n) {
				if (!(!_c(t, n) || t <= 0 || n <= 0)) {
					var r = Fx, i = Fx;
					if (e === 0) {
						var a = this._lookup;
						r = a.to, i = a.from;
					}
					this.powStub.setExtent2(e, r[kx] = t, r[Ax] = n);
					var o = this.base;
					this.intervalStub.setExtent2(e, i[kx] = tx(t, o), i[Ax] = tx(n, o));
				}
			},
			getFilter: function() {
				return { g: 0 };
			},
			sanitize: function(e, t) {
				return _c(t[0], t[1]) && fs(e) && e <= 0 && (e = t[0]), e;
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
	}(A8), A8.registerClass(Mx), Nx = {}, Px = {}, Fx = [];
})), Lx, Rx = t((() => {
	Lx = {
		value: 1,
		category: 1,
		time: 1,
		log: 1
	};
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/axisHelper.js
function zx(e) {
	var t = e.get("type");
	return (t == null || !Ze(Lx, t) && !A8.getClass(t)) && (t = "value"), t;
}
function Bx(e, t, n) {
	var r = n_(), i;
	switch (r && (i = Zx(e, t, n)), t) {
		case "category": return new cx({
			ordinalMeta: e.getOrdinalMeta ? e.getOrdinalMeta() : e.getCategories(),
			extent: dc()
		});
		case "time": return new Tx({
			locale: e.ecModel.getLocaleModel(),
			useUTC: e.ecModel.get("useUTC"),
			breakOption: i
		});
		case "log": return new Mx({
			logBase: e.get("logBase"),
			breakOption: i
		});
		case "value": return new fx({ breakOption: i });
		default: return new ((A8.getClass(t)) || fx)({});
	}
}
function Vx(e, t, n) {
	var r = n ? B8(e, null) : e.getExtentUnsafe(0, null), i = r[0], a = r[1];
	return _c(i, a) ? i === t || a === t ? 2 : i < t && a > t ? 1 : 3 : 3;
}
function Hx(e) {
	n5(e).noOnMyZero = !0;
}
function Ux(e) {
	return n5(e).noOnMyZero;
}
function Wx(e) {
	var t = e.getLabelModel().get("formatter");
	if (e.type === "time") {
		var n = c_(t);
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
			return t(Gx(e, n), n.value - e.scale.getExtent()[0], null);
		};
		var r = n_();
		return function(n, i) {
			var a = null;
			return r && (a = r.makeAxisLabelFormatterParamBreak(a, n.break)), t(Gx(e, n), i, a);
		};
	}
	return function(t) {
		return e.scale.getLabel(t);
	};
}
function Gx(e, t) {
	var n = e.scale;
	return Q8(n) ? n.getLabel(t) : t.value;
}
function Kx(e) {
	return e.get("interval") ?? "auto";
}
function qx(e) {
	return e.type === "category" && Kx(e.getLabelModel()) === 0;
}
function Jx(e, t) {
	var n = {};
	return R(e.mapDimensionsAll(t), function(t) {
		n[S8(e, t)] = !0;
	}), Oe(n);
}
function Yx(e) {
	return e === "middle" || e === "center";
}
function Xx(e) {
	return e.getShallow("show");
}
function Zx(e, t, n) {
	var r = e.get("breaks", !0);
	if (r != null) return !n_() || !n || !Qx(t) ? void 0 : r;
}
function Qx(e) {
	return e !== "category";
}
function $x(e, t, n, r, i, a) {
	var o = Z8(e), s = o ? e.intervalStub : e;
	if (s.setExtent(r[0], r[1]), o) {
		var c = e.powStub, l = { depth: 2 }, u = e.transformOut(r[0], l), d = e.transformOut(r[1], l), f = ix(n, r);
		t[0] && !f[0] && (u = i[0]), t[1] && !f[1] && (d = i[1]), c.setExtent(u, d);
	}
	s.setConfig(a);
}
function e5(e, t) {
	return Q8(e) ? e.getRawOrdinalNumber(t.value) : t.value;
}
function t5(e, t) {
	return Q8(e) && !!t.get("boundaryGap");
}
var n5, r5 = t((() => {
	q(), lx(), px(), j8(), Ox(), Ix(), Rx(), C8(), W_(), s_(), sx(), Z(), q8(), n5 = nc();
})), i5, a5 = t((() => {
	i5 = function() {
		function e() {}
		return e.prototype.needIncludeZero = function() {
			return !this.option.scale;
		}, e.prototype.getCoordSysModel = function() {}, e;
	}();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/axisStatistics.js
function o5(e, t) {
	var n = e.model, r = S5(N4(n.ecModel)).keyed, i = r && r.get(t);
	return i && i.get(n.uid);
}
function s5(e, t) {
	return u5(o5(e, t));
}
function c5(e, t) {
	var n = [];
	return l5(e.model.ecModel, function(e) {
		for (var r = 0; r < t.length; r++) t[r] && e.serByIdx[t[r].seriesIndex] && n.push(u5(e));
	}), n;
}
function l5(e, t) {
	var n = S5(N4(e)).keyed;
	n && n.each(function(e, n) {
		e.each(function(e, r) {
			t(e, n, r);
		});
	});
}
function u5(e) {
	return { liPosMinGap: e ? e.liPosMinGap : void 0 };
}
function d5(e, t) {
	var n = e.model.ecModel, r = S5(N4(n)).axSer;
	r && p5(n, r.get(e.model.uid), t);
}
function f5(e, t, n) {
	var r = o5(e, t);
	r && p5(e.model.ecModel, r.sers, n);
}
function p5(e, t, n) {
	if (t) for (var r = 0; r < t.length; r++) {
		var i = t[r];
		e.isSeriesFiltered(i) || n(i);
	}
}
function m5(e, t, n) {
	var r = S5(N4(e)).keyed, i = r && r.get(t);
	i && i.each(function(e) {
		n(e.axis);
	});
}
function h5(e, t) {
	var n = e.model, r = S5(N4(n.ecModel)).keys;
	r && R(r.get(n.uid), function(e) {
		t(e);
	});
}
function g5(e) {
	var t = C5(M4(e)), n = t.keyed || (t.keyed = G());
	l5(e, function(t, r, i) {
		var a = n.get(r) || n.set(r, G()), o = a.get(i) || a.set(i, {});
		t.metrics.liPosMinGap && w5.liPosMinGap(e, t, o);
	});
}
function _5(e, t) {
	w5[e] = t;
}
function v5(e, t, n) {
	if (e) {
		var r = t.ecModel, i = S5(N4(r)), a = e.model.uid, o = i.axSer || (i.axSer = G());
		(o.get(a) || o.set(a, [])).push(t);
		var s = t.subType, c = t.getBaseAxis() === e, l = T5.get(y5(s, c, n)) || T5.get(y5(s, c, null));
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
function y5(e, t, n) {
	return e + "|&" + W(t, !0) + "|&" + (n || "");
}
function b5(e, t) {
	var n = y5(t.seriesType, t.baseAxis, t.coordSysType);
	T5.set(n, t), x5(e, function() {
		e.registerProcessor(e.PRIORITY.PROCESSOR.AXIS_STATISTICS, { overallReset: g5 });
	});
}
var x5, S5, C5, w5, T5, E5 = t((() => {
	q(), Z(), F4(), x5 = bc(), S5 = nc(), C5 = nc(), w5 = {}, T5 = G();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/scaleRawExtentInfo.js
function D5(e, t) {
	var n = e.scale, r = e.dataMM;
	n.sanitize && (t[0] = n.sanitize(t[0], r), t[1] = n.sanitize(t[1], r), yc(t));
}
function O5(e, t) {
	return t == null ? null : Re(t) ? NaN : e.parse(t);
}
function k5(e, t) {
	var n;
	if (Q8(e)) n = [0, 0];
	else {
		var r = t.get("boundaryGap");
		typeof r == "boolean" && (r = null), n = B(r) ? r : [r, r];
	}
	return [A5(n[0]), A5(n[1])];
}
function A5(e) {
	return oo(typeof e == "boolean" ? 0 : e, 1) || 0;
}
function j5(e) {
	var t = V5(e.scale);
	return t.extent || (t.extent = dc()), t;
}
function M5(e, t) {
	j5(e).dimIdxInCoord = t.get(e.dim);
}
function N5(e, t) {
	var n = e.scale, r = e.model, i = e.dim;
	n.rawExtentInfo || P5(n, e, i, r, t);
}
function P5(e, t, n, r, i) {
	var a = j5(t), o = a.extent, s = !1;
	d5(t, function(r) {
		if (r.boxCoordinateSystem) {
			var i = i1(r).coord, c = a.dimIdxInCoord;
			if (c >= 0 && B(i)) {
				var l = i[c];
				l != null && !B(l) && fc(o, e.parse(l));
			}
		} else if (r.coordinateSystem) {
			var u = r.getData();
			if (u) {
				var d = e.getFilter ? e.getFilter() : null;
				R(Jx(u, n), function(e) {
					hc(o, u.getApproximateExtent(e, d));
				});
			}
			r.__requireStartValue && r.__requireStartValue(t) && (s = !0);
		}
	});
	var c = z5(e, t, r);
	I5(e, new U5(e, r, o, s, c), i), a.extent = null;
}
function F5(e, t) {
	var n = e.scale;
	I5(n, new U5(n, e.model, t, !1, !1), H5);
}
function I5(e, t, n) {
	e.rawExtentInfo = t, t.from = n;
}
function L5(e, t) {
	W5.set(e, t);
}
function R5(e, t, n, r, i) {
	e.rawExtentInfo || F5({
		scale: e,
		model: t
	}, i || dc());
	var a = e.rawExtentInfo.makeFinal(), o = a.effMM;
	return e.setExtent(o[0], o[1]), e.setBlank(a.isBlank), r && a.tggAxInv && n && !n.get("legacyMinMaxDontInverseAxis") && (r.inverse = !r.inverse), a;
}
function z5(e, t, n) {
	var r = t5(e, n), i = n.get("containShape", !0);
	if (i == null && !r && (i = !0), !i) return !1;
	var a = !1;
	return h5(t, function(e) {
		a = !!W5.get(e) || a;
	}), a;
}
function B5(e, t, n, r) {
	if (n.ctnShp) {
		var i;
		if (h5(e, function(t) {
			var n = W5.get(t);
			if (n) {
				var a = n(e, r);
				a && (i = i || [0, 0], pc(i, a[0]), mc(i, a[1]), Hx(e));
			}
		}), i) {
			var a = t.getExtent();
			if (Q8(t)) e.onBand || t.setExtent2(1, hs(a[0], a[0] + i[0]), gs(a[1], a[1] + i[1]));
			else {
				var o = a.slice();
				n.zoomFixMM[0] || (o[0] = hs(o[0], t.transformOut(t.transformIn(o[0], null) + i[0], null))), n.zoomFixMM[1] || (o[1] = gs(o[1], t.transformOut(t.transformIn(o[1], null) + i[1], null))), (o[0] < a[0] || o[1] > a[1]) && t.setExtent2(1, o[0], o[1]);
			}
		}
	}
}
var V5, H5, U5, W5, G5 = t((() => {
	q(), fo(), sx(), Z(), r5(), d1(), X(), q8(), E5(), V5 = nc(), H5 = 3, U5 = function() {
		function e(e, t, n, r, i) {
			var a = Q8(e), o = a ? t.getCategories().length : null, s;
			if (a) {
				var c = t.getCategories(!0);
				s = c && !c.length;
			}
			var l = n.slice();
			(Y8(e) || Z8(e) || X8(e)) && (pc(l, O5(e, t.get("dataMin", !0))), mc(l, O5(e, t.get("dataMax", !0)))), vc(l) || (l[0] = l[1] = NaN);
			var u = [], d = [!1, !1], f = t.get("min", !0);
			f === "dataMin" ? (u[0] = l[0], d[0] = !0) : (u[0] = O5(e, V(f) ? f({
				min: l[0],
				max: l[1]
			}) : f), d[0] = u[0] != null);
			var p = t.get("max", !0);
			p === "dataMax" ? (u[1] = l[1], d[1] = !0) : (u[1] = O5(e, V(p) ? p({
				min: l[0],
				max: l[1]
			}) : p), d[1] = u[1] != null);
			var m = k5(e, t), h = a ? null : l[1] - l[0] || Math.abs(l[0]);
			u[0] ?? (u[0] = a ? s ? l[0] : o ? 0 : NaN : l[0] - m[0] * h), u[1] ?? (u[1] = a ? s ? l[1] : o ? o - 1 : NaN : l[1] + m[1] * h), !gc(u[0]) && (u[0] = NaN), !gc(u[1]) && (u[1] = NaN);
			var g = s || Re(u[0]) || Re(u[1]) || a && !o, _ = Y8(e), v = _ && t.needIncludeZero && t.needIncludeZero();
			v && (u[0] > 0 && u[1] > 0 && !d[0] && (u[0] = 0), u[0] < 0 && u[1] < 0 && !d[1] && (u[1] = 0));
			var y = !1;
			u[0] > u[1] && (u.reverse(), y = !0);
			var b = O5(e, t.get("startValue", !0)), x = b != null;
			!fs(b) && r && (b = e.getDefaultStartValue ? e.getDefaultStartValue() : 0), fs(b) && (x || !_ || v) && (b < u[0] && !d[0] ? (u[0] = b, d[0] = !0) : b > u[1] && !d[1] && (u[1] = b, d[1] = !0)), D5(this._i = {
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
			return t[0] != null && (o[0] = t[0], i[0] = r[0] = !0), t[1] != null && (o[1] = t[1], i[1] = r[1] = !0), D5(e, o), a;
		}, e.prototype.makeRenderInfo = function() {
			return { startValue: this._i.startValue };
		}, e.prototype.setZoomMM = function(e, t) {
			this._i.zoomMM[e] = t;
		}, e;
	}(), W5 = G();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/axisNiceTicks.js
function K5(e, t) {
	var n = Z8(e), r = n ? e.intervalStub : e, i = t.fixMinMax || [], a = n ? e.getExtent() : null, o = r.getExtent(), s = rx(o, i, t.rawExtentResult);
	r.setExtent(s[0], s[1]), s = r.getExtent();
	var c = n ? J5(r, t) : q5(r, t), l = c.intervalPrecision, u = c.interval, d = t.userInterval;
	d != null && (c.interval = d, c.intervalPrecision = ex(d)), i[0] || (s[0] = Jo(ys(s[0] / u) * u, l)), i[1] || (s[1] = Jo(bs(s[1] / u) * u, l)), d != null && (c.niceExtent = s.slice()), $x(e, i, o, s, a, c);
}
function q5(e, t) {
	var n = ax(t.splitNumber, 5), r = H8(e), i = t.minInterval, a = t.maxInterval, o = os(r / n, !0);
	i != null && o < i && (o = i), a != null && o > a && (o = a);
	var s = ex(o), c = e.getExtent(), l = [Jo(bs(c[0] / o) * o, s), Jo(ys(c[1] / o) * o, s)];
	return {
		interval: o,
		intervalPrecision: s,
		niceExtent: l
	};
}
function J5(e, t) {
	var n = ax(t.splitNumber, 10), r = e.getExtent(), i = H8(e), a = gs(is(i), 1);
	n / i * a <= .5 && (a *= 10);
	var o = ex(a), s = [Jo(bs(r[0] / a) * a, o), Jo(ys(r[1] / a) * a, o)];
	return {
		intervalPrecision: o,
		interval: a,
		niceExtent: s
	};
}
function Y5(e) {
	var t = e.scale, n = e.model;
	X5(t, n, n.axis, n.ecModel, null);
}
function X5(e, t, n, r, i) {
	var a = R5(e, t, r, n, i), o = Y8(e) || X8(e);
	Z5(e, {
		splitNumber: t.get("splitNumber"),
		fixMinMax: a.fixMM,
		userInterval: t.get("interval"),
		minInterval: o ? t.get("minInterval") : null,
		maxInterval: o ? t.get("maxInterval") : null,
		rawExtentResult: a
	}), n && r && B5(n, e, a, r);
}
function Z5(e, t) {
	Q5[e.type](e, t);
}
var Q5, $5 = t((() => {
	q(), sx(), X(), r5(), Ox(), G5(), q8(), Q5 = {
		interval: K5,
		log: K5,
		time: Dx,
		ordinal: Qe
	};
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/extension.js
function e7(e) {
	B(e) ? R(e, function(e) {
		e7(e);
	}) : xe(t7, e) >= 0 || (t7.push(e), V(e) && (e = { install: e }), e.install(n7));
}
var t7, n7, r7 = t((() => {
	Db(), c2(), y2(), j1(), o2(), q(), E4(), Ho(), k4(), t7 = [], n7 = {
		registerPreprocessor: r6,
		registerProcessor: i6,
		registerPostInit: a6,
		registerPostUpdate: o6,
		registerUpdateLifecycle: s6,
		registerAction: c6,
		registerCoordinateSystem: l6,
		registerLayout: u6,
		registerVisual: d6,
		registerTransform: Eb,
		registerLoading: p6,
		registerMap: m6,
		registerImpl: C4,
		PRIORITY: N6,
		ComponentModel: A1,
		ComponentView: s2,
		SeriesModel: a2,
		ChartView: _2,
		registerComponentModel: function(e) {
			A1.registerClass(e);
		},
		registerComponentView: function(e) {
			s2.registerClass(e);
		},
		registerSeriesModel: function(e) {
			a2.registerClass(e);
		},
		registerChartView: function(e) {
			_2.registerClass(e);
		},
		registerCustomSeries: function(e, t) {
			D4(e, t);
		},
		registerSubTypeDefaulter: function(e, t) {
			A1.registerSubTypeDefaulter(e, t);
		},
		registerPainter: function(e, t) {
			Io(e, t);
		}
	};
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/axisTickLabelBuilder.js
function i7(e) {
	return {
		out: { noPxChangeTryDetermine: [] },
		kind: e
	};
}
function a7(e, t) {
	var n = e.getLabelModel().get("customValues");
	if (n) {
		var r = e.scale;
		return { labels: z(s7(n, r), function(t, n) {
			return {
				formattedLabel: Wx(e)(t, n),
				rawLabel: r.getLabel(t),
				tick: t
			};
		}) };
	}
	return e.type === "category" ? c7(e, t) : d7(e);
}
function o7(e, t, n) {
	var r = e.scale, i = e.getTickModel().get("customValues");
	return i ? { ticks: s7(i, r) } : e.type === "category" ? u7(e, t) : { ticks: r.getTicks(n) };
}
function s7(e, t) {
	var n = t.getExtent(), r = [];
	return R(e, function(e) {
		e = t.parse(e), e >= n[0] && e <= n[1] && r.push(e);
	}), xc(r, Cc, null), Yo(r), z(r, function(e) {
		return { value: e };
	});
}
function c7(e, t) {
	var n = e.getLabelModel(), r = l7(e, n, t);
	return !n.get("show") || e.scale.isBlank() ? { labels: [] } : r;
}
function l7(e, t, n) {
	var r = T7(e), i = Kx(t), a = n.kind === C7.estimate;
	if (!a) {
		var o = p7(r, i);
		if (o) return o;
	}
	var s, c;
	V(i) ? s = b7(e, i, !1) : (c = i === "auto" ? h7(e, n) : i, s = b7(e, c, !1));
	var l = {
		labels: s,
		labelCategoryInterval: c
	};
	return a ? n.out.noPxChangeTryDetermine.push(function() {
		return m7(r, i, l), !0;
	}) : m7(r, i, l), l;
}
function u7(e, t) {
	var n = w7(e), r = Kx(t), i = p7(n, r);
	if (i) return i;
	var a, o;
	if ((!t.get("show") || e.scale.isBlank()) && (a = []), V(r)) a = b7(e, r, !0);
	else if (r === "auto") {
		var s = l7(e, e.getLabelModel(), i7(C7.determine));
		o = s.labelCategoryInterval, a = z(s.labels, function(e) {
			return e.tick;
		});
	} else o = r, a = b7(e, o, !0);
	return m7(n, r, {
		ticks: a,
		tickCategoryInterval: o
	});
}
function d7(e) {
	var t = e.scale.getTicks(), n = Wx(e);
	return { labels: z(t, function(t, r) {
		return {
			formattedLabel: n(t, r),
			rawLabel: e.scale.getLabel(t),
			tick: t
		};
	}) };
}
function f7(e) {
	return function(t) {
		return S7(t)[e] || (S7(t)[e] = { list: [] });
	};
}
function p7(e, t) {
	for (var n = 0; n < e.list.length; n++) if (e.list[n].key === t) return e.list[n].value;
}
function m7(e, t, n) {
	return e.list.push({
		key: t,
		value: n
	}), n;
}
function h7(e, t) {
	if (t.kind === C7.estimate) {
		var n = e.calculateCategoryInterval(t);
		return t.out.noPxChangeTryDetermine.push(function() {
			return S7(e).autoInterval = n, !0;
		}), n;
	}
	return S7(e).autoInterval ?? (S7(e).autoInterval = e.calculateCategoryInterval(t));
}
function g7(e, t) {
	var n = t.kind, r = y7(e), i = Wx(e), a = (r.axisRotate - r.labelRotate) / 180 * Math.PI, o = e.scale, s = o.getExtent(), c = o.count();
	if (s[1] - s[0] < 1) return 0;
	var l = 1, u = 40;
	c > u && (l = Math.max(1, Math.floor(c / u)));
	for (var d = s[0], f = e.dataToCoord(d + 1) - e.dataToCoord(d), p = Math.abs(f * Math.cos(a)), m = Math.abs(f * Math.sin(a)), h = 0, g = 0; d <= s[1]; d += l) {
		var _ = 0, v = 0, y = no(i({ value: d }), r.font, "center", "top");
		_ = y.width * 1.3, v = y.height * 1.3, h = Math.max(h, _, 7), g = Math.max(g, v, 7);
	}
	var b = h / p, x = g / m;
	isNaN(b) && (b = 1e400), isNaN(x) && (x = 1e400);
	var S = Math.max(0, Math.floor(Math.min(b, x)));
	return n === C7.estimate ? (t.out.noPxChangeTryDetermine.push(K(_7, null, e, S, c)), S) : v7(e, S, c) ?? S;
}
function _7(e, t, n) {
	return v7(e, t, n) == null;
}
function v7(e, t, n) {
	var r = x7(e.model), i = e.getExtent(), a = r.lastAutoInterval, o = r.lastTickCount;
	if (a != null && o != null && Math.abs(a - t) <= 1 && Math.abs(o - n) <= 1 && a > t && r.axisExtent0 === i[0] && r.axisExtent1 === i[1]) return a;
	r.lastTickCount = n, r.lastAutoInterval = t, r.axisExtent0 = i[0], r.axisExtent1 = i[1];
}
function y7(e) {
	var t = e.getLabelModel();
	return {
		axisRotate: e.getRotate ? e.getRotate() : e.isHorizontal && !e.isHorizontal() ? 90 : 0,
		labelRotate: t.get("rotate") || 0,
		font: t.getFont()
	};
}
function b7(e, t, n) {
	var r = Wx(e), i = e.scale, a = [], o = V(t);
	return ox(i, o ? 0 : t, function(e, s) {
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
var x7, S7, C7, w7, T7, E7 = t((() => {
	q(), fo(), Z(), r5(), X(), sx(), x7 = nc(), S7 = nc(), C7 = {
		estimate: 1,
		determine: 2
	}, w7 = f7("axisTick"), T7 = f7("axisLabel");
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/axisBand.js
function D7(e, t) {
	t = t || {};
	var n = {
		w: NaN,
		w2: NaN
	}, r = e.scale, i = t.fromStat, a = t.min, o = V8(r);
	fs(o) || (o = NaN);
	var s = e.getExtent(), c = _s(s[1] - s[0]);
	return Q8(r) ? O7(n, e, o, c) : i && k7(n, e, o, c, i), a != null && (n.w = fs(n.w) ? gs(a, n.w) : a), n;
}
function O7(e, t, n, r) {
	var i = t.onBand, a = n + +!!i;
	a === 0 && (a = 1), e.w = r / a, !i && n && r && (e.w2 = e.w * n / r);
}
function k7(e, t, n, r, i) {
	var a = !1, o = -1e400;
	R(i.key ? [s5(t, i.key)] : c5(t, i.sers || []), function(e) {
		var t = e.liPosMinGap;
		t != null && (t > 0 ? (t > o && (o = t), a = !1) : t === -2 && (a = !0));
	}), fs(n) && n > 0 && fs(o) ? (e.w = r / n * o, e.w2 = o) : a && (e.w = r * A7, e.w2 = e.w * n / r);
}
var A7, j7 = t((() => {
	q(), sx(), X(), E5(), q8(), A7 = .8;
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/Axis.js
function M7(e) {
	var t = e.getExtent();
	if (e.onBand) {
		var n = (t[1] - t[0]) / e.scale.count() / 2;
		t[0] += n, t[1] -= n;
	}
	return t;
}
function N7(e, t, n) {
	var r = t.length;
	if (!e.onBand || n || !r) return !1;
	var i = D7(e).w;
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
var P7, F7, I7 = t((() => {
	q(), X(), E7(), sx(), j7(), r5(), P7 = [0, 1], F7 = function() {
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
			return e = n.normalize(n.parse(e)), Wo(e, P7, M7(this), t);
		}, e.prototype.coordToData = function(e, t) {
			var n = Wo(e, M7(this), P7, t);
			return this.scale.scale(n);
		}, e.prototype.pointToData = function(e, t) {}, e.prototype.getTicksCoords = function(e) {
			e = e || {};
			var t = e.tickModel || this.getTickModel(), n = z(o7(this, t, {
				breakTicks: e.breakTicks,
				pruneByBreak: e.pruneByBreak
			}).ticks, function(e) {
				return {
					coord: this.dataToCoord(e5(this.scale, e)),
					tick: e
				};
			}, this), r = t.get("alignWithLabel"), i = N7(this, n, r);
			return z(n, function(e) {
				return {
					coord: e.coord,
					tickValue: e.tick.value,
					onBand: i
				};
			});
		}, e.prototype.getMinorTicksCoords = function() {
			if (Q8(this.scale)) return [];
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
			return e = e || i7(C7.determine), a7(this, e).labels;
		}, e.prototype.getLabelModel = function() {
			return this.model.getModel("axisLabel");
		}, e.prototype.getTickModel = function() {
			return this.model.getModel("axisTick");
		}, e.prototype.getBandWidth = function() {
			return D7(this, { min: 1 }).w;
		}, e.prototype.calculateCategoryInterval = function(e) {
			return e = e || i7(C7.determine), g7(this, e);
		}, e;
	}();
})), L7 = t((() => {
	l8(), Ho(), Pt(), q(), Fi(), E2(), k8(), r5(), a5(), Pg(), D1(), C8(), zd(), yg(), $5(), p8(), Q4(), sp(), r7(), he(), M(), Zn(), Pu(), X(), W_(), tg(), t1(), ce(), I7(), L3();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/label/labelGuideHelper.js
function R7(e, t, n, r, i, a, o, s) {
	var c = i - e, l = a - t, u = n - e, d = r - t, f = Math.sqrt(u * u + d * d);
	u /= f, d /= f;
	var p = (c * u + l * d) / f;
	s && (p = Math.min(Math.max(p, 0), 1)), p *= f;
	var m = o[0] = e + p * u, h = o[1] = t + p * d;
	return Math.sqrt((m - i) * (m - i) + (h - a) * (h - a));
}
function z7(e, t) {
	if (t <= 180 && t > 0) {
		t = t / 180 * Math.PI, G7.fromArray(e[0]), K7.fromArray(e[1]), q7.fromArray(e[2]), J.sub(J7, G7, K7), J.sub(Y7, q7, K7);
		var n = J7.len(), r = Y7.len();
		if (!(n < .001 || r < .001)) {
			J7.scale(1 / n), Y7.scale(1 / r);
			var i = J7.dot(Y7);
			if (Math.cos(t) < i) {
				var a = R7(K7.x, K7.y, q7.x, q7.y, G7.x, G7.y, X7, !1);
				Z7.fromArray(X7), Z7.scaleAndAdd(Y7, a / Math.tan(Math.PI - t));
				var o = q7.x === K7.x ? (Z7.y - K7.y) / (q7.y - K7.y) : (Z7.x - K7.x) / (q7.x - K7.x);
				if (isNaN(o)) return;
				o < 0 ? J.copy(Z7, K7) : o > 1 && J.copy(Z7, q7), Z7.toArray(e[1]);
			}
		}
	}
}
function B7(e, t, n) {
	if (n <= 180 && n > 0) {
		n = n / 180 * Math.PI, G7.fromArray(e[0]), K7.fromArray(e[1]), q7.fromArray(e[2]), J.sub(J7, K7, G7), J.sub(Y7, q7, K7);
		var r = J7.len(), i = Y7.len();
		if (!(r < .001 || i < .001) && (J7.scale(1 / r), Y7.scale(1 / i), J7.dot(t) < Math.cos(n))) {
			var a = R7(K7.x, K7.y, q7.x, q7.y, G7.x, G7.y, X7, !1);
			Z7.fromArray(X7);
			var o = Math.PI / 2, s = o + Math.acos(Y7.dot(t)) - n;
			if (s >= o) J.copy(Z7, q7);
			else {
				Z7.scaleAndAdd(Y7, a / Math.tan(Math.PI / 2 - s));
				var c = q7.x === K7.x ? (Z7.y - K7.y) / (q7.y - K7.y) : (Z7.x - K7.x) / (q7.x - K7.x);
				if (isNaN(c)) return;
				c < 0 ? J.copy(Z7, K7) : c > 1 && J.copy(Z7, q7);
			}
			Z7.toArray(e[1]);
		}
	}
}
function V7(e, t, n, r) {
	var i = n === "normal", a = i ? e : e.ensureState(n);
	a.ignore = t;
	var o = r.get("smooth");
	o = o === !0 ? .3 : Math.max(+o, 0) || 0, a.shape = a.shape || {}, a.shape.smooth = o;
	var s = r.getModel("lineStyle").getLineStyle();
	i ? e.useStyle(s) : a.style = s;
}
function H7(e, t) {
	var n = t.smooth, r = t.points;
	if (r) {
		if (e.moveTo(r[0][0], r[0][1]), n > 0 && r.length >= 3) {
			var i = Mt(r[0], r[1]), a = Mt(r[1], r[2]);
			if (!i || !a) {
				e.lineTo(r[1][0], r[1][1]), e.lineTo(r[2][0], r[2][1]);
				return;
			}
			var o = Math.min(i, a) * n, s = Ot([], r[1], r[0], o / i), c = Ot([], r[1], r[2], o / a), l = Ot([], s, c, .5);
			e.bezierCurveTo(s[0], s[1], s[0], s[1], l[0], l[1]), e.bezierCurveTo(c[0], c[1], c[0], c[1], r[2][0], r[2][1]);
		} else for (var u = 1; u < r.length; u++) e.lineTo(r[u][0], r[u][1]);
	}
}
function U7(e, t, n) {
	var r = e.getTextGuideLine(), i = e.getTextContent();
	if (!i) r && e.removeTextGuideLine();
	else {
		for (var a = t.normal, o = a.get("show"), s = i.ignore, c = 0; c < Qf.length; c++) {
			var l = Qf[c], u = t[l], d = l === "normal";
			if (u) {
				var f = u.get("show");
				if ((d ? s : W(i.states[l] && i.states[l].ignore, s)) || !W(f, o)) {
					var p = d ? r : r && r.states[l];
					p && (p.ignore = !0), r && V7(r, !0, l, u);
					continue;
				}
				r || (r = new mm(), e.setTextGuideLine(r), d || !s && o || V7(r, !0, "normal", t.normal), e.stateProxy && (r.stateProxy = e.stateProxy)), V7(r, !1, l, u);
			}
		}
		if (r) {
			be(r.style, n), r.style.fill = null;
			var m = a.get("showAbove"), h = e.textGuideLineConfig = e.textGuideLineConfig || {};
			h.showAbove = m || !1, r.buildPath = H7;
		}
	}
}
function W7(e, t) {
	t = t || "labelLine";
	for (var n = { normal: e.getModel(t) }, r = 0; r < Zf.length; r++) {
		var i = Zf[r];
		n[i] = e.getModel([i, t]);
	}
	return n;
}
var G7, K7, q7, J7, Y7, X7, Z7, Q7 = t((() => {
	tg(), xu(), q(), Pt(), sp(), bu.CMD, G7 = new J(), K7 = new J(), q7 = new J(), J7 = new J(), Y7 = new J(), X7 = [], Z7 = new J();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/label/labelLayoutHelper.js
function $7(e, t, n) {
	n = n || p9, t ? e.dirty |= n : e.dirty &= ~n;
}
function e9(e, t) {
	return t = t || p9, e.dirty == null || !!(e.dirty & t);
}
function t9(e) {
	if (e) return e9(e) && n9(e, e.label, e), e;
}
function n9(e, t, n) {
	var r = t.getComputedTransform();
	e.transform = Rh(e.transform, r);
	var i = e.localRect = Lh(e.localRect, t.getBoundingRect()), a = t.style, o = a.margin, s = n && n.marginForce, c = n && n.minMarginForce, l = n && n.marginDefault, u = a.__marginType;
	u == null && l && (o = l, u = vg.textMargin);
	for (var d = 0; d < 4; d++) m9[d] = u === vg.minMargin && c && c[d] != null ? c[d] : s && s[d] != null ? s[d] : o ? o[d] : 0;
	u === vg.textMargin && jh(i, m9, !1, !1);
	var f = e.rect = Lh(e.rect, i);
	return r && f.applyTransform(r), u === vg.minMargin && jh(f, m9, !1, !1), e.axisAligned = Ih(r), (e.label = e.label || {}).ignore = t.ignore, $7(e, !1), $7(e, !0, f9), e;
}
function r9(e, t, n) {
	return e.transform = Rh(e.transform, n), e.localRect = Lh(e.localRect, t), e.rect = Lh(e.rect, t), n && e.rect.applyTransform(n), e.axisAligned = Ih(n), e.obb = void 0, (e.label = e.label || {}).ignore = !1, e;
}
function i9(e, t) {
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
function a9(e, t) {
	for (var n = 0; n < u9.length; n++) {
		var r = u9[n];
		e[r] ?? (e[r] = t[r]);
	}
	return t9(e);
}
function o9(e) {
	var t = e.obb;
	return (!t || e9(e, f9)) && (e.obb = t = t || new Wm(), t.fromBoundingRect(e.localRect, e.transform), $7(e, !1, f9)), t;
}
function s9(e, t, n, r, i) {
	var a = e.length, o = qh[t], s = Jh[t];
	if (a < 2) return !1;
	e.sort(function(e, t) {
		return e.rect[o] - t.rect[o];
	});
	for (var c = 0, l, u = !1, d = 0, f = 0; f < a; f++) {
		var p = e[f], m = p.rect;
		l = m[o] - c, l < 0 && (m[o] -= l, p.label[o] -= l, u = !0);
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
		for (var n = Math.ceil(e / (a - 1)), r = 0; r < a - 1; r++) if (t > 0 ? S(n, 0, r + 1) : S(-n, a - r - 1, a), e -= n, e <= 0) return;
	}
	return u;
}
function c9(e) {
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
		var i = t9(e[r]);
		if (!i.label.ignore) {
			for (var a = i.label, o = i.labelLine, s = !1, c = 0; c < t.length; c++) if (l9(i, t[c], null, { touchThreshold: .05 })) {
				s = !0;
				break;
			}
			s ? (n(a), o && n(o)) : t.push(i);
		}
	}
}
function l9(e, t, n, r) {
	return !e || !t || e.label && e.label.ignore || t.label && t.label.ignore || !e.rect.intersect(t.rect, n, r) ? !1 : e.axisAligned && t.axisAligned ? !0 : o9(e).intersect(o9(t), n, r);
}
var u9, d9, f9, p9, m9, h9 = t((() => {
	tg(), yg(), u9 = [
		"label",
		"labelLine",
		"layoutOption",
		"priority",
		"defaultAttr",
		"marginForce",
		"minMarginForce",
		"marginDefault",
		"suggestIgnore"
	], d9 = 1, f9 = 2, p9 = d9 | f9, m9 = [
		0,
		0,
		0,
		0
	];
})), g9 = t((() => {
	Db(), L7();
})), _9 = t((() => {
	g9();
})), v9, y9 = t((() => {
	M(), k8(), o2(), Q4(), tg(), F1(), v9 = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n.hasSymbolVisual = !0, n;
		}
		return t.prototype.getInitialData = function(e) {
			return E8(null, this, { useEncodeDefaulter: !0 });
		}, t.prototype.getLegendIcon = function(e) {
			var t = new jo(), n = V4("line", 0, e.itemHeight / 2, e.itemWidth, 0, e.lineStyle.stroke, !1);
			t.add(n), n.setStyle(e.lineStyle);
			var r = this.getData().getVisual("symbol"), i = this.getData().getVisual("symbolRotate"), a = r === "none" ? "circle" : r, o = e.itemHeight * .8, s = V4(a, (e.itemWidth - o) / 2, (e.itemHeight - o) / 2, o, o, e.itemStyle.fill);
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
	}(a2);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/helper/labelHelper.js
function b9(e, t) {
	var n = e.mapDimensionsAll("defaultedLabel"), r = n.length;
	if (r === 1) {
		var i = bv(e, t, n[0]);
		return i == null ? null : i + "";
	}
	if (r) {
		for (var a = [], o = 0; o < n.length; o++) a.push(bv(e, t, n[o]));
		return a.join(" ");
	}
}
function x9(e, t) {
	var n = e.mapDimensionsAll("defaultedLabel");
	if (!B(t)) return t + "";
	for (var r = [], i = 0; i < n.length; i++) {
		var a = e.getDimensionIndex(n[i]);
		a >= 0 && r.push(t[a]);
	}
	return r.join(" ");
}
var S9 = t((() => {
	Fv(), q();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/helper/Symbol.js
function C9(e, t) {
	this.parent.drift(e, t);
}
var w9, T9 = t((() => {
	M(), Q4(), tg(), zd(), sp(), S9(), q(), yg(), sd(), oh(), w9 = function(e) {
		j(t, e);
		function t(t, n, r, i) {
			var a = e.call(this) || this;
			return a.updateData(t, n, r, i), a;
		}
		return t.prototype._createSymbol = function(e, t, n, r, i, a) {
			this.removeAll();
			var o = V4(e, -1, -1, 2, 2, null, a);
			o.attr({
				z2: W(i, 100),
				culling: !0,
				scaleX: r[0] / 2,
				scaleY: r[1] / 2
			}), o.drift = C9, this._symbolType = e, this.add(o);
		}, t.prototype.stopSymbolAnimation = function(e) {
			this.childAt(0).stopAnimation(null, e);
		}, t.prototype.getSymbolType = function() {
			return this._symbolType;
		}, t.prototype.getSymbolPath = function() {
			return this.childAt(0);
		}, t.prototype.highlight = function() {
			yf(this.childAt(0));
		}, t.prototype.downplay = function() {
			bf(this.childAt(0));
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
				u ? f.attr(p) : Qm(f, p, o, n), ih(f);
			}
			if (this._updateCommon(e, n, s, r, i), l) {
				var f = this.childAt(0);
				if (!u) {
					var p = {
						scaleX: this._sizeX,
						scaleY: this._sizeY,
						style: { opacity: f.style.opacity }
					};
					f.scaleX = f.scaleY = 0, f.style.opacity = 0, $m(f, p, o, n);
				}
			}
			u && this.childAt(0).stopAnimation("leave");
		}, t.prototype._updateCommon = function(e, t, n, r, i) {
			var a = this.childAt(0), o = e.hostModel, s, c, l, u, d, f, p, m, h;
			if (r && (s = r.emphasisItemStyle, c = r.blurItemStyle, l = r.selectItemStyle, u = r.focus, d = r.blurScope, p = r.labelStatesModels, m = r.hoverScale, h = r.cursorStyle, f = r.emphasisDisabled), !r || e.hasItemOption) {
				var g = r && r.itemModel ? r.itemModel : e.getItemModel(t), _ = g.getModel("emphasis");
				s = _.getModel("itemStyle").getItemStyle(), l = g.getModel(["select", "itemStyle"]).getItemStyle(), c = g.getModel(["blur", "itemStyle"]).getItemStyle(), u = _.get("focus"), d = _.get("blurScope"), f = _.get("disabled"), p = ag(g), m = _.getShallow("scale"), h = g.getShallow("cursor");
			}
			var v = e.getItemVisual(t, "symbolRotate");
			a.attr("rotation", (v || 0) * Math.PI / 180 || 0);
			var y = U4(e.getItemVisual(t, "symbolOffset"), n);
			y && (a.x = y[0], a.y = y[1]), h && a.attr("cursor", h);
			var b = e.getItemVisual(t, "style"), x = b.fill;
			if (a instanceof od) {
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
			ig(a, p, {
				labelFetcher: o,
				labelDataIndex: t,
				defaultText: E,
				inheritColor: x,
				defaultOpacity: b.opacity
			});
			function E(t) {
				return T ? e.getName(t) : b9(e, t);
			}
			this._sizeX = n[0] / 2, this._sizeY = n[1] / 2;
			var D = a.ensureState("emphasis");
			D.style = s, a.ensureState("select").style = l, a.ensureState("blur").style = c;
			var O = m == null || m === !0 ? Math.max(1.1, 3 / this._sizeY) : isFinite(m) && m > 0 ? +m : 1;
			D.scaleX = this._sizeX * O, D.scaleY = this._sizeY * O, this.setSymbolScale(1), Rf(this, u, d, f);
		}, t.prototype.setSymbolScale = function(e) {
			this.scaleX = this.scaleY = e;
		}, t.prototype.fadeOut = function(e, t, n) {
			var r = this.childAt(0), i = Ld(this).dataIndex, a = n && n.animation;
			if (this.silent = r.silent = !0, n && n.fadeLabel) {
				var o = r.getTextContent();
				o && th(o, { style: { opacity: 0 } }, t, {
					dataIndex: i,
					removeOpt: a,
					cb: function() {
						r.removeTextContent();
					}
				});
			} else r.removeTextContent();
			th(r, {
				style: { opacity: 0 },
				scaleX: 0,
				scaleY: 0
			}, t, {
				dataIndex: i,
				cb: e,
				removeOpt: a
			});
		}, t.getSymbolSize = function(e, t) {
			return H4(e.getItemVisual(t, "symbolSize"));
		}, t.getSymbolZ2 = function(e, t) {
			return e.getItemVisual(t, "z2");
		}, t;
	}(jo);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/helper/SymbolDraw.js
function E9(e, t, n, r) {
	return t && !isNaN(t[0]) && !isNaN(t[1]) && !(r && r.isIgnore && r.isIgnore(n)) && !(r && r.clipShape && !r.clipShape.contain(t[0], t[1])) && e.getItemVisual(n, "symbol") !== "none";
}
function D9(e) {
	return e != null && !U(e) && (e = { isIgnore: e }), e || {};
}
function O9(e) {
	var t = e.hostModel, n = t.getModel("emphasis");
	return {
		emphasisItemStyle: n.getModel("itemStyle").getItemStyle(),
		blurItemStyle: t.getModel(["blur", "itemStyle"]).getItemStyle(),
		selectItemStyle: t.getModel(["select", "itemStyle"]).getItemStyle(),
		focus: n.get("focus"),
		blurScope: n.get("blurScope"),
		emphasisDisabled: n.get("disabled"),
		hoverScale: n.get("scale"),
		labelStatesModels: ag(t),
		cursorStyle: t.get("cursor")
	};
}
function k9(e, t, n, r, i, a, o) {
	var s = new e(t, n, r, i);
	return s.setPosition(a), t.setItemGraphicEl(n, s), o.add(s), s;
}
var A9, j9 = t((() => {
	tg(), T9(), q(), yg(), A9 = function() {
		function e(e) {
			this.group = new jo(), this._SymbolCtor = e || w9;
		}
		return e.prototype.updateData = function(e, t) {
			this._progressiveEls = null, t = D9(t);
			var n = this.group, r = e.hostModel, i = this._data, a = this._SymbolCtor, o = t.disableAnimation, s = this._seriesScope = O9(e), c = { disableAnimation: o }, l = t.getSymbolPoint || function(t) {
				return e.getItemLayout(t);
			};
			i || n.removeAll(), e.diff(i).add(function(r) {
				var i = l(r);
				E9(e, i, r, t) && k9(a, e, r, s, c, i, n);
			}).update(function(u, d) {
				var f = i.getItemGraphicEl(d), p = l(u);
				if (!E9(e, p, u, t)) n.remove(f);
				else {
					var m = e.getItemVisual(u, "symbol") || "circle", h = f && f.getSymbolType && f.getSymbolType();
					if (!f || h && h !== m) n.remove(f), f = new a(e, u, s, c), f.setPosition(p);
					else {
						f.updateData(e, u, s, c);
						var g = {
							x: p[0],
							y: p[1]
						};
						o ? f.attr(g) : Qm(f, g, r);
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
				E9(t, s, i, e) ? (o = o || k9(n._SymbolCtor, t, i, n._seriesScope, { disableAnimation: !0 }, s, n.group), o.stopAnimation(), o.setPosition(s), o.markRedraw()) : o && (n.group.remove(o), t.setItemGraphicEl(i, null));
			}
		}, e.prototype.incrementalPrepareUpdate = function(e) {
			this._seriesScope = O9(e), this._data = null, this.group.removeAll();
		}, e.prototype.incrementalUpdate = function(e, t, n, r) {
			this._progressiveEls = [], r = D9(r);
			function i(e) {
				e.isGroup || (e.incremental = n, e.ensureState("emphasis").hoverLayer = 2);
			}
			for (var a = e.start; a < e.end; a++) {
				var o = t.getItemLayout(a);
				if (E9(t, o, a, r)) {
					var s = new this._SymbolCtor(t, a, this._seriesScope);
					s.traverse(i), s.setPosition(o), this.group.add(s), t.setItemGraphicEl(a, s), this._progressiveEls.push(s);
				}
			}
		}, e.prototype.eachRendered = function(e) {
			Fh(this._progressiveEls || this.group, e);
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
function M9(e, t, n) {
	var r = e.getBaseAxis(), i = e.getOtherAxis(r), a = N9(i, n), o = r.dim, s = i.dim, c = t.mapDimension(s), l = t.mapDimension(o), u = +(s === "x" || s === "radius"), d = z(e.dimensions, function(e) {
		return t.mapDimension(e);
	}), f = !1, p = t.getCalculationInfo("stackResultDimension");
	return x8(t, d[0]) && (f = !0, d[0] = p), x8(t, d[1]) && (f = !0, d[1] = p), {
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
function N9(e, t) {
	var n = 0, r = e.scale.getExtent();
	return t === "start" ? n = r[0] : t === "end" ? n = r[1] : Me(t) && !isNaN(t) ? n = t : r[0] > 0 ? n = r[0] : r[1] < 0 && (n = r[1]), n;
}
function P9(e, t, n, r) {
	var i = NaN;
	e.stacked && (i = n.get(n.getCalculationInfo("stackedOverDimension"), r)), isNaN(i) && (i = e.valueStart);
	var a = e.baseDataOffset, o = [];
	return o[a] = n.get(e.baseDim, r), o[1 - a] = i, t.dataToPoint(o);
}
function F9(e, t) {
	return !isFinite(e) || !isFinite(t);
}
var I9 = t((() => {
	C8(), q();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/util/vendor.js
function L9(e) {
	return R9({ ctor: z9 }, e).arr;
}
function R9(e, t) {
	var n = e.arr, r = e.ctor;
	if (t > Ds && (t = Ds), !n || e.typed && n.length < t) {
		var i = void 0;
		if (r) try {
			i = new r(t), e.typed = !0, n && i.set(n);
		} catch {}
		if (!i && (i = [], e.typed = !1, n)) for (var a = 0, o = n.length; a < o; a++) i[a] = n[a];
		e.arr = i;
	}
	return e;
}
var z9, B9, V9 = t((() => {
	Jd(), X(), z9 = typeof Float32Array < "u" ? Float32Array : void 0, B9 = typeof Float64Array < "u" ? Float64Array : void 0;
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/line/lineAnimationDiff.js
function H9(e, t) {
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
function U9(e, t, n, r, i, a, o, s) {
	for (var c = H9(e, t), l = [], u = [], d = [], f = [], p = [], m = [], h = [], g = M9(i, t, o), _ = e.getLayout("points") || [], v = t.getLayout("points") || [], y = 0; y < c.length; y++) {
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
				var ee = P9(g, i, t, O);
				d.push(ee[0], ee[1]), f.push(r[C], r[C + 1]), h.push(t.getRawIndex(O));
				break;
			case "-": x = !1;
		}
		x && (p.push(b), m.push(m.length));
	}
	m.sort(function(e, t) {
		return h[e] - h[t];
	});
	for (var te = l.length, ne = L9(te), re = L9(te), ie = L9(te), j = L9(te), ae = [], y = 0; y < m.length; y++) {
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
var W9 = t((() => {
	I9(), V9();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/line/poly.js
function G9(e, t, n, r, i, a, o, s, c) {
	for (var l, u, d, f, p, m, h = n, g = 0; g < r; g++) {
		var _ = t[h * 2], v = t[h * 2 + 1];
		if (h >= i || h < 0) break;
		if (F9(_, v)) {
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
				if (c) for (; F9(S, C) && w < r;) w++, x += a, S = t[x * 2], C = t[x * 2 + 1];
				var T = .5, E = 0, D = 0, O = void 0, k = void 0;
				if (w >= r || F9(S, C)) p = _, m = v;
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
					} else re = Math.sqrt(A * A + te * te), ie = Math.sqrt(ee * ee + ne * ne), T = ie / (ie + re), p = _ - E * o * (1 - T), m = v - D * o * (1 - T), O = _ + E * o * T, k = v + D * o * T, O = K9(O, q9(S, _)), k = K9(k, q9(C, v)), O = q9(O, K9(S, _)), k = q9(k, K9(C, v)), E = O - _, D = k - v, p = _ - E * re / ie, m = v - D * re / ie, p = K9(p, q9(l, _)), m = K9(m, q9(u, v)), p = q9(p, K9(l, _)), m = q9(m, K9(u, v)), E = _ - p, D = v - m, O = _ + E * ie / re, k = v + D * ie / re;
				}
				e.bezierCurveTo(d, f, p, m, _, v), d = O, f = k;
			} else e.lineTo(_, v);
		}
		l = _, u = v, h += a;
	}
	return g;
}
var K9, q9, J9, Y9, X9, Z9, Q9 = t((() => {
	M(), $u(), xu(), ni(), F1(), I9(), K9 = Math.min, q9 = Math.max, J9 = function() {
		function e() {
			this.smooth = 0, this.smoothConstraint = !0;
		}
		return e;
	}(), Y9 = function(e) {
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
			return new J9();
		}, t.prototype.buildPath = function(e, t) {
			var n = t.points, r = 0, i = n.length / 2;
			if (t.connectNulls) {
				for (; i > 0 && F9(n[i * 2 - 2], n[i * 2 - 1]); i--);
				for (; r < i && F9(n[r * 2], n[r * 2 + 1]); r++);
			}
			for (; r < i;) r += G9(e, n, r, i, i, 1, t.smooth, t.smoothMonotone, t.connectNulls) + 1;
		}, t.prototype.getPointOn = function(e, t) {
			this.path || (this.createPathProxy(), this.buildPath(this.path, this.shape));
			for (var n = this.path.data, r = bu.CMD, i, a, o = t === "x", s = [], c = 0; c < n.length;) {
				var l = n[c++], u = void 0, d = void 0, f = void 0, p = void 0, m = void 0, h = void 0, g = void 0;
				switch (l) {
					case r.M:
						i = n[c++], a = n[c++];
						break;
					case r.L:
						if (u = n[c++], d = n[c++], g = o ? (e - i) / (u - i) : (e - a) / (d - a), g <= 1 && g >= 0) {
							var _ = o ? (d - a) * g + a : (u - i) * g + i;
							return o ? [e, _] : [_, e];
						}
						i = u, a = d;
						break;
					case r.C:
						u = n[c++], d = n[c++], f = n[c++], p = n[c++], m = n[c++], h = n[c++];
						var v = o ? Fr(i, u, f, m, e, s) : Fr(a, d, p, h, e, s);
						if (v > 0) for (var y = 0; y < v; y++) {
							var b = s[y];
							if (b <= 1 && b >= 0) {
								var _ = o ? Nr(a, d, p, h, b) : Nr(i, u, f, m, b);
								return o ? [e, _] : [_, e];
							}
						}
						i = m, a = h;
				}
			}
		}, t;
	}(Qu), X9 = function(e) {
		j(t, e);
		function t() {
			return e !== null && e.apply(this, arguments) || this;
		}
		return t;
	}(J9), Z9 = function(e) {
		j(t, e);
		function t(t) {
			var n = e.call(this, t) || this;
			return n.type = "ec-polygon", n;
		}
		return t.prototype.getDefaultShape = function() {
			return new X9();
		}, t.prototype.buildPath = function(e, t) {
			var n = t.points, r = t.stackedOnPoints, i = 0, a = n.length / 2, o = t.smoothMonotone;
			if (t.connectNulls) {
				for (; a > 0 && F9(n[a * 2 - 2], n[a * 2 - 1]); a--);
				for (; i < a && F9(n[i * 2], n[i * 2 + 1]); i++);
			}
			for (; i < a;) {
				var s = G9(e, n, i, a, a, 1, t.smooth, o, t.connectNulls);
				G9(e, r, i + s - 1, s, a, -1, t.stackedOnSmooth, o, t.connectNulls), i += s + 1, e.closePath();
			}
		}, t;
	}(Qu);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/helper/createClipPathFromCoordSys.js
function $9(e, t, n, r, i) {
	var a = e.getArea(), o = a.x, s = a.y, c = a.width, l = a.height, u = n.get(["lineStyle", "width"]) || 0;
	o -= u / 2, s -= u / 2, c += u, l += u, c = Math.ceil(c), o !== Math.floor(o) && (o = Math.floor(o), c++);
	var d = new gd({ shape: {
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
		$m(d, { shape: {
			width: c,
			height: l,
			x: o,
			y: s
		} }, n, null, r, h);
	}
	return d;
}
function eS(e, t, n) {
	var r = e.getArea(), i = Jo(r.r0, 1), a = Jo(r.r, 1), o = new tm({ shape: {
		cx: Jo(e.cx, 1),
		cy: Jo(e.cy, 1),
		r0: i,
		r: a,
		startAngle: r.startAngle,
		endAngle: r.endAngle,
		clockwise: r.clockwise
	} });
	return t && (e.getBaseAxis().dim === "angle" ? o.shape.endAngle = r.startAngle : o.shape.r = i, $m(o, { shape: {
		endAngle: r.endAngle,
		r: a
	} }, n)), o;
}
function tS(e, t, n, r, i) {
	return e ? e.type === "polar" ? eS(e, t, n) : e.type === "cartesian2d" ? $9(e, t, n, r, i) : null : null;
}
function nS(e) {
	var t = e.coordinateSystem;
	if (e.get("clip", !0) && t && (!t.shouldClip || t.shouldClip())) return t.getArea && t.getArea(.1);
}
var rS = t((() => {
	tg(), X(), q();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/CoordinateSystem.js
function iS(e, t) {
	return e.type === t;
}
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/line/LineView.js
function aS(e, t) {
	if (e.length === t.length) {
		for (var n = 0; n < e.length; n++) if (e[n] !== t[n]) return;
		return !0;
	}
}
function oS(e) {
	for (var t = dc(), n = dc(), r = 0; r < e.length;) {
		var i = e[r++], a = e[r++];
		F9(i, a) || (fc(t, i), fc(n, a));
	}
	return [t, n];
}
function sS(e, t) {
	var n = oS(e), r = n[0], i = n[1], a = oS(t), o = a[0], s = a[1];
	return Math.max(Math.abs(r[0] - o[0]), Math.abs(i[0] - s[0]), Math.abs(r[1] - o[1]), Math.abs(i[1] - s[1]));
}
function cS(e) {
	return Me(e) ? e : e ? .5 : 0;
}
function lS(e, t, n) {
	if (n.valueDim == null) return [];
	for (var r = t.count(), i = L9(r * 2), a = 0; a < r; a++) {
		var o = P9(n, e, t, a);
		i[a * 2] = o[0], i[a * 2 + 1] = o[1];
	}
	return i;
}
function uS(e, t, n, r, i) {
	var a = n.getBaseAxis(), o = a.dim === "x" || a.dim === "radius" ? 0 : 1, s = [], c = 0, l = [], u = [], d = [], f = [];
	if (i) {
		for (c = 0; c < e.length; c += 2) {
			var p = t || e;
			F9(p[c], p[c + 1]) || f.push(e[c], e[c + 1]);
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
function dS(e, t) {
	var n = [], r = e.length, i, a;
	function o(e, t, n) {
		var r = e.coord;
		return {
			coord: n,
			color: Ei((n - r) / (t.coord - r), [e.color, t.color])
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
function fS(e, t, n) {
	var r = e.getVisual("visualMeta");
	if (r && r.length && e.count() && t.type === "cartesian2d") {
		for (var i, a, o = r.length - 1; o >= 0; o--) {
			var s = e.getDimensionInfo(r[o].dimension);
			if (i = s && s.coordDim, i === "x" || i === "y") {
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
			var f = dS(l, i === "x" ? n.getWidth() : n.getHeight()), p = f.length;
			if (!p && u) return l[0].coord < 0 ? d[1] ? d[1] : l[u - 1].color : d[0] ? d[0] : l[0].color;
			var m = 10, h = f[0].coord - m, g = f[p - 1].coord + m, _ = g - h;
			if (_ < .001) return "transparent";
			R(f, function(e) {
				e.offset = (e.coord - h) / _;
			}), f.push({
				offset: p ? f[p - 1].offset : .5,
				color: d[1] || "transparent"
			}), f.unshift({
				offset: p ? f[0].offset : .5,
				color: d[0] || "transparent"
			});
			var v = new Mm(0, 0, 0, 0, f, !0);
			return v[i] = h, v[i + "2"] = g, v;
		}
	}
}
function pS(e, t, n) {
	var r = e.get("showAllSymbol"), i = r === "auto";
	if (!r || i) {
		var a = n.getAxesByScale("ordinal")[0];
		if (a && !(i && mS(a, t))) {
			var o = t.mapDimension(a.dim), s = {};
			return R(a.getViewLabels(), function(e) {
				e.tick.offInterval || (s[e5(a.scale, e.tick)] = 1);
			}), function(e) {
				return !s.hasOwnProperty(t.get(o, e));
			};
		}
	}
}
function mS(e, t) {
	var n = e.getExtent(), r = Math.abs(n[1] - n[0]) / e.scale.count();
	isNaN(r) && (r = 0);
	for (var i = t.count(), a = Math.max(1, Math.round(i / 5)), o = 0; o < i; o += a) if (w9.getSymbolSize(t, o)[+!!e.isHorizontal()] * 1.5 > r) return !1;
	return !0;
}
function hS(e) {
	for (var t = e.length / 2; t > 0 && F9(e[t * 2 - 2], e[t * 2 - 1]); t--);
	return t - 1;
}
function gS(e, t) {
	return [e[t * 2], e[t * 2 + 1]];
}
function _S(e, t, n) {
	for (var r = e.length / 2, i = n === "x" ? 0 : 1, a, o, s = 0, c = -1, l = 0; l < r; l++) if (o = e[l * 2 + i], !F9(o, e[l * 2 + 1 - i])) {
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
function vS(e) {
	if (e.get(["endLabel", "show"])) return !0;
	for (var t = 0; t < Zf.length; t++) if (e.get([
		Zf[t],
		"endLabel",
		"show"
	])) return !0;
	return !1;
}
function yS(e, t, n, r) {
	if (iS(t, "cartesian2d")) {
		var i = r.getModel("endLabel"), a = i.get("valueAnimation"), o = r.getData(), s = { lastFrameIndex: 0 }, c = vS(r) ? function(n, r) {
			e._endLabelOnDuring(n, r, o, s, a, i, t);
		} : null, l = t.getBaseAxis().isHorizontal(), u = $9(t, n, r, function() {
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
	return eS(t, n, r);
}
function bS(e, t) {
	var n = t.getBaseAxis(), r = n.isHorizontal(), i = n.inverse, a = r ? i ? "right" : "left" : "center", o = r ? "middle" : i ? "top" : "bottom";
	return { normal: {
		align: e.get("align") || a,
		verticalAlign: e.get("verticalAlign") || o
	} };
}
var xS, SS = t((() => {
	M(), q(), j9(), T9(), W9(), tg(), Z(), Q9(), y2(), I9(), rS(), sp(), yg(), S9(), zd(), V9(), t1(), Fi(), r5(), xS = function(e) {
		j(t, e);
		function t() {
			return e !== null && e.apply(this, arguments) || this;
		}
		return t.prototype.init = function() {
			var e = new jo(), t = new A9();
			this.group.add(t.group), this._symbolDraw = t, this._lineGroup = e, this._changePolyState = K(this._changePolyState, this);
		}, t.prototype.render = function(e, t, n) {
			var r = e.coordinateSystem, i = this.group, a = e.getData(), o = e.getModel("lineStyle"), s = e.getModel("areaStyle"), c = a.getLayout("points") || [], l = r.type === "polar", u = this._coordSys, d = this._symbolDraw, f = this._polyline, p = this._polygon, m = this._lineGroup, h = !t.ssr && e.get("animation"), g = !s.isEmpty(), _ = s.get("origin"), v = M9(r, a, _), y = g && lS(r, a, v), b = e.get("showSymbol"), x = e.get("connectNulls"), S = b && !l && pS(e, a, r), C = this._data;
			C && C.eachItemGraphicEl(function(e, t) {
				e.__temp && (i.remove(e), C.setItemGraphicEl(t, null));
			}), b || d.remove(), i.add(m);
			var w = !l && e.get("step"), T;
			r && r.getArea && e.get("clip", !0) && (T = r.getArea(), T.width == null ? T.r0 && (T.r0 -= .5, T.r += .5) : (T.x -= .1, T.y -= .1, T.width += .2, T.height += .2)), this._clipShapeForSymbol = T;
			var E = fS(a, r, n) || a.getVisual("style")[a.getVisual("drawType")];
			if (!(f && u.type === r.type && w === this._step)) b && d.updateData(a, {
				isIgnore: S,
				clipShape: T,
				disableAnimation: !0,
				getSymbolPoint: function(e) {
					return [c[e * 2], c[e * 2 + 1]];
				}
			}), h && this._initSymbolLabelAnimation(a, r, T), w && (y && (y = uS(y, c, r, w, x)), c = uS(c, null, r, w, x)), f = this._newPolyline(c), g ? p = this._newPolygon(c, y) : p && (m.remove(p), p = this._polygon = null), l || this._initOrUpdateEndLabel(e, r, X_(E)), m.setClipPath(yS(this, r, !0, e));
			else {
				g && !p ? p = this._newPolygon(c, y) : p && !g && (m.remove(p), p = this._polygon = null), l || this._initOrUpdateEndLabel(e, r, X_(E));
				var D = m.getClipPath();
				D ? $m(D, { shape: yS(this, r, !1, e).shape }, e) : m.setClipPath(yS(this, r, !0, e)), b && d.updateData(a, {
					isIgnore: S,
					clipShape: T,
					disableAnimation: !0,
					getSymbolPoint: function(e) {
						return [c[e * 2], c[e * 2 + 1]];
					}
				}), aS(this._stackedOnPoints, y) && aS(this._points, c) || (h ? this._doUpdateAnimation(a, y, r, n, w, _, x) : (w && (y && (y = uS(y, c, r, w, x)), c = uS(c, null, r, w, x)), f.setShape({ points: c }), p && p.setShape({
					points: c,
					stackedOnPoints: y
				})));
			}
			var O = e.getModel("emphasis"), k = O.get("focus"), A = O.get("blurScope"), ee = O.get("disabled");
			if (f.useStyle(be(o.getLineStyle(), {
				fill: "none",
				stroke: E,
				lineJoin: "bevel"
			})), Bf(f, e, "lineStyle"), f.style.lineWidth > 0 && e.get([
				"emphasis",
				"lineStyle",
				"width"
			]) === "bolder") {
				var te = f.getState("emphasis").style;
				te.lineWidth = +f.style.lineWidth + 1;
			}
			Ld(f).seriesIndex = e.seriesIndex, Rf(f, k, A, ee);
			var ne = cS(e.get("smooth")), re = e.get("smoothMonotone");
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
				})), ie && (j = cS(ie.get("smooth"))), p.setShape({
					smooth: ne,
					stackedOnSmooth: j,
					smoothMonotone: re,
					connectNulls: x
				}), Bf(p, e, "areaStyle"), Ld(p).seriesIndex = e.seriesIndex, Rf(p, k, A, ee);
			}
			var ae = this._changePolyState;
			a.eachItemGraphicEl(function(e) {
				e && (e.onHoverStateChange = ae);
			}), this._polyline.onHoverStateChange = ae, this._data = a, this._coordSys = r, this._stackedOnPoints = y, this._points = c, this._step = w, this._valueOrigin = _;
			var M = e.get("triggerEvent"), oe = e.get("triggerLineEvent"), se = oe === !0 || M === !0 || M === "line", N = oe === !0 || M === !0 || M === "area";
			this.packEventData(e, f, se), p && this.packEventData(e, p, N);
		}, t.prototype.packEventData = function(e, t, n) {
			Ld(t).eventData = n ? {
				componentType: "series",
				componentSubType: "line",
				componentIndex: e.componentIndex,
				seriesIndex: e.seriesIndex,
				seriesName: e.name,
				seriesType: "line",
				selfType: t === this._polygon ? "area" : "line"
			} : null;
		}, t.prototype.highlight = function(e, t, n, r) {
			var i = e.getData(), a = tc(i, r);
			if (this._changePolyState("emphasis"), !(a instanceof Array) && a != null && a >= 0) {
				var o = i.getLayout("points"), s = i.getItemGraphicEl(a);
				if (!s) {
					var c = o[a * 2], l = o[a * 2 + 1];
					if (F9(c, l) || this._clipShapeForSymbol && !this._clipShapeForSymbol.contain(c, l)) return;
					var u = e.get("zlevel") || 0, d = e.get("z") || 0;
					s = new w9(i, a), s.x = c, s.y = l, s.setZ(u, d);
					var f = s.getSymbolPath().getTextContent();
					f && (f.zlevel = u, f.z = d, f.z2 = this._polyline.z2 + 1), s.__temp = !0, i.setItemGraphicEl(a, s), s.stopSymbolAnimation(!0), this.group.add(s);
				}
				s.highlight();
			} else _2.prototype.highlight.call(this, e, t, n, r);
		}, t.prototype.downplay = function(e, t, n, r) {
			var i = e.getData(), a = tc(i, r);
			if (this._changePolyState("normal"), a != null && a >= 0) {
				var o = i.getItemGraphicEl(a);
				o && (o.__temp ? (i.setItemGraphicEl(a, null), this.group.remove(o)) : o.downplay());
			} else _2.prototype.downplay.call(this, e, t, n, r);
		}, t.prototype._changePolyState = function(e) {
			var t = this._polygon;
			uf(this._polyline, e), t && uf(t, e);
		}, t.prototype._newPolyline = function(e) {
			var t = this._polyline;
			return t && this._lineGroup.remove(t), t = new Y9({
				shape: { points: e },
				segmentIgnoreThreshold: 2,
				z2: 10
			}), this._lineGroup.add(t), this._polyline = t, t;
		}, t.prototype._newPolygon = function(e, t) {
			var n = this._polygon;
			return n && this._lineGroup.remove(n), n = new Z9({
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
			if (vS(e)) {
				var i = e.getData(), a = this._polyline, o = i.getLayout("points");
				if (!o) {
					a.removeTextContent(), this._endLabel = null;
					return;
				}
				var s = this._endLabel;
				s || (s = this._endLabel = new Md({ z2: 200 }), s.ignoreClip = !0, a.setTextContent(this._endLabel), a.disableLabelAnimation = !0);
				var c = hS(o);
				c >= 0 && (ig(a, ag(e, "endLabel"), {
					inheritColor: n,
					labelFetcher: e,
					labelDataIndex: c,
					defaultText: function(e, t, n) {
						return n == null ? b9(i, e) : x9(i, n);
					},
					enableTextSetter: !0
				}, bS(r, t)), a.textConfig.position = null);
			} else this._endLabel && (this._polyline.removeTextContent(), this._endLabel = null);
		}, t.prototype._endLabelOnDuring = function(e, t, n, r, i, a, o) {
			var s = this._endLabel, c = this._polyline;
			if (s) {
				e < 1 && r.originalX == null && (r.originalX = s.x, r.originalY = s.y);
				var l = n.getLayout("points"), u = n.hostModel, d = u.get("connectNulls"), f = a.get("precision"), p = a.get("distance") || 0, m = o.getBaseAxis(), h = m.isHorizontal(), g = m.inverse, _ = t.shape, v = g ? h ? _.x : _.y + _.height : h ? _.x + _.width : _.y, y = (h ? p : 0) * (g ? -1 : 1), b = (h ? 0 : -p) * (g ? -1 : 1), x = h ? "x" : "y", S = _S(l, v, x), C = S.range, w = C[1] - C[0], T = void 0;
				if (w >= 1) {
					if (w > 1 && !d) {
						var E = gS(l, C[0]);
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
						i && (T = uc(n, f, D, O, S.t));
					}
					r.lastFrameIndex = C[0];
				} else {
					var k = e === 1 || r.lastFrameIndex > 0 ? C[0] : 0, E = gS(l, k);
					i && (T = u.getRawValue(k)), s.attr({
						x: E[0] + y,
						y: E[1] + b
					});
				}
				if (i) {
					var A = _g(s);
					typeof A.setLabelText == "function" && A.setLabelText(T);
				}
			}
		}, t.prototype._doUpdateAnimation = function(e, t, n, r, i, a, o) {
			var s = this._polyline, c = this._polygon, l = e.hostModel, u = U9(this._data, e, this._stackedOnPoints, t, this._coordSys, n, this._valueOrigin, a), d = u.current, f = u.stackedOnCurrent, p = u.next, m = u.stackedOnNext;
			if (i && (f = uS(u.stackedOnCurrent, u.current, n, i, o), d = uS(u.current, null, n, i, o), m = uS(u.stackedOnNext, u.next, n, i, o), p = uS(u.next, null, n, i, o)), sS(d, p) > 3e3 || c && sS(f, m) > 3e3) s.stopAnimation(), s.setShape({ points: p }), c && (c.stopAnimation(), c.setShape({
				points: p,
				stackedOnPoints: m
			}));
			else {
				s.shape.__points = u.current, s.shape.points = d;
				var h = { shape: { points: p } };
				u.current !== d && (h.shape.__points = u.next), s.stopAnimation(), Qm(s, h, l), c && (c.setShape({
					points: d,
					stackedOnPoints: f
				}), c.stopAnimation(), Qm(c, { shape: { stackedOnPoints: m } }, l), s.shape.points !== c.shape.points && (c.shape.points = s.shape.points));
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
	}(_2);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/layout/points.js
function CS(e, t) {
	return {
		seriesType: e,
		plan: l2(),
		reset: function(e) {
			var n = e.getData(), r = e.coordinateSystem, i = e.pipelineContext, a = t || i.large;
			if (r) {
				var o = z(r.dimensions, function(e) {
					return n.mapDimension(e);
				}).slice(0, 2), s = o.length, c = n.getCalculationInfo("stackResultDimension");
				x8(n, o[0]) && (o[0] = c), x8(n, o[1]) && (o[1] = c);
				var l = n.getStore(), u = n.getDimensionIndex(o[0]), d = n.getDimensionIndex(o[1]);
				return s && { progress: function(e, t) {
					for (var n = e.end - e.start, i = a && L9(n * s), o = [], c = [], f = e.start, p = 0; f < e.end; f++) {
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
var wS = t((() => {
	q(), u2(), C8(), V9();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/processor/dataSample.js
function TS(e) {
	return {
		seriesType: e,
		reset: function(e, t, n) {
			var r = e.getData(), i = e.get("sampling"), a = e.coordinateSystem, o = r.count();
			if (o > 10 && a.type === "cartesian2d" && i) {
				var s = a.getBaseAxis(), c = a.getOtherAxis(s), l = s.getExtent(), u = n.getDevicePixelRatio(), d = Math.abs(l[1] - l[0]) * (u || 1), f = Math.round(o / d);
				if (isFinite(f) && f > 1) {
					i === "lttb" ? e.setData(r.lttbDownSample(r.mapDimension(c.dim), 1 / f)) : i === "minmax" && e.setData(r.minmaxDownSample(r.mapDimension(c.dim), 1 / f));
					var p = void 0;
					H(i) ? p = ES[i] : V(i) && (p = i), p && e.setData(r.downSample(r.mapDimension(c.dim), 1 / f, p, DS));
				}
			}
		}
	};
}
var ES, DS, OS = t((() => {
	q(), ES = {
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
	}, DS = function(e) {
		return Math.round(e.length / 2);
	};
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/line/install.js
function kS(e) {
	e.registerChartView(xS), e.registerSeriesModel(v9), e.registerLayout(CS("line", !0)), e.registerVisual({
		seriesType: "line",
		reset: function(e) {
			var t = e.getData(), n = e.getModel("lineStyle").getLineStyle();
			n && !n.stroke && (n.stroke = t.getVisual("style").fill), t.setVisual("legendLineStyle", n);
		}
	}), e.registerProcessor(e.PRIORITY.PROCESSOR.STATISTIC, TS("line"));
}
var AS = t((() => {
	y9(), SS(), wS(), OS();
})), jS, MS = t((() => {
	M(), I7(), jS = function(e) {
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
	}(F7);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/axis/axisBreakHelper.js
function NS() {
	return PS;
}
var PS, FS = t((() => {
	PS = null;
})), IS, LS = t((() => {
	IS = "expandAxisBreak";
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/axis/AxisBuilder.js
function RS(e, t, n, r) {
	var i = n.axis, a = t.ensureRecord(n), o = [], s, c = eC(e.axisName) && Yx(e.nameLocation);
	R(r, function(e) {
		var t = t9(e);
		if (t && !t.label.ignore) {
			o.push(t);
			var n = a.transGroup;
			c && (n.transform ? On(lC, n.transform) : Sn(lC), t.transform && wn(lC, lC, t.transform), Y.copy(uC, t.localRect), uC.applyTransform(lC), s ? s.union(uC) : Y.copy(s = new Y(0, 0, 0, 0), uC));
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
function zS(e, t, n) {
	var r = new J();
	l9(e, t, r, {
		direction: Math.atan2(n.y, n.x),
		bidirectional: !1,
		touchThreshold: .05
	}) && i9(t, r);
}
function BS(e, t, n, r) {
	for (var i = J.dot(r, t) >= 0, a = 0, o = e.length; a < o; a++) {
		var s = e[i ? a : o - 1 - a];
		s.label.ignore || zS(s, n, r);
	}
}
function VS(e, t, n, r, i, a, o, s) {
	ZS(t) || XS(e, t, i, s, r, o);
	var c = t.labelLayoutList;
	$S(e, r, c, a), nC(r, e.rotation, c);
	var l = e.optionHideOverlap;
	US(r, c, l), l && c9(Ee(c, function(e) {
		return e && !e.label.ignore;
	})), RS(e, n, r, c);
}
function HS(e, t, n, r) {
	var i = ts(n - e), a, o, s = r[0] > r[1], c = t === "start" && !s || t !== "start" && s;
	return ns(i - rC / 2) ? (o = c ? "bottom" : "top", a = "center") : ns(i - rC * 1.5) ? (o = c ? "top" : "bottom", a = "center") : (o = "middle", a = i < rC * 1.5 && i > rC / 2 ? c ? "left" : "right" : c ? "right" : "left"), {
		rotation: i,
		textAlign: a,
		textVerticalAlign: o
	};
}
function US(e, t, n) {
	var r = e.axis, i = e.get(["axisLabel", "customValues"]);
	if (qx(r)) return;
	function a(e, a, o) {
		var s = t9(t[a]), c = t9(t[o]), l = r.scale;
		if (s && c) {
			if (e == null) {
				if (!n && i) return;
				var u = oC(s.label).labelInfo.tick;
				if (X8(l) && u.notNice || Q8(l) && u.offInterval) {
					GS(s.label);
					return;
				}
			}
			if (e === !1 || s.suggestIgnore) GS(s.label);
			else if (c.suggestIgnore) GS(c.label);
			else {
				var d = .1;
				if (!n) {
					var f = [
						0,
						0,
						0,
						0
					];
					s = a9({ marginForce: f }, s), c = a9({ marginForce: f }, c);
				}
				l9(s, c, null, { touchThreshold: d }) && GS(e ? c.label : s.label);
			}
		}
	}
	var o = e.get(["axisLabel", "showMinLabel"]), s = e.get(["axisLabel", "showMaxLabel"]), c = t.length;
	a(o, 0, 1), a(s, c - 1, c - 2);
}
function WS(e, t, n) {
	e.showMinorTicks || R(t, function(e) {
		if (e && e.label.ignore) for (var t = 0; t < n.length; t++) {
			var r = n[t], i = sC(r), a = oC(e.label);
			if (i.tickValue != null && !i.onBand && i.tickValue === a.labelInfo.tick.value) {
				GS(r);
				return;
			}
		}
	});
}
function GS(e) {
	e && (e.ignore = !0);
}
function KS(e, t, n, r, i) {
	for (var a = [], o = [], s = [], c = 0; c < e.length; c++) {
		var l = e[c].coord;
		o[0] = l, o[1] = 0, s[0] = l, s[1] = n, t && (kt(o, o, t), kt(s, s, t));
		var u = new vm({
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
		gh(u.shape, u.style.lineWidth), u.anid = i + "_" + e[c].tickValue, a.push(u);
		var d = sC(u);
		d.onBand = !!e[c].onBand, d.tickValue = e[c].tickValue;
	}
	return a;
}
function qS(e, t, n, r) {
	var i = r.axis, a = r.getModel("axisTick"), o = a.get("show");
	if (o === "auto" && (o = !0, e.raw.axisTickAutoShow != null && (o = !!e.raw.axisTickAutoShow)), !o || i.scale.isBlank()) return [];
	for (var s = a.getModel("lineStyle"), c = e.tickDirection * a.get("length"), l = KS(i.getTicksCoords(), n.transform, c, be(s.getLineStyle(), { stroke: r.get([
		"axisLine",
		"lineStyle",
		"color"
	]) }), "ticks"), u = 0; u < l.length; u++) t.add(l[u]);
	return l;
}
function JS(e, t, n, r, i) {
	var a = r.axis, o = r.getModel("minorTick");
	if (e.showMinorTicks && !a.scale.isBlank()) {
		var s = a.getMinorTicksCoords();
		if (s.length) for (var c = o.getModel("lineStyle"), l = i * o.get("length"), u = be(c.getLineStyle(), be(r.getModel("axisTick").getLineStyle(), { stroke: r.get([
			"axisLine",
			"lineStyle",
			"color"
		]) })), d = 0; d < s.length; d++) for (var f = KS(s[d], n.transform, l, u, "minorticks_" + d), p = 0; p < f.length; p++) t.add(f[p]);
	}
}
function YS(e, t, n) {
	if (ZS(e)) {
		var r = e.axisLabelsCreationContext.out.noPxChangeTryDetermine;
		if (n.noPxChange) {
			for (var i = !0, a = 0; a < r.length; a++) i = i && r[a]();
			if (i) return !1;
		}
		r.length && (t.remove(e.labelGroup), QS(e, null, null, null));
	}
	return !0;
}
function XS(e, t, n, r, i, a) {
	var o = i.axis, s = ze(e.raw.axisLabelShow, i.get(["axisLabel", "show"])), c = new jo();
	n.add(c);
	var l = i7(r);
	if (!s || o.scale.isBlank()) QS(t, [], c, l);
	else {
		var u = i.getModel("axisLabel"), d = o.getViewLabels(l), f = (ze(e.raw.labelRotate, u.get("rotate")) || 0) * rC / 180, p = fC.innerTextLayout(e.rotation, f, e.labelDirection), m = i.getCategories && i.getCategories(!0), h = [], g = i.get("triggerEvent"), _ = 1e400, v = -1e400;
		R(d, function(e, t) {
			var n = e.tick, r = e.formattedLabel, s = e.rawLabel, l = u, f = e5(o.scale, n);
			if (m && m[f]) {
				var y = m[f];
				U(y) && y.textStyle && (l = new Ng(y.textStyle, u, i.ecModel));
			}
			var b = l.getTextColor() || i.get([
				"axisLine",
				"lineStyle",
				"color"
			]), x = l.getShallow("align", !0) || p.textAlign, S = W(l.getShallow("alignMinLabel", !0), x), C = W(l.getShallow("alignMaxLabel", !0), x), w = l.getShallow("verticalAlign", !0) || l.getShallow("baseline", !0) || p.textVerticalAlign, T = W(l.getShallow("verticalAlignMinLabel", !0), w), E = W(l.getShallow("verticalAlignMaxLabel", !0), w), D = 10 + (n.time?.level || 0);
			_ = Math.min(_, D), v = Math.max(v, D);
			var O = new Md({
				x: 0,
				y: 0,
				rotation: 0,
				silent: fC.isLabelSilent(i),
				z2: D,
				style: og(l, {
					text: r,
					align: t === 0 ? S : t === d.length - 1 ? C : x,
					verticalAlign: t === 0 ? T : t === d.length - 1 ? E : w,
					fill: V(b) ? b(o.type === "category" ? s : o.type === "value" ? f + "" : f, t) : b
				})
			});
			O.anid = "label_" + f;
			var k = oC(O);
			if (k.labelInfo = e, k.layoutRotation = p.rotation, Nh({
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
				var A = fC.makeAxisEventDataBase(i);
				A.targetType = "axisLabel", A.value = s, A.tickIndex = t;
				var ee = e.tick.break;
				if (ee) {
					var te = ee.parsedBreak;
					A.break = {
						start: te.vmin,
						end: te.vmax
					};
				}
				o.type === "category" && (A.dataIndex = f), Ld(O).eventData = A, ee && tC(i, a, O, ee);
			}
			h.push(O), c.add(O);
		}), QS(t, z(h, function(e) {
			return {
				label: e,
				priority: oC(e).labelInfo.tick.break ? e.z2 + (v - _ + 1) : e.z2,
				defaultAttr: { ignore: e.ignore }
			};
		}), c, l);
	}
}
function ZS(e) {
	return !!e.labelLayoutList;
}
function QS(e, t, n, r) {
	e.labelLayoutList = t, e.labelGroup = n, e.axisLabelsCreationContext = r;
}
function $S(e, t, n, r) {
	var i = t.get(["axisLabel", "margin"]);
	R(n, function(n, a) {
		var o = t9(n);
		if (o) {
			var s = o.label, c = oC(s);
			o.suggestIgnore = s.ignore, s.ignore = !1, Ba(hC, gC);
			var l = t.axis;
			hC.x = l.dataToCoord(e5(l.scale, c.labelInfo.tick)), hC.y = e.labelOffset + e.labelDirection * i, hC.rotation = c.layoutRotation, r.add(hC), hC.updateTransform(), r.remove(hC), hC.decomposeTransform(), Ba(s, hC), s.markRedraw(), $7(o, !0), t9(o);
		}
	});
}
function eC(e) {
	return !!e;
}
function tC(e, t, n, r) {
	n.on("click", function(n) {
		var i = {
			type: IS,
			breaks: [{
				start: r.parsedBreak.breakOption.start,
				end: r.parsedBreak.breakOption.end
			}]
		};
		i[e.axis.dim + "AxisIndex"] = e.componentIndex, t.dispatchAction(i);
	});
}
function nC(e, t, n) {
	var r = n_();
	if (r) {
		var i = r.retrieveAxisBreakPairs(n, function(e) {
			return e && oC(e.label).labelInfo.tick.break;
		}, !0), a = e.get(["breakLabelLayout", "moveOverlap"], !0);
		(a === !0 || a === "auto") && R(i, function(r) {
			NS().adjustBreakLabelPair(e.axis.inverse, t, [t9(n[r[0]]), t9(n[r[1]])]);
		});
	}
}
var rC, iC, aC, oC, sC, cC, lC, uC, dC, fC, pC, mC, hC, gC, _C = t((() => {
	q(), tg(), zd(), yg(), Pg(), X(), Q4(), Pt(), r5(), h9(), Z(), FS(), LS(), s_(), Zn(), kn(), Xa(), E7(), sx(), rC = Math.PI, iC = [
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
	], aC = [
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
	], oC = nc(), sC = nc(), cC = function() {
		function e(e) {
			this.recordMap = {}, this.resolveAxisNameOverlap = e;
		}
		return e.prototype.ensureRecord = function(e) {
			var t = e.axis.dim, n = e.componentIndex, r = this.recordMap, i = r[t] || (r[t] = []);
			return i[n] || (i[n] = { ready: {} });
		}, e;
	}(), lC = xn(), uC = new Y(0, 0, 0, 0), dC = function(e, t, n, r, i, a) {
		if (Yx(e.nameLocation)) {
			var o = a.stOccupiedRect;
			o && zS(r9({}, o, a.transGroup.transform), r, i);
		} else BS(a.labelInfoList, a.dirVec, r, i);
	}, fC = function() {
		function e(e, t, n, r) {
			this.group = new jo(), this._axisModel = e, this._api = t, this._local = {}, this._shared = r || new cC(dC), this._resetCfgDetermined(n);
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
				nameLocation: Be(t.get("nameLocation"), n.nameLocation, "end"),
				shouldNameMoveOverlap: eC(r) && i,
				optionHideOverlap: t.get(["axisLabel", "hideOverlap"]),
				showMinorTicks: t.get(["minorTick", "show"])
			};
			this._cfg = a;
			var o = new jo({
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
			}), R(pC, function(r) {
				e[r] && mC[r](n._cfg, n._local, n._shared, n._axisModel, n.group, n._transformGroup, n._api, t || {});
			}), this;
		}, e.innerTextLayout = function(e, t, n) {
			var r = ts(t - e), i, a;
			return ns(r) ? (a = n > 0 ? "top" : "bottom", i = "center") : ns(r - rC) ? (a = n > 0 ? "bottom" : "top", i = "center") : (a = "middle", i = r > 0 && r < rC ? n > 0 ? "right" : "left" : n > 0 ? "left" : "right"), {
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
	}(), pC = [
		"axisLine",
		"axisTickLabelEstimate",
		"axisTickLabelDetermine",
		"axisName"
	], mC = {
		axisLine: function(e, t, n, r, i, a, o) {
			var s = r.get(["axisLine", "show"]);
			if (s === "auto" && (s = !0, e.raw.axisLineAutoShow != null && (s = !!e.raw.axisLineAutoShow)), s) {
				var c = r.axis.getExtent(), l = a.transform, u = [c[0], 0], d = [c[1], 0], f = u[0] > d[0];
				l && (kt(u, u, l), kt(d, d, l));
				var p = L({ lineCap: "round" }, r.getModel(["axisLine", "lineStyle"]).getLineStyle()), m = {
					strokeContainThreshold: e.raw.strokeContainThreshold || 5,
					silent: !0,
					z2: 1,
					style: p
				};
				if (r.get(["axisLine", "breakLine"]) && a_(r.axis.scale)) NS().buildAxisBreakLine(r, i, a, m);
				else {
					var h = new vm(L({ shape: {
						x1: u[0],
						y1: u[1],
						x2: d[0],
						y2: d[1]
					} }, m));
					gh(h.shape, h.style.lineWidth), h.anid = "line", i.add(h);
				}
				var g = r.get(["axisLine", "symbol"]);
				if (g != null) {
					var _ = r.get(["axisLine", "symbolSize"]);
					H(g) && (g = [g, g]), (H(_) || Me(_)) && (_ = [_, _]);
					var v = U4(r.get(["axisLine", "symbolOffset"]) || 0, _), y = _[0], b = _[1];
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
							var r = V4(g[n], -y / 2, -b / 2, y, b, p.stroke, !0), a = t.r + t.offset, o = f ? d : u;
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
			YS(t, i, s) && VS(e, t, n, r, i, a, o, C7.estimate);
		},
		axisTickLabelDetermine: function(e, t, n, r, i, a, o, s) {
			YS(t, i, s) && VS(e, t, n, r, i, a, o, C7.determine);
			var c = qS(e, i, a, r);
			WS(e, t.labelLayoutList, c), JS(e, i, a, r, e.tickDirection);
		},
		axisName: function(e, t, n, r, i, a, o, s) {
			var c = n.ensureRecord(r);
			t.nameEl && (i.remove(t.nameEl), t.nameEl = c.nameLayout = c.nameLocation = null);
			var l = e.axisName;
			if (eC(l)) {
				var u = e.nameLocation, d = e.nameDirection, f = r.getModel("nameTextStyle"), p = r.get("nameGap") || 0, m = r.axis.getExtent(), h = r.axis.inverse ? -1 : 1, g = new J(0, 0), _ = new J(0, 0);
				u === "start" ? (g.x = m[0] - h * p, _.x = -h) : u === "end" ? (g.x = m[1] + h * p, _.x = h) : (g.x = (m[0] + m[1]) / 2, g.y = e.labelOffset + d * p, _.y = d);
				var v = xn();
				_.transform(En(v, v, e.rotation));
				var y = r.get("nameRotate");
				y != null && (y = y * rC / 180);
				var b, x;
				Yx(u) ? b = fC.innerTextLayout(e.rotation, y ?? e.rotation, d) : (b = HS(e.rotation, u, y || 0, m), x = e.raw.axisNameAvailableWidth, x != null && (x = Math.abs(x / Math.sin(b.rotation)), !isFinite(x) && (x = null)));
				var S = f.getFont(), C = r.get("nameTruncate", !0) || {}, w = C.ellipsis, T = ze(e.raw.nameTruncateMaxWidth, C.maxWidth, x), E = s.nameMarginLevel || 0, D = new Md({
					x: g.x,
					y: g.y,
					rotation: b.rotation,
					silent: fC.isLabelSilent(r),
					style: og(f, {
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
				if (Nh({
					el: D,
					componentModel: r,
					itemName: l
				}), D.__fullText = l, D.anid = "name", r.get("triggerEvent")) {
					var O = fC.makeAxisEventDataBase(r);
					O.targetType = "axisName", O.name = l, Ld(D).eventData = O;
				}
				a.add(D), D.updateTransform(), t.nameEl = D;
				var k = c.nameLayout = t9({
					label: D,
					priority: D.z2,
					defaultAttr: { ignore: D.ignore },
					marginDefault: Yx(u) ? iC[E] : aC[E]
				});
				if (c.nameLocation = u, i.add(D), D.decomposeTransform(), e.shouldNameMoveOverlap && k) {
					var A = n.ensureRecord(r);
					n.resolveAxisNameOverlap(e, n, r, k, _, A);
				}
			}
		}
	}, hC = new gd(), gC = new gd();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/cartesian/cartesianAxisHelper.js
function vC(e, t, n) {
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
	}[o], i.labelOffset = a ? f[u[o]] - f[u.onZero] : 0, t.get(["axisTick", "inside"]) && (i.tickDirection = -i.tickDirection), ze(n.labelInside, t.get(["axisLabel", "inside"])) && (i.labelDirection = -i.labelDirection);
	var m = t.get(["axisLabel", "rotate"]);
	return i.labelRotate = s === "top" ? -m : m, i.z2 = 1, i;
}
function yC(e) {
	return e.coordinateSystem && e.coordinateSystem.type === "cartesian2d";
}
function bC(e) {
	var t = {
		xAxisModel: null,
		yAxisModel: null
	};
	return R(t, function(n, r) {
		var i = r.replace(/Model$/, "");
		t[r] = e.getReferringComponents(i, Mc).models[0];
	}), t;
}
function xC(e, t, n, r, i, a) {
	for (var o = vC(e, n), s = !1, c = !1, l = 0; l < t.length; l++) J8(t[l].getOtherAxis(n.axis).scale) && (s = c = !0, n.axis.type === "category" && n.axis.onBand && (c = !1));
	return o.axisLineAutoShow = s, o.axisTickAutoShow = c, o.defaultNameMoveOverlap = a, new fC(n, r, o, i);
}
function SC(e, t, n) {
	var r = vC(t, n);
	e.updateCfg(r);
}
var CC = t((() => {
	q(), Z(), _C(), sx();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/axisStatisticsMetricsImpl.js
function wC() {
	_5("liPosMinGap", TC);
}
function TC(e, t, n) {
	var r = G(), i = n.serUids, a = n.liPosMinGap, o, s = t.axis, c = s.scale, l = c.needTransform(), u = c.getFilter ? c.getFilter() : null, d = Gv(u);
	function f(n) {
		p5(e, t.sers, function(e) {
			var t = e.getRawData(), r = t.getDimensionIndex(t.mapDimension(s.dim));
			r >= 0 && n(r, e, t.getStore());
		});
	}
	var p = 0;
	if (f(function(e, t, n) {
		r.set(t.uid, 1), i && i.hasKey(t.uid) || (o = !0), p += n.count();
	}), i && i.keys().length === r.keys().length || (o = !0), !o && a != null) t.liPosMinGap = a;
	else {
		R9(EC, p);
		var m = 0;
		f(function(e, t, n) {
			for (var r = 0, i = n.count(); r < i; ++r) {
				var a = n.get(e, r);
				isFinite(a) && (!u || Kv(d, a)) && (l && (a = c.transformIn(a, null)), EC.arr[m++] = a);
			}
		});
		var h = EC.typed ? EC.arr.subarray(0, m) : (EC.arr.length = m, EC.arr);
		EC.typed ? h.sort() : Yo(h);
		for (var g = 1e400, _ = 1; _ < m; ++_) {
			var v = h[_] - h[_ - 1];
			v > 0 && v < g && (g = v);
		}
		n.liPosMinGap = t.liPosMinGap = fs(g) ? g : m > 0 ? -2 : -1, n.serUids = r;
	}
}
var EC, DC = t((() => {
	q(), X(), Yv(), V9(), E5(), EC = R9({ ctor: B9 }, 50);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/helper/axisSnippets.js
function OC(e) {
	return function(t, n) {
		var r = D7(t, { fromStat: { key: e } });
		if (fs(r.w2)) return [-r.w2 / 2, r.w2 / 2];
	};
}
function kC(e, t) {
	return e + "|&" + t;
}
function AC(e) {
	return wC(), { liPosMinGap: !Q8(e.scale) };
}
var jC = t((() => {
	j7(), E5(), DC(), sx(), X();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/layout/barCommon.js
function MC(e, t, n, r) {
	b5(e, {
		key: t,
		seriesType: n,
		coordSysType: r,
		getMetrics: AC
	});
}
function NC(e) {
	return e.scale.rawExtentInfo.makeRenderInfo().startValue;
}
var PC = t((() => {
	jC(), E5();
})), FC, IC, LC, RC, zC = t((() => {
	M(), j1(), D1(), F1(), FC = {
		left: 0,
		right: 0,
		top: 0,
		bottom: 0
	}, IC = ["25%", "25%"], LC = "cartesian2d", RC = function(e) {
		j(t, e);
		function t() {
			return e !== null && e.apply(this, arguments) || this;
		}
		return t.prototype.mergeDefaultAndTheme = function(t, n) {
			var r = b1(t.outerBounds);
			e.prototype.mergeDefaultAndTheme.apply(this, arguments), r && t.outerBounds && y1(t.outerBounds, r);
		}, t.prototype.mergeOption = function(t, n) {
			e.prototype.mergeOption.apply(this, arguments), this.option.outerBounds && t.outerBounds && y1(this.option.outerBounds, t.outerBounds);
		}, t.type = "grid", t.dependencies = ["xAxis", "yAxis"], t.layoutMode = "box", t.defaultOption = {
			show: !1,
			z: 0,
			left: "15%",
			top: 65,
			right: "10%",
			bottom: 80,
			containLabel: !1,
			outerBoundsMode: "auto",
			outerBounds: FC,
			outerBoundsContain: "all",
			outerBoundsClampWidth: IC[0],
			outerBoundsClampHeight: IC[1],
			backgroundColor: Q.color.transparent,
			borderWidth: 1,
			borderColor: Q.color.neutral30
		}, t;
	}(A1);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/layout/barGrid.js
function BC(e) {
	return e.get("stack") || XC + e.seriesIndex;
}
function VC(e, t) {
	var n = HC(e, t);
	return n.columnMap = UC(n), n;
}
function HC(e, t) {
	var n = kC(t, LC), r = [], i = D7(e, {
		fromStat: { key: n },
		min: 1
	});
	return f5(e, n, function(e) {
		r.push({
			barWidth: Es(e.get("barWidth"), i.w),
			barMaxWidth: Es(e.get("barMaxWidth"), i.w),
			barMinWidth: Es(e.get("barMinWidth") || (KC(e) ? .5 : 1), i.w),
			barGap: e.get("barGap"),
			barCategoryGap: e.get("barCategoryGap"),
			defaultBarGap: e.get("defaultBarGap"),
			stackId: BC(e)
		});
	}), {
		bandWidthResult: i,
		seriesInfo: r
	};
}
function UC(e) {
	var t = e.bandWidthResult.w, n = t, r = 0, i, a, o = [], s = {};
	R(e.seriesInfo, function(e, t) {
		t || (a = e.defaultBarGap || 0);
		var c = e.stackId;
		Ze(s, c) || r++;
		var l = s[c];
		l || (l = s[c] = {
			width: 0,
			maxWidth: 0
		}, o.push(c));
		var u = e.barWidth;
		u && !l.width && (l.width = u, u = hs(n, u), n -= u);
		var d = e.barMaxWidth;
		d && (l.maxWidth = d);
		var f = e.barMinWidth;
		f && (l.minWidth = f);
		var p = e.barGap;
		p != null && (a = p);
		var m = e.barCategoryGap;
		m != null && (i = m);
	}), i ?? (i = gs(35 - o.length * 4, 15) + "%");
	var c = Es(i, t), l = Es(a, 1), u = (n - c) / (r + (r - 1) * l);
	u = gs(u, 0), R(o, function(e) {
		var t = s[e], i = t.maxWidth, a = t.minWidth;
		if (t.width) {
			var o = t.width;
			i && (o = hs(o, i)), a && (o = gs(o, a)), t.width = o, n -= o + l * o, r--;
		} else {
			var o = u;
			i && i < o && (o = hs(i, n)), a && a > o && (o = a), o !== u && (t.width = o, n -= o + l * o, r--);
		}
	}), u = (n - c) / (r + (r - 1) * l), u = gs(u, 0);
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
function WC(e) {
	return {
		seriesType: e,
		overallReset: function(t) {
			var n = kC(e, LC);
			m5(t, n, function(t) {
				var r = VC(t, e);
				f5(t, n, function(e) {
					var t = r.columnMap[BC(e)];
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
function GC(e) {
	return {
		seriesType: e,
		plan: l2(),
		reset: function(e) {
			if (yC(e)) {
				var t = e.getData(), n = e.coordinateSystem, r = n.getBaseAxis(), i = n.getOtherAxis(r), a = t.getDimensionIndex(t.mapDimension(i.dim)), o = t.getDimensionIndex(t.mapDimension(r.dim)), s = e.get("showBackground", !0), c = t.mapDimension(i.dim), l = t.getCalculationInfo("stackResultDimension"), u = x8(t, c) && !!t.getCalculationInfo("stackedOnSeries"), d = i.isHorizontal(), f = i.toGlobalCoord(i.dataToCoord(NC(i))), p = KC(e), m = e.get("barMinHeight") || 0, h = l && t.getDimensionIndex(l), g = t.getLayout("size"), _ = t.getLayout("offset");
				return { progress: function(e, t) {
					for (var r = e.count, i = p && L9(r * 3), c = p && s && L9(r * 3), l = p && L9(r), v = n.master.getRect(), y = d ? v.width : v.height, b, x = t.getStore(), S = 0; (b = e.next()) != null;) {
						var C = x.get(u ? h : a, b), w = x.get(o, b), T = f, E = void 0;
						u && (E = +C - x.get(a, b));
						var D = void 0, O = void 0, k = void 0, A = void 0;
						if (d) {
							var ee = n.dataToPoint([C, w]);
							u && (T = n.dataToPoint([E, w])[0]), D = T, O = ee[1] + _, k = ee[0] - T, A = g, _s(k) < m && (k = (k < 0 ? -1 : 1) * m);
						} else {
							var ee = n.dataToPoint([w, C]);
							u && (T = n.dataToPoint([w, E])[1]), D = ee[0] + _, O = T, k = g, A = ee[1] - T, _s(A) < m && (A = (A <= 0 ? -1 : 1) * m);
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
function KC(e) {
	return e.pipelineContext && e.pipelineContext.large;
}
function qC(e) {
	return OC(kC(e, LC));
}
function JC(e) {
	YC(e, function() {
		function t(t) {
			var n = kC(t, LC);
			MC(e, n, t, LC), L5(n, qC(t));
		}
		t("bar"), t("pictorialBar");
	});
}
var YC, XC, ZC = t((() => {
	q(), X(), C8(), u2(), V9(), Z(), CC(), G5(), E5(), j7(), PC(), zC(), jC(), YC = bc(), XC = "__ec_stack_";
})), QC, $C = t((() => {
	M(), o2(), k8(), q(), QC = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n;
		}
		return t.prototype.getInitialData = function(e, t) {
			return E8(null, this, { useEncodeDefaulter: !0 });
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
	}(a2), a2.registerClass(QC);
})), ew, tw = t((() => {
	M(), $C(), k8(), Bg(), F1(), Z(), PC(), ew = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n;
		}
		return t.prototype.getInitialData = function() {
			return E8(null, this, {
				useEncodeDefaulter: !0,
				createInvertedIndices: !!this.get("realtimeSort", !0) || null
			});
		}, t.prototype.getProgressive = function() {
			return this.get("large") ? this.get("progressive") : !1;
		}, t.prototype.__preparePipelineContext = function(e, t) {
			var n = Tc(this, e, t);
			return n.progressiveRender && (n.large = !0), n;
		}, t.prototype.brushSelector = function(e, t, n) {
			return n.rect(t.getItemLayout(e));
		}, t.type = "series.bar", t.dependencies = ["grid", "polar"], t.defaultOption = Rg(QC.defaultOption, {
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
	}(QC);
})), nw, rw, iw = t((() => {
	M(), tg(), nw = function() {
		function e() {
			this.cx = 0, this.cy = 0, this.r0 = 0, this.r = 0, this.startAngle = 0, this.endAngle = Math.PI * 2, this.clockwise = !0;
		}
		return e;
	}(), rw = function(e) {
		j(t, e);
		function t(t) {
			var n = e.call(this, t) || this;
			return n.type = "sausage", n;
		}
		return t.prototype.getDefaultShape = function() {
			return new nw();
		}, t.prototype.buildPath = function(e, t) {
			var n = t.cx, r = t.cy, i = Math.max(t.r0 || 0, 0), a = Math.max(t.r, 0), o = (a - i) * .5, s = i + o, c = t.startAngle, l = t.endAngle, u = t.clockwise, d = Math.PI * 2, f = u ? l - c < d : c - l < d;
			f || (c = l - (u ? d : -d));
			var p = Math.cos(c), m = Math.sin(c), h = Math.cos(l), g = Math.sin(l);
			f ? (e.moveTo(p * i + n, m * i + r), e.arc(p * s + n, m * s + r, o, -Math.PI + c, c, !u)) : e.moveTo(p * a + n, m * a + r), e.arc(n, r, a, c, l, !u), e.arc(h * s + n, g * s + r, o, l - Math.PI * 2, l - Math.PI, !u), i !== 0 && e.arc(n, r, i, l, c, u);
		}, t;
	}(Qu);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/label/sectorLabel.js
function aw(e, t) {
	t = t || {};
	var n = t.isRoundCap;
	return function(t, r, i) {
		var a = r.position;
		if (!a || a instanceof Array) return so(t, r, i);
		var o = e(a), s = r.distance == null ? 5 : r.distance, c = this.shape, l = c.cx, u = c.cy, d = c.r, f = c.r0, p = (d + f) / 2, m = c.startAngle, h = c.endAngle, g = (m + h) / 2, _ = n ? Math.abs(d - f) / 2 : 0, v = Math.cos, y = Math.sin, b = l + d * v(m), x = u + d * y(m), S = "left", C = "top";
		switch (o) {
			case "startArc":
				b = l + (f - s) * v(g), x = u + (f - s) * y(g), S = "center", C = "top";
				break;
			case "insideStartArc":
				b = l + (f + s) * v(g), x = u + (f + s) * y(g), S = "center", C = "bottom";
				break;
			case "startAngle":
				b = l + p * v(m) + sw(m, s + _, !1), x = u + p * y(m) + cw(m, s + _, !1), S = "right", C = "middle";
				break;
			case "insideStartAngle":
				b = l + p * v(m) + sw(m, -s + _, !1), x = u + p * y(m) + cw(m, -s + _, !1), S = "left", C = "middle";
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
				b = l + p * v(h) + sw(h, s + _, !0), x = u + p * y(h) + cw(h, s + _, !0), S = "left", C = "middle";
				break;
			case "insideEndAngle":
				b = l + p * v(h) + sw(h, -s + _, !0), x = u + p * y(h) + cw(h, -s + _, !0), S = "right", C = "middle";
				break;
			default: return so(t, r, i);
		}
		return t = t || {}, t.x = b, t.y = x, t.align = S, t.verticalAlign = C, t;
	};
}
function ow(e, t, n, r) {
	if (Me(r)) e.setTextConfig({ rotation: r });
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
function sw(e, t, n) {
	return t * Math.sin(e) * (n ? -1 : 1);
}
function cw(e, t, n) {
	return t * Math.cos(e) * (n ? 1 : -1);
}
var lw = t((() => {
	fo(), q();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/helper/sectorHelper.js
function uw(e, t, n) {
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
		return oo(e, i);
	}) };
}
var dw = t((() => {
	q(), fo();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/bar/BarView.js
function fw(e, t) {
	var n = e.get("realtimeSort", !0), r = t.getBaseAxis();
	if (n && r.type === "category" && t.type === "cartesian2d") return {
		baseAxis: r,
		otherAxis: t.getOtherAxis(r)
	};
}
function pw(e, t, n, r, i, a, o, s) {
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
	}), s || (o ? Qm : $m)(n, { shape: c }, t, i, null);
	var u = t ? e.baseAxis.model : null;
	(o ? Qm : $m)(n, { shape: l }, u, i);
}
function mw(e, t) {
	for (var n = 0; n < t.length; n++) if (!isFinite(e[t[n]])) return !0;
	return !1;
}
function hw(e) {
	return e.startAngle != null && e.endAngle != null && e.startAngle === e.endAngle;
}
function gw(e) {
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
function _w(e, t, n, r, i, a, o, s) {
	var c = t.getItemVisual(n, "style");
	if (!s) {
		var l = r.get(["itemStyle", "borderRadius"]) || 0;
		e.setShape("r", l);
	} else if (!a.get("roundCap")) {
		var u = e.shape;
		L(u, uw(r.getModel("itemStyle"), u, !0)), e.setShape(u);
	}
	e.useStyle(c);
	var d = r.getShallow("cursor");
	d && e.attr("cursor", d);
	var f = s ? o ? i.r >= i.r0 ? "endArc" : "startArc" : i.endAngle >= i.startAngle ? "endAngle" : "startAngle" : o ? Cw(i, a.coordinateSystem) : ww(i, a.coordinateSystem), p = ag(r);
	ig(e, p, {
		labelFetcher: a,
		labelDataIndex: n,
		defaultText: b9(a.getData(), n),
		inheritColor: c.fill,
		defaultOpacity: c.opacity,
		defaultOutsidePosition: f
	});
	var m = e.getTextContent();
	if (s && m) {
		var h = r.get(["label", "position"]);
		e.textConfig.inside = h === "middle" || null, ow(e, h === "outside" ? f : h, gw(o), r.get(["label", "rotate"]));
	}
	fg(m, p, a.getRawValue(n), function(e) {
		return x9(t, e);
	});
	var g = r.getModel(["emphasis"]);
	Rf(e, g.get("focus"), g.get("blurScope"), g.get("disabled")), Bf(e, r), hw(i) && (e.style.fill = "none", e.style.stroke = "none", R(e.states, function(e) {
		e.style && (e.style.fill = e.style.stroke = "none");
	}));
}
function vw(e, t) {
	var n = e.get(["itemStyle", "borderColor"]);
	if (!n || n === "none") return 0;
	var r = e.get(["itemStyle", "borderWidth"]) || 0, i = isNaN(t.width) ? Number.MAX_VALUE : Math.abs(t.width), a = isNaN(t.height) ? Number.MAX_VALUE : Math.abs(t.height);
	return Math.min(r, i, a);
}
function yw(e, t, n, r) {
	var i = e.getData(), a = +!!i.getLayout("valueAxisHorizontal"), o = i.getLayout("largeDataIndices"), s = i.getLayout("size"), c = e.getModel("backgroundStyle"), l = i.getLayout("largeBackgroundPoints"), u = r ? wc(e) : 0;
	if (l) {
		var d = new Fw({
			shape: { points: l },
			incremental: u,
			silent: !0,
			z2: 0
		});
		d.baseDimIdx = a, d.largeDataIndices = o, d.barWidth = s, d.useStyle(c.getItemStyle()), t.add(d), n && n.push(d);
	}
	var f = new Fw({
		shape: { points: i.getLayout("largePoints") },
		incremental: u,
		ignoreCoarsePointer: !0,
		z2: 1
	});
	f.baseDimIdx = a, f.largeDataIndices = o, f.barWidth = s, t.add(f), f.useStyle(i.getVisual("style")), f.style.stroke = null, Ld(f).seriesIndex = e.seriesIndex, e.get("silent") || (f.on("mousedown", Iw), f.on("mousemove", Iw)), n && n.push(f);
}
function bw(e, t, n) {
	for (var r = e.baseDimIdx, i = 1 - r, a = e.shape.points, o = e.largeDataIndices, s = [], c = [], l = e.barWidth, u = 0, d = a.length / 3; u < d; u++) {
		var f = u * 3;
		if (c[r] = l, c[i] = a[f + 2], s[r] = a[f + r], s[i] = a[f + i], c[i] < 0 && (s[i] += c[i], c[i] = -c[i]), t >= s[0] && t <= s[0] + c[0] && n >= s[1] && n <= s[1] + c[1]) return o[u];
	}
	return -1;
}
function xw(e, t, n) {
	if (iS(n, "cartesian2d")) {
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
function Sw(e, t, n) {
	return new (e.type === "polar" ? tm : gd)({
		shape: xw(t, n, e),
		silent: !0,
		z2: 0
	});
}
function Cw(e, t) {
	return e.height === 0 ? t.getOtherAxis(t.getBaseAxis()).inverse ? "bottom" : "top" : e.height > 0 ? "bottom" : "top";
}
function ww(e, t) {
	return e.width === 0 ? t.getOtherAxis(t.getBaseAxis()).inverse ? "left" : "right" : e.width >= 0 ? "right" : "left";
}
var Tw, Ew, Dw, Ow, kw, Aw, jw, Mw, Nw, Pw, Fw, Iw, Lw = t((() => {
	M(), $u(), Mo(), q(), tg(), zd(), sp(), yg(), E2(), rS(), iw(), y2(), S9(), lw(), oh(), dw(), Z(), PC(), Tw = Math.max, Ew = Math.min, Dw = function(e) {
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
			Fh(this._progressiveEls || this.group, e);
		}, t.prototype._updateDrawMode = function(e) {
			var t = e.pipelineContext.large;
			(this._isLargeDraw == null || t !== this._isLargeDraw) && (this._isLargeDraw = t, this._clear());
		}, t.prototype._renderNormal = function(e, t, n, r) {
			var i = this.group, a = e.getData(), o = this._data, s = e.coordinateSystem, c = s.getBaseAxis(), l;
			s.type === "cartesian2d" ? l = c.isHorizontal() : s.type === "polar" && (l = c.dim === "angle");
			var u = e.isAnimationEnabled() ? e : null, d = fw(e, s);
			d && this._enableRealtimeSort(d, a, n);
			var f = e.get("clip", !0) || d, p = s.getArea();
			i.removeClipPath();
			var m = e.get("roundCap", !0), h = e.get("showBackground", !0), g = e.getModel("backgroundStyle"), _ = g.get("borderRadius") || 0, v = [], y = this._backgroundEls, b = r && r.isInitSort, x = r && r.type === "changeAxisOrder";
			function S(e) {
				var t = Nw[s.type](a, e);
				if (!t) return null;
				var n = Sw(s, l, t);
				return n.useStyle(g.getItemStyle()), s.type === "cartesian2d" ? n.setShape("r", _) : n.setShape("cornerRadius", _), v[e] = n, n;
			}
			a.diff(o).add(function(t) {
				var n = a.getItemModel(t), r = Nw[s.type](a, t, n);
				if (r && (h && S(t), a.hasValue(t) && Mw[s.type](r))) {
					var o = !1;
					f && (o = Ow[s.type](p, r));
					var g = kw[s.type](e, a, t, r, l, u, c.model, !1, m);
					d && (g.forceLabelAnimation = !0), _w(g, a, t, n, r, e, l, s.type === "polar"), b ? g.attr({ shape: r }) : d ? pw(d, u, g, r, t, l, !1, !1) : $m(g, { shape: r }, e, t), a.setItemGraphicEl(t, g), i.add(g), g.ignore = o;
				}
			}).update(function(t, n) {
				var r = a.getItemModel(t), C = Nw[s.type](a, t, r);
				if (C) {
					if (h) {
						var w = void 0;
						y.length === 0 ? w = S(n) : (w = y[n], w.useStyle(g.getItemStyle()), s.type === "cartesian2d" ? w.setShape("r", _) : w.setShape("cornerRadius", _), v[t] = w);
						var T = Nw[s.type](a, t), E = xw(l, T, s);
						Qm(w, { shape: E }, u, t);
					}
					var D = o.getItemGraphicEl(n);
					if (!a.hasValue(t) || !Mw[s.type](C)) i.remove(D);
					else {
						var O = !1;
						if (f && (O = Ow[s.type](p, C), O && i.remove(D)), D && (D.type === "sector" && m || D.type === "sausage" && !m) && (D && rh(D, e, n), D = null), D ? ih(D) : D = kw[s.type](e, a, t, C, l, u, c.model, !0, m), d && (D.forceLabelAnimation = !0), x) {
							var k = D.getTextContent();
							if (k) {
								var A = _g(k);
								A.prevValue != null && (A.prevValue = A.value);
							}
						} else _w(D, a, t, r, C, e, l, s.type === "polar");
						b ? D.attr({ shape: C }) : d ? pw(d, u, D, C, t, l, !0, x) : Qm(D, { shape: C }, e, t, null), a.setItemGraphicEl(t, D), D.ignore = O, i.add(D);
					}
				}
			}).remove(function(t) {
				var n = o.getItemGraphicEl(t);
				n && rh(n, e, t);
			}).execute();
			var C = this._backgroundGroup || (this._backgroundGroup = new jo());
			C.removeAll();
			for (var w = 0; w < v.length; ++w) C.add(v[w]);
			i.add(C), this._backgroundEls = v, this._data = a;
		}, t.prototype._renderLarge = function(e, t, n) {
			this._clear(), yw(e, this.group), this._updateLargeClip(e);
		}, t.prototype._incrementalRenderLarge = function(e, t) {
			this._removeBackground(), yw(t, this.group, this._progressiveEls, !0);
		}, t.prototype._updateLargeClip = function(e) {
			var t = e.get("clip", !0) && tS(e.coordinateSystem, !1, e), n = this.group;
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
				rh(t, e, Ld(t).dataIndex);
			})) : t.removeAll(), this._data = null, this._isFirstFrame = !0;
		}, t.prototype._removeBackground = function() {
			this.group.remove(this._backgroundGroup), this._backgroundGroup = null;
		}, t.type = "bar", t;
	}(_2), Ow = {
		cartesian2d: function(e, t) {
			var n = t.width < 0 ? -1 : 1, r = t.height < 0 ? -1 : 1;
			n < 0 && (t.x += t.width, t.width = -t.width), r < 0 && (t.y += t.height, t.height = -t.height);
			var i = e.x + e.width, a = e.y + e.height, o = Tw(t.x, e.x), s = Ew(t.x + t.width, i), c = Tw(t.y, e.y), l = Ew(t.y + t.height, a), u = s < o, d = l < c;
			return t.x = u && o > i ? s : o, t.y = d && c > a ? l : c, t.width = u ? 0 : s - o, t.height = d ? 0 : l - c, n < 0 && (t.x += t.width, t.width = -t.width), r < 0 && (t.y += t.height, t.height = -t.height), u || d;
		},
		polar: function(e, t) {
			var n = t.r0 <= t.r ? 1 : -1;
			if (n < 0) {
				var r = t.r;
				t.r = t.r0, t.r0 = r;
			}
			var i = Ew(t.r, e.r), a = Tw(t.r0, e.r0);
			t.r = i, t.r0 = a;
			var o = i - a < 0;
			if (n < 0) {
				var r = t.r;
				t.r = t.r0, t.r0 = r;
			}
			return o;
		}
	}, kw = {
		cartesian2d: function(e, t, n, r, i, a, o, s, c) {
			var l = new gd({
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
			var l = !i && c ? rw : tm, u = new l({
				shape: r,
				z2: 1
			});
			if (u.name = "item", u.calculateTextPosition = aw(gw(i), { isRoundCap: l === rw }), a) {
				var d = u.shape, f = i ? "r" : "endAngle", p = {};
				d[f] = i ? r.r0 : r.startAngle, p[f] = r[f], (s ? Qm : $m)(u, { shape: p }, a);
			}
			return u;
		}
	}, Aw = [
		"x",
		"y",
		"width",
		"height"
	], jw = [
		"cx",
		"cy",
		"r",
		"startAngle",
		"endAngle"
	], Mw = {
		cartesian2d: function(e) {
			return !mw(e, Aw);
		},
		polar: function(e) {
			return !mw(e, jw);
		}
	}, Nw = {
		cartesian2d: function(e, t, n) {
			var r = e.getItemLayout(t);
			if (!r) return null;
			var i = n ? vw(n, r) : 0, a = r.width > 0 ? 1 : -1, o = r.height > 0 ? 1 : -1;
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
	}, Pw = function() {
		function e() {}
		return e;
	}(), Fw = function(e) {
		j(t, e);
		function t(t) {
			var n = e.call(this, t) || this;
			return n.type = "largeBar", n;
		}
		return t.prototype.getDefaultShape = function() {
			return new Pw();
		}, t.prototype.buildPath = function(e, t) {
			for (var n = t.points, r = this.baseDimIdx, i = 1 - this.baseDimIdx, a = [], o = [], s = this.barWidth, c = 0; c < n.length; c += 3) o[r] = s, o[i] = n[c + 2], a[r] = n[c + r], a[i] = n[c + i], e.rect(a[0], a[1], o[0], o[1]);
		}, t;
	}(Qu), Iw = b2(function(e) {
		var t = this, n = bw(t, e.offsetX, e.offsetY);
		Ld(t).dataIndex = n >= 0 ? n : null;
	}, 30, !1);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/bar/install.js
function Rw(e) {
	e.registerChartView(Dw), e.registerSeriesModel(ew), e.registerLayout(e.PRIORITY.VISUAL.LAYOUT, WC("bar")), e.registerLayout(e.PRIORITY.VISUAL.PROGRESSIVE_LAYOUT, GC("bar")), e.registerProcessor(e.PRIORITY.PROCESSOR.STATISTIC, TS("bar")), e.registerAction({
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
	}), JC(e);
}
var zw = t((() => {
	ZC(), OS(), tw(), Lw(), PC();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/processor/dataFilter.js
function Bw(e) {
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
var Vw = t((() => {}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/helper/createSeriesDataSimply.js
function Hw(e, t, n) {
	t = B(t) && { coordDimensions: t } || L({ encodeDefine: e.getEncode() }, t);
	var r = e.getSource(), i = u8(r, t).dimensions, a = new c8(i, e);
	return a.initData(r, n), a;
}
var Uw = t((() => {
	p8(), l8(), q();
})), Ww, Gw = t((() => {
	Ww = function() {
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
})), Kw, qw, Jw = t((() => {
	M(), Uw(), q(), Z(), X(), Z1(), Gw(), o2(), d1(), Kw = nc(), qw = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n;
		}
		return t.prototype.init = function(t) {
			e.prototype.init.apply(this, arguments), this.legendVisualProvider = new Ww(K(this.getData, this), K(this.getRawData, this)), this._defaultLabelLine(t);
		}, t.prototype.mergeOption = function() {
			e.prototype.mergeOption.apply(this, arguments);
		}, t.prototype.getInitialData = function() {
			return Hw(this, {
				coordDimensions: ["value"],
				encodeDefaulter: Ae(W1, this)
			});
		}, t.prototype.getDataParams = function(t) {
			var n = this.getData(), r = Kw(n), i = r.seats;
			if (!i) {
				var a = [];
				n.each(n.mapDimension("value"), function(e) {
					a.push(e);
				}), i = r.seats = $o(a, n.hostModel.get("percentPrecision"));
			}
			var o = e.prototype.getDataParams.call(this, t);
			return o.percent = i[t] || 0, o.$vars.push("percent"), o;
		}, t.prototype._defaultLabelLine = function(e) {
			Rs(e, "labelLine", ["show"]);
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
	}(a2), r1({
		fullType: qw.type,
		getCoord2: function(e) {
			return e.getShallow("center");
		}
	});
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/pie/labelLayout.js
function Yw(e, t, n, r, i, a, o, s, c, l) {
	if (e.length < 2) return;
	function u(e) {
		for (var a = e.rB, o = a * a, s = 0; s < e.list.length; s++) {
			var c = e.list[s], l = Math.abs(c.label.y - n), u = r + c.len, d = u * u, f = t + (Math.sqrt(Math.abs((1 - l * l / o) * d)) + c.len2) * i, p = f - c.label.x;
			Zw(c, c.targetTextWidth - p * i, !0), c.label.x = f;
		}
	}
	function d(e) {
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
	}
	for (var f = e.length, p = 0; p < f; p++) if (e[p].position === "outer" && e[p].labelAlignTo === "labelLine") {
		var m = e[p].label.x - l;
		e[p].linePoints[1][0] += m, e[p].label.x = l;
	}
	s9(e, 1, c, c + o) && d(e);
}
function Xw(e, t, n, r, i, a, o, s) {
	for (var c = [], l = [], u = Number.MAX_VALUE, d = -Number.MAX_VALUE, f = 0; f < e.length; f++) {
		var p = e[f].label;
		$w(e[f]) || (p.x < t ? (u = Math.min(u, p.x), c.push(e[f])) : (d = Math.max(d, p.x), l.push(e[f])));
	}
	for (var f = 0; f < e.length; f++) {
		var m = e[f];
		if (!$w(m) && m.linePoints) {
			if (m.labelStyleWidth != null) continue;
			var p = m.label, h = m.linePoints, g = void 0;
			g = m.labelAlignTo === "edge" ? p.x < t ? h[2][0] - m.labelDistance - o - m.edgeDistance : o + i - m.edgeDistance - h[2][0] - m.labelDistance : m.labelAlignTo === "labelLine" ? p.x < t ? u - o - m.bleedMargin : o + i - d - m.bleedMargin : p.x < t ? p.x - o - m.bleedMargin : o + i - p.x - m.bleedMargin, m.targetTextWidth = g, Zw(m, g, !1);
		}
	}
	Yw(l, t, n, r, 1, i, a, o, s, d), Yw(c, t, n, r, -1, i, a, o, s, u);
	for (var f = 0; f < e.length; f++) {
		var m = e[f];
		if (!$w(m) && m.linePoints) {
			var p = m.label, h = m.linePoints, _ = m.labelAlignTo === "edge", v = p.style.padding, y = v ? v[1] + v[3] : 0, b = p.style.backgroundColor ? 0 : y, x = m.rect.width + b, S = h[1][0] - h[2][0];
			_ ? p.x < t ? h[2][0] = o + m.edgeDistance + x + m.labelDistance : h[2][0] = o + i - m.edgeDistance - x - m.labelDistance : (p.x < t ? h[2][0] = p.x + m.labelDistance : h[2][0] = p.x - m.labelDistance, h[1][0] = h[2][0] + S), h[1][1] = h[2][1] = p.y;
		}
	}
}
function Zw(e, t, n) {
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
			Qw(a, r);
		}
	}
}
function Qw(e, t) {
	rT.rect = e, n9(rT, t, nT);
}
function $w(e) {
	return e.position === "center";
}
function eT(e) {
	var t = e.getData(), n = [], r, i, a = !1, o = (e.get("minShowLabelAngle") || 0) * tT, s = t.getLayout("viewRect"), c = t.getLayout("r"), l = s.width, u = s.x, d = s.y, f = s.height;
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
		]), b = v.get("distanceToLabelLine"), x = v.get("alignTo"), S = Es(v.get("edgeDistance"), l), C = v.get("bleedMargin");
		C ?? (C = Math.min(l, f) > 200 ? 10 : 2);
		var w = _.getModel("labelLine"), T = w.get("length");
		T = Es(T, l);
		var E = w.get("length2");
		if (E = Es(E, l), Math.abs(d.endAngle - d.startAngle) < o) R(h.states, p), h.ignore = !0, g && (R(g.states, p), g.ignore = !0);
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
			if (Me(le)) ce = N / 180 * le;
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
				Qw(F, h), n.push({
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
	}), !a && e.get("avoidLabelOverlap") && Xw(n, r, i, c, l, f, u, d);
	for (var h = 0; h < n.length; h++) {
		var g = n[h], _ = g.label, v = g.labelLine, y = isNaN(_.x) || isNaN(_.y);
		if (_) {
			_.setStyle({ align: g.textAlign }), y && (R(_.states, p), _.ignore = !0);
			var b = _.states.select;
			b && (b.x += _.x, b.y += _.y);
		}
		if (v) {
			var x = g.linePoints;
			y || !x ? (R(v.states, p), v.ignore = !0) : (z7(x, g.minTurnAngle), B7(x, g.surfaceNormal, g.maxSurfaceAngle), v.setShape({ points: x }), _.__hostTarget.textGuideLineConfig = { anchor: new J(x[0][0], x[0][1]) });
		}
	}
}
var tT, nT, rT, iT = t((() => {
	X(), tg(), Zn(), q(), Q7(), h9(), tT = Math.PI / 180, nT = {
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
	}, rT = {};
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/pie/pieLayout.js
function aT(e, t) {
	e.eachSeriesByType("pie", function(e) {
		var n = e.getData(), r = n.mapDimension("value"), i = h1(e, t), a = i.cx, o = i.cy, s = i.r, c = i.r0, l = i.viewRect, u = -e.get("startAngle") * sT, d = e.get("endAngle"), f = e.get("padAngle") * sT;
		d = d === "auto" ? u - oT : -d * sT;
		var p = e.get("minAngle") * sT + f, m = 0;
		n.each(r, function(e) {
			!isNaN(e) && m++;
		});
		var h = n.getSum(r), g = Math.PI / (h || m) * 2, _ = e.get("clockwise"), v = e.get("roseType"), y = e.get("stillShowZeroSum"), b = n.getDataExtent(r);
		b[0] = 0;
		var x = _ ? 1 : -1, S = [u, d], C = x * f / 2;
		ru(S, !_), u = S[0], d = S[1];
		var w = lT(e);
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
				r = v === "area" ? T / m : h === 0 && y ? g : e * g, r < p ? (r = p, E -= p) : D += e;
				var i = O + x * r, l = 0, u = 0;
				f > r ? (l = O + x * r / 2, u = l) : (l = O + C, u = i - C), n.setItemLayout(t, {
					angle: r,
					startAngle: l,
					endAngle: u,
					clockwise: _,
					cx: a,
					cy: o,
					r0: c,
					r: v ? Wo(e, b, [c, s]) : s
				}), O = i;
			}
		}), E < oT && m) {
			if (E <= .001) {
				var k = T / m;
				n.each(r, function(e, t) {
					if (!isNaN(e)) {
						var r = n.getItemLayout(t);
						r.angle = k;
						var i = 0, a = 0;
						k < f ? (i = u + x * (t + .5) * k, a = i) : (i = u + x * t * k + C, a = u + x * (t + 1) * k - C), r.startAngle = i, r.endAngle = a;
					}
				});
			} else g = E / D, O = u, n.each(r, function(e, t) {
				if (!isNaN(e)) {
					var r = n.getItemLayout(t), i = r.angle === p ? p : e * g, a = 0, o = 0;
					i < f ? (a = O + x * i / 2, o = a) : (a = O + C, o = O + x * i - C), r.startAngle = a, r.endAngle = o, O += x * i;
				}
			});
		}
	});
}
var oT, sT, cT, lT, uT = t((() => {
	X(), Jw(), xu(), Z(), D1(), oT = Math.PI * 2, sT = Math.PI / 180, cT = Ec("pie", aT), lT = nc();
})), dT, fT, pT = t((() => {
	M(), q(), tg(), sp(), y2(), Jw(), iT(), Q7(), yg(), dw(), oh(), uT(), dT = function(e) {
		j(t, e);
		function t(t, n, r) {
			var i = e.call(this) || this;
			i.z2 = 2;
			var a = new Md();
			return i.setTextContent(a), i.updateData(t, n, r, !0), i;
		}
		return t.prototype.updateData = function(e, t, n, r) {
			var i = this, a = e.hostModel, o = e.getItemModel(t), s = o.getModel("emphasis"), c = e.getItemLayout(t), l = L(uw(o.getModel("itemStyle"), c, !0), c);
			if (isNaN(l.startAngle)) i.setShape(l);
			else {
				if (r) {
					i.setShape(l);
					var u = a.getShallow("animationType");
					a.ecModel.ssr ? ($m(i, {
						scaleX: 0,
						scaleY: 0
					}, a, {
						dataIndex: t,
						isFrom: !0
					}), i.originX = l.cx, i.originY = l.cy) : u === "scale" ? (i.shape.r = c.r0, $m(i, { shape: { r: c.r } }, a, t)) : n == null ? (i.shape.endAngle = c.startAngle, Qm(i, { shape: { endAngle: c.endAngle } }, a, t)) : (i.setShape({
						startAngle: n,
						endAngle: n
					}), $m(i, { shape: {
						startAngle: c.startAngle,
						endAngle: c.endAngle
					} }, a, t));
				} else ih(i), Qm(i, { shape: l }, a, t);
				i.useStyle(e.getItemVisual(t, "style")), Bf(i, o);
				var d = (c.startAngle + c.endAngle) / 2, f = a.get("selectedOffset"), p = Math.cos(d) * f, m = Math.sin(d) * f, h = o.getShallow("cursor");
				h && i.attr("cursor", h), this._updateLabel(a, e, t), i.ensureState("emphasis").shape = L({ r: c.r + (s.get("scale") && s.get("scaleSize") || 0) }, uw(s.getModel("itemStyle"), c)), L(i.ensureState("select"), {
					x: p,
					y: m,
					shape: uw(o.getModel(["select", "itemStyle"]), c)
				}), L(i.ensureState("blur"), { shape: uw(o.getModel(["blur", "itemStyle"]), c) });
				var g = i.getTextGuideLine(), _ = i.getTextContent();
				g && L(g.ensureState("select"), {
					x: p,
					y: m
				}), L(_.ensureState("select"), {
					x: p,
					y: m
				}), Rf(this, s.get("focus"), s.get("blurScope"), s.get("disabled"));
			}
		}, t.prototype._updateLabel = function(e, t, n) {
			var r = this, i = t.getItemModel(n), a = i.getModel("labelLine"), o = t.getItemVisual(n, "style"), s = o && o.fill, c = o && o.opacity;
			ig(r, ag(i), {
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
				d || (d = new mm(), this.setTextGuideLine(d)), U7(this, W7(i), {
					stroke: s,
					opacity: Be(a.get(["lineStyle", "opacity"]), c, 1)
				});
			}
		}, t;
	}(tm), fT = function(e) {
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
				var u = lT(e), d = new tm({ shape: I(u) });
				d.useStyle(e.getModel("emptyCircleStyle").getItemStyle()), this._emptyCircleSector = d, o.add(d);
			}
			i.diff(a).add(function(e) {
				var t = new dT(i, e, s);
				i.setItemGraphicEl(e, t), o.add(t);
			}).update(function(e, t) {
				var n = a.getItemGraphicEl(t);
				n.updateData(i, e, s), n.off("click"), o.add(n), i.setItemGraphicEl(e, n);
			}).remove(function(t) {
				rh(a.getItemGraphicEl(t), e, t);
			}).execute(), eT(e), e.get("animationTypeUpdate") !== "expansion" && (this._data = i);
		}, t.prototype.dispose = function() {}, t.prototype.containPoint = function(e, t) {
			var n = t.getData().getItemLayout(0);
			if (n) {
				var r = e[0] - n.cx, i = e[1] - n.cy, a = Math.sqrt(r * r + i * i);
				return a <= n.r && a >= n.r0;
			}
		}, t.type = "pie", t;
	}(_2);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/processor/negativeDataFilter.js
function mT(e) {
	return {
		seriesType: e,
		reset: function(e, t) {
			var n = e.getData();
			n.filterSelf(function(e) {
				var t = n.mapDimension("value"), r = n.get(t, e);
				return !(Me(r) && !isNaN(r) && r < 0);
			});
		}
	};
}
var hT = t((() => {
	q();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/pie/install.js
function gT(e) {
	e.registerChartView(fT), e.registerSeriesModel(qw), g4("pie", e.registerAction), e.registerLayout(cT), e.registerProcessor(Bw("pie")), e.registerProcessor(mT("pie"));
}
var _T = t((() => {
	y4(), Vw(), pT(), Jw(), hT(), uT();
})), vT, yT = t((() => {
	M(), k8(), o2(), F1(), vT = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n.hasSymbolVisual = !0, n;
		}
		return t.prototype.getInitialData = function(e, t) {
			return E8(null, this, { useEncodeDefaulter: !0 });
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
	}(a2);
})), bT, xT, ST, CT, wT = t((() => {
	M(), tg(), Q4(), zd(), bT = 4, xT = function() {
		function e() {}
		return e;
	}(), ST = function(e) {
		j(t, e);
		function t(t) {
			var n = e.call(this, t) || this;
			return n._off = 0, n.hoverDataIdx = -1, n;
		}
		return t.prototype.getDefaultShape = function() {
			return new xT();
		}, t.prototype.reset = function() {
			this.notClear = !1, this._off = 0;
		}, t.prototype.beforeBrush = function(e) {
			e && !e.contentRetained && this.reset();
		}, t.prototype.buildPath = function(e, t) {
			var n = t.points, r = t.size, i = this.symbolProxy, a = i.shape, o = e.getContext ? e.getContext() : e, s = o && r[0] < bT, c = this.softClipShape, l;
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
	}(Qu), CT = function() {
		function e() {
			this.group = new jo();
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
			var e = new ST({ cursor: "default" });
			return e.ignoreCoarsePointer = !0, this.group.add(e), this._newAdded.push(e), e;
		}, e.prototype._setCommon = function(e, t, n) {
			var r = t.hostModel;
			n = n || {};
			var i = t.getVisual("symbolSize");
			e.setShape("size", i instanceof Array ? i : [i, i]), e.softClipShape = n.clipShape || null, e.symbolProxy = V4(t.getVisual("symbol"), 0, 0, 0, 0), e.setColor = e.symbolProxy.setColor;
			var a = e.shape.size[0] < bT;
			e.useStyle(r.getModel("itemStyle").getItemStyle(a ? [
				"color",
				"shadowBlur",
				"shadowColor"
			] : ["color"]));
			var o = t.getVisual("style"), s = o && o.fill;
			s && e.setColor(s);
			var c = Ld(e);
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
function TT(e) {
	return { clipShape: nS(e) };
}
var ET, DT = t((() => {
	M(), j9(), wT(), wS(), y2(), Z(), rS(), ET = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n;
		}
		return t.prototype.render = function(e, t, n) {
			var r = e.getData();
			this._updateSymbolDraw(r, e).updateData(r, TT(e)), this._finished = !0;
		}, t.prototype.incrementalPrepareRender = function(e, t, n) {
			var r = e.getData();
			this._updateSymbolDraw(r, e).incrementalPrepareUpdate(r), this._finished = !1;
		}, t.prototype.incrementalRender = function(e, t, n) {
			this._symbolDraw.incrementalUpdate(e, t.getData(), wc(t), TT(t)), this._finished = e.end === t.getData().count();
		}, t.prototype.updateTransform = function(e, t, n) {
			var r = e.getData();
			if (this.group.dirty(), this._finished) {
				var i = CS("").reset(e, t, n);
				i.progress && i.progress({
					start: 0,
					end: r.count(),
					count: r.count()
				}, r), this._symbolDraw.updateLayout(TT(e));
			} else return { update: !0 };
		}, t.prototype.eachRendered = function(e) {
			this._symbolDraw && this._symbolDraw.eachRendered(e);
		}, t.prototype._updateSymbolDraw = function(e, t) {
			var n = this._symbolDraw, r = t.pipelineContext.large;
			return n && r === this._isLargeDraw || (n && n.remove(), n = this._symbolDraw = r ? new CT() : new A9(), this._isLargeDraw = r, this.group.removeAll()), this.group.add(n.group), n;
		}, t.prototype.remove = function(e, t) {
			this._symbolDraw && this._symbolDraw.remove(!0), this._symbolDraw = null;
		}, t.prototype.dispose = function() {}, t.type = "scatter", t;
	}(_2);
})), OT, kT = t((() => {
	M(), q(), j1(), a5(), Z(), OT = function(e) {
		j(t, e);
		function t() {
			return e !== null && e.apply(this, arguments) || this;
		}
		return t.prototype.getCoordSysModel = function() {
			return this.getReferringComponents("grid", Mc).models[0];
		}, t.type = "cartesian2dAxis", t;
	}(A1), Ce(OT, i5);
})), AT, jT, MT, NT, PT, FT, IT = t((() => {
	q(), F1(), AT = {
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
	}, jT = ve({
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
	}, AT), MT = ve({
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
	}, AT), NT = ve({
		splitNumber: 6,
		axisLabel: { rich: { primary: { fontWeight: "bold" } } },
		splitLine: { show: !1 }
	}, MT), PT = be({ logBase: 10 }, MT), FT = {
		category: jT,
		value: MT,
		time: NT,
		log: PT
	};
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/axisModelCreator.js
function LT(e, t, n, r) {
	R(Lx, function(i, a) {
		var o = ve(ve({}, FT[a], !0), r, !0), s = function(e) {
			j(n, e);
			function n() {
				var n = e !== null && e.apply(this, arguments) || this;
				return n.type = t + "Axis." + a, n;
			}
			return n.prototype.mergeDefaultAndTheme = function(e, t) {
				var n = v1(this), r = n ? b1(e) : {};
				ve(e, t.getTheme().get(a + "Axis")), ve(e, this.getDefaultOption()), e.type = RT(e), n && y1(e, r, n);
			}, n.prototype.optionUpdated = function() {
				this.option.type === "category" && (this.__ordinalMeta = P8.createByAxisModel(this));
			}, n.prototype.getCategories = function(e) {
				var t = this.option;
				if (t.type === "category") return e ? t.data : this.__ordinalMeta.categories;
			}, n.prototype.getOrdinalMeta = function() {
				return this.__ordinalMeta;
			}, n.prototype.updateAxisBreaks = function(e) {
				var t = NS();
				return t ? t.updateModelAxisBreak(this, e) : { breaks: [] };
			}, n.type = t + "Axis." + a, n.defaultOption = o, n;
		}(n);
		e.registerComponentModel(s);
	}), e.registerSubTypeDefaulter(t + "Axis", RT);
}
function RT(e) {
	return e.type || (e.data ? "category" : "value");
}
var zT = t((() => {
	M(), IT(), D1(), F8(), Rx(), q(), FS();
})), BT, VT = t((() => {
	q(), BT = function() {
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
function HT(e) {
	return (e.type === "interval" || e.type === "time") && !a_(e);
}
var UT, WT, GT = t((() => {
	M(), Zn(), VT(), zC(), Pt(), q8(), s_(), UT = ["x", "y"], WT = function(e) {
		j(t, e);
		function t() {
			var t = e !== null && e.apply(this, arguments) || this;
			return t.type = LC, t.dimensions = UT, t;
		}
		return t.prototype.calcAffineTransform = function() {
			this._transform = this._invTransform = null;
			var e = this.getAxis("x").scale, t = this.getAxis("y").scale;
			if (HT(e) && HT(t)) {
				var n = B8(e, null), r = B8(t, null), i = this.dataToPoint([n[0], r[0]]), a = this.dataToPoint([n[1], r[1]]), o = n[1] - n[0], s = r[1] - r[0];
				if (o && s) {
					var c = (a[0] - i[0]) / o, l = (a[1] - i[1]) / s, u = i[0] - n[0] * c, d = i[1] - r[0] * l, f = this._transform = [
						c,
						0,
						0,
						l,
						u,
						d
					];
					this._invTransform = On([], f);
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
			if (this._transform && r != null && isFinite(r) && i != null && isFinite(i)) return kt(n, e, this._transform);
			var a = this.getAxis("x"), o = this.getAxis("y");
			return n[0] = a.toGlobalCoord(a.dataToCoord(r, t)), n[1] = o.toGlobalCoord(o.dataToCoord(i, t)), n;
		}, t.prototype.clampData = function(e, t) {
			var n = this.getAxis("x").scale, r = this.getAxis("y").scale, i = n.getExtent(), a = r.getExtent(), o = n.parse(e[0]), s = r.parse(e[1]);
			return t = t || [], t[0] = Math.min(Math.max(Math.min(i[0], i[1]), o), Math.max(i[0], i[1])), t[1] = Math.min(Math.max(Math.min(a[0], a[1]), s), Math.max(a[0], a[1])), t;
		}, t.prototype.pointToData = function(e, t, n) {
			if (n = n || [], this._invTransform) return kt(n, e, this._invTransform);
			var r = this.getAxis("x"), i = this.getAxis("y");
			return n[0] = r.coordToData(r.toLocalCoord(e[0]), t), n[1] = i.coordToData(i.toLocalCoord(e[1]), t), n;
		}, t.prototype.getOtherAxis = function(e) {
			return this.getAxis(e.dim === "x" ? "y" : "x");
		}, t.prototype.getArea = function(e) {
			e = e || 0;
			var t = this.getAxis("x").getGlobalExtent(), n = this.getAxis("y").getGlobalExtent(), r = Math.min(t[0], t[1]) - e, i = Math.min(n[0], n[1]) - e, a = Math.max(t[0], t[1]) - r + e, o = Math.max(n[0], n[1]) - i + e;
			return new Y(r, i, a, o);
		}, t;
	}(BT);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/axisAlignTicks.js
function KT(e, t) {
	var n = e.scale, r = e.model, i = R5(n, r, r.ecModel, e, null), a = Z8(n), o = Z8(t) ? t.intervalStub : t, s = a ? n.intervalStub : n, c = n.base, l = o.getTicks(), u = o.getTicks({ expandToNicedExtent: !0 }), d = l.length - 1, f, p, m;
	if (d === 1) f = p = 0, m = 1;
	else if (d === 2) {
		var h = _s(l[0].value - l[1].value), g = _s(l[1].value - l[2].value);
		f = p = 0, h === g ? m = 2 : (m = 1, h < g ? f = h / g : p = g / h);
	} else {
		var _ = o.getConfig().interval;
		f = (1 - (l[0].value - u[0].value) / _) % 1, p = (1 - (u[d].value - l[d].value) / _) % 1, m = d - +!!f - !!p;
	}
	var v = i.zoomFixMM, y = v[0] || v[1], b = [i.fixMM[0] || y, i.fixMM[1] || y], x = n.getExtent(), S = s.getExtent(), C = rx(S, b), w, T, E, D, O, k;
	function A(e) {
		for (var t = 50, n = 0; n < t && !e(); n++) E = a ? E * gs(c, 2) : $8(E), D = ex(E);
	}
	function ee() {
		w = Jo(k - E * f, D);
	}
	function te() {
		T = Jo(O + E * p, D);
	}
	function ne() {
		k = f ? Jo(w + E * f, D) : w;
	}
	function re() {
		O = p ? Jo(T - E * p, D) : T;
	}
	if (b[0] && b[1]) {
		w = C[0], T = C[1], E = (T - w) / (m + f + p);
		var ie = e.getExtent(), j = _s(ie[1] - ie[0]);
		D = Qo([T, w], j, .5 / m), ne(), re(), fs(D) && (E = Jo(E, D));
	} else {
		var ae = C[1] - C[0];
		E = a ? gs(is(ae), 1) : os(ae / m, 2), D = ex(E), b[0] ? (w = C[0], A(function() {
			if (ne(), O = Jo(k + E * m, D), te(), T >= C[1]) return !0;
		})) : b[1] ? (T = C[1], A(function() {
			if (re(), k = Jo(O - E * m, D), ee(), w <= C[0]) return !0;
		})) : A(function() {
			k = Jo(bs(C[0] / E) * E, D), O = Jo(ys(C[1] / E) * E, D);
			var e = vs((O - k) / E);
			if (e <= m) {
				var t = m - e, n = void 0, r = i.incl0 || a;
				if (r && C[0] === 0) n = [0, t];
				else if (r && C[1] === 0) n = [t, 0];
				else {
					var o = ys(t / 2);
					n = t % 2 == 0 ? [o, o] : w + T < C[0] + C[1] ? [o, o + 1] : [o + 1, o];
				}
				if (k = Jo(k - E * n[0], D), O = Jo(O + E * n[1], D), ee(), te(), w <= C[0] && T >= C[1]) return !0;
			}
		});
	}
	$x(n, b, S, [w, T], x, {
		interval: E,
		intervalCount: m,
		intervalPrecision: D,
		niceExtent: [k, O]
	});
}
var qT = t((() => {
	X(), r5(), sx(), G5();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/coord/cartesian/Grid.js
function JT(e, t) {
	return e.getCoordSysModel() === t;
}
function YT(e, t, n, r) {
	n.getAxesOnZeroOf = function() {
		return a ? [a] : [];
	};
	var i = e[t], a, o = n.model, s = o.get(["axisLine", "onZero"]), c = o.get(["axisLine", "onZeroAxisIndex"]);
	if (!s) return;
	if (c != null) XT(s, i[c]) && (a = i[c]);
	else for (var l in i) if (Ze(i, l) && XT(s, i[l]) && !r[u(i[l])]) {
		a = i[l];
		break;
	}
	a && (r[u(a)] = !0);
	function u(e) {
		return e.dim + "_" + e.index;
	}
}
function XT(e, t) {
	if (!t) return !1;
	var n = Vx(t.scale, 0, !1), r = t && t.type !== "category" && t.type !== "time" && n !== 3;
	return r && e === "auto" && Ux(t) && (r = !1), r;
}
function ZT(e) {
	for (var t = Oe(e), n, r = [], i = t.length - 1; i >= 0; i--) {
		var a = e[+t[i]];
		J8(a.scale) && Zx(a.model, a.type, !0) == null && (a.model.get("alignTicks") && a.model.get("interval") == null ? r.push(a) : n = a);
	}
	n || (n = r.pop()), n && R(r, function(e) {
		e.__alignTo = n;
	});
}
function QT(e, t) {
	return a_(e.scale) || a_(t.scale) || t.scale.getTicks().length < 2;
}
function $T(e, t) {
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
function eE(e, t) {
	R(e.x, function(e) {
		return tE(e, t.x, t.width);
	}), R(e.y, function(e) {
		return tE(e, t.y, t.height);
	});
}
function tE(e, t, n) {
	var r = [0, n], i = +!!e.inverse;
	e.setExtent(r[i], r[1 - i]), $T(e, t);
}
function nE(e, t, n, r, i, a, o) {
	iE(r, i, C7.estimate, t, !1, o);
	var s = [
		0,
		0,
		0,
		0
	];
	l(0), l(1), u(r, 0, NaN), u(r, 1, NaN);
	var c = De(s, function(e) {
		return e > 0;
	}) == null;
	return jh(r, s, !0, !0, n), eE(i, r), c;
	function l(e) {
		R(i[qh[e]], function(t) {
			if (Xx(t.model)) {
				var n = a.ensureRecord(t.model), r = n.labelInfoList;
				if (r) for (var i = 0; i < r.length; i++) {
					var o = r[i], s = t.scale.normalize(e5(t.scale, oC(o.label).labelInfo.tick));
					s = e === 1 ? 1 - s : s, u(o.rect, e, s), u(o.rect, 1 - e, NaN);
				}
				var c = n.nameLayout;
				if (c) {
					var s = Yx(n.nameLocation) ? .5 : NaN;
					u(c.rect, e, s), u(c.rect, 1 - e, NaN);
				}
			}
		});
	}
	function u(t, n, r) {
		var i = e[qh[n]] - t[qh[n]], a = t[Jh[n]] + t[qh[n]] - (e[Jh[n]] + e[qh[n]]);
		i = d(i, 1 - r), a = d(a, r);
		var o = oE[n][0], c = oE[n][1];
		s[o] = gs(s[o], i), s[c] = gs(s[c], a);
	}
	function d(e, t) {
		return e > 0 && !Re(t) && t > 1e-4 && (e /= t), e;
	}
}
function rE(e, t, n, r, i) {
	var a = new cC(cE);
	return R(n, function(n) {
		return R(n, function(n) {
			if (Xx(n.model)) {
				var o = !r;
				n.axisBuilder = xC(e, t, n.model, i, a, o);
			}
		});
	}), a;
}
function iE(e, t, n, r, i, a) {
	var o = n === C7.determine;
	R(t, function(t) {
		return R(t, function(t) {
			Xx(t.model) && (SC(t.axisBuilder, e, t.model), t.axisBuilder.build(o ? { axisTickLabelDetermine: !0 } : { axisTickLabelEstimate: !0 }, { noPxChange: i }));
		});
	});
	var s = {
		x: 0,
		y: 0
	};
	c(0), c(1);
	function c(t) {
		s[qh[1 - t]] = e[Jh[t]] <= a.refContainer[Jh[t]] * .5 ? 0 : 1 - t == 1 ? 2 : 1;
	}
	R(t, function(e, t) {
		return R(e, function(e) {
			Xx(e.model) && ((r === "all" || o) && e.axisBuilder.build({ axisName: !0 }, { nameMarginLevel: s[t] }), o && e.axisBuilder.build({ axisLine: !0 }));
		});
	});
}
function aE(e, t, n) {
	var r, i = e.get("outerBoundsMode", !0);
	i === "same" ? r = t.clone() : (i == null || i === "auto") && (r = g1(e.get("outerBounds", !0) || FC, n.refContainer));
	var a = e.get("outerBoundsContain", !0), o = a == null || a === "auto" || xe(["all", "axisLabel"], a) < 0 ? "all" : a, s = [Ko(W(e.get("outerBoundsClampWidth", !0), IC[0]), t.width), Ko(W(e.get("outerBoundsClampHeight", !0), IC[1]), t.height)];
	return {
		outerBoundsRect: r,
		parsedOuterBoundsContain: o,
		outerBoundsClamp: s
	};
}
var oE, sE, cE, lE = t((() => {
	q(), D1(), r5(), GT(), MS(), Z(), zC(), CC(), sx(), qT(), tg(), _C(), E7(), d1(), X(), $5(), qb(), G5(), s_(), E5(), oE = [[3, 1], [0, 2]], sE = function() {
		function e(e, t, n) {
			this.type = "grid", this._coordsMap = {}, this._coordsList = [], this._axesMap = {}, this._axesList = [], this.axisPointerEnabled = !0, this.dimensions = UT, this._initCartesian(e, t, n), this.model = e;
		}
		return e.prototype.getRect = function() {
			return this._rect;
		}, e.prototype.update = function(e, t) {
			var n = this._axesMap;
			R(this._axesList, function(e) {
				N5(e, 1);
				var t = e.scale;
				Q8(t) && t.setSortInfo(e.model.get("categorySortInfo"));
			});
			function r(e) {
				for (var t = Oe(e), n = [], r = t.length - 1; r >= 0; r--) {
					var i = e[+t[r]];
					i.__alignTo ? n.push(i) : Y5(i);
				}
				R(n, function(e) {
					QT(e, e.__alignTo) ? Y5(e) : KT(e, e.__alignTo.scale);
				});
			}
			r(n.x), r(n.y);
			var i = {};
			R(n.x, function(e) {
				YT(n, "y", e, i);
			}), R(n.y, function(e) {
				YT(n, "x", e, i);
			}), this.resize(this.model, t);
		}, e.prototype.resize = function(e, t, n) {
			var r = _1(e, t), i = this._rect = g1(e.getBoxLayoutParams(), r.refContainer), a = this._axesMap, o = this._coordsList, s = e.get("containLabel");
			if (eE(a, i), !n) {
				var c = rE(i, o, a, s, t), l = void 0;
				if (s) l = nE(i.clone(), "axisLabel", null, i, a, c, r);
				else {
					var u = aE(e, i, r), d = u.outerBoundsRect, f = u.parsedOuterBoundsContain, p = u.outerBoundsClamp;
					d && (l = nE(d, f, p, i, a, c, r));
				}
				iE(i, a, C7.determine, null, l, r), R(this._coordsList, function(e) {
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
			var t = e.seriesModel, n = e.xAxisModel || t && t.getReferringComponents("xAxis", Mc).models[0], r = e.yAxisModel || t && t.getReferringComponents("yAxis", Mc).models[0], i = e.gridModel, a = this._coordsList, o, s;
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
					var o = "x" + n + "y" + a, s = new WT(o);
					s.master = r, s.model = e, r._coordsMap[o] = s, r._coordsList.push(s), s.addAxis(t), s.addAxis(i);
				});
			}), ZT(o.x), ZT(o.y);
			function c(t) {
				return function(n, r) {
					if (JT(n, e)) {
						var c = n.get("position");
						t === "x" ? c !== "top" && c !== "bottom" && (c = a.bottom ? "top" : "bottom") : c !== "left" && c !== "right" && (c = a.left ? "right" : "left"), a[c] = !0;
						var l = zx(n), u = new jS(t, Bx(n, l, !0), [0, 0], l, c);
						u.onBand = t5(u.scale, n), u.inverse = n.get("inverse"), n.axis = u, u.model = n, u.grid = i, u.index = r, i._axesList.push(u), o[t][r] = u, s[t]++;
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
					M5(t, e.dimIdxMap);
				});
			}), t.eachSeries(function(e) {
				var t, n;
				o1({
					targetModel: e,
					coordSysType: LC,
					coordSysProvider: r
				});
				function r() {
					var r = bC(e), i = r.xAxisModel, a = r.yAxisModel;
					return t = i.axis, n = a.axis, i.getCoordSysModel().coordinateSystem.getCartesian(i.componentIndex, a.componentIndex);
				}
				t && n && (v5(t, e, LC), v5(n, e, LC));
			}, this), r;
		}, e.dimensions = UT, e.dimIdxMap = Vb(UT), e;
	}(), cE = function(e, t, n, r, i, a) {
		var o = n.axis.dim === "x" ? "y" : "x";
		dC(e, t, n, r, i, a), Yx(e.nameLocation) || R(t.recordMap[o], function(e) {
			e && e.labelInfoList && e.dirVec && BS(e.labelInfoList, e.dirVec, r, i);
		});
	};
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/axisPointer/modelHelper.js
function uE(e, t) {
	var n = {
		axesInfo: {},
		seriesInvolved: !1,
		coordSysAxesInfo: {},
		coordSysMap: {}
	};
	return dE(n, e, t), n.seriesInvolved && pE(n, e), n;
}
function dE(e, t, n) {
	var r = t.getComponent("tooltip"), i = t.getComponent("axisPointer"), a = i.get("link", !0) || [], o = [];
	R(n.getCoordinateSystems(), function(n) {
		if (!n.axisPointerEnabled) return;
		var s = bE(n.model), c = e.coordSysAxesInfo[s] = {};
		e.coordSysMap[s] = n;
		var l = n.model.getModel("tooltip", r);
		if (R(n.getAxes(), Ae(p, !1, null)), n.getTooltipAxes && r && l.get("show")) {
			var u = l.get("trigger") === "axis", d = l.get(["axisPointer", "type"]) === "cross", f = n.getTooltipAxes(l.get(["axisPointer", "axis"]));
			(u || d) && R(f.baseAxes, Ae(p, !d || "cross", u)), d && R(f.otherAxes, Ae(p, "cross", !1));
		}
		function p(r, s, u) {
			var d = u.model.getModel("axisPointer", i), f = d.get("show");
			if (f && (f !== "auto" || r || yE(d))) {
				s ?? (s = d.get("triggerTooltip")), d = r ? fE(u, l, i, t, r, s) : d;
				var p = d.get("snap"), m = d.get("triggerEmphasis"), h = bE(u.model), g = s || p || u.type === "category", _ = e.axesInfo[h] = {
					key: h,
					axis: u,
					coordSys: n,
					axisPointerModel: d,
					triggerTooltip: s,
					triggerEmphasis: m,
					involveSeries: g,
					snap: p,
					useHandle: yE(d),
					seriesModels: [],
					linkGroup: null
				};
				c[h] = _, e.seriesInvolved = e.seriesInvolved || g;
				var v = mE(a, u);
				if (v != null) {
					var y = o[v] || (o[v] = { axesInfo: {} });
					y.axesInfo[h] = _, y.mapper = a[v].mapper, _.linkGroup = y;
				}
			}
		}
	});
}
function fE(e, t, n, r, i, a) {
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
	return e.model.getModel("axisPointer", new Ng(c, n, r));
}
function pE(e, t) {
	t.eachSeries(function(t) {
		var n = t.coordinateSystem, r = t.get(["tooltip", "trigger"], !0), i = t.get(["tooltip", "show"], !0);
		n && n.model && r !== "none" && r !== !1 && r !== "item" && i !== !1 && t.get(["axisPointer", "show"], !0) !== !1 && R(e.coordSysAxesInfo[bE(n.model)], function(e) {
			var r = e.axis;
			n.getAxis(r.dim) === r && (e.seriesModels.push(t), e.seriesDataCount ?? (e.seriesDataCount = 0), e.seriesDataCount += t.getData().count());
		});
	});
}
function mE(e, t) {
	for (var n = t.model, r = t.dim, i = 0; i < e.length; i++) {
		var a = e[i] || {};
		if (hE(a[r + "AxisId"], n.id) || hE(a[r + "AxisIndex"], n.componentIndex) || hE(a[r + "AxisName"], n.name)) return i;
	}
}
function hE(e, t) {
	return e === "all" || B(e) && xe(e, t) >= 0 || e === t;
}
function gE(e) {
	var t = _E(e);
	if (t) {
		var n = t.axisPointerModel, r = t.axis.scale, i = n.option, a = n.get("status"), o = n.get("value");
		o != null && (o = r.parse(o));
		var s = yE(n);
		a ?? (i.status = s ? "show" : "hide");
		var c = r.getExtent();
		(o == null || o > c[1]) && (o = c[1]), o < c[0] && (o = c[0]), i.value = o, s && (i.status = t.axis.scale.isBlank() ? "hide" : "show");
	}
}
function _E(e) {
	var t = (e.ecModel.getComponent("axisPointer") || {}).coordSysAxesInfo;
	return t && t.axesInfo[bE(e)];
}
function vE(e) {
	var t = _E(e);
	return t && t.axisPointerModel;
}
function yE(e) {
	return !!e.get(["handle", "show"]);
}
function bE(e) {
	return e.type + "||" + e.id;
}
var xE = t((() => {
	Pg(), q();
})), SE, CE, wE = t((() => {
	M(), xE(), c2(), SE = {}, CE = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n;
		}
		return t.prototype.render = function(t, n, r, i) {
			this.axisPointerClass && gE(t), e.prototype.render.apply(this, arguments), this._doUpdateAxisPointerClass(t, r, !0);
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
				var a = vE(e);
				a ? (this._axisPointer || (this._axisPointer = new i())).render(e, a, n, r) : this._disposeAxisPointer(n);
			}
		}, t.prototype._disposeAxisPointer = function(e) {
			this._axisPointer && this._axisPointer.dispose(e), this._axisPointer = null;
		}, t.registerAxisPointerClass = function(e, t) {
			SE[e] = t;
		}, t.getAxisPointerClass = function(e) {
			return e && SE[e];
		}, t.type = "axis", t;
	}(s2);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/axis/axisSplitHelper.js
function TE(e, t, n, r) {
	var i = n.axis;
	if (!i.scale.isBlank()) {
		var a = n.getModel("splitArea"), o = a.getModel("areaStyle"), s = o.get("color"), c = r.coordinateSystem.getRect(), l = i.getTicksCoords({
			tickModel: a,
			breakTicks: "none",
			pruneByBreak: "preserve_extent_bound"
		});
		if (l.length) {
			var u = s.length, d = DE(e).splitAreaColors, f = G(), p = 0;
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
				C != null && f.set(C, p), t.add(new gd({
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
			DE(e).splitAreaColors = f;
		}
	}
}
function EE(e) {
	DE(e).splitAreaColors = null;
}
var DE, OE = t((() => {
	q(), tg(), Z(), DE = nc();
})), kE, AE, jE, ME, NE, PE = t((() => {
	M(), q(), tg(), wE(), OE(), FS(), r5(), kE = [
		"splitArea",
		"splitLine",
		"minorSplitLine",
		"breakArea"
	], AE = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n.axisPointerClass = "CartesianAxisPointer", n;
		}
		return t.prototype.render = function(t, n, r, i) {
			this.group.removeAll();
			var a = this._axisGroup;
			this._axisGroup = new jo(), this.group.add(this._axisGroup), Xx(t) && (this._axisGroup.add(t.axis.axisBuilder.group), R(kE, function(e) {
				t.get([e, "show"]) && jE[e](this, this._axisGroup, t, t.getCoordSysModel(), r);
			}, this), i && i.type === "changeAxisOrder" && i.isInitSort || Ch(a, this._axisGroup, t), e.prototype.render.call(this, t, n, r, i));
		}, t.prototype.remove = function() {
			EE(this);
		}, t.type = "cartesianAxis", t;
	}(CE), jE = {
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
						var x = p++ % c.length, S = new vm({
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
						gh(S.shape, _.lineWidth), t.add(S);
					}
				}
			}
		},
		minorSplitLine: function(e, t, n, r, i) {
			var a = n.axis, o = n.getModel("minorSplitLine").getModel("lineStyle"), s = r.coordinateSystem.getRect(), c = a.isHorizontal(), l = a.getMinorTicksCoords();
			if (l.length) for (var u = [], d = [], f = o.getLineStyle(), p = 0; p < l.length; p++) for (var m = 0; m < l[p].length; m++) {
				var h = a.toGlobalCoord(l[p][m].coord);
				c ? (u[0] = h, u[1] = s.y, d[0] = h, d[1] = s.y + s.height) : (u[0] = s.x, u[1] = h, d[0] = s.x + s.width, d[1] = h);
				var g = new vm({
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
				gh(g.shape, f.lineWidth), t.add(g);
			}
		},
		splitArea: function(e, t, n, r, i) {
			TE(e, t, n, r);
		},
		breakArea: function(e, t, n, r, i) {
			var a = NS(), o = n.axis.scale;
			a && o.type !== "ordinal" && a.rectCoordBuildBreakAxis(t, e, n, r.coordinateSystem.getRect(), i);
		}
	}, ME = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n;
		}
		return t.type = "xAxis", t;
	}(AE), NE = function(e) {
		j(t, e);
		function t() {
			var t = e !== null && e.apply(this, arguments) || this;
			return t.type = ME.type, t;
		}
		return t.type = "yAxis", t;
	}(AE);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/grid/installSimple.js
function FE(e) {
	e.registerComponentView(IE), e.registerComponentModel(RC), e.registerCoordinateSystem("cartesian2d", sE), LT(e, "x", OT, LE), LT(e, "y", OT, LE), e.registerComponentView(ME), e.registerComponentView(NE), e.registerPreprocessor(function(e) {
		e.xAxis && e.yAxis && !e.grid && (e.grid = {});
	});
}
var IE, LE, RE = t((() => {
	M(), c2(), zC(), tg(), q(), kT(), zT(), lE(), PE(), IE = function(e) {
		j(t, e);
		function t() {
			var t = e !== null && e.apply(this, arguments) || this;
			return t.type = "grid", t;
		}
		return t.prototype.render = function(e, t) {
			this.group.removeAll(), e.get("show") && this.group.add(new gd({
				shape: e.coordinateSystem.getRect(),
				style: be({ fill: e.get("backgroundColor") }, e.getItemStyle()),
				silent: !0,
				z2: -1
			}));
		}, t.type = "grid", t;
	}(s2), LE = { offset: 0 };
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/chart/scatter/install.js
function zE(e) {
	e7(FE), e.registerSeriesModel(vT), e.registerChartView(ET), e.registerLayout(CS("scatter"));
}
var BE = t((() => {
	r7(), yT(), DT(), RE(), wS();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/helper/interactionMutex.js
function VE(e, t) {
	return !!HE(e)[t];
}
var HE, UE = t((() => {
	Db(), q(), Z(), HE = nc(), c6({
		type: "takeGlobalCursor",
		event: "globalCursorTaken",
		update: "update"
	}, Qe);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/helper/cursorHelper.js
function WE(e, t, n) {
	var r = t.getComponentByElement(e.topTarget);
	if (!r || r === n || GE.hasOwnProperty(r.mainType)) return !1;
	var i = r.coordinateSystem;
	if (!i || i.model === n) return !1;
	var a = zh(r), o = zh(n);
	return !((a.zlevel - o.zlevel || a.z - o.z) <= 0);
}
var GE, KE = t((() => {
	tg(), GE = {
		axisPointer: 1,
		tooltip: 1,
		brush: 1
	};
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/helper/RoamController.js
function qE(e) {
	return e.__ecRoamConsumed;
}
function JE(e) {
	var t = nD(e);
	return t.roam = t.roam || {}, t.uniform = t.uniform || {}, t;
}
function YE(e, t, n, r) {
	for (var i = JE(e).roam, a = i[t] = i[t] || [], o = 0; o < a.length; o++) {
		var s = a[o].zInfoParsed;
		if ((s.zlevel - r.zlevel || s.z - r.z || s.z2 - r.z2) <= 0) break;
	}
	a.splice(o, 0, {
		listener: n,
		zInfoParsed: r
	}), ZE(e, t);
}
function XE(e, t, n) {
	for (var r = JE(e).roam[t] || [], i = 0; i < r.length; i++) if (r[i].listener === n) {
		r.splice(i, 1), r.length || QE(e, t);
		return;
	}
}
function ZE(e, t) {
	var n = JE(e);
	n.uniform[t] || e.on(t, n.uniform[t] = function(e) {
		var r = n.roam[t];
		if (r) for (var i = 0; i < r.length; i++) r[i].listener(e);
	});
}
function QE(e, t) {
	var n = JE(e).uniform;
	n[t] && (e.off(t, n[t]), n[t] = null);
}
function $E(e, t, n, r, i) {
	i.isAvailableBehavior = K(eD, null, n, r), e.trigger(t, i);
}
function eD(e, t, n) {
	var r = n[e];
	return !e || r && (!H(r) || t.event[r + "Key"]);
}
var tD, nD, rD = t((() => {
	M(), zt(), hn(), UE(), q(), Z(), tg(), KE(), tD = function(e) {
		j(t, e);
		function t(t) {
			var n = e.call(this) || this;
			n._zr = t;
			var r = K(n._mousedownHandler, n), i = K(n._mousemoveHandler, n), a = K(n._mouseupHandler, n), o = K(n._mousewheelHandler, n), s = K(n._pinchHandler, n);
			return n.enable = function(e, n) {
				var c = n.zInfo, l = zh(c.component), u = l.z, d = l.zlevel, f = {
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
				}), e ?? (e = !0), this._enabled && this._controlType === e || (this.disable(), this._enabled = !0, (e === !0 || e === "move" || e === "pan") && (YE(t, "mousedown", r, f), YE(t, "mousemove", i, f), YE(t, "mouseup", a, f)), (e === !0 || e === "scale" || e === "zoom") && (YE(t, "mousewheel", o, f), YE(t, "pinch", s, f)));
			}, n.disable = function() {
				this._enabled && (this._enabled = !1, XE(t, "mousedown", r), XE(t, "mousemove", i), XE(t, "mouseup", a), XE(t, "mousewheel", o), XE(t, "pinch", s));
			}, n;
		}
		return t.prototype.isDragging = function() {
			return this._dragging;
		}, t.prototype.isPinching = function() {
			return this._pinching;
		}, t.prototype._checkPointer = function(e, t, n) {
			var r = this._opt, i = r.zInfoParsed;
			if (WE(e, r.api, i.component)) return !1;
			var a = r.triggerInfo, o = a.roamTrigger, s = !1;
			return o === "global" && (s = !0), s || (s = a.isInSelf(e, t, n)), s && a.isInClip && !a.isInClip(e, t, n) && (s = !1), s;
		}, t.prototype._decideCursorStyle = function(e, t, n, r) {
			var i = e.target;
			if (!i && this._checkPointer(e, t, n)) return this._opt.cursorGrab;
			if (r) return i && i.cursor || "default";
		}, t.prototype.dispose = function() {
			this.disable();
		}, t.prototype._mousedownHandler = function(e) {
			if (!(un(e) || qE(e))) {
				for (var t = e.target; t;) {
					if (t.draggable) return;
					t = t.__hostTarget || t.parent;
				}
				var n = e.offsetX, r = e.offsetY;
				this._checkPointer(e, n, r) && (this._x = n, this._y = r, this._dragging = !0);
			}
		}, t.prototype._mousemoveHandler = function(e) {
			var t = this._zr;
			if (!(e.gestureEvent === "pinch" || VE(t, "globalPan") || qE(e))) {
				var n = e.offsetX, r = e.offsetY;
				if (!this._dragging || !eD("moveOnMouseMove", e, this._opt)) {
					var i = this._decideCursorStyle(e, n, r, !1);
					i && t.setCursorStyle(i);
				} else {
					t.setCursorStyle(this._opt.cursorGrabbing);
					var a = this._x, o = this._y, s = n - a, c = r - o;
					this._x = n, this._y = r, this._opt.preventDefaultMouseMove && mn(e.event), e.__ecRoamConsumed = !0, $E(this, "pan", "moveOnMouseMove", e, {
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
			if (!qE(e)) {
				var t = this._zr;
				if (!un(e)) {
					this._dragging = !1;
					var n = this._decideCursorStyle(e, e.offsetX, e.offsetY, !0);
					n && t.setCursorStyle(n);
				}
			}
		}, t.prototype._mousewheelHandler = function(e) {
			if (!qE(e)) {
				var t = eD("zoomOnMouseWheel", e, this._opt), n = eD("moveOnMouseWheel", e, this._opt), r = e.wheelDelta, i = Math.abs(r), a = e.offsetX, o = e.offsetY;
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
			if (!(VE(this._zr, "globalPan") || qE(e))) {
				var t = e.pinchScale > 1 ? 1.1 : 1 / 1.1;
				this._checkTriggerMoveZoom(this, "zoom", null, e, {
					scale: t,
					originX: e.pinchX,
					originY: e.pinchY,
					isAvailableBehavior: null
				});
			}
		}, t.prototype._checkTriggerMoveZoom = function(e, t, n, r, i) {
			e._checkPointer(r, i.originX, i.originY) && (mn(r.event), r.__ecRoamConsumed = !0, $E(e, t, n, r, i));
		}, t;
	}(Rt), nD = nc();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/helper/sliderMove.js
function iD(e, t, n, r, i, a) {
	e = e || 0;
	var o = es(n[1], -n[0]);
	if (i != null && (i = oD(i, [0, o])), a != null && (a = Math.max(a, i ?? 0)), r === "all") {
		var s = Math.abs(es(t[1], -t[0]));
		s = oD(s, [0, o]), i = a = oD(s, [i, a]), r = 0;
	}
	t[0] = oD(t[0], n), t[1] = oD(t[1], n);
	var c = aD(t, r);
	t[r] += e;
	var l = i || 0, u = n.slice();
	c.sign < 0 ? u[0] = es(u[0], l) : u[1] = es(u[1], -l), t[r] = oD(t[r], u);
	var d = aD(t, r);
	return i != null && (d.sign !== c.sign || d.span < i) && (t[1 - r] = es(t[r], c.sign * i)), d = aD(t, r), a != null && d.span > a && (t[1 - r] = es(t[r], d.sign * a)), t;
}
function aD(e, t) {
	var n = e[t] - e[1 - t];
	return {
		span: Math.abs(n),
		sign: n > 0 ? -1 : n < 0 ? 1 : t ? -1 : 1
	};
}
function oD(e, t) {
	return Math.min(t[1] == null ? 1e400 : t[1], Math.max(t[0] == null ? -1e400 : t[0], e));
}
var sD = t((() => {
	X();
})), cD = t((() => {
	AS(), zw(), _T(), BE(), r7(), Vw(), q(), M(), tg(), sp(), Q4(), y2(), o2(), Uw(), Gw(), Gy(), yg(), sd(), oh(), IT(), Pg(), a5(), j1(), F1(), Bg(), _C(), c2(), I7(), px(), X(), qT(), D1(), G5(), sx(), E5(), Z(), rD(), Mo(), Pp(), _d(), Lp(), ym(), fm(), hm(), jp(), Nm(), Fm(), nd(), Fi(), Zn(), Pt(), Pu(), zd(), q3(), Xa(), Qd(), Bl(), Jd(), Z1(), d1(), y4(), Fs(), T9(), tu(), l8(), p8(), $u(), c0(), jb(), Zc(), t1(), k8(), Jy(), j9(), ni(), dw(), xu(), iw(), Q7(), E2(), r5(), sD(), $5(), zT(), zt(), UE(), KE(), Lb(), rS(), j7(), jC(), u2(), V9(), wS(), Eu(), he(), S9(), PC(), $C(), ZC(), Q9(), ku(), ca(), k4();
})), lD = t((() => {
	cD();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/axisPointer/BaseAxisPointer.js
function uD(e, t, n, r) {
	dD(hD(n).lastProp, r) || (hD(n).lastProp = r, t ? Qm(n, r, e) : (n.stopAnimation(), n.attr(r)));
}
function dD(e, t) {
	if (U(e) && U(t)) {
		var n = !0;
		return R(t, function(t, r) {
			n = n && dD(e[r], t);
		}), !!n;
	}
	return e === t;
}
function fD(e, t) {
	e[t.get(["label", "show"]) ? "show" : "hide"]();
}
function pD(e) {
	return {
		x: e.x || 0,
		y: e.y || 0,
		rotation: e.rotation || 0
	};
}
function mD(e, t, n) {
	var r = t.get("z"), i = t.get("zlevel");
	e && e.traverse(function(e) {
		e.type !== "group" && (r != null && (e.z = r), i != null && (e.zlevel = i), e.silent = n);
	});
}
var hD, gD, _D, vD, yD = t((() => {
	q(), tg(), xE(), hn(), E2(), Z(), j7(), hD = nc(), gD = I, _D = K, vD = function() {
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
					if (!o) o = this._group = new jo(), this.createPointerEl(o, c, e, t), this.createLabelEl(o, c, e, t), n.getZr().add(o);
					else {
						var d = Ae(uD, t, u);
						this.updatePointerEl(o, c, d), this.updateLabelEl(o, c, d, t);
					}
					mD(o, t, !0), this._renderHandle(i);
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
				if (i && D7(r).w > o) return !0;
				if (a) {
					var s = _E(e).seriesDataCount, c = r.getExtent();
					return Math.abs(c[0] - c[1]) / s > o;
				}
				return !1;
			}
			return n === !0;
		}, e.prototype.makeElOption = function(e, t, n, r, i) {}, e.prototype.createPointerEl = function(e, t, n, r) {
			var i = t.pointer;
			if (i) {
				var a = hD(e).pointerEl = new sh[i.type](gD(t.pointer));
				e.add(a);
			}
		}, e.prototype.createLabelEl = function(e, t, n, r) {
			if (t.label) {
				var i = hD(e).labelEl = new Md(gD(t.label));
				e.add(i), fD(i, r);
			}
		}, e.prototype.updatePointerEl = function(e, t, n) {
			var r = hD(e).pointerEl;
			r && t.pointer && (r.setStyle(t.pointer.style), n(r, { shape: t.pointer.shape }));
		}, e.prototype.updateLabelEl = function(e, t, n, r) {
			var i = hD(e).labelEl;
			i && (i.setStyle(t.label.style), n(i, {
				x: t.label.x,
				y: t.label.y
			}), fD(i, r));
		}, e.prototype._renderHandle = function(e) {
			if (!this._dragging && this.updateHandleTransform) {
				var t = this._axisPointerModel, n = this._api.getZr(), r = this._handle, i = t.getModel("handle"), a = t.get("status");
				if (!i.get("show") || !a || a === "hide") r && n.remove(r), this._handle = null;
				else {
					var o;
					this._handle || (o = !0, r = this._handle = Eh(i.get("icon"), {
						cursor: "move",
						draggable: !0,
						onmousemove: function(e) {
							mn(e.event);
						},
						onmousedown: _D(this._onHandleDragMove, this, 0, 0),
						drift: _D(this._onHandleDragMove, this),
						ondragend: _D(this._onHandleDragEnd, this)
					}), n.add(r)), mD(r, t, !1), r.setStyle(i.getItemStyle(null, [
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
					B(s) || (s = [s, s]), r.scaleX = s[0] / 2, r.scaleY = s[1] / 2, x2(this, "_doDispatchAxisPointer", i.get("throttle") || 0, "fixRate"), this._moveHandleToValue(e, o);
				}
			}
		}, e.prototype._moveHandleToValue = function(e, t) {
			uD(this._axisPointerModel, !t && this._moveAnimation, this._handle, pD(this.getHandleTransform(e, this._axisModel, this._axisPointerModel)));
		}, e.prototype._onHandleDragMove = function(e, t) {
			var n = this._handle;
			if (n) {
				this._dragging = !0;
				var r = this.updateHandleTransform(pD(n), [e, t], this._axisModel, this._axisPointerModel);
				this._payloadInfo = r, n.stopAnimation(), n.attr(pD(r)), hD(n).lastProp = null, this._doDispatchAxisPointer();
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
			t && n && (this._lastGraphicKey = null, n && t.remove(n), r && t.remove(r), this._group = null, this._handle = null, this._payloadInfo = null), S2(this, "_doDispatchAxisPointer");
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
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/axisPointer/viewHelper.js
function bD(e) {
	var t = e.get("type"), n = e.getModel(t + "Style"), r;
	return t === "line" ? (r = n.getLineStyle(), r.fill = null) : t === "shadow" && (r = n.getAreaStyle(), r.stroke = null), r;
}
function xD(e, t, n, r, i) {
	var a = CD(n.get("value"), t.axis, t.ecModel, n.get("seriesDataIndices"), {
		precision: n.get(["label", "precision"]),
		formatter: n.get(["label", "formatter"])
	}), o = n.getModel("label"), s = Q_(o.get("padding") || 0), c = o.getFont(), l = no(a, c), u = i.position, d = l.width + s[1] + s[3], f = l.height + s[0] + s[2], p = i.align;
	p === "right" && (u[0] -= d), p === "center" && (u[0] -= d / 2);
	var m = i.verticalAlign;
	m === "bottom" && (u[1] -= f), m === "middle" && (u[1] -= f / 2), SD(u, d, f, r);
	var h = o.get("backgroundColor");
	h && h !== "auto" || (h = t.get([
		"axisLine",
		"lineStyle",
		"color"
	])), e.label = {
		x: u[0],
		y: u[1],
		style: og(o, {
			text: a,
			font: c,
			fill: o.getTextColor(),
			padding: s,
			backgroundColor: h
		}),
		z2: 10
	};
}
function SD(e, t, n, r) {
	var i = r.getWidth(), a = r.getHeight();
	e[0] = Math.min(e[0] + t, i) - t, e[1] = Math.min(e[1] + n, a) - n, e[0] = Math.max(e[0], 0), e[1] = Math.max(e[1], 0);
}
function CD(e, t, n, r, i) {
	e = t.scale.parse(e);
	var a = t.scale.getLabel({ value: e }, { precision: i.precision }), o = i.formatter;
	if (o) {
		var s = {
			value: Gx(t, { value: e }),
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
function wD(e, t, n) {
	var r = xn();
	return En(r, r, n.rotation), Tn(r, r, n.position), yh([e.dataToCoord(t), (n.labelOffset || 0) + (n.labelDirection || 1) * (n.labelMargin || 0)], r);
}
function TD(e, t, n, r, i, a) {
	var o = fC.innerTextLayout(n.rotation, 0, n.labelDirection);
	n.labelMargin = i.get(["label", "margin"]), xD(t, r, i, a, {
		position: wD(r.axis, e, n),
		align: o.textAlign,
		verticalAlign: o.textVerticalAlign
	});
}
function ED(e, t, n) {
	return n = n || 0, {
		x1: e[n],
		y1: e[1 - n],
		x2: t[n],
		y2: t[1 - n]
	};
}
function DD(e, t, n) {
	return n = n || 0, {
		x: e[n],
		y: e[1 - n],
		width: t[n],
		height: t[1 - n]
	};
}
function OD(e, t, n) {
	return D7(e, {
		fromStat: { sers: z(t, function(e) {
			return n.getSeriesByIndex(e.seriesIndex);
		}) },
		min: 1
	}).w;
}
function kD(e, t, n) {
	return [gs(hs(t[0], t[1]), e - n / 2), hs(e + n / 2, gs(t[0], t[1]))];
}
var AD = t((() => {
	q(), tg(), fo(), t1(), r5(), _C(), yg(), j7(), X();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/axisPointer/CartesianAxisPointer.js
function jD(e, t) {
	var n = {};
	return n[t.dim + "AxisIndex"] = t.index, e.getCartesian(n);
}
function MD(e) {
	return e.dim === "x" ? 0 : 1;
}
var ND, PD, FD = t((() => {
	M(), yD(), AD(), CC(), X(), ND = function(e) {
		j(t, e);
		function t() {
			return e !== null && e.apply(this, arguments) || this;
		}
		return t.prototype.makeElOption = function(e, t, n, r, i) {
			var a = n.axis, o = a.grid, s = r.get("type"), c = a.getGlobalExtent(), l = jD(o, a).getOtherAxis(a).getGlobalExtent(), u = a.toGlobalCoord(a.dataToCoord(t, !0));
			if (s && s !== "none") {
				var d = bD(r), f = PD[s](a, u, c, l, r.get("seriesDataIndices"), r.ecModel);
				f.style = d, e.graphicKey = f.type, e.pointer = f;
			}
			TD(t, e, vC(o.getRect(), n), n, r, i);
		}, t.prototype.getHandleTransform = function(e, t, n) {
			var r = vC(t.axis.grid.getRect(), t, { labelInside: !1 });
			r.labelMargin = n.get(["handle", "margin"]);
			var i = wD(t.axis, e, r);
			return {
				x: i[0],
				y: i[1],
				rotation: r.rotation + (r.labelDirection < 0 ? Math.PI : 0)
			};
		}, t.prototype.updateHandleTransform = function(e, t, n, r) {
			var i = n.axis, a = i.grid, o = i.getGlobalExtent(!0), s = jD(a, i).getOtherAxis(i).getGlobalExtent(), c = i.dim === "x" ? 0 : 1, l = [e.x, e.y];
			l[c] += t[c], l[c] = hs(o[1], l[c]), l[c] = gs(o[0], l[c]);
			var u = (s[1] + s[0]) / 2, d = [u, u];
			return d[c] = l[c], {
				x: l[0],
				y: l[1],
				rotation: e.rotation,
				cursorPoint: d,
				tooltipOption: [{ verticalAlign: "middle" }, { align: "center" }][c]
			};
		}, t;
	}(vD), PD = {
		line: function(e, t, n, r) {
			return {
				type: "Line",
				subPixelOptimize: !0,
				shape: ED([t, r[0]], [t, r[1]], MD(e))
			};
		},
		shadow: function(e, t, n, r, i, a) {
			var o = OD(e, i, a), s = r[1] - r[0], c = kD(t, n, o), l = c[0], u = c[1];
			return {
				type: "Rect",
				shape: DD([l, r[0]], [u - l, s], MD(e))
			};
		}
	};
})), ID, LD = t((() => {
	M(), j1(), F1(), ID = function(e) {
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
	}(A1);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/axisPointer/globalListener.js
function RD(e, t, n) {
	if (!N.node) {
		var r = t.getZr();
		GD(r).records || (GD(r).records = {}), zD(r, t);
		var i = GD(r).records[e] || (GD(r).records[e] = {});
		i.handler = n;
	}
}
function zD(e, t) {
	if (GD(e).initialized) return;
	GD(e).initialized = !0, n("click", Ae(HD, "click")), n("mousemove", Ae(HD, "mousemove")), n("mousewheel", Ae(HD, "mousewheel")), n("globalout", VD);
	function n(n, r) {
		e.on(n, function(n) {
			var i = UD(t);
			KD(GD(e).records, function(e) {
				e && r(e, n, i.dispatchAction);
			}), BD(i.pendings, t);
		});
	}
}
function BD(e, t) {
	var n = e.showTip.length, r = e.hideTip.length, i;
	n ? i = e.showTip[n - 1] : r && (i = e.hideTip[r - 1]), i && (i.dispatchAction = null, t.dispatchAction(i));
}
function VD(e, t, n) {
	e.handler("leave", null, n);
}
function HD(e, t, n, r) {
	t.handler(e, n, r);
}
function UD(e) {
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
function WD(e, t) {
	if (!N.node) {
		var n = t.getZr();
		(GD(n).records || {})[e] && (GD(n).records[e] = null);
	}
}
var GD, KD, qD = t((() => {
	q(), ce(), Z(), GD = nc(), KD = R;
})), JD, YD = t((() => {
	M(), qD(), c2(), JD = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n;
		}
		return t.prototype.render = function(e, t, n) {
			var r = t.getComponent("tooltip"), i = e.get("triggerOn") || r && r.get("triggerOn") || "mousemove|click|mousewheel";
			RD("axisPointer", n, function(e, t, n) {
				i !== "none" && (e === "leave" || i.indexOf(e) >= 0) && n({
					type: "updateAxisPointer",
					currTrigger: e,
					x: t && t.offsetX,
					y: t && t.offsetY
				});
			});
		}, t.prototype.remove = function(e, t) {
			WD("axisPointer", t);
		}, t.prototype.dispose = function(e, t) {
			WD("axisPointer", t);
		}, t.type = "axisPointer", t;
	}(s2);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/axisPointer/findPointFromSeries.js
function XD(e, t) {
	var n = [], r = e.seriesIndex, i;
	if (r == null || !(i = t.getSeriesByIndex(r))) return { point: [] };
	var a = i.getData(), o = tc(a, e);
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
var ZD = t((() => {
	q(), Z();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/axisPointer/axisTrigger.js
function QD(e, t, n) {
	var r = e.currTrigger, i = [e.x, e.y], a = e, o = e.dispatchAction || K(n.dispatchAction, n), s = t.getComponent("axisPointer").coordSysAxesInfo;
	if (s) {
		cO(i) && (i = XD({
			seriesIndex: a.seriesIndex,
			dataIndex: a.dataIndex
		}, t).point);
		var c = cO(i), l = a.axesInfo, u = s.axesInfo, d = r === "leave" || cO(i), f = {}, p = {}, m = {
			list: [],
			map: {}
		}, h = {
			showPointer: Ae(tO, p),
			showTooltip: Ae(nO, m)
		};
		R(s.coordSysMap, function(e, t) {
			var n = c || e.containPoint(i);
			R(s.coordSysAxesInfo[t], function(e, t) {
				var r = e.axis, a = oO(l, e);
				if (!d && n && (!l || a)) {
					var o = a && a.value;
					o == null && !c && (o = r.pointToData(i)), o != null && $D(e, o, h, !1, f);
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
					n.mapper && (a = e.axis.scale.parse(n.mapper(a, sO(t), sO(e)))), g[e.key] = a;
				}
			});
		}), R(g, function(e, t) {
			$D(u[t], e, h, !0, f);
		}), rO(p, u, f), iO(m, i, e, o), aO(u, o, n), f;
	}
}
function $D(e, t, n, r, i) {
	var a = e.axis;
	if (!a.scale.isBlank() && a.containData(t)) {
		if (!e.involveSeries) n.showPointer(e, t);
		else {
			var o = eO(t, e), s = o.payloadBatch, c = o.snapToValue;
			s[0] && i.seriesIndex == null && L(i, s[0]), !r && e.snap && a.containData(c) && c != null && (t = c), n.showPointer(e, t, s), n.showTooltip(e, o, c);
		}
	}
}
function eO(e, t) {
	var n = t.axis, r = n.dim, i = e, a = [], o = Number.MAX_VALUE, s = -1;
	return R(t.seriesModels, function(t, c) {
		var l = t.getData().mapDimensionsAll(r), u, d;
		if (t.getAxisTooltipData) {
			var f = t.getAxisTooltipData(l, e, n);
			d = f.dataIndices, u = f.nestestValue;
		} else {
			if (d = t.indicesOfNearest(r, l[0], e, n.type === "category" ? .5 : null), !d.length) return;
			u = t.getData().get(l[0], d[0]);
		}
		if (fs(u)) {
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
function tO(e, t, n, r) {
	e[t.key] = {
		value: n,
		payloadBatch: r
	};
}
function nO(e, t, n, r) {
	var i = n.payloadBatch, a = t.axis, o = a.model, s = t.axisPointerModel;
	if (t.triggerTooltip && i.length) {
		var c = t.coordSys.model, l = bE(c), u = e.map[l];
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
function rO(e, t, n) {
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
function iO(e, t, n, r) {
	if (cO(t) || !e.list.length) r({ type: "hideTip" });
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
function aO(e, t, n) {
	var r = n.getZr(), i = "axisPointerLastHighlights", a = lO(r)[i] || {}, o = lO(r)[i] = {};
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
function oO(e, t) {
	for (var n = 0; n < (e || []).length; n++) {
		var r = e[n];
		if (t.axis.dim === r.axisDim && t.axis.model.componentIndex === r.axisIndex) return r;
	}
}
function sO(e) {
	var t = e.axis.model, n = {}, r = n.axisDim = e.axis.dim;
	return n.axisIndex = n[r + "AxisIndex"] = t.componentIndex, n.axisName = n[r + "AxisName"] = t.name, n.axisId = n[r + "AxisId"] = t.id, n;
}
function cO(e) {
	return !e || e[0] == null || isNaN(e[0]) || e[1] == null || isNaN(e[1]);
}
var lO, uO = t((() => {
	Z(), xE(), ZD(), q(), X(), lO = nc();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/axisPointer/install.js
function dO(e) {
	CE.registerAxisPointerClass("CartesianAxisPointer", ND), e.registerComponentModel(ID), e.registerComponentView(JD), e.registerPreprocessor(function(e) {
		if (e) {
			e.axisPointer && e.axisPointer.length !== 0 || (e.axisPointer = {});
			var t = e.axisPointer.link;
			t && !B(t) && (e.axisPointer.link = [t]);
		}
	}), e.registerProcessor(e.PRIORITY.PROCESSOR.STATISTIC, { overallReset: function(e, t) {
		e.getComponent("axisPointer").coordSysAxesInfo = uE(e, t);
	} }), e.registerAction({
		type: "updateAxisPointer",
		event: "updateAxisPointer",
		update: ":updateAxisPointer"
	}, QD);
}
var fO = t((() => {
	wE(), FD(), LD(), YD(), q(), xE(), uO();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/grid/install.js
function pO(e) {
	e7(FE), e7(dO);
}
var mO = t((() => {
	RE(), fO(), r7();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/dataZoom/helper.js
function hO(e) {
	var t = e.get("coordinateSystem");
	return xe(TO, t) >= 0;
}
function gO(e) {
	return e + "Axis";
}
function _O(e, t) {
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
		i.set(e.uid, !0), r.push(e), l(e);
	}
	function c(e) {
		var t = !1;
		return e.eachTargetAxis(function(e, r) {
			var i = n.get(e);
			i && i[r] && (t = !0);
		}), t;
	}
	function l(e) {
		e.eachTargetAxis(function(e, t) {
			(n.get(e) || n.set(e, []))[t] = !0;
		});
	}
	return r;
}
function vO(e) {
	var t = e.ecModel, n = {
		infoList: [],
		infoMap: G()
	};
	return e.eachTargetAxis(function(e, r) {
		var i = t.getComponent(gO(e), r);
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
function yO(e) {
	var t = wO(M4(e));
	return t.axisProxyMap || (t.axisProxyMap = G());
}
function bO(e) {
	if (e) return yO(e.ecModel).get(e.uid);
}
function xO(e, t) {
	yO(e.ecModel).set(e.uid, t);
}
function SO(e, t) {
	var n = t.getAxisModel().axis.__alignTo;
	return n && e.getAxisProxy(n.dim, n.model.componentIndex) ? bO(n.model) : null;
}
var CO, wO, TO, EO = t((() => {
	q(), Z(), F4(), CO = [
		"x",
		"y",
		"radius",
		"angle",
		"single"
	], wO = nc(), TO = [
		"cartesian2d",
		"polar",
		"singleAxis"
	];
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/dataZoom/DataZoomModel.js
function DO(e) {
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
var OO, kO, AO = t((() => {
	M(), q(), j1(), EO(), Z(), OO = function() {
		function e() {
			this.indexList = [], this.indexMap = [];
		}
		return e.prototype.add = function(e) {
			this.indexMap[e] || (this.indexList.push(e), this.indexMap[e] = !0);
		}, e;
	}(), kO = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n._autoThrottle = !0, n._noTarget = !0, n._rangePropMode = ["percent", "percent"], n;
		}
		return t.prototype.init = function(e, t, n) {
			var r = DO(e);
			this.settledOption = r, this.mergeDefaultAndTheme(e, n), this._doInit(r);
		}, t.prototype.mergeOption = function(e) {
			var t = DO(e);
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
			return R(CO, function(n) {
				var r = this.getReferringComponents(gO(n), Nc);
				if (r.specified) {
					t = !0;
					var i = new OO();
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
					var a = new OO();
					if (a.add(i.componentIndex), e.set(n, a), r = !1, n === "x" || n === "y") {
						var o = i.getReferringComponents("grid", Mc).models[0];
						o && R(t, function(e) {
							i.componentIndex !== e.componentIndex && o === e.getReferringComponents("grid", Mc).models[0] && a.add(e.componentIndex);
						});
					}
				}
			}
			r && R(CO, function(t) {
				if (r) {
					var i = n.findComponents({
						mainType: gO(t),
						filter: function(e) {
							return e.get("type", !0) === "category";
						}
					});
					if (i[0]) {
						var a = new OO();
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
				e ?? (e = this.ecModel.getComponent(gO(t), n));
			}, this), e;
		}, t.prototype.eachTargetAxis = function(e, t) {
			this._targetAxisInfoMap.each(function(n, r) {
				R(n.indexList, function(n) {
					e.call(t, r, n);
				});
			});
		}, t.prototype.getAxisProxy = function(e, t) {
			return bO(this.getAxisModel(e, t));
		}, t.prototype.getAxisModel = function(e, t) {
			var n = this._targetAxisInfoMap.get(e);
			if (n && n.indexMap[t]) return this.ecModel.getComponent(gO(e), t);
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
			if (e) return bO(e);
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
	}(A1);
})), jO, MO = t((() => {
	M(), c2(), jO = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n;
		}
		return t.prototype.render = function(e, t, n, r) {
			this.dataZoomModel = e, this.ecModel = t, this.api = n;
		}, t.type = "dataZoom", t;
	}(s2);
})), NO, PO = t((() => {
	q(), X(), sD(), EO(), Z(), sx(), G5(), NO = function() {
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
				if (hO(t)) {
					var n = gO(this._dimName), r = t.getReferringComponents(n, Mc).models[0];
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
				i[u] === "percent" ? (d ?? (d = a[u]), f = Wo(d, a, t), l[u] = !0) : (c = !0, f == null ? f = t[u] : (f = r.parse(f), r.sanitize && (f = r.sanitize(f, t))), d = Wo(f, t, a)), s[u] = f == null || isNaN(f) ? t[u] : f, o[u] = d == null || isNaN(d) ? a[u] : d;
			}), Yo(s), Yo(o);
			var u = this._minMaxSpan;
			c ? d(s, o, t, a, !1) : d(o, s, a, t, !0);
			function d(e, t, n, r, i) {
				var a = i ? "Span" : "ValueSpan";
				iD(0, e, n, "all", u["min" + a], u["max" + a]);
				for (var o = 0; o < 2; o++) t[o] = Wo(e[o], n, r, !0), i && (t[o] = t[o], l[o] = !0);
				yc(t);
			}
			var f = Q8(r) || X8(r), p = n.getExtent(), m = _s(p[1] - p[0]), h = f ? 0 : Qo(s, m, .5);
			R([[0, bs], [1, ys]], function(e) {
				var n = e[0], r = e[1];
				l[n] && isFinite(h) && (s[n] = Jo(s[n], h), s[n] = hs(t[1], gs(t[0], s[n])), o[n] === a[n] && (s[n] = t[n], f && (s[n] = r(s[n]))));
			}), yc(s);
			var g = [Wo(s[0], t, a, !0), Wo(s[1], t, a, !0)];
			return yc(g), {
				value: s,
				percent: o,
				percentInverted: g,
				valuePrecision: h
			};
		}, e.prototype.reset = function(e, t) {
			if (this.hostedBy(e)) {
				var n = this.getAxisModel().axis;
				N5(n, 2);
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
			if (!this.hostedBy(e)) return;
			var n = this._dimName, r = this.getTargetSeriesModels(), i = e.get("filterMode"), a = this._window.value;
			if (i === "none") return;
			R(r, function(e) {
				var t = e.getData(), r = t.mapDimensionsAll(n);
				if (r.length) {
					if (i === "weakFilter") {
						var s = t.getStore(), c = z(r, function(e) {
							return t.getDimensionIndex(e);
						}, t);
						t.filterSelf(function(e) {
							for (var t, n, i, o = 0; o < r.length; o++) {
								var l = s.get(c[o], e), u = !isNaN(l), d = l < a[0], f = l > a[1];
								if (u && !d && !f) return !0;
								u && (i = !0), d && (t = !0), f && (n = !0);
							}
							return i && t && n;
						});
					} else R(r, function(n) {
						if (i === "empty") e.setData(t = t.map(n, function(e) {
							return o(e) ? e : NaN;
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
			function o(e) {
				return e >= a[0] && e <= a[1];
			}
		}, e.prototype._updateMinMaxSpan = function() {
			var e = this._minMaxSpan = {}, t = this._dataZoomModel, n = this._extent;
			R(["min", "max"], function(r) {
				var i = t.get(r + "Span"), a = t.get(r + "ValueSpan");
				a != null && (a = this.getAxisModel().axis.scale.parse(a)), a == null ? i != null && (a = Wo(i, [0, 100], n, !0) - n[0]) : i = Wo(n[0] + a, n, [0, 100], !0), e[r + "Span"] = i, e[r + "ValueSpan"] = a;
			}, this);
		}, e;
	}();
})), FO, IO = t((() => {
	q(), EO(), PO(), FO = {
		dirtyOnOverallProgress: !0,
		getTargetSeries: function(e) {
			function t(t) {
				e.eachComponent("dataZoom", function(n) {
					n.eachTargetAxis(function(r, i) {
						t(r, i, e.getComponent(gO(r), i), n);
					});
				});
			}
			var n = [];
			t(function(t, r, i, a) {
				if (!bO(i)) {
					var o = new NO(t, r, a, e);
					n.push(o), xO(i, o);
				}
			});
			var r = G();
			return R(n, function(e) {
				R(e.getTargetSeriesModels(), function(e) {
					r.set(e.uid, e);
				});
			}), r;
		},
		overallReset: function(e, t) {
			e.eachComponent("dataZoom", function(e) {
				var n = [];
				e.eachTargetAxis(function(t, r) {
					var i = e.getAxisProxy(t, r), a = SO(e, i);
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
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/dataZoom/dataZoomAction.js
function LO(e) {
	e.registerAction("dataZoom", function(e, t) {
		R(_O(t, e), function(t) {
			t.setRawRange({
				start: e.start,
				end: e.end,
				startValue: e.startValue,
				endValue: e.endValue
			});
		});
	});
}
var RO = t((() => {
	EO(), q();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/dataZoom/installCommon.js
function zO(e) {
	BO(e, function() {
		e.registerProcessor(e.PRIORITY.PROCESSOR.FILTER, FO), LO(e), e.registerSubTypeDefaulter("dataZoom", function() {
			return "slider";
		});
	});
}
var BO, VO = t((() => {
	IO(), RO(), Z(), BO = bc();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/helper/listComponent.js
function HO(e, t) {
	var n = Q_(t.get("padding")), r = t.getItemStyle(["color", "opacity"]);
	return r.fill = t.get("backgroundColor"), new gd({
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
var UO = t((() => {
	t1(), tg();
})), WO, GO = t((() => {
	M(), j1(), F1(), WO = function(e) {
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
	}(A1);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/tooltip/helper.js
function KO(e) {
	var t = e.get("confine");
	return t == null ? e.get("renderMode") === "richText" : !!t;
}
function qO(e) {
	if (N.domSupported) {
		for (var t = document.documentElement.style, n = 0, r = e.length; n < r; n++) if (e[n] in t) return e[n];
	}
}
function JO(e, t) {
	if (!e) return t;
	t = K_(t, !0);
	var n = e.indexOf(t);
	return e = n === -1 ? t : "-" + e.slice(0, n) + "-" + t, e.toLowerCase();
}
function YO(e, t) {
	var n = e.currentStyle || document.defaultView && document.defaultView.getComputedStyle(e);
	return n ? t ? n[t] : n : null;
}
var XO, ZO, QO = t((() => {
	t1(), ce(), XO = qO([
		"transform",
		"webkitTransform",
		"OTransform",
		"MozTransform",
		"msTransform"
	]), ZO = qO([
		"webkitTransition",
		"transition",
		"OTransition",
		"MozTransition",
		"msTransition"
	]);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/tooltip/TooltipHTMLContent.js
function $O(e) {
	return e = e === "left" ? "right" : e === "right" ? "left" : e === "top" ? "bottom" : "top", e;
}
function ek(e, t, n) {
	if (!H(n) || n === "inside") return "";
	var r = e.get("backgroundColor"), i = e.get("borderWidth");
	t = X_(t);
	var a = $O(n), o = Math.max(Math.round(i) * 1.5, 6), s = "", c = sk + ":", l;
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
function tk(e, t, n) {
	var r = "cubic-bezier(0.23,1,0.32,1)", i = "", a = "";
	return n && (i = " " + e / 2 + "s " + r, a = "opacity" + i + ",visibility" + i), t || (i = " " + e + "s " + r, a += (a.length ? "," : "") + (N.transformSupported ? "" + sk + i : ",left" + i + ",top" + i)), ok + ":" + a;
}
function nk(e, t, n) {
	var r = e.toFixed(0) + "px", i = t.toFixed(0) + "px";
	if (!N.transformSupported) return n ? "top:" + i + ";left:" + r + ";" : [["top", i], ["left", r]];
	var a = N.transform3dSupported, o = "translate" + (a ? "3d" : "") + "(" + r + "," + i + (a ? ",0" : "") + ")";
	return n ? "top:0;left:0;" + sk + ":" + o + ";" : [
		["top", 0],
		["left", 0],
		[XO, o]
	];
}
function rk(e) {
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
function ik(e, t, n, r) {
	var i = [], a = e.get("transitionDuration"), o = e.get("backgroundColor"), s = e.get("shadowBlur"), c = e.get("shadowColor"), l = e.get("shadowOffsetX"), u = e.get("shadowOffsetY"), d = e.getModel("textStyle"), f = By(e, "html"), p = l + "px " + u + "px " + s + "px " + c;
	return i.push("box-shadow:" + p), t && a > 0 && i.push(tk(a, n, r)), o && i.push("background-color:" + o), R([
		"width",
		"color",
		"radius"
	], function(t) {
		var n = "border-" + t, r = K_(n), a = e.get(r);
		a != null && i.push(n + ":" + a + (t === "color" ? "" : "px"));
	}), i.push(rk(d)), f != null && i.push("padding:" + Q_(f).join("px ") + "px"), i.join(";") + ";";
}
function ak(e, t, n, r, i) {
	var a = t && t.painter;
	if (n) {
		var o = a && a.getViewportRoot();
		o && Wt(e, o, n, r, i);
	} else {
		e[0] = r, e[1] = i;
		var s = a && a.getViewportRootOffset();
		s && (e[0] += s.offsetLeft, e[1] += s.offsetTop);
	}
	e[2] = e[0] / t.getWidth(), e[3] = e[1] / t.getHeight();
}
var ok, sk, ck, lk, uk = t((() => {
	q(), hn(), tn(), ce(), t1(), QO(), Gy(), ok = JO(ZO, "transition"), sk = JO(XO, "transform"), ck = "position:absolute;display:block;border-style:solid;white-space:nowrap;z-index:9999999;" + (N.transform3dSupported ? "will-change:transform;" : ""), lk = function() {
		function e(e, t) {
			if (this._show = !1, this._styleCoord = [
				0,
				0,
				0,
				0
			], this._enterable = !0, this._alwaysShowContent = !1, this._firstShow = !0, this._longHide = !0, N.wxa) return null;
			var n = document.createElement("div");
			n.domBelongToZr = !0, this.el = n;
			var r = this._zr = e.getZr(), i = t.appendTo, a = i && (H(i) ? document.querySelector(i) : Fe(i) ? i : V(i) && i(e.getDom()));
			ak(this._styleCoord, r, a, e.getWidth() / 2, e.getHeight() / 2), (a || e.getDom()).appendChild(n), this._api = e, this._container = a;
			var o = this;
			n.onmouseenter = function() {
				o._enterable && (clearTimeout(o._hideTimeout), o._show = !0), o._inContent = !0;
			}, n.onmousemove = function(e) {
				if (e = e || window.event, !o._enterable) {
					var t = r.handler;
					on(r.painter.getViewportRoot(), e, !0), t.dispatch("mousemove", e);
				}
			}, n.onmouseleave = function() {
				o._inContent = !1, o._enterable && o._show && o.hideLater(o._hideDelay);
			};
		}
		return e.prototype.update = function(e) {
			if (!this._container) {
				var t = this._api.getDom(), n = YO(t, "position"), r = t.style;
				r.position !== "absolute" && n !== "absolute" && (r.position = "relative");
			}
			var i = e.get("alwaysShowContent");
			i && this._moveIfResized(), this._alwaysShowContent = i, this._enableDisplayTransition = e.get("displayTransition") && e.get("transitionDuration") > 0, this.el.className = e.get("className") || "";
		}, e.prototype.show = function(e, t) {
			clearTimeout(this._hideTimeout), clearTimeout(this._longHideTimeout);
			var n = this.el, r = n.style, i = this._styleCoord;
			n.innerHTML ? r.cssText = ck + ik(e, !this._firstShow, this._longHide, this._enableDisplayTransition) + nk(i[0], i[1], !0) + ("border-color:" + X_(t) + ";") + (e.get("extraCssText") || "") + ";pointer-events:" + (this._enterable ? "auto" : "none") : r.display = "none", this._show = !0, this._firstShow = !1, this._longHide = !1;
		}, e.prototype.setContent = function(e, t, n, r, i) {
			var a = this.el;
			if (e == null) a.innerHTML = "";
			else {
				var o = "";
				if (H(i) && n.get("trigger") === "item" && !KO(n) && (o = ek(n, r, i)), H(e)) a.innerHTML = e + o;
				else if (e) {
					a.innerHTML = "", B(e) || (e = [e]);
					for (var s = 0; s < e.length; s++) Fe(e[s]) && e[s].parentNode !== a && a.appendChild(e[s]);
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
				if (ak(n, this._zr, this._container, e, t), n[0] != null && n[1] != null) {
					var r = this.el.style;
					R(nk(n[0], n[1]), function(e) {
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
			Gt(e && e.painter && e.painter.getViewportRoot(), this._container);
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
function dk(e) {
	return Math.max(0, e);
}
function fk(e) {
	var t = dk(e.shadowBlur || 0), n = dk(e.shadowOffsetX || 0), r = dk(e.shadowOffsetY || 0);
	return {
		left: dk(t - n),
		right: dk(t + n),
		top: dk(t - r),
		bottom: dk(t + r)
	};
}
function pk(e, t, n, r) {
	e[0] = n, e[1] = r, e[2] = e[0] / t.getWidth(), e[3] = e[1] / t.getHeight();
}
var mk, hk = t((() => {
	q(), Id(), Gy(), Fs(), mk = function() {
		function e(e) {
			this._show = !1, this._styleCoord = [
				0,
				0,
				0,
				0
			], this._alwaysShowContent = !1, this._enterable = !0, this._zr = e.getZr(), pk(this._styleCoord, this._zr, e.getWidth() / 2, e.getHeight() / 2);
		}
		return e.prototype.update = function(e) {
			var t = e.get("alwaysShowContent");
			t && this._moveIfResized(), this._alwaysShowContent = t;
		}, e.prototype.show = function() {
			this._hideTimeout && clearTimeout(this._hideTimeout), this.el.show(), this._show = !0;
		}, e.prototype.setContent = function(e, t, n, r, i) {
			var a = this;
			U(e) && js(""), this.el && this._zr.remove(this.el);
			var o = n.getModel("textStyle");
			this.el = new Md({
				style: {
					rich: t.richTextStyles,
					text: e,
					lineHeight: 22,
					borderWidth: 1,
					borderColor: r,
					textShadowColor: o.get("textShadowColor"),
					fill: n.get(["textStyle", "color"]),
					padding: By(n, "richText"),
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
			var e = this.el, t = this.el.getBoundingRect(), n = fk(e.style);
			return [t.width + n.left + n.right, t.height + n.top + n.bottom];
		}, e.prototype.moveTo = function(e, t) {
			var n = this.el;
			if (n) {
				var r = this._styleCoord;
				pk(r, this._zr, e, t), e = r[0], t = r[1];
				var i = n.style, a = dk(i.borderWidth || 0), o = fk(i);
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
function gk(e, t, n) {
	var r = t.ecModel, i;
	n ? (i = new Ng(n, r, r), i = new Ng(t.option, i, r)) : i = t;
	for (var a = e.length - 1; a >= 0; a--) {
		var o = e[a];
		o && (o instanceof Ng && (o = o.get("tooltip", !0)), H(o) && (o = { formatter: o }), o && (i = new Ng(o, i, r)));
	}
	return i;
}
function _k(e, t) {
	return e.dispatchAction || K(t.dispatchAction, t);
}
function vk(e, t, n, r, i, a, o) {
	var s = n.getSize(), c = s[0], l = s[1];
	return a != null && (e + c + a + 2 > r ? e -= c + a : e += a), o != null && (t + l + o > i ? t -= l + o : t += o), [e, t];
}
function yk(e, t, n, r, i) {
	var a = n.getSize(), o = a[0], s = a[1];
	return e = Math.min(e + o, r) - o, t = Math.min(t + s, i) - s, e = Math.max(e, 0), t = Math.max(t, 0), [e, t];
}
function bk(e, t, n, r) {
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
function xk(e) {
	return e === "center" || e === "middle";
}
function Sk(e, t, n) {
	var r = ic(e).queryOptionMap, i = r.keys()[0];
	if (i && i !== "series") {
		var a = ac(t, i, r.get(i), {
			useDefault: !1,
			enableAll: !1,
			enableNone: !1
		}).models[0];
		if (a) {
			var o = n.getViewOfComponentModel(a), s;
			if (o.group.traverse(function(t) {
				var n = Ld(t).tooltipConfig;
				if (n && n.name === e.name) return s = t, !0;
			}), s) return {
				componentMainType: i,
				componentIndex: a.componentIndex,
				el: s
			};
		}
	}
}
var Ck, wk, Tk = t((() => {
	M(), q(), ce(), uk(), hk(), t1(), X(), tg(), ZD(), D1(), Pg(), qD(), r5(), AD(), Z(), c2(), W_(), zd(), QO(), zv(), Gy(), E2(), Ck = new gd({ shape: {
		x: -1,
		y: -1,
		width: 2,
		height: 2
	} }), wk = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n;
		}
		return t.prototype.init = function(e, t) {
			if (!N.node && t.getDom()) {
				var n = e.getComponent("tooltip"), r = this._renderMode = lc(n.get("renderMode"));
				this._tooltipContent = r === "richText" ? new mk(t) : new lk(t, { appendTo: n.get("appendToBody", !0) ? "body" : n.get("appendTo", !0) });
			}
		}, t.prototype.render = function(e, t, n) {
			if (!N.node && n.getDom()) {
				this.group.removeAll(), this._tooltipModel = e, this._ecModel = t, this._api = n;
				var r = this._tooltipContent;
				r.update(e), r.setEnterable(e.get("enterable")), this._initGlobalListener(), this._keepShow(), this._renderMode !== "richText" && e.get("transitionDuration") ? x2(this, "_updatePosition", 50, "fixRate") : S2(this, "_updatePosition");
			}
		}, t.prototype._initGlobalListener = function() {
			var e = this._tooltipModel.get("triggerOn");
			RD("itemTooltip", this._api, K(function(t, n, r) {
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
				var i = _k(r, n);
				this._ticket = "";
				var a = r.dataByCoordSys, o = Sk(r, t, n);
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
					var c = Ck;
					c.x = r.x, c.y = r.y, c.update(), Ld(c).tooltipConfig = {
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
					var l = XD(r, t), u = l.point[0], d = l.point[1];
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
			this._tooltipModel && i.hideLater(this._tooltipModel.get("hideDelay")), this._lastX = this._lastY = this._lastDataByCoordSys = null, this._cbParamsList = null, r.from !== this.uid && this._hide(_k(r, n));
		}, t.prototype._manuallyAxisShowTip = function(e, t, n, r) {
			var i = r.seriesIndex, a = r.dataIndex, o = t.getComponent("axisPointer").coordSysAxesInfo;
			if (i != null && a != null && o != null) {
				var s = t.getSeriesByIndex(i);
				if (s && gk([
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
					if (Ld(n).ssrType === "legend") return;
					this._lastDataByCoordSys = null, this._cbParamsList = null;
					var i, a;
					b4(n, function(e) {
						if (e.tooltipDisabled) return i = a = null, !0;
						i || a || (Ld(e).dataIndex == null ? Ld(e).tooltipConfig != null && (a = e) : i = e);
					}, !0), i ? this._showSeriesItemTooltip(e, i, t) : a ? this._showComponentItemTooltip(e, a, t) : this._hide(t);
				} else this._lastDataByCoordSys = null, this._cbParamsList = null, this._hide(t);
			}
		}, t.prototype._showOrMove = function(e, t) {
			var n = e.get("showDelay");
			t = K(t, this), clearTimeout(this._showTimout), n > 0 ? this._showTimout = setTimeout(t, n) : t();
		}, t.prototype._showAxisTooltip = function(e, t) {
			var n = this._ecModel, r = this._tooltipModel, i = [t.offsetX, t.offsetY], a = gk([t.tooltipOption], r), o = this._renderMode, s = [], c = Ey("section", {
				blocks: [],
				noHeader: !0
			}), l = [], u = new Wy();
			R(e, function(e) {
				R(e.dataByAxis, function(e) {
					var t = n.getComponent(e.axisDim + "Axis", e.axisIndex), i = e.value, a = t.axis, d = a.scale.parse(i);
					if (t && i != null) {
						var f = CD(i, a, n, e.seriesDataIndices, e.valueLabelOpt), p = Ey("section", {
							header: f,
							noHeader: !We(f),
							sortBlocks: !0,
							blocks: []
						});
						c.blocks.push(p), R(e.seriesDataIndices, function(i) {
							var a = n.getSeriesByIndex(i.seriesIndex), c = i.dataIndexInside, m = a.getDataParams(c);
							if (!(m.dataIndex < 0)) {
								m.axisDim = e.axisDim, m.axisIndex = e.axisIndex, m.axisType = e.axisType, m.axisId = e.axisId, m.axisValue = Gx(t.axis, { value: d }), m.axisValueLabel = f, m.marker = u.makeTooltipMarker("item", X_(m.color), o);
								var h = Iv(a.formatTooltip(c, !0, null)), g = h.frag;
								if (g) {
									var _ = gk([a], r).get("valueFormatter");
									p.blocks.push(_ ? L({ valueFormatter: _ }, g) : g);
								}
								h.text && l.push(h.text), s.push(m);
							}
						});
					}
				});
			}), c.blocks.reverse(), l.reverse();
			var d = t.position, f = My(c, u, o, a.get("order"), n.get("useUTC"), a.get("textStyle"));
			f && l.unshift(f);
			var p = o === "richText" ? "\n\n" : "<br/>", m = l.join(p);
			this._showOrMove(a, function() {
				this._updateContentNotChangedOnAxis(e, s) ? this._updatePosition(a, d, i[0], i[1], this._tooltipContent, s) : this._showTooltipContent(a, m, s, Math.random() + "", i[0], i[1], d, null, u);
			});
		}, t.prototype._showSeriesItemTooltip = function(e, t, n) {
			var r = this._ecModel, i = Ld(t), a = i.seriesIndex, o = r.getSeriesByIndex(a), s = i.dataModel || o, c = i.dataIndex, l = i.dataType, u = s.getData(l), d = this._renderMode, f = e.positionDefault, p = gk([
				u.getItemModel(c),
				s,
				o && (o.coordinateSystem || {}).model
			], this._tooltipModel, f ? { position: f } : null), m = p.get("trigger");
			if (m == null || m === "item") {
				var h = s.getDataParams(c, l), g = new Wy();
				h.marker = g.makeTooltipMarker("item", X_(h.color), d);
				var _ = Iv(s.formatTooltip(c, !1, l)), v = p.get("order"), y = p.get("valueFormatter"), b = _.frag, x = b ? My(y ? L({ valueFormatter: y }, b) : b, g, d, v, r.get("useUTC"), p.get("textStyle")) : _.text, S = "item_" + s.name + "_" + c;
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
			var r = this._renderMode === "html", i = Ld(t), a = i.tooltipConfig.option || {}, o = a.encodeHTMLContent;
			if (H(a)) {
				var s = a;
				a = {
					content: s,
					formatter: s
				}, o = !0;
			}
			o && r && a.content && (a = I(a), a.content = Xt(a.content));
			var c = [a], l = this._ecModel.getComponent(i.componentMainType, i.componentIndex);
			l && c.push(l), c.push({ formatter: a.content });
			var u = e.positionDefault, d = gk(c, this._tooltipModel, u ? { position: u } : null), f = d.get("content"), p = Math.random() + "", m = new Wy();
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
						d = u, h && (d = m_(m.axisValue, d, p)), d = J_(d, n, !0);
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
			})), B(t)) n = Es(t[0], s), r = Es(t[1], c);
			else if (U(t)) {
				var p = t;
				p.width = l[0], p.height = l[1];
				var m = g1(p, {
					width: s,
					height: c
				});
				n = m.x, r = m.y, u = null, d = null;
			} else if (H(t) && o) {
				var h = bk(t, f, l, e.get("borderWidth"));
				n = h[0], r = h[1];
			} else {
				var h = vk(n, r, i, s, c, u ? null : 20, d ? null : 20);
				n = h[0], r = h[1];
			}
			if (u && (n -= xk(u) ? l[0] / 2 : u === "right" ? l[0] : 0), d && (r -= xk(d) ? l[1] / 2 : d === "bottom" ? l[1] : 0), KO(e)) {
				var h = yk(n, r, i, s, c);
				n = h[0], r = h[1];
			}
			i.moveTo(n, r);
		}, t.prototype._updateContentNotChangedOnAxis = function(e, t) {
			var n = this._lastDataByCoordSys, r = this._cbParamsList, i = !!n && n.length === e.length;
			return i && R(n, function(n, a) {
				var o = n.dataByAxis || [], s = (e[a] || {}).dataByAxis || [];
				i = i && o.length === s.length, i && R(o, function(e, n) {
					var a = s[n] || {}, o = e.seriesDataIndices || [], c = a.seriesDataIndices || [];
					i = i && e.value === a.value && e.axisType === a.axisType && e.axisId === a.axisId && o.length === c.length, i && R(o, function(e, t) {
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
			!N.node && t.getDom() && (S2(this, "_updatePosition"), this._tooltipContent.dispose(), WD("itemTooltip", t), this._tooltipContent = null, this._tooltipModel = null, this._lastDataByCoordSys = null, this._cbParamsList = null);
		}, t.type = "tooltip", t;
	}(s2);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/tooltip/install.js
function Ek(e) {
	e7(dO), e.registerComponentModel(WO), e.registerComponentView(wk), e.registerAction({
		type: "showTip",
		event: "showTip",
		update: "tooltip:manuallyShowTip"
	}, Qe), e.registerAction({
		type: "hideTip",
		event: "hideTip",
		update: "tooltip:manuallyHideTip"
	}, Qe);
}
var Dk = t((() => {
	fO(), r7(), GO(), Tk(), q();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/title/install.js
function Ok(e) {
	e.registerComponentModel(kk), e.registerComponentView(Ak);
}
var kk, Ak, jk = t((() => {
	M(), q(), tg(), zd(), yg(), D1(), j1(), c2(), t1(), F1(), kk = function(e) {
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
	}(A1), Ak = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n;
		}
		return t.prototype.render = function(e, t, n) {
			if (this.group.removeAll(), e.get("show")) {
				var r = this.group, i = e.getModel("textStyle"), a = e.getModel("subtextStyle"), o = e.get("textAlign"), s = W(e.get("textBaseline"), e.get("textVerticalAlign")), c = new Md({
					style: og(i, {
						text: e.get("text"),
						fill: i.getTextColor()
					}, { disableBox: !0 }),
					z2: 10
				}), l = c.getBoundingRect(), u = e.get("subtext"), d = new Md({
					style: og(a, {
						text: u,
						fill: a.getTextColor(),
						y: l.height + e.get("itemGap"),
						verticalAlign: "top"
					}, { disableBox: !0 }),
					z2: 10
				}), f = e.get("link"), p = e.get("sublink"), m = e.get("triggerEvent", !0);
				c.silent = !f && !m, d.silent = !p && !m, f && c.on("click", function() {
					Z_(f, "_" + e.get("target"));
				}), p && d.on("click", function() {
					Z_(p, "_" + e.get("subtarget"));
				}), Ld(c).eventData = Ld(d).eventData = m ? {
					componentType: "title",
					componentIndex: e.componentIndex
				} : null, r.add(c), u && r.add(d);
				var h = r.getBoundingRect(), g = e.getBoxLayoutParams();
				g.width = h.width, g.height = h.height;
				var _ = g1(g, _1(e, n).refContainer, e.get("padding"));
				o || (o = e.get("left") || e.get("right"), o === "middle" && (o = "center"), o === "right" ? _.x += _.width : o === "center" && (_.x += _.width / 2)), s || (s = e.get("top") || e.get("bottom"), s === "center" && (s = "middle"), s === "bottom" ? _.y += _.height : s === "middle" && (_.y += _.height / 2), s = s || "top"), r.x = _.x, r.y = _.y, r.markRedraw();
				var v = {
					align: o,
					verticalAlign: s
				};
				c.setStyle(v), d.setStyle(v), h = r.getBoundingRect();
				var y = _.margin, b = e.getItemStyle(["color", "opacity"]);
				b.fill = e.get("backgroundColor");
				var x = new gd({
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
	}(s2);
})), Mk, Nk, Pk = t((() => {
	M(), q(), Pg(), Z(), j1(), F1(), Mk = function(e, t) {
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
	}, Nk = function(e) {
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
				H(e) && (e = { type: e }), t[r] = ve(e, Mk(n, e.type));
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
				a && Zs(r) && t.push(r.name);
			}), this._availableNames = n;
			var r = this.get("data") || t, i = G(), a = z(r, function(e) {
				return (H(e) || Me(e)) && (e = { name: e }), i.get(e.name) ? null : (i.set(e.name, !0), new Ng(e, this, this.ecModel));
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
	}(A1);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/legend/LegendView.js
function Fk(e, t, n, r, i, a, o) {
	function s(e, t) {
		e.lineWidth === "auto" && (e.lineWidth = t.lineWidth > 0 ? 2 : 0), Vk(e, function(n, r) {
			e[r] === "inherit" && (e[r] = t[r]);
		});
	}
	var c = t.getModel("itemStyle"), l = c.getItemStyle(), u = e.lastIndexOf("empty", 0) === 0 ? "fill" : "stroke", d = c.getShallow("decal");
	l.decal = !d || d === "inherit" ? r.decal : R3(d, o), l.fill === "inherit" && (l.fill = r[i]), l.stroke === "inherit" && (l.stroke = r[u]), l.opacity === "inherit" && (l.opacity = (i === "fill" ? r : n).opacity), s(l, r);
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
function Ik(e) {
	var t = e.icon || "roundRect", n = V4(t, 0, 0, e.itemWidth, e.itemHeight, e.itemStyle.fill, e.symbolKeepAspect);
	return n.setStyle(e.itemStyle), n.rotation = (e.iconRotate || 0) * Math.PI / 180, n.setOrigin([e.itemWidth / 2, e.itemHeight / 2]), t.indexOf("empty") > -1 && (n.style.stroke = n.style.fill, n.style.fill = Q.color.neutral00, n.style.lineWidth = 2), n;
}
function Lk(e, t, n, r) {
	zk(e, t, n, r), n.dispatchAction({
		type: "legendToggleSelect",
		name: e ?? t
	}), Rk(e, t, n, r);
}
function Rk(e, t, n, r) {
	n.usingTHL() || n.dispatchAction({
		type: "highlight",
		seriesName: e,
		name: t,
		excludeSeriesId: r
	});
}
function zk(e, t, n, r) {
	n.usingTHL() || n.dispatchAction({
		type: "downplay",
		seriesName: e,
		name: t,
		excludeSeriesId: r
	});
}
var Bk, Vk, Hk, Uk, Wk = t((() => {
	M(), q(), Fi(), tg(), sp(), yg(), UO(), D1(), c2(), Q4(), q3(), zd(), F1(), Bk = Ae, Vk = R, Hk = jo, Uk = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n.newlineDisabled = !1, n;
		}
		return t.prototype.init = function() {
			this.group.add(this._contentGroup = new Hk()), this.group.add(this._selectorGroup = new Hk()), this._isFirstRender = !0;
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
				var c = _1(e, n).refContainer, l = e.getBoxLayoutParams(), u = e.get("padding"), d = g1(l, c, u), f = this.layoutInner(e, i, d, r, o, s), p = g1(be({
					width: f.width,
					height: f.height
				}, l), c, u);
				this.group.x = p.x - f.x, this.group.y = p.y - f.y, this.group.markRedraw(), this.group.add(this._backgroundEl = HO(f, e));
			}
		}, t.prototype.resetInner = function() {
			this.getContentGroup().removeAll(), this._backgroundEl && this.group.remove(this._backgroundEl), this.getSelectorGroup().removeAll();
		}, t.prototype.renderInner = function(e, t, n, r, i, a, o) {
			var s = this.getContentGroup(), c = G(), l = t.get("selectedMode"), u = t.get("triggerEvent"), d = [];
			n.eachRawSeries(function(e) {
				!e.get("legendHoverLink") && d.push(e.id);
			}), Vk(t.getData(), function(i, a) {
				var o = this, f = i.get("name");
				if (!this.newlineDisabled && (f === "" || f === "\n")) {
					var p = new Hk();
					p.newline = !0, s.add(p);
				} else {
					var m = n.getSeriesByName(f)[0];
					if (!c.get(f)) {
						if (m) {
							var h = m.getData(), g = h.getVisual("legendLineStyle") || {}, _ = h.getVisual("legendIcon"), v = h.getVisual("style"), y = this._createItem(m, f, a, i, t, e, g, v, _, l, r);
							y.on("click", Bk(Lk, f, null, r, d)).on("mouseover", Bk(Rk, m.name, null, r, d)).on("mouseout", Bk(zk, m.name, null, r, d)), n.ssr && y.eachChild(function(e) {
								var t = Ld(e);
								t.seriesIndex = m.seriesIndex, t.dataIndex = a, t.ssrType = "legend";
							}), u && y.eachChild(function(e) {
								o.packEventData(e, t, m, a, f);
							}), c.set(f, !0);
						} else n.eachRawSeries(function(o) {
							var s = this;
							if (!c.get(f) && o.legendVisualProvider) {
								var p = o.legendVisualProvider;
								if (!p.containName(f)) return;
								var m = p.indexOfName(f), h = p.getItemVisual(m, "style"), g = p.getItemVisual(m, "legendIcon"), _ = Si(h.fill);
								_ && _[3] === 0 && (_[3] = .2, h = L(L({}, h), { fill: Oi(_, "rgba") }));
								var v = this._createItem(o, f, a, i, t, e, {}, h, g, l, r);
								v.on("click", Bk(Lk, null, f, r, d)).on("mouseover", Bk(Rk, null, f, r, d)).on("mouseout", Bk(zk, null, f, r, d)), n.ssr && v.eachChild(function(e) {
									var t = Ld(e);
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
			Ld(e).eventData = a;
		}, t.prototype._createSelector = function(e, t, n, r, i) {
			var a = this.getSelectorGroup();
			Vk(e, function(e) {
				var r = e.type, i = new Md({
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
				a.add(i), ig(i, {
					normal: t.getModel("selectorLabel"),
					emphasis: t.getModel(["emphasis", "selectorLabel"])
				}, { defaultText: e.title }), If(i);
			});
		}, t.prototype._createItem = function(e, t, n, r, i, a, o, s, c, l, u) {
			var d = e.visualDrawType, f = i.get("itemWidth"), p = i.get("itemHeight"), m = i.isSelected(t), h = r.get("symbolRotate"), g = r.get("symbolKeepAspect"), _ = r.get("icon");
			c = _ || c || "roundRect";
			var v = Fk(c, r, o, s, d, m, u), y = new Hk(), b = r.getModel("textStyle");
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
				y.add(Ik({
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
			y.add(new Md({ style: og(b, {
				text: T,
				x: S,
				y: p / 2,
				fill: E,
				align: C,
				verticalAlign: "middle"
			}, { inheritColor: E }) }));
			var D = new gd({
				shape: y.getBoundingRect(),
				style: { fill: "transparent" }
			}), O = r.getModel("tooltip");
			return O.get("show") && Nh({
				el: D,
				componentModel: i,
				itemName: t,
				itemTooltipOption: O.option
			}), y.add(D), y.eachChild(function(e) {
				e.silent = !0;
			}), D.silent = !l, this.getContentGroup().add(y), If(y), y.__legendDataIndex = n, y;
		}, t.prototype.layoutInner = function(e, t, n, r, i, a) {
			var o = this.getContentGroup(), s = this.getSelectorGroup();
			T1(e.get("orient"), o, e.get("itemGap"), n.width, n.height);
			var c = o.getBoundingRect(), l = [-c.x, -c.y];
			if (s.markRedraw(), o.markRedraw(), i) {
				T1("horizontal", s, e.get("selectorItemGap", !0));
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
	}(s2);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/legend/legendAction.js
function Gk(e, t, n) {
	var r = e === "allSelect" || e === "inverseSelect", i = {}, a = [];
	n.eachComponent({
		mainType: "legend",
		query: t
	}, function(n) {
		r ? n[e]() : n[e](t.name), Kk(n, i), a.push(n.componentIndex);
	});
	var o = {};
	return n.eachComponent("legend", function(e) {
		R(i, function(t, n) {
			e[t ? "select" : "unSelect"](n);
		}), Kk(e, o);
	}), r ? {
		selected: o,
		legendIndex: a
	} : {
		name: t.name,
		selected: o
	};
}
function Kk(e, t) {
	var n = t || {};
	return R(e.getData(), function(t) {
		var r = t.get("name");
		if (r !== "\n" && r !== "") {
			var i = e.isSelected(r);
			n[r] = Ze(n, r) ? n[r] && i : i;
		}
	}), n;
}
function qk(e) {
	e.registerAction("legendToggleSelect", "legendselectchanged", Ae(Gk, "toggleSelected")), e.registerAction("legendAllSelect", "legendselectall", Ae(Gk, "allSelect")), e.registerAction("legendInverseSelect", "legendinverseselect", Ae(Gk, "inverseSelect")), e.registerAction("legendSelect", "legendselected", Ae(Gk, "select")), e.registerAction("legendUnSelect", "legendunselected", Ae(Gk, "unSelect"));
}
var Jk = t((() => {
	q();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/legend/legendFilter.js
function Yk(e) {
	var t = e.findComponents({ mainType: "legend" });
	t && t.length && e.filterSeries(function(e) {
		for (var n = 0; n < t.length; n++) if (!t[n].isSelected(e.name)) return !1;
		return !0;
	});
}
var Xk, Zk = t((() => {
	Z(), Xk = Dc(Yk);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/legend/installLegendPlain.js
function Qk(e) {
	e.registerComponentModel(Nk), e.registerComponentView(Uk), e.registerProcessor(e.PRIORITY.PROCESSOR.SERIES_FILTER, Xk), e.registerSubTypeDefaulter("legend", function() {
		return "plain";
	}), qk(e);
}
var $k = t((() => {
	Pk(), Wk(), Jk(), Zk();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/legend/ScrollableLegendModel.js
function eA(e, t, n) {
	var r = e.getOrient(), i = [1, 1];
	i[r.index] = 0, y1(t, n, {
		type: "box",
		ignoreSize: !!i
	});
}
var tA, nA = t((() => {
	M(), Pk(), D1(), Bg(), F1(), tA = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n;
		}
		return t.prototype.setScrollDataIndex = function(e) {
			this.option.scrollDataIndex = e;
		}, t.prototype.init = function(t, n, r) {
			var i = b1(t);
			e.prototype.init.call(this, t, n, r), eA(this, t, i);
		}, t.prototype.mergeOption = function(t, n) {
			e.prototype.mergeOption.call(this, t, n), eA(this, this.option, t);
		}, t.type = "legend.scroll", t.defaultOption = Rg(Nk.defaultOption, {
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
	}(Nk);
})), rA, iA, aA, oA, sA = t((() => {
	M(), q(), tg(), D1(), Wk(), rA = jo, iA = ["width", "height"], aA = ["x", "y"], oA = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n.newlineDisabled = !0, n._currentIndex = 0, n;
		}
		return t.prototype.init = function() {
			e.prototype.init.call(this), this.group.add(this._containerGroup = new rA()), this._containerGroup.add(this.getContentGroup()), this.group.add(this._controllerGroup = new rA());
		}, t.prototype.resetInner = function() {
			e.prototype.resetInner.call(this), this._controllerGroup.removeAll(), this._containerGroup.removeClipPath(), this._containerGroup.__rectSize = null;
		}, t.prototype.renderInner = function(t, n, r, i, a, o, s) {
			var c = this;
			e.prototype.renderInner.call(this, t, n, r, i, a, o, s);
			var l = this._controllerGroup, u = n.get("pageIconSize", !0), d = B(u) ? u : [u, u];
			p("pagePrev", 0);
			var f = n.getModel("pageTextStyle");
			l.add(new Md({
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
				var r = e + "DataIndex", a = Eh(n.get("pageIcons", !0)[n.getOrient().name][t], { onclick: K(c._pageGo, c, r, n, i) }, {
					x: -d[0] / 2,
					y: -d[1] / 2,
					width: d[0],
					height: d[1]
				});
				a.name = e, l.add(a);
			}
		}, t.prototype.layoutInner = function(e, t, n, r, i, a) {
			var o = this.getSelectorGroup(), s = e.getOrient().index, c = iA[s], l = aA[s], u = iA[1 - s], d = aA[1 - s];
			i && T1("horizontal", o, e.get("selectorItemGap", !0));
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
			T1(e.get("orient"), c, e.get("itemGap"), r ? n.width : null, r ? null : n.height), T1("horizontal", u, e.get("pageButtonItemGap", !0));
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
				y[i] = Math.max(n[i] - f[i] - _, 0), y[a] = v[a], l.setClipPath(new gd({ shape: y })), l.__rectSize = y[i];
			} else u.eachChild(function(e) {
				e.attr({
					invisible: !0,
					silent: !0
				});
			});
			var b = this._getPageInfo(e);
			return b.pageIndex != null && Qm(c, {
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
			var t = e.get("scrollDataIndex", !0), n = this.getContentGroup(), r = this._containerGroup.__rectSize, i = e.getOrient().index, a = iA[i], o = aA[i], s = this._findTargetItemIndex(t), c = n.children(), l = c[s], u = c.length, d = +!!u, f = {
				contentPosition: [n.x, n.y],
				pageCount: d,
				pageIndex: d - 1,
				pagePrevDataIndex: null,
				pageNextDataIndex: null
			};
			if (!l) return f;
			var p = v(l);
			f.contentPosition[i] = -p.s;
			for (var m = s + 1, h = p, g = p, _ = null; m <= u; ++m) _ = v(c[m]), (!_ && g.e > h.s + r || _ && !y(_, h.s)) && (h = g.i > h.i ? g : _, h && (f.pageNextDataIndex ?? (f.pageNextDataIndex = h.i), ++f.pageCount)), g = _;
			for (var m = s - 1, h = p, g = p, _ = null; m >= -1; --m) _ = v(c[m]), (!_ || !y(g, _.s)) && h.i < g.i && (g = h, f.pagePrevDataIndex ?? (f.pagePrevDataIndex = h.i), ++f.pageCount, ++f.pageIndex), h = _;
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
	}(Uk);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/legend/scrollableLegendAction.js
function cA(e) {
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
var lA = t((() => {}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/legend/installLegendScroll.js
function uA(e) {
	e7(Qk), e.registerComponentModel(tA), e.registerComponentView(oA), cA(e);
}
var dA = t((() => {
	r7(), $k(), nA(), sA(), lA();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/legend/install.js
function fA(e) {
	e7(Qk), e7(uA);
}
var pA = t((() => {
	r7(), $k(), dA();
})), mA, hA = t((() => {
	M(), AO(), Bg(), mA = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n;
		}
		return t.type = "dataZoom.inside", t.defaultOption = Rg(kO.defaultOption, {
			disabled: !1,
			zoomLock: !1,
			zoomOnMouseWheel: !0,
			moveOnMouseMove: !0,
			moveOnMouseWheel: !1,
			preventDefaultMouseMove: !0
		}), t;
	}(kO);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/dataZoom/roams.js
function gA(e, t, n) {
	wA(e).coordSysRecordMap.each(function(e) {
		var r = e.dataZoomInfoMap.get(t.uid);
		r && (r.getRange = n);
	});
}
function _A(e, t) {
	for (var n = wA(e).coordSysRecordMap, r = n.keys(), i = 0; i < r.length; i++) {
		var a = r[i], o = n.get(a), s = o.dataZoomInfoMap;
		if (s) {
			var c = t.uid;
			s.get(c) && (s.removeKey(c), s.keys().length || vA(n, o));
		}
	}
}
function vA(e, t) {
	if (t) {
		e.removeKey(t.model.uid);
		var n = t.controller;
		n && n.dispose();
	}
}
function yA(e, t) {
	var n = {
		model: t,
		containsPoint: Ae(xA, t),
		dispatchAction: Ae(bA, e),
		dataZoomInfoMap: null,
		controller: null
	}, r = n.controller = new tD(e.getZr());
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
function bA(e, t) {
	e.isDisposed() || e.dispatchAction({
		type: "dataZoom",
		animation: {
			easing: "cubicOut",
			duration: 100
		},
		batch: t
	});
}
function xA(e, t, n, r) {
	return e.coordinateSystem.containPoint([n, r]);
}
function SA(e, t, n) {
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
function CA(e) {
	e.registerUpdateLifecycle("coordsys:aftercreate", function(e, t) {
		var n = wA(t), r = n.coordSysRecordMap || (n.coordSysRecordMap = G());
		r.each(function(e) {
			e.dataZoomInfoMap = null;
		}), e.eachComponent({
			mainType: "dataZoom",
			subType: "inside"
		}, function(e) {
			R(vO(e).infoList, function(n) {
				var i = n.model.uid, a = r.get(i) || r.set(i, yA(t, n.model));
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
			if (!i) vA(r, e);
			else {
				var s = SA(a, e, t);
				n.enable(s.controlType, s.opt), x2(e, "dispatchAction", i.model.get("throttle", !0), "fixRate");
			}
		});
	});
}
var wA, TA = t((() => {
	rD(), E2(), Z(), q(), EO(), wA = nc();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/dataZoom/InsideZoomView.js
function EA(e) {
	return function(t, n, r, i) {
		var a = this.range, o = a.slice(), s = t.axisModels[0];
		if (s && (iD(e(o, s, t, n, r, i), o, [0, 100], "all"), this.range = o, a[0] !== o[0] || a[1] !== o[1])) return o;
	};
}
var DA, OA, kA, AA = t((() => {
	M(), MO(), sD(), TA(), q(), DA = function(e) {
		j(t, e);
		function t() {
			var t = e !== null && e.apply(this, arguments) || this;
			return t.type = "dataZoom.inside", t;
		}
		return t.prototype.render = function(t, n, r) {
			e.prototype.render.apply(this, arguments), t.noTarget() ? this._clear() : (this.range = t.getPercentRange(), gA(r, t, {
				pan: K(OA.pan, this),
				zoom: K(OA.zoom, this),
				scrollMove: K(OA.scrollMove, this)
			}));
		}, t.prototype.dispose = function() {
			this._clear(), e.prototype.dispose.apply(this, arguments);
		}, t.prototype._clear = function() {
			_A(this.api, this.dataZoomModel), this.range = null;
		}, t.type = "dataZoom.inside", t;
	}(jO), OA = {
		zoom: function(e, t, n, r) {
			var i = this.range, a = i.slice(), o = e.axisModels[0];
			if (o) {
				var s = kA[t](null, [r.originX, r.originY], o, n, e), c = (s.signal > 0 ? s.pixelStart + s.pixelLength - s.pixel : s.pixel - s.pixelStart) / s.pixelLength * (a[1] - a[0]) + a[0], l = Math.max(1 / r.scale, 0);
				a[0] = (a[0] - c) * l + c, a[1] = (a[1] - c) * l + c;
				var u = this.dataZoomModel.findRepresentativeAxisProxy().getMinMaxSpan();
				if (iD(0, a, [0, 100], 0, u.minSpan, u.maxSpan), this.range = a, i[0] !== a[0] || i[1] !== a[1]) return a;
			}
		},
		pan: EA(function(e, t, n, r, i, a) {
			var o = kA[r]([a.oldX, a.oldY], [a.newX, a.newY], t, i, n);
			return o.signal * (e[1] - e[0]) * o.pixel / o.pixelLength;
		}),
		scrollMove: EA(function(e, t, n, r, i, a) {
			return kA[r]([0, 0], [a.scrollDelta, a.scrollDelta], t, i, n).signal * (e[1] - e[0]) * a.scrollDelta;
		})
	}, kA = {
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
function jA(e) {
	zO(e), e.registerComponentModel(mA), e.registerComponentView(DA), CA(e);
}
var MA = t((() => {
	hA(), AA(), TA(), VO();
})), NA, PA = t((() => {
	M(), AO(), Bg(), F1(), NA = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n;
		}
		return t.type = "dataZoom.slider", t.layoutMode = "box", t.defaultOption = Rg(kO.defaultOption, {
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
	}(kO);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/dataZoom/SliderZoomView.js
function FA(e, t, n, r) {
	var i = e.get("labelFormatter"), a = e.get("labelPrecision");
	(a == null || a === "auto") && (a = n.valuePrecision);
	var o = n.value[t], s = o == null || isNaN(o) ? "" : Q8(r) || X8(r) ? r.getLabel({ value: Math.round(o) }) : isFinite(a) ? Jo(o, a, !0) : o + "";
	return V(i) ? i(o, s) : H(i) ? i.replace("{value}", s) : s;
}
function IA(e) {
	return {
		x: "y",
		y: "x",
		radius: "angle",
		angle: "radius"
	}[e];
}
function LA(e) {
	return e === "vertical" ? "ns-resize" : "ew-resize";
}
var RA, zA, BA, VA, HA, UA, WA, GA, KA, qA, JA = t((() => {
	M(), q(), hn(), tg(), E2(), MO(), X(), D1(), sD(), EO(), sp(), Q4(), yg(), F1(), sx(), RA = gd, zA = 1, BA = 30, VA = 7, HA = "horizontal", UA = "vertical", WA = 5, GA = [
		"line",
		"bar",
		"candlestick",
		"scatter"
	], KA = {
		easing: "cubicOut",
		duration: 100,
		delay: 0
	}, qA = function(e) {
		j(t, e);
		function t() {
			var n = e !== null && e.apply(this, arguments) || this;
			return n.type = t.type, n._displayables = {}, n;
		}
		return t.prototype.init = function(e, t) {
			this.api = t, this._onBrush = K(this._onBrush, this), this._onBrushEnd = K(this._onBrushEnd, this);
		}, t.prototype.render = function(t, n, r, i) {
			e.prototype.render.apply(this, arguments), x2(this, "_dispatchZoomAction", t.get("throttle"), "fixRate"), this._orient = t.getOrient(), t.get("show") === !1 ? this.group.removeAll() : t.noTarget() ? (this._clear(), this.group.removeAll()) : (i && i.type === "dataZoom" && i.from === this.uid || this._buildView(), this._updateView());
		}, t.prototype.dispose = function() {
			this._clear(), e.prototype.dispose.apply(this, arguments);
		}, t.prototype._clear = function() {
			S2(this, "_dispatchZoomAction");
			var e = this.api.getZr();
			e.off("mousemove", this._onBrush), e.off("mouseup", this._onBrushEnd);
		}, t.prototype._buildView = function() {
			var e = this.group;
			e.removeAll(), this._brushing = !1, this._displayables.brushRect = null, this._resetLocation(), this._resetInterval();
			var t = this._displayables.sliderGroup = new jo();
			this._renderBackground(), this._renderHandle(), this._renderDataShadow(), e.add(t), this._positionGroup();
		}, t.prototype._resetLocation = function() {
			var e = this.dataZoomModel, t = this.api, n = e.get("brushSelect") ? VA : 0, r = _1(e, t).refContainer, i = this._findCoordRect(), a = e.get("defaultLocationEdgeGap", !0) || 0, o = this._orient === HA ? {
				right: r.width - i.x - i.width,
				top: r.height - BA - a - n,
				width: i.width,
				height: BA
			} : {
				right: a,
				top: i.y,
				width: BA,
				height: i.height
			}, s = b1(e.option);
			R([
				"right",
				"top",
				"width",
				"height"
			], function(e) {
				s[e] === "ph" && (s[e] = o[e]);
			});
			var c = g1(s, r);
			this._location = {
				x: c.x,
				y: c.y
			}, this._size = [c.width, c.height], this._orient === UA && this._size.reverse();
		}, t.prototype._positionGroup = function() {
			var e = this.group, t = this._location, n = this._orient, r = this.dataZoomModel.getFirstTargetAxisModel(), i = r && r.get("inverse"), a = this._displayables.sliderGroup, o = (this._dataShadowInfo || {}).otherAxisInverse;
			a.attr(n === HA && !i ? {
				scaleY: o ? 1 : -1,
				scaleX: 1
			} : n === HA && i ? {
				scaleY: o ? 1 : -1,
				scaleX: -1
			} : n === UA && !i ? {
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
			n.add(new RA({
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
			var i = new RA({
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
						var r = t == null || isNaN(t) || t === "", i = r ? 0 : Wo(t, u, f, !0);
						r && !x && n ? (m.push([m[m.length - 1][0], 0]), h.push([h[h.length - 1][0], 0])) : !r && x && (m.push([y, 0]), h.push([y, 0])), r || (m.push([y, i]), h.push([y, i])), x = r;
					}
				}), s = this._shadowPolygonPts = m, c = this._shadowPolylinePts = h;
			}
			this._shadowData = i, this._shadowDim = o, this._shadowSize = [t[0], t[1]];
			var S = this.dataZoomModel;
			function C(e) {
				var t = S.getModel(e ? "selectedDataBackground" : "dataBackground"), n = new jo(), r = new dm({
					shape: { points: s },
					segmentIgnoreThreshold: 1,
					style: t.getModel("areaStyle").getAreaStyle(),
					silent: !0,
					z2: -20
				}), i = new mm({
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
						if (!n && !(t !== !0 && xe(GA, e.get("type")) < 0)) {
							var o = r.getComponent(gO(i), a).axis, s = IA(i), c, l = e.coordinateSystem;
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
			var e = this.group, t = this._displayables, n = t.handles = [null, null], r = t.handleLabels = [null, null], i = this._displayables.sliderGroup, a = this._size, o = this.dataZoomModel, s = this.api, c = o.get("borderRadius") || 0, l = o.get("brushSelect"), u = t.filler = new RA({
				silent: l,
				style: { fill: o.get("fillerColor") },
				textConfig: { position: "inside" }
			});
			i.add(u), i.add(new RA({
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
					lineWidth: zA,
					fill: Q.color.transparent
				}
			})), R([0, 1], function(t) {
				var a = o.get("handleIcon");
				!X4[a] && a.indexOf("path://") < 0 && a.indexOf("image://") < 0 && (a = "path://" + a);
				var s = V4(a, -1, 0, 2, 2, null, !0);
				s.attr({
					cursor: LA(this._orient),
					draggable: !0,
					drift: K(this._onDragMove, this, t),
					ondragend: K(this._onDragEnd, this),
					onmouseover: K(this._onOverDataInfoTriggerArea, this, !0),
					onmouseout: K(this._onOverDataInfoTriggerArea, this, !1),
					z2: 5
				});
				var c = s.getBoundingRect(), l = o.get("handleSize");
				this._handleHeight = Es(l, this._size[1]), this._handleWidth = c.width / c.height * this._handleHeight, s.setStyle(o.getModel("handleStyle").getItemStyle()), s.style.strokeNoScale = !0, s.rectHover = !0, s.ensureState("emphasis").style = o.getModel(["emphasis", "handleStyle"]).getItemStyle(), If(s);
				var u = o.get("handleColor");
				u != null && (s.style.fill = u), i.add(n[t] = s);
				var d = o.getModel("textStyle"), f = (o.get("handleLabel") || {}).show || !1;
				e.add(r[t] = new Md({
					silent: !0,
					invisible: !f,
					style: og(d, {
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
				var f = Es(o.get("moveHandleSize"), a[1]), p = t.moveHandle = new gd({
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
				}), m = f * .8, h = t.moveHandleIcon = V4(o.get("moveHandleIcon"), -m / 2, -m / 2, m, m, Q.color.neutral00, !0);
				h.silent = !0, h.y = a[1] + f / 2 - .5, p.ensureState("emphasis").style = o.getModel(["emphasis", "moveHandleStyle"]).getItemStyle();
				var g = Math.min(a[1] / 2, Math.max(f, 10));
				d = t.moveZone = new gd({
					invisible: !0,
					shape: {
						y: a[1] - g,
						height: f + g
					}
				}), d.on("mouseover", function() {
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
			this._handleEnds = [Wo(e[0], [0, 100], t, !0), Wo(e[1], [0, 100], t, !0)];
		}, t.prototype._updateInterval = function(e, t) {
			var n = this.dataZoomModel, r = this._handleEnds, i = this._getViewExtent(), a = n.findRepresentativeAxisProxy().getMinMaxSpan(), o = [0, 100];
			iD(t, r, i, n.get("zoomLock") ? "all" : e, a.minSpan == null ? null : Wo(a.minSpan, o, i, !0), a.maxSpan == null ? null : Wo(a.maxSpan, o, i, !0));
			var s = this._range, c = this._range = Yo([Wo(r[0], i, o, !0), Wo(r[1], i, o, !0)]);
			return !s || s[0] !== c[0] || s[1] !== c[1];
		}, t.prototype._updateView = function(e) {
			var t = this._displayables, n = this._handleEnds, r = Yo(n.slice()), i = this._size;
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
				u || (u = new gd(), l.setClipPath(u)), u.setShape({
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
						}, d = SO(t, o);
						if (d) {
							var f = d.calculateDataWindow(u).percentInverted;
							u = {
								start: f[0],
								end: f[1]
							};
						}
						l = o.calculateDataWindow(u);
					} else l = o.getWindow();
					a = [FA(t, 0, l, s), FA(t, 1, l, s)];
				}
			}
			var p = Yo(this._handleEnds.slice());
			m.call(this, 0), m.call(this, 1);
			function m(e) {
				var t = vh(n.handles[e].parent, this.group), o = bh(e === 0 ? "right" : "left", t), s = this._handleWidth / 2 + WA, c = yh([p[e] + (e === 0 ? -s : s), this._size[1] / 2], t);
				r[e].setStyle({
					x: c[0],
					y: c[1],
					verticalAlign: i === HA ? "middle" : o,
					align: i === HA ? o : "center",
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
			this._dragging = !0, mn(r.event);
			var i = this._displayables.sliderGroup.getLocalTransform(), a = yh([t, n], i, !0), o = this._updateInterval(e, a[0]), s = this.dataZoomModel.get("realtime");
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
						iD(0, a, r, 0, o.minSpan == null ? null : Wo(o.minSpan, i, r, !0), o.maxSpan == null ? null : Wo(o.maxSpan, i, r, !0)), this._range = Yo([Wo(a[0], r, i, !0), Wo(a[1], r, i, !0)]), this._updateView(), this._dispatchZoomAction(!1);
					}
				}
			}
		}, t.prototype._onBrush = function(e) {
			this._brushing && (mn(e.event), this._updateBrushRect(e.offsetX, e.offsetY));
		}, t.prototype._updateBrushRect = function(e, t) {
			var n = this._displayables, r = this.dataZoomModel, i = n.brushRect;
			i || (i = n.brushRect = new RA({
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
				animation: e ? KA : null,
				start: t[0],
				end: t[1]
			});
		}, t.prototype._findCoordRect = function() {
			var e, t = vO(this.dataZoomModel).infoList;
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
	}(jO);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/dataZoom/installDataZoomSlider.js
function YA(e) {
	e.registerComponentModel(NA), e.registerComponentView(qA), zO(e);
}
var XA = t((() => {
	PA(), JA(), VO();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/dataZoom/install.js
function ZA(e) {
	e7(jA), e7(YA);
}
var QA = t((() => {
	r7(), MA(), XA();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/visual/aria.js
function $A(e, t) {
	var n = e.getModel("aria");
	if (!n.get("enabled")) return;
	var r = nj(e).scope || (nj(e).scope = {}), i = I(ej);
	ve(i.label, e.getLocaleModel().get("aria"), !1), ve(n.option, i, !1), a(), o();
	function a() {
		if (n.getModel("decal").get("show")) {
			var t = G();
			e.eachSeries(function(e) {
				e.isColorBySeries() || (tj(e).scope = t.get(e.type) || t.set(e.type, {}));
			}), e.eachSeries(function(t) {
				if (V(t.enableAriaDecal)) {
					t.enableAriaDecal();
					return;
				}
				var n = t.getData();
				if (t.isColorBySeries()) {
					var i = t0(t.ecModel, t.name, r, e.getSeriesCount()), a = n.getVisual("decal");
					n.setVisual("decal", u(a, i));
				} else {
					var o = t.getRawData(), s = {}, c = tj(t).scope;
					n.each(function(e) {
						var t = n.getRawIndex(e);
						s[t] = e;
					});
					var l = o.count();
					o.each(function(e) {
						var r = s[e], i = o.getName(e) || e + "", a = t0(t.ecModel, i, c, l), d = n.getItemVisual(r, "decal");
						n.setItemVisual(r, "decal", u(d, a));
					});
				}
				function u(e, t) {
					var n = e ? L(L({}, t), e) : t;
					return n.dirty = !0, n;
				}
			});
		}
	}
	function o() {
		var r = t.getZr().dom;
		if (r) {
			var i = e.getLocaleModel().get("aria"), a = n.getModel("label");
			if (a.option = be(a.option, i), a.get("enabled")) {
				if (r.setAttribute("role", "img"), a.get("description")) r.setAttribute("aria-label", a.get("description"));
				else {
					var o = e.getSeriesCount(), u = a.get(["data", "maxCount"]) || 10, d = a.get(["series", "maxCount"]) || 10, f = Math.min(o, d), p;
					if (!(o < 1)) {
						var m = c();
						p = m ? s(a.get(["general", "withTitle"]), { title: m }) : a.get(["general", "withoutTitle"]);
						var h = [], g = o > 1 ? a.get([
							"series",
							"multiple",
							"prefix"
						]) : a.get([
							"series",
							"single",
							"prefix"
						]);
						p += s(g, { seriesCount: o }), e.eachSeries(function(e, t) {
							if (t < f) {
								var n = void 0, r = e.get("name") ? "withName" : "withoutName";
								n = o > 1 ? a.get([
									"series",
									"multiple",
									r
								]) : a.get([
									"series",
									"single",
									r
								]), n = s(n, {
									seriesId: e.seriesIndex,
									seriesName: e.get("name"),
									seriesType: l(e.subType)
								});
								var i = e.getData();
								if (i.count() > u) {
									var c = a.get(["data", "partialData"]);
									n += s(c, { displayCnt: u });
								} else n += a.get(["data", "allData"]);
								for (var d = a.get([
									"data",
									"separator",
									"middle"
								]), p = a.get([
									"data",
									"separator",
									"end"
								]), m = a.get(["data", "excludeDimensionId"]), g = [], _ = 0; _ < i.count(); _++) if (_ < u) {
									var v = i.getName(_), y = m ? Ee(i.getValues(_), function(e, t) {
										return xe(m, t) === -1;
									}) : i.getValues(_), b = a.get(["data", v ? "withName" : "withoutName"]);
									g.push(s(b, {
										name: v,
										value: y.join(d)
									}));
								}
								n += g.join(d) + p, h.push(n);
							}
						});
						var _ = a.getModel([
							"series",
							"multiple",
							"separator"
						]), v = _.get("middle"), y = _.get("end");
						p += h.join(v) + y, r.setAttribute("aria-label", p);
					}
				}
			}
		}
	}
	function s(e, t) {
		if (!H(e)) return e;
		var n = e;
		return R(t, function(e, t) {
			n = n.replace(RegExp("\\{\\s*" + t + "\\s*\\}", "g"), e);
		}), n;
	}
	function c() {
		var t = e.get("title");
		return t && t.length && (t = t[0]), t && t.text;
	}
	function l(t) {
		var n = e.getLocaleModel().get(["series", "typeNames"]);
		return n[t] || n.chart;
	}
}
var ej, tj, nj, rj, ij = t((() => {
	q(), Z(), c0(), ej = {
		label: { enabled: !0 },
		decal: { show: !1 }
	}, tj = nc(), nj = nc(), rj = Dc($A);
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/aria/preprocessor.js
function aj(e) {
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
var oj = t((() => {
	q();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/aria/install.js
function sj(e) {
	e.registerPreprocessor(aj), e.registerVisual(e.PRIORITY.VISUAL.ARIA, rj);
}
var cj = t((() => {
	ij(), oj();
}));
// node_modules/.pnpm/echarts@6.1.0/node_modules/echarts/lib/component/dataset/install.js
function lj(e) {
	e.registerComponentModel(uj), e.registerComponentView(dj);
}
var uj, dj, fj = t((() => {
	M(), j1(), c2(), Jd(), Cy(), uj = function(e) {
		j(t, e);
		function t() {
			var t = e !== null && e.apply(this, arguments) || this;
			return t.type = "dataset", t;
		}
		return t.prototype.init = function(t, n, r) {
			e.prototype.init.call(this, t, n, r), this._sourceManager = new Sy(this), yy(this);
		}, t.prototype.mergeOption = function(t, n) {
			e.prototype.mergeOption.call(this, t, n), yy(this);
		}, t.prototype.optionUpdated = function() {
			this._sourceManager.dirty();
		}, t.prototype.getSourceManager = function() {
			return this._sourceManager;
		}, t.type = "dataset", t.defaultOption = { seriesLayoutBy: qd }, t;
	}(A1), dj = function(e) {
		j(t, e);
		function t() {
			var t = e !== null && e.apply(this, arguments) || this;
			return t.type = "dataset", t;
		}
		return t.type = "dataset", t;
	}(s2);
})), pj = t((() => {
	RE(), mO(), M(), r7(), wE(), yD(), tg(), AD(), _C(), fO(), j1(), zT(), q(), a5(), Z(), I7(), fo(), X(), r5(), D1(), $5(), G5(), E5(), yg(), Pg(), zd(), c2(), C8(), j7(), jC(), PC(), IT(), F1(), Bg(), px(), qT(), sx(), Zn(), Xa(), Qd(), Pt(), Mo(), sd(), Pp(), _d(), Lp(), ym(), fm(), hm(), jp(), Nm(), Fm(), nd(), Fi(), Pu(), Fs(), Uw(), o2(), Z1(), Gy(), Q4(), d1(), Jd(), rD(), sp(), q3(), Bl(), OE(), FS(), E2(), sD(), Zc(), zt(), UE(), jb(), KE(), t1(), t_(), kn(), F8(), lx(), pd(), ca(), oh(), AO(), MO(), VO(), UO(), Id(), ce(), Db(), hn(), CC(), e0(), Dk(), jk(), l8(), zv(), j9(), Yv(), pA(), dA(), $k(), QA(), MA(), XA(), cj(), fj();
})), mj = t((() => {
	pj();
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/canvas/Layer.js
function hj(e, t, n) {
	var r = me.createCanvas(), i = t.getWidth(), a = t.getHeight(), o = r.style;
	return o && (o.position = "absolute", o.left = "0", o.top = "0", o.width = i + "px", o.height = a + "px", r.setAttribute("data-zr-dom-id", e)), r.width = i * n, r.height = a * n, r;
}
function gj(e) {
	return !e.__cursors.get(0);
}
function _j(e) {
	var t = e.__cursors.get(0);
	return {
		startIdx: t ? t.startIdx : 0,
		endIdx: t ? t.endIdx : 0
	};
}
var vj, yj = t((() => {
	M(), q(), Ra(), Km(), zt(), L3(), Zn(), xr(), he(), vj = function(e) {
		j(t, e);
		function t(t, n, r) {
			var i = e.call(this) || this;
			i.motionBlur = !1, i.lastFrameAlpha = .7, i.dpr = 1, i.virtual = !1, i.config = {}, i.zlevel = 0, i.zlevel2 = 0, i.maxRepaintRectCount = 5, i.__dirty = !0, i.__firstTimePaint = !0, i.__prevIdx = {
				startIdx: 0,
				endIdx: 0
			};
			var a;
			r = r || Na, typeof t == "string" ? a = hj(t, n, r) : U(t) && (a = t, t = a.id), i.id = t, i.dom = a;
			var o = a.style;
			return o && (Xe(a), a.onselectstart = function() {
				return !1;
			}, o.padding = "0", o.margin = "0", o.borderWidth = "0"), i.painter = n, i.dpr = r, i;
		}
		return t.prototype.afterBrush = function() {
			this.__prevIdx = _j(this);
		}, t.prototype.initContext = function() {
			this.ctx = this.dom.getContext("2d"), this.ctx.dpr = this.dpr;
		}, t.prototype.setUnpainted = function() {
			this.__firstTimePaint = !0;
		}, t.prototype.createBackBuffer = function() {
			var e = this.dpr;
			this.domBack = hj("back-" + this.id, this.painter, e), this.ctxBack = this.domBack.getContext("2d"), e !== 1 && this.ctxBack.scale(e, e);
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
			for (var l = _j(this), u = l.startIdx; u < l.endIdx; ++u) {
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
					Ie(t) ? (o = (t.global || t.__width === r && t.__height === a) && t.__canvasGradient || n3(i, t, {
						x: 0,
						y: 0,
						width: r,
						height: a
					}), t.__canvasGradient = o, t.__width = r, t.__height = a) : Le(t) && (t.scaleX = t.scaleX || l, t.scaleY = t.scaleY || l, o = m3(i, t, { dirty: function() {
						u.setUnpainted(), u.painter.refresh();
					} })), i.save(), i.fillStyle = o || t, i.fillRect(e, n, r, a), i.restore();
				}
				s && (i.save(), i.globalAlpha = c, i.drawImage(d, e, n, r, a), i.restore());
			}
			!n || s ? f(0, 0, a, o) : n.length && R(n, function(e) {
				f(e.x * l, e.y * l, e.width * l, e.height * l);
			});
		}, t;
	}(Rt);
}));
// node_modules/.pnpm/zrender@6.1.0/node_modules/zrender/lib/canvas/Painter.js
function bj(e) {
	return e ? e.__builtin__ ? !0 : typeof e.resize == "function" && typeof e.refresh == "function" : !1;
}
function xj(e, t) {
	var n = document.createElement("div");
	return n.style.cssText = [
		"position:relative",
		"width:" + e + "px",
		"height:" + t + "px",
		"padding:0",
		"margin:0",
		"border-width:0"
	].join(";") + ";", n;
}
function Sj(e, t, n, r) {
	var i = new vj(e, t, t.dpr);
	return i.zlevel = n, i.zlevel2 = r, i.__builtin__ = !0, Cj(i), i;
}
function Cj(e) {
	e.__cursorStack = [], e.__cursors = G();
}
function wj(e) {
	return e.startIdx = e.drawIdx = e.endIdx = e.endIdxNew = 0, e.used = !1, e.first = e.last = NaN, e.notClearIdx = -1, e;
}
function Tj(e, t) {
	var n = e.__cursors, r = +t;
	return n.get(r) || (e.__cursorStack.push(r), n.set(r, wj({ key: r })));
}
function Ej(e, t) {
	for (var n = e.__cursorStack, r = 0; r < n.length; r++) t(e.__cursors.get(n[r]));
}
function Dj(e, t) {
	var n = e.layers;
	return n[t] || (n[t] = [
		,
		,
		,
	]);
}
function Oj(e, t, n) {
	for (var r = e.layerStack, i = 0; i < r.length; i++) {
		var a = r[i].zl, o = r[i].zl2, s = e.layers[a][o];
		n && (n & Pj && !s.__builtin__ || n & Fj && s.__builtin__ || n & Ij && s === e.hoverlayer) || t(s, a, o, i);
	}
}
var kj, Aj, jj, Mj, Nj, Pj, Fj, Ij, Lj, Rj, zj = t((() => {
	Ra(), q(), yj(), Or(), ce(), Km(), L3(), xr(), he(), kj = 1e5, Aj = 314159, jj = void 0, Mj = 1, Nj = 2, Pj = 1, Fj = 2, Ij = 4, Lj = Pj | Ij, Rj = function() {
		function e(e, t, n, r) {
			this.type = "canvas", this._prevDisplayList = [], this._layerConfig = {}, this._needsManuallyCompositing = !1, this.type = "canvas", this._i = {
				layerStack: [],
				layers: []
			};
			var i = !e.nodeName || e.nodeName.toUpperCase() === "CANVAS";
			if (this._opts = n = L({}, n || {}), this.dpr = n.devicePixelRatio || Na, this._singleCanvas = i, this.root = e, e.style && (Xe(e), e.innerHTML = ""), this.storage = t, this._prevDisplayList = [], i) {
				var a = e, o = a.width, s = a.height;
				n.width != null && (o = n.width), n.height != null && (s = n.height), this.dpr = n.devicePixelRatio || 1, a.width = o * this.dpr, a.height = s * this.dpr, this._width = o, this._height = s;
				var c = Sj(a, this, Aj, 0);
				c.initContext(), this._insertLayer(c, Aj, 0, !0), this._domRoot = e;
			} else {
				this._width = a3(e, 0, n), this._height = a3(e, 1, n);
				var l = this._domRoot = xj(this._width, this._height);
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
			if (r && (this._hoverLayerDirty = Nj), !n) return r && this._paintHoverList(this.storage.getDisplayList(!1)), this;
			var i = this.storage.getDisplayList(!0);
			this._updateLayerStatus(i, t.paintAll), this._redrawId = Math.random();
			var a = this._prevDisplayList;
			this._paintList(i, a, this._redrawId);
			var o = this._backgroundColor;
			return Oj(this._i, function(e, t, n, r) {
				e.refresh && e.refresh(r === 0 ? o : null);
			}, Fj), this._opts.useDirtyRect && (this._prevDisplayList = i.slice()), this;
		}, e.prototype._paintHoverList = function(e) {
			var t = this._i.hoverlayer, n = this._hoverLayerDirty;
			if (this._hoverLayerDirty = jj, n !== jj && (!t && n === Nj && (t = this._i.hoverlayer = this._ensureLayer(kj)), t)) {
				t.clear();
				for (var r = {
					inHover: !0,
					viewWidth: this._width,
					viewHeight: this._height,
					beforeBrushParam: {}
				}, i, a = 0, o = e.length; a < o; a++) {
					var s = e[a];
					if (s.__inHover) {
						i || (i = t.ctx, i.save());
						var c = s.__hoverStyle, l = void 0;
						c && (l = s.style, s.style = c), D3(i, s, r), c && (s.style = l);
					}
				}
				i && (O3(i, r), i.restore());
			}
		}, e.prototype.getHoverLayer = function() {
			return this._ensureLayer(kj);
		}, e.prototype.paintOne = function(e, t) {
			E3(e, t);
		}, e.prototype._paintList = function(e, t, n) {
			if (this._redrawId === n) {
				var r = this._doPaintList(e, t);
				if (this._needsManuallyCompositing && this._compositeManually(), r) Oj(this._i, function(e) {
					e.afterBrush && e.afterBrush();
				}, Lj), this._paintHoverList(e);
				else {
					var i = this;
					Dr(function() {
						i._paintList(e, t, n);
					});
				}
			}
		}, e.prototype._compositeManually = function() {
			var e = this._ensureLayer(Aj).ctx, t = this._domRoot.width, n = this._domRoot.height;
			e.clearRect(0, 0, t, n), Oj(this._i, function(r) {
				r.virtual && e.drawImage(r.dom, 0, 0, t, n);
			}, Pj);
		}, e.prototype._doPaintList = function(e, t) {
			var n = this, r = !0;
			return Oj(this._i, function(i) {
				var a = !1;
				if (Ej(i, function(e) {
					(e.drawIdx < e.endIdx || e.notClearIdx >= 0) && (a = !0);
				}), a || i.__dirty) {
					var o = n._opts.useDirtyRect && !gj(i) ? i.createRepaintRects(e, t, n._width, n._height) : null, s = n._i.layerStack[0], c = !0;
					if (i.__dirty) {
						c = !1, i.__dirty = !1;
						var l = i.zlevel === s.zl && i.zlevel2 === s.zl2 ? n._backgroundColor : null;
						i.clear(!1, l, o);
					}
					Ej(i, function(t) {
						var a = n._paintPerCursor(i, t, e, o, c);
						r = r && a;
					});
				}
			}, Lj), N.wxa && Oj(this._i, function(e) {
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
			}, o = e.ctx, s = gj(e), c = s && me.getTime(), l = t.drawIdx, u = t.notClearIdx, d = u >= 0 ? Math.min(u, l) : l; d < t.endIdx; d++) {
				var f = n[d];
				if (!(d < l && !f.notClear)) {
					if (f.__inHover && (this._hoverLayerDirty = Nj), r != null) {
						var p = f.getPaintRect();
						p && p.intersect(r) && (D3(o, f, a), f.setPrevPaintRect(p));
					} else D3(o, f, a);
					if (s && me.getTime() - c > 15) {
						d++;
						break;
					}
				}
			}
			O3(o, a), t.drawIdx = Math.max(d, l);
		}, e.prototype.getLayer = function(e, t) {
			return this._ensureLayer(e, 0, t);
		}, e.prototype._ensureLayer = function(e, t, n) {
			t = t || 0;
			var r = this._singleCanvas;
			r && !this._needsManuallyCompositing && (e = Aj, t = 0);
			var i = Dj(this._i, e)[t];
			return i || (i = Sj("zr_" + e + "." + t, this, e, t), this._layerConfig[e] && ve(i, this._layerConfig[e], !0), (n || r && e !== Aj) && (i.virtual = !0), this._insertLayer(i, e, t, !1), i.initContext()), i;
		}, e.prototype.insertLayer = function(e, t) {
			this._insertLayer(t, e, 0, !1);
		}, e.prototype._insertLayer = function(e, t, n, r) {
			var i = this._i, a = i.layers, o = i.layerStack, s = this._domRoot, c = null;
			if (!(a[t] && a[t][n]) && bj(e)) {
				for (var l = o.length, u = 0; u < l && (o[u].zl < t || o[u].zl === t && o[u].zl2 < n);) u++;
				if (u > 0 && (c = Dj(i, o[u - 1].zl)[o[u - 1].zl2]), o.splice(u, 0, {
					zl: t,
					zl2: n
				}), Dj(i, t)[n] = e, !r && !e.virtual) {
					if (c) {
						var d = c.dom;
						d.nextSibling ? s.insertBefore(e.dom, d.nextSibling) : s.appendChild(e.dom);
					} else s.firstChild ? s.insertBefore(e.dom, s.firstChild) : s.appendChild(e.dom);
				}
				e.painter || (e.painter = this);
			}
		}, e.prototype.eachLayer = function(e, t) {
			return Oj(this._i, function(n, r) {
				e.call(t, n, r);
			});
		}, e.prototype.eachBuiltinLayer = function(e, t) {
			return Oj(this._i, function(n, r) {
				e.call(t, n, r);
			}, Pj);
		}, e.prototype.eachOtherLayer = function(e, t) {
			return Oj(this._i, function(n, r) {
				e.call(t, n, r);
			}, Fj);
		}, e.prototype.getLayers = function() {
			var e = {};
			return Oj(this._i, function(t, n, r) {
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
			Oj(n._i, function(e) {
				e.__dirty = !1, Ej(e, function(e) {
					e.used = !1, e.endIdxNew = 0, e.notClearIdx = -1;
				});
			}, Lj);
			for (var a, o = null, s = null, c = !1, l = 0, u = e.length; l < u; l++) {
				var i = e[l], d = i.zlevel, f = i.incremental, p = void 0;
				if (a !== d && (a = d, c = !1), f ? (c = !0, p = 1) : p = c ? 2 : 0, (!o || d !== o.zlevel || p !== o.zlevel2) && (o = n._ensureLayer(d, p), s = null, !o.__builtin__)) _e("ZLevel " + d + " has been used by unknown layer " + o.id);
				else {
					if ((!s || f !== s.key) && (s = Tj(o, f), !s.used)) {
						if (s.used = !0, !t && s.first === i.id) {
							var m = l - s.startIdx;
							s.startIdx = l, s.drawIdx += m, s.endIdx += m;
						} else o.__dirty = !0, s.first = i.id, s.startIdx = s.drawIdx = l, s.endIdx = l + 1;
					}
					s.endIdxNew = l + 1, i.__dirty & 1 && !i.__inHover && ((!f || !i.notClear && l < s.drawIdx) && (o.__dirty = !0), f && i.notClear && s.notClearIdx < 0 && (s.notClearIdx = l));
				}
			}
			Oj(n._i, function(t) {
				for (var r = t.__cursorStack, i = t.__cursors, a = r.length - 1; a >= 0; a--) {
					var o = i.get(r[a]);
					if (!o.used) t.__dirty = !0, i.removeKey(r[a]), r.splice(a, 1);
					else {
						var s = o.endIdxNew;
						(gj(t) ? s < o.drawIdx : s !== o.endIdx || !s || e[s - 1].id !== o.last) && (t.__dirty = !0), o.endIdx = o.endIdxNew, o.last = s ? e[s - 1].id : NaN;
					}
				}
				t.__dirty && (Ej(t, function(e) {
					e.drawIdx = e.startIdx;
				}), n._hoverLayerDirty === jj && (n._hoverLayerDirty = Mj));
			}, Lj);
		}, e.prototype.clear = function() {
			return Oj(this._i, function(e) {
				e.clear(), Cj(e);
			}, Pj), this;
		}, e.prototype.setBackgroundColor = function(e) {
			this._backgroundColor = e, Oj(this._i, function(e) {
				e.setUnpainted();
			});
		}, e.prototype.configLayer = function(e, t) {
			if (t) {
				var n = this._layerConfig;
				n[e] ? ve(n[e], t, !0) : n[e] = t, Oj(this._i, function(e, t) {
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
				e != null && (r.width = e), t != null && (r.height = t), e = a3(i, 0, r), t = a3(i, 1, r), n.style.display = "", (this._width !== e || t !== this._height) && (n.style.width = e + "px", n.style.height = t + "px", Oj(this._i, function(n) {
					n.resize(e, t);
				}), this.refresh({ paintAll: !0 })), this._width = e, this._height = t;
			} else {
				if (e == null || t == null) return;
				this._width = e, this._height = t, this._ensureLayer(Aj).resize(e, t);
			}
			return this;
		}, e.prototype.clearLayer = function(e) {
			R(this._i.layers[e], function(e) {
				e && !e.__builtin__ && e.clear();
			});
		}, e.prototype.dispose = function() {
			this.root.innerHTML = "", this.root = this.storage = this._domRoot = this._i = null;
		}, e.prototype.getRenderedCanvas = function(e) {
			if (e = e || {}, this._singleCanvas && !this._compositeManually) return this._i.layers[Aj][0].dom;
			var t = new vj("image", this, e.pixelRatio || this.dpr);
			t.initContext(), t.clear(!1, e.backgroundColor || this._backgroundColor);
			var n = t.ctx;
			if (e.pixelRatio <= this.dpr) {
				this.refresh();
				var r = t.dom.width, i = t.dom.height;
				Oj(this._i, function(e) {
					e.__builtin__ ? n.drawImage(e.dom, 0, 0, r, i) : e.renderToCanvas && (n.save(), e.renderToCanvas(n), n.restore());
				});
			} else {
				for (var a = {
					inHover: !1,
					viewWidth: this._width,
					viewHeight: this._height,
					beforeBrushParam: {}
				}, o = this.storage.getDisplayList(!0), s = 0, c = o.length; s < c; s++) D3(n, o[s], a);
				O3(n, a);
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
function Bj(e) {
	e.registerPainter("canvas", Rj);
}
var Vj = t((() => {
	zj();
})), Hj = t((() => {
	Ri(), $u(), sd(), fo(), nd(), c3(), q(), tn(), sl(), Xa(), xu(), km(), ai(), Id(), he(), Fi(), Ho(), Vj();
})), Uj = t((() => {
	Hj();
})), Wj = /* @__PURE__ */ n({
	init: () => e6,
	registerTheme: () => n6
}), Gj = t((() => {
	_9(), lD(), mj(), Uj(), e7([
		Rw,
		kS,
		gT,
		zE,
		pO,
		Ek,
		fA,
		lj,
		Ok,
		ZA,
		sj,
		Bj
	]);
})), Kj = /* @__PURE__ */ new Map(), qj;
function Jj() {
	return qj || (qj = (async () => {
		let e = await Promise.resolve().then(() => (Gj(), Wj));
		for (let [t, n] of Kj) e.registerTheme(t, n);
		return e;
	})(), qj.catch(() => {
		qj = void 0;
	})), qj;
}
function Yj(e, t) {
	Kj.set(e, t);
}
function Xj(e) {
	return Kj.get(e);
}
var Zj = ["click"];
function Qj(e, t, n) {
	return c(e, t, n, 300) ?? "300px";
}
var $j = /^[a-zA-Z][a-zA-Z0-9_-]*$/;
function eM(e, t, n) {
	let r = n === void 0 ? Zj : e.expr.value(n, t);
	if (!Array.isArray(r)) return [...Zj];
	let i = [];
	for (let e of r) {
		if (typeof e != "string") continue;
		let t = e.trim();
		t !== "" && $j.test(t) && !i.includes(t) && i.push(t);
	}
	return i;
}
function tM(e) {
	if (typeof e != "function") {
		if (Array.isArray(e)) return e.map((e) => tM(e) ?? null);
		if (typeof e == "object" && e) {
			let t = {};
			for (let [n, r] of Object.entries(e)) {
				let e = tM(r);
				e !== void 0 && (t[n] = e);
			}
			return t;
		}
		return e;
	}
}
function nM(e, t, n) {
	if (n == null) return;
	let r = tM(e.expr.value(n, t));
	if (r && typeof r == "object" && !Array.isArray(r)) return r;
}
function rM(e) {
	if (!e) return !0;
	let t = e.dataset;
	return t == null || (Array.isArray(t) ? t : [t]).every((e) => typeof e != "object" || !e || e.source !== void 0);
}
// packages/packs/echarts/src/payload.ts
var iM = [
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
function aM(e) {
	if (!e || typeof e != "object") return {};
	let t = e, n = {};
	for (let e of iM) e in t && (n[e] = t[e]);
	return n;
}
// packages/packs/echarts/src/theme.ts
function oM(e) {
	let t = e ?? null;
	for (; t;) {
		if (t.classList?.contains("v-theme--dark")) return !0;
		t = t.parentElement;
	}
	return !1;
}
function sM(e) {
	let t = e ?? null;
	for (; t;) {
		let e = s(cM(t).backgroundColor);
		if (e && e !== "transparent" && !e.startsWith("rgba(0, 0, 0, 0")) return e;
		t = t.parentElement;
	}
}
function cM(e) {
	return typeof getComputedStyle == "function" ? getComputedStyle(e) : e.style;
}
function lM(e, t, n, r) {
	return s(e?.getPropertyValue(n)) ?? s(t[r]);
}
function uM(e, t, n) {
	let r = e ? cM(e) : void 0, i = s(n?.background) ?? sM(e) ?? lM(r, t, "--v-theme-background", "--bud-background"), a = oM(e) || i !== void 0 && (u(i) ?? 1) < .5, o = a ? "#e5e7eb" : "#111827", c = s(n?.text) ?? lM(r, t, "--v-theme-on-surface", "--bud-on-surface") ?? (r && s(r.color)) ?? o, l = lM(r, t, "--v-theme-surface", "--bud-surface") ?? i ?? (a ? "#1e1e1e" : "#ffffff"), d = s(n?.primary) ?? lM(r, t, "--v-theme-primary", "--bud-primary") ?? "#3b82f6", f = lM(r, t, "--v-theme-secondary", "--bud-secondary") ?? "#8b5cf6", p = lM(r, t, "--v-theme-success", "--bud-success") ?? "#16a34a", m = lM(r, t, "--v-theme-warning", "--bud-warning") ?? "#f59e0b", h = lM(r, t, "--v-theme-error", "--bud-error") ?? "#ef4444", g = lM(r, t, "--v-theme-info", "--bud-info") ?? "#0ea5e9", _ = Array.isArray(n?.palette) && n.palette.length > 0 ? n.palette.map((e) => String(e)) : [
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
function dM(e) {
	return [
		e.dark ? "dark" : "light",
		e.primary,
		e.secondary,
		e.text,
		e.background,
		e.surface,
		e.palette.join(",")
	].join("|");
}
function fM(e) {
	let t = 5381;
	for (let n = 0; n < e.length; n += 1) t = (t << 5) + t + e.charCodeAt(n) | 0;
	return Math.abs(t).toString(36);
}
function pM(e) {
	let t = {
		axisLine: { lineStyle: { color: e.outline } },
		axisTick: { lineStyle: { color: e.outline } },
		axisLabel: { color: e.text },
		nameTextStyle: { color: e.muted },
		splitLine: { lineStyle: { color: e.grid } },
		splitArea: { areaStyle: { color: ["transparent", e.grid] } }
	};
	return {
		color: e.palette,
		backgroundColor: "transparent",
		textStyle: { color: e.text },
		title: {
			textStyle: { color: e.text },
			subtextStyle: { color: e.muted }
		},
		legend: {
			textStyle: { color: e.text },
			inactiveColor: e.muted
		},
		tooltip: {
			backgroundColor: e.surface,
			borderColor: e.outline,
			textStyle: { color: e.text }
		},
		categoryAxis: t,
		valueAxis: t,
		logAxis: t,
		timeAxis: t
	};
}
// packages/packs/echarts/src/Chart.vue?vue&type=script&setup=true&lang.ts
var mM = ["aria-label", "aria-describedby"], hM = {
	key: 0,
	class: "bud-chart-empty"
}, gM = [l({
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
					ve = !0, Se();
				}
			}), c = b(), l = b(!1), u = /* @__PURE__ */ new Set(), d = w(() => {
				let e = t.schema.emptyWhen;
				return e !== void 0 && o(n, r, e, {
					attribute: "emptyWhen",
					path: t.node.path,
					fallback: !0
				});
			}), _ = w(() => Qj(n, r, t.schema.height)), v = w(() => eM(n, r, t.schema.events)), k = w(() => nM(n, r, t.schema.option)), j = w(() => a(n, r, t.schema.replaceOption)), ae = w(() => n.expr.value(t.schema.theme ?? "auto", r)), M = w(() => f(n, r, t.schema.emptyText) || n.t("common.empty")), oe = w(() => {
				let e = n.t("chart.renderFailed");
				return e === "chart.renderFailed" ? "图表暂时无法渲染" : e;
			}), se = w(() => typeof t.schema.ariaDescribedBy == "string" ? t.schema.ariaDescribedBy : void 0);
			function N(e) {
				let t = e?.title, n = Array.isArray(t) ? t[0] : t;
				if (n && typeof n == "object" && typeof n.text == "string") return n.text;
			}
			let ce = w(() => {
				let e = f(n, r, t.schema.ariaLabel);
				if (e) return e;
				let i = N(k.value);
				if (i) return i;
				let a = n.t("chart.label");
				return a === "chart.label" ? "图表" : a;
			}), le, P, ue = [], F, de, fe, pe = 0, me = 0, he = 0, ge = "", _e = !1, I = !1, ve = !1;
			function L() {
				let e = ae.value;
				return e && typeof e == "object" && !Array.isArray(e) ? e : void 0;
			}
			function ye(e) {
				let t = ae.value;
				if (t === "none") return {
					name: void 0,
					signature: "none"
				};
				if (typeof t == "string" && t !== "auto") {
					if (Xj(t)) return {
						name: t,
						signature: `name:${t}`
					};
					I || (I = !0, n.report(/* @__PURE__ */ Error(`未注册的 ECharts 主题：${t}`), {
						path: i.path,
						type: "chart"
					}));
				}
				let r = uM(c.value, n.theme, L()), a = dM(r), o = `bud-chart-${fM(a)}`;
				return u.has(o) || (e.registerTheme(o, pM(r)), u.add(o)), {
					name: o,
					signature: a
				};
			}
			function be(e) {
				for (let t of ue) e.off(t);
				ue = v.value;
				for (let t of ue) e.on(t, (e) => {
					i.event.emit(t, aM(e));
				});
			}
			function xe(e) {
				let t = k.value;
				t && rM(t) ? e.setOption(t, {
					notMerge: j.value,
					lazyUpdate: !0
				}) : e.clear();
			}
			function Se() {
				P && (s.loading.value && !ve ? P.showLoading("default", {
					text: "",
					maskColor: "transparent"
				}) : P.hideLoading());
			}
			async function Ce() {
				let e = c.value;
				if (!e || d.value || l.value || P || e.clientWidth <= 0 || e.clientHeight <= 0) return;
				let t = ++he;
				try {
					let e = await Jj();
					if (t !== he || !c.value || d.value) return;
					le = e;
					let n = ye(e);
					ge = n.signature, P = e.init(c.value, n.name, { renderer: "canvas" }), be(P), xe(P), Se(), _e || (_e = !0, i.event.emit("ready", {}));
				} catch (e) {
					if (t !== he) return;
					l.value = !0, n.report(e, {
						path: i.path,
						type: "chart"
					});
				}
			}
			function we() {
				if (P) {
					for (let e of ue) P.off(e);
					P.dispose();
				}
				P = void 0, ue = [];
			}
			function R() {
				P && (typeof requestAnimationFrame == "function" ? (cancelAnimationFrame(me), me = requestAnimationFrame(() => {
					P && xe(P);
				})) : xe(P));
			}
			function z() {
				P ? typeof requestAnimationFrame == "function" ? (cancelAnimationFrame(pe), pe = requestAnimationFrame(() => P?.resize())) : P.resize() : Ce();
			}
			function Te() {
				if (!P || !le || !c.value) return;
				let e = ye(le);
				if (e.signature === ge) return;
				let t = c.value;
				we(), ge = e.signature, P = le.init(t, e.name, { renderer: "canvas" }), be(P), xe(P), Se();
			}
			function Ee() {
				if (typeof MutationObserver > "u" || !c.value) return;
				de = new MutationObserver(() => Te());
				let e = c.value;
				for (; e;) de.observe(e, {
					attributes: !0,
					attributeFilter: ["class", "style"]
				}), e = e.parentElement;
			}
			A(() => {
				let e = c.value;
				e && typeof ResizeObserver < "u" ? (F = new ResizeObserver(z), F.observe(e)) : typeof window < "u" && window.addEventListener("resize", z), Ee(), fe = n.onThemeChange?.(() => Te()), Ce();
			}), re(() => s.loading.value, Se), re(k, R), re(j, R), re(v, () => {
				P && be(P);
			}), re(d, (e) => {
				e ? we() : Ce();
			}), re(ae, Te, { deep: !0 }), re(() => n.theme, Te, { deep: !0 });
			let De = [
				i.exposeCommand("reload", (e) => s.reload(e)),
				i.exposeCommand("dispatchAction", (e) => (P?.dispatchAction(e), !0)),
				i.exposeCommand("getDataURL", (e) => P?.getDataURL(e) ?? "")
			];
			return ee(() => {
				he += 1;
				for (let e of De) e();
				cancelAnimationFrame(pe), cancelAnimationFrame(me), F?.disconnect(), de?.disconnect(), fe?.(), typeof window < "u" && window.removeEventListener("resize", z), we();
			}), (e, t) => (te(), E("div", {
				class: "bud-chart",
				style: x({ height: _.value })
			}, [ie(D("div", {
				ref_key: "host",
				ref: c,
				class: "bud-chart-canvas",
				role: "img",
				"aria-label": ce.value,
				"aria-describedby": se.value
			}, null, 8, mM), [[y, !d.value && !l.value]]), d.value || l.value ? (te(), E("div", hM, [d.value && !l.value ? ne(e.$slots, "empty", {}, () => [O(S(M.value), 1)], !0, 0) : (te(), E(C, { key: 1 }, [O(S(l.value ? oe.value : M.value), 1)], 64))])) : T("", !0)], 4));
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
export { Jj as loadECharts, Yj as registerChartTheme, gM as renderers, d as runtimeId };

;(function(){if(typeof document==='undefined')return;var id='budding-pack-echarts';if(document.querySelector('style[data-budding-pack="'+id+'"]'))return;var style=document.createElement('style');style.dataset.buddingPack=id;style.textContent=".bud-chart[data-v-9ba9b861]{width:100%;position:relative}.bud-chart-canvas[data-v-9ba9b861]{width:100%;height:100%}.bud-chart-empty[data-v-9ba9b861]{width:100%;height:100%;color:rgba(var(--v-theme-on-surface,17, 24, 39), .6);background:rgba(var(--v-theme-on-surface,17, 24, 39), .03);border:1px dashed rgba(var(--v-theme-on-surface,17, 24, 39), .18);border-radius:8px;justify-content:center;align-items:center;font-size:14px;display:flex}\n/*$vite$:1*/";document.head.appendChild(style)})();
