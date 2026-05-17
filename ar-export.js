/**
 * ar-export.js — Detects platform and uses the correct download strategy:
 *   iOS (Safari + Chrome): Web Share API (files) — only reliable method
 *   Android / Desktop:     Blob download via <a> element
 */
(function(global){
  'use strict';

  var PLATFORM = (function(){
    var ua = navigator.userAgent;
    var isIOS = /iPhone|iPad|iPod/.test(ua);
    var isAndroid = /Android/.test(ua);
    var isSafari = isIOS && /Safari/.test(ua) && !/CriOS|FxiOS/.test(ua);
    var isChromeiOS = /CriOS/.test(ua);
    var needsShareAPI = isIOS;
    return { isIOS, isAndroid, isSafari, isChromeiOS, needsShareAPI };
  })();

  /**
   * Download or share a set of files.
   * @param {Array<{name:string, content:string, mime:string}>} files
   * @param {string} title — shown in iOS share sheet
   * @param {function} onDone — optional callback(error|null)
   */
  function exportFiles(files, title, onDone) {
    onDone = onDone || function(){};

    if(PLATFORM.needsShareAPI && navigator.share && navigator.canShare) {
      // Build File objects for share
      var shareFiles = files.map(function(f){
        var mime = f.mime === 'text/csv' ? 'text/plain' : f.mime;
        return new File([f.content], f.name, { type: mime });
      });

      if(navigator.canShare({ files: shareFiles })) {
        navigator.share({ files: shareFiles, title: title || 'Export' })
          .then(function(){ onDone(null); })
          .catch(function(e){
            if(e.name === 'AbortError'){ onDone(null); return; }
            _blobDownload(files, onDone);
          });
        return;
      }
    }

    _blobDownload(files, onDone);
  }

  function _blobDownload(files, onDone) {
    var errors = [];
    files.forEach(function(f){
      try {
        var blob = new Blob([f.content], { type: f.mime });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = f.name;
        document.body.appendChild(a);
        a.click();
        setTimeout(function(){
          URL.revokeObjectURL(url);
          if(a.parentNode) a.parentNode.removeChild(a);
        }, 600);
      } catch(e) {
        errors.push(e);
      }
    });
    onDone(errors.length ? errors[0] : null);
  }

  function toCSV(rows) {
    if(!rows || !rows.length) return '';
    var keys = Object.keys(rows[0]);
    var header = keys.join(',');
    var body = rows.map(function(r){
      return keys.map(function(k){
        var v = r[k] == null ? '' : String(r[k]);
        return v.indexOf(',') !== -1 || v.indexOf('"') !== -1 || v.indexOf('\n') !== -1
          ? '"' + v.replace(/"/g, '""') + '"' : v;
      }).join(',');
    }).join('\n');
    return header + '\n' + body;
  }

  global.ARExport = { exportFiles, toCSV, PLATFORM };
})(window);