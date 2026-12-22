/* ROCKET.VERSO — IA Local (WebLLM) sob demanda para #/ia-coletiva.
   O @mlc-ai/web-llm só é baixado (import dinâmico de https://esm.run/@mlc-ai/web-llm)
   quando o usuário clica em "Carregar IA Local". Nada é enviado para servidores de IA:
   o modelo roda no próprio navegador via WebGPU. */
(function(){
"use strict";
var WEBLLM_URL = "https://esm.run/@mlc-ai/web-llm";
var MODELS = [
  { id: "SmolLM2-360M-Instruct-q4f16_1-MLC", label: "SmolLM2 360M", size: "~250 MB", pt: "ultraleve (padrão)", en: "ultra-light (default)" },
  { id: "Llama-3.2-1B-Instruct-q4f16_1-MLC", label: "Llama 3.2 1B", size: "~700 MB", pt: "mais capaz", en: "more capable" }
];
var st = { webgpu: null, status: "idle", progress: 0, text: "", model: MODELS[0].id, error: "" };
var engine = null, loading = null, listeners = [];

function emit(){ listeners.forEach(function(cb){ try { cb(snapshot()); } catch(e){} }); }
function snapshot(){ return { webgpu: st.webgpu, status: st.status, progress: st.progress, text: st.text, model: st.model, error: st.error, ready: st.status === "ready" }; }

function detectWebGPU(){
  if(st.webgpu !== null) return Promise.resolve(st.webgpu);
  if(typeof navigator === "undefined" || !("gpu" in navigator) || !navigator.gpu){ st.webgpu = false; emit(); return Promise.resolve(false); }
  return Promise.resolve().then(function(){ return navigator.gpu.requestAdapter(); })
    .then(function(ad){ st.webgpu = !!ad; emit(); return st.webgpu; })
    .catch(function(){ st.webgpu = false; emit(); return false; });
}

function load(modelId, onProgress){
  if(loading) return loading;
  modelId = modelId || st.model;
  if(engine && st.model === modelId && st.status === "ready") return Promise.resolve(engine);
  loading = detectWebGPU().then(function(ok){
    if(!ok){ st.status = "unsupported"; st.error = "webgpu-unavailable"; emit(); throw new Error("webgpu-unavailable"); }
    st.status = "loading"; st.progress = 0; st.text = ""; st.error = ""; emit();
    var prev = engine; engine = null;
    return (prev && prev.unload ? Promise.resolve(prev.unload()).catch(function(){}) : Promise.resolve())
      .then(function(){ return import(WEBLLM_URL); })
      .then(function(webllm){
        var create = webllm.CreateMLCEngine || (webllm.default && webllm.default.CreateMLCEngine);
        if(typeof create !== "function") throw new Error("webllm-api-missing");
        return create(modelId, { initProgressCallback: function(p){
          st.progress = Math.max(0, Math.min(1, Number(p && p.progress) || 0));
          st.text = String((p && p.text) || "");
          if(onProgress) try { onProgress(st.progress, st.text); } catch(e){}
          emit();
        } });
      })
      .then(function(eng){ engine = eng; st.model = modelId; st.status = "ready"; st.progress = 1; emit(); return eng; })
      .catch(function(err){
        /* GPUs sem shader-f16: tenta a variante q4f32 do mesmo modelo */
        var msg = String((err && err.message) || err);
        if(/f16/i.test(msg) && /q4f16_1/.test(modelId)){
          var alt = modelId.replace("q4f16_1", "q4f32_1");
          st.text = ""; emit();
          return import(WEBLLM_URL).then(function(webllm){
            var create = webllm.CreateMLCEngine || (webllm.default && webllm.default.CreateMLCEngine);
            return create(alt, { initProgressCallback: function(p){ st.progress = Math.max(0, Math.min(1, Number(p && p.progress) || 0)); st.text = String((p && p.text) || ""); if(onProgress) try { onProgress(st.progress, st.text); } catch(e){} emit(); } });
          }).then(function(eng){ engine = eng; st.model = alt; st.status = "ready"; st.progress = 1; emit(); return eng; });
        }
        throw err;
      });
  }).catch(function(err){
    if(st.status !== "unsupported"){ st.status = "error"; st.error = String((err && err.message) || err); emit(); }
    throw err;
  }).then(function(v){ loading = null; return v; }, function(e){ loading = null; throw e; });
  return loading;
}

function unload(){
  var e = engine; engine = null;
  st.status = st.webgpu === false ? "unsupported" : "idle"; st.progress = 0; st.text = "";
  emit();
  return e && e.unload ? Promise.resolve(e.unload()).catch(function(){}) : Promise.resolve();
}

function chat(messages, opts){
  if(!engine || st.status !== "ready") return Promise.reject(new Error("model-not-loaded"));
  opts = opts || {};
  return engine.chat.completions.create({
    messages: messages, temperature: opts.temperature == null ? 0.4 : opts.temperature,
    max_tokens: opts.max_tokens || 320, stream: false
  }).then(function(res){
    var c = res && res.choices && res.choices[0] && res.choices[0].message;
    return String((c && c.content) || "").trim();
  });
}

window.RVLLM = {
  WEBLLM_URL: WEBLLM_URL, MODELS: MODELS,
  detectWebGPU: detectWebGPU, load: load, unload: unload, chat: chat,
  isReady: function(){ return st.status === "ready" && !!engine; },
  getState: snapshot,
  setModel: function(id){ if(MODELS.some(function(m){ return m.id === id; })) st.model = id; return st.model; },
  onChange: function(cb){ if(typeof cb === "function") listeners.push(cb); }
};
detectWebGPU();
})();
