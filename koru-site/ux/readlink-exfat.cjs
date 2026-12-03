// exFAT: fs.readlink num arquivo comum devolve EISDIR em vez de EINVAL.
const fs = require("fs")
const conv = (e) => { if (e && e.code === "EISDIR") { e.code = "EINVAL"; e.errno = -4071 } return e }
const orig = fs.readlink, origS = fs.readlinkSync, origP = fs.promises.readlink
fs.readlink = function (p, o, cb) { if (typeof o === "function") { cb = o; o = undefined } return orig.call(fs, p, o, (e, r) => cb(conv(e), r)) }
fs.readlinkSync = function (...a) { try { return origS.apply(fs, a) } catch (e) { throw conv(e) } }
fs.promises.readlink = async function (...a) { try { return await origP.apply(fs.promises, a) } catch (e) { throw conv(e) } }
