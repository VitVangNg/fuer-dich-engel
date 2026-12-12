"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const apiRoot = "https://api.github.com/repos/VitVangNg/fuer-dich-engel-private";
  let token = "", albums = {}, busy = false, previews = [];
  const allowed = new Set(["jpg","jpeg","png","webp","heic","heif","avif","zip"]);
  const MiB = 1024 * 1024;
  function status(message, kind = "") {
    $("status").textContent = message;
    $("status").dataset.kind = kind;
  }
  async function api(path, method = "GET", data) {
    if (!token || (path !== "" && !path.startsWith("/"))) throw new Error("Nicht verbunden.");
    const response = await fetch(apiRoot + path, {
      method, redirect: "error", cache: "no-store", credentials: "omit",
      headers: {"Authorization": "Bearer " + token, "Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "Content-Type": "application/json"},
      ...(data === undefined ? {} : {body: JSON.stringify(data)})
    });
    if (!response.ok) {
      if (response.status === 401) throw new Error("Token ungültig oder abgelaufen.");
      if (response.status === 403 || response.status === 404) throw new Error("Kein Zugriff auf den privaten Fotoordner oder GitHub-Limit erreicht (" + response.status + ").");
      if (response.status === 409 || response.status === 422) throw new Error("GitHub hat die Änderung abgelehnt (" + response.status + "). Bei parallelen Uploads bitte erneut versuchen.");
      throw new Error("GitHub-Anfrage fehlgeschlagen (" + response.status + ").");
    }
    return response.json();
  }
  const route = s => s.split("/").map(encodeURIComponent).join("/");
  function bytesTo64(bytes) {
    let chunks = [];
    for (let i=0; i<bytes.length; i+=16384) chunks.push(String.fromCharCode(...bytes.subarray(i,i+16384)));
    return btoa(chunks.join(""));
  }
  function ext(file) { return file.name.split(".").pop().toLowerCase(); }
  function clearPreviews() {
    previews.forEach(url => URL.revokeObjectURL(url)); previews = [];
    $("previews").replaceChildren();
  }
  function refresh() {
    const files = Array.from($("files").files);
    $("send").disabled = busy;
    $("send").textContent = $("album").value === "arbeitsmaterial" ? "Arbeitsmaterial privat speichern" : "Fotos hochladen und Import starten";
    $("uploadhint").textContent = !token ? "Bitte erneut anmelden." : !$("album").value ? "Bitte zuerst ein Album auswählen." : !files.length ? "Bitte Fotos auswählen." : "Bereit zum Hochladen.";
    $("selection").textContent = files.length ? files.length + " Dateien · " + (files.reduce((n,f)=>n+f.size,0)/MiB).toFixed(1) + " MiB" : "";
  }
  function setBusy(value) {
    busy = value;
    for (const id of ["connect","username","token","album","files","logout"]) $(id).disabled = value;
    refresh();
  }
  function logout() {
    if (busy) return;
    token = ""; albums = {}; $("token").value = ""; $("files").value = "";
    $("album").replaceChildren(new Option("Bitte auswählen",""));
    clearPreviews(); $("login").hidden = false; $("upload").hidden = true;
    $("runlink").hidden = true; $("progress").hidden = true;
    status("Abgemeldet."); refresh();
  }
  $("loginform").addEventListener("submit", async event => {
    event.preventDefault();
    if (busy) return;
    token = $("token").value.trim();
    $("token").value = "";
    if (!token.startsWith("github_pat_")) { token = ""; status("Bitte einen Fine-grained Personal Access Token verwenden.","error"); return; }
    setBusy(true); status("Verbindung wird geprüft …");
    try {
      const repository = await api("");
      if (!repository.private || repository.full_name !== "VitVangNg/fuer-dich-engel-private") throw new Error("Privates Ziel-Repository nicht bestätigt.");
      const config = await api("/contents/scripts/photo_albums.json?ref=main");
      const content = Uint8Array.from(atob(config.content.replace(/\s/g,"")), c=>c.charCodeAt(0));
      const parsed = JSON.parse(new TextDecoder().decode(content));
      albums = Object.fromEntries(Object.entries(parsed).filter(([key,value])=>/^[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(key) && typeof value.label === "string"));
      if (!Object.keys(albums).length) throw new Error("Keine Albumordner gefunden.");
      albums = {"arbeitsmaterial": {label:"🔒 Arbeitsmaterial – keine Veröffentlichung"}, ...albums};
      $("album").replaceChildren(new Option("Bitte auswählen",""));
      for (const [key,value] of Object.entries(albums)) {
        const label = key.startsWith("hamburg/") ? "Hamburg " + key.split("/")[1] + " – " + value.label : value.label;
        $("album").add(new Option(label,key));
      }
      $("login").hidden=true; $("upload").hidden=false;
      status("Verbunden. Wähle dein Album und die Fotos.","success");
    } catch (e) { token=""; albums={}; status(e.message,"error"); }
    finally { setBusy(false); }
  });
  $("album").addEventListener("change",refresh);
  $("files").addEventListener("change",()=>{
    refresh();
    try {
    clearPreviews();
    for(const file of Array.from($("files").files).slice(0,12)){
      if(!/^image\/(jpeg|png|webp|avif)$/.test(file.type)) continue;
      const url=URL.createObjectURL(file); previews.push(url);
      const img=document.createElement("img"); img.src=url; img.alt="Ausgewähltes Foto"; $("previews").append(img);
    }
    } catch (_) { /* Preview failure must not block uploading. */ }
    refresh();
  });
  $("files").addEventListener("input",refresh);
  $("logout").addEventListener("click",logout);
  $("send").addEventListener("click", async()=>{
    if(busy) return;
    const album=$("album").value, files=Array.from($("files").files);
    if(!token) { logout(); status("Bitte erneut anmelden.","error"); return; }
    if(!Object.prototype.hasOwnProperty.call(albums,album)||!files.length) { $("uploadhint").textContent = !album ? "Bitte zuerst ein Album auswählen." : "Bitte Fotos auswählen."; return; }
    $("uploadhint").textContent = "Upload wird gestartet …";
    if(files.length>100||files.some(f=>!allowed.has(ext(f))||f.size===0||f.size>25*MiB)||files.reduce((a,f)=>a+f.size,0)>500*MiB){
      status("Bitte höchstens 100 unterstützte Dateien mit maximal 25 MiB je Datei und 500 MiB insgesamt auswählen.","error"); $("uploadhint").textContent = $("status").textContent; return;
    }
    setBusy(true); $("progress").hidden=false; $("progress").max=files.length+3; $("progress").value=0; $("runlink").hidden=true;
    try {
      const ref=await api("/git/ref/heads/main");
      const parent=ref.object.sha;
      const commit=await api("/git/commits/"+parent);
      const isDraft = album === "arbeitsmaterial";
      const folder = isDraft ? "arbeitsmaterial" : "inbox/"+album;
      const current=await api("/contents/"+route(folder)+"?ref="+parent);
      if(!Array.isArray(current)) throw new Error("Albumordner nicht gefunden.");
      const originals=current.filter(x=>x.type==="file"&&allowed.has(x.name.split(".").pop().toLowerCase()));
      const hashes=new Set(originals.map(x=>x.sha));
      const entries=[];
      let total=originals.reduce((n,x)=>n+x.size,0);
      for(const [i,file] of files.entries()){
        status("Datei "+(i+1)+" von "+files.length+" wird privat übertragen …");
        const bytes=new Uint8Array(await file.arrayBuffer());
        const blob=await api("/git/blobs","POST",{content:bytesTo64(bytes),encoding:"base64"});
        if(!hashes.has(blob.sha)){
          if(originals.length+entries.length>=100||total+file.size>500*MiB) throw new Error("Eingangsordner voll. Bitte ältere Originale privat archivieren lassen.");
          hashes.add(blob.sha); total+=file.size;
          entries.push({path:folder+"/"+blob.sha+"."+ext(file),mode:"100644",type:"blob",sha:blob.sha});
        }
        $("progress").value=i+1;
      }
      if(!entries.length){
        status("Alle ausgewählten Dateien sind bereits im privaten Eingangsordner vorhanden.","success");
        $("files").value=""; clearPreviews(); return;
      }
      status("Privaten Upload speichern …");
      const tree=await api("/git/trees","POST",{base_tree:commit.tree.sha,tree:entries});
      $("progress").value=files.length+1;
      const next=await api("/git/commits","POST",{message:"Fotoverwaltung: "+album+" – "+entries.length+" neue Dateien",tree:tree.sha,parents:[parent]});
      $("progress").value=files.length+2;
      await api("/git/refs/heads/main","PATCH",{sha:next.sha,force:false});
      $("progress").value=files.length+3;
      status(entries.length+" Dateien privat gespeichert. "+(files.length-entries.length)+" identische Dateien übersprungen.\n"+(isDraft ? "Arbeitsmaterial bleibt privat. Keine automatische Veröffentlichung." : "Der automatische Import sollte jetzt starten. Die Veröffentlichung ist damit noch nicht bestätigt."),"success");
      $("runlink").hidden=isDraft; $("files").value=""; clearPreviews();
    } catch(e) { status(e.message+"\nFalls ein Upload abgebrochen ist, kannst du die Auswahl erneut senden. Es wird nichts erzwungen.","error"); }
    finally { setBusy(false); $("uploadhint").textContent = $("status").textContent; }
  });
  window.addEventListener("pagehide",()=>{token=""; $("token").value="";});
  window.addEventListener("pageshow",e=>{if(e.persisted&&!busy)logout();});
})();